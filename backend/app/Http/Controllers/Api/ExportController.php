<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ExportLog;
use App\Jobs\UploadToDrive;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;

class ExportController extends Controller
{
    protected $map = [
        'transmittal' => \App\Models\Transmittal::class,
        'billing' => \App\Models\Billing::class,
        'certification' => \App\Models\Certification::class,
    ];

    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.type' => 'required|string',
            'items.*.id' => 'required|integer',
        ]);

        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        // optional role check: only staff may initiate exports (if role property exists)
        if (isset($user->role) && strtolower($user->role) !== 'staff') {
            return response()->json(['message' => 'Forbidden: only staff can export'], 403);
        }

        // protect against very large batches
        if (count($request->input('items', [])) > 50) {
            return response()->json(['message' => 'Too many items in a single request (max 50)'], 422);
        }
        $created = [];
        $skipped = [];

        foreach ($request->input('items') as $it) {
            $type = strtolower($it['type']);
            $id = $it['id'];

            if (!isset($this->map[$type])) {
                $skipped[] = ['type' => $type, 'id' => $id, 'reason' => 'unknown type'];
                continue;
            }

            $class = $this->map[$type];
            $model = $class::find($id);
            if (!$model) {
                $skipped[] = ['type' => $type, 'id' => $id, 'reason' => 'not found'];
                continue;
            }

            $status = strtolower($model->status ?? '');
            if ($status !== 'approved') {
                $skipped[] = ['type' => $type, 'id' => $id, 'reason' => 'not approved'];
                continue;
            }

            $log = ExportLog::create([
                'user_id' => $user?->id,
                'exportable_type' => $class,
                'exportable_id' => $model->id,
                'action' => 'send',
                'status' => 'pending',
                'meta' => [
                    'original_filename' => $model->file_name ?? $model->file ?? null,
                    'type' => $type,
                ],
            ]);

            // dispatch job
            UploadToDrive::dispatch($log->id);
            $created[] = $log;
        }

        return response()->json(['created' => $created, 'skipped' => $skipped], 201);
    }

    public function index(Request $request)
    {
        // Require authenticated user
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        // basic admin role enforcement (if role exists)
        if (isset($user->role) && strtolower($user->role) !== 'admin') {
            return response()->json(['message' => 'Forbidden: admin only'], 403);
        }

        $query = ExportLog::query()->with('user');
        if ($request->has('user_id')) $query->where('user_id', $request->user_id);
        if ($request->has('status')) $query->where('status', $request->status);
        $logs = $query->orderBy('created_at', 'desc')->paginate(25);
        return response()->json($logs);
    }

    public function show($id)
    {
        $user = request()->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }
        if (isset($user->role) && strtolower($user->role) !== 'admin') {
            return response()->json(['message' => 'Forbidden: admin only'], 403);
        }

        $log = ExportLog::with('user', 'exportable')->findOrFail($id);
        return response()->json($log);
    }

    public function download(Request $request, $id)
    {
        $user = $request->user();
        if (!$user) return response()->json(['message' => 'Unauthenticated'], 401);

        $log = ExportLog::with('exportable')->findOrFail($id);

        // allow owner, admin, director, or staff to view
        $role = isset($user->role) ? strtolower($user->role) : null;
        if ($user->id !== $log->user_id && $role !== 'admin' && $role !== 'director' && $role !== 'staff') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $meta = $log->meta ?? [];
        $local = $meta['local_path'] ?? null;
        $originalFilename = $meta['original_filename'] ?? null;

        // try local storage path (storage/app/public)
        if ($local) {
            $publicPath = storage_path('app/public/' . $local);
            if (file_exists($publicPath)) {
                $finfo = finfo_open(FILEINFO_MIME_TYPE);
                $mime = $finfo ? finfo_file($finfo, $publicPath) : 'application/octet-stream';
                if ($finfo) finfo_close($finfo);

                $filename = $originalFilename ?? basename($publicPath);
                return response()->stream(function () use ($publicPath) {
                    readfile($publicPath);
                }, 200, [
                    'Content-Type' => $mime,
                    'Content-Disposition' => 'inline; filename="' . $filename . '"',
                ]);
            }

            // fallback to Storage disk get (for non-local adapters)
            if (Storage::disk('public')->exists($local)) {
                $content = Storage::disk('public')->get($local);
                // detect mime
                $mime = 'application/octet-stream';
                if (function_exists('finfo_open')) {
                    $finfo = finfo_open(FILEINFO_MIME_TYPE);
                    if ($finfo) {
                        $mime = finfo_buffer($finfo, $content);
                        finfo_close($finfo);
                    }
                }
                $filename = $originalFilename ?? basename($local);
                return response($content, 200, [
                    'Content-Type' => $mime,
                    'Content-Disposition' => 'inline; filename="' . $filename . '"',
                ]);
            }
        }

        // If file was uploaded to Drive, stream from Drive
        if ($log->gdrive_file_id) {
            if (!class_exists('\\Google_Client') || !class_exists('\\Google_Service_Drive')) {
                return response()->json(['message' => 'Drive client not configured'], 500);
            }

            $clientClass = '\\Google_Client';
            $driveClass = '\\Google_Service_Drive';
            $client = new $clientClass();
            $jsonPath = config('services.google.service_account_json_path') ?: env('GOOGLE_SERVICE_ACCOUNT_JSON');
            if (is_string($jsonPath) && isset($jsonPath[0]) && $jsonPath[0] === '{') {
                $client->setAuthConfig(json_decode($jsonPath, true));
            } else {
                $client->setAuthConfig($jsonPath);
            }
            $client->addScope('https://www.googleapis.com/auth/drive.readonly');
            $service = new $driveClass($client);

            // fetch metadata for mime and name
            $metaFields = $service->files->get($log->gdrive_file_id, ['fields' => 'id,name,mimeType']);
            $mime = $metaFields->mimeType ?? 'application/octet-stream';
            $filename = $originalFilename ?? ($metaFields->name ?? ($log->gdrive_file_id . '.bin'));

            $response = $service->files->get($log->gdrive_file_id, ['alt' => 'media']);
            $body = method_exists($response, 'getBody') ? $response->getBody() : $response;

            return response()->stream(function () use ($body) {
                if (is_object($body) && method_exists($body, 'getContents')) {
                    echo $body->getContents();
                } else {
                    echo (string) $body;
                }
            }, 200, [
                'Content-Type' => $mime,
                'Content-Disposition' => 'inline; filename="' . $filename . '"',
            ]);
        }

        return response()->json(['message' => 'File not found'], 404);
    }
}
