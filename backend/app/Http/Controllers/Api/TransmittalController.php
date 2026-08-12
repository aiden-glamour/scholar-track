<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Transmittal;
use App\Models\Application;
use App\Models\ExportLog;
use Illuminate\Support\Facades\Storage;
use App\Jobs\UploadToDrive;

class TransmittalController extends Controller
{
    // Staff creates a transmittal by uploading an excel and providing application IDs
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv|max:10240',
            'application_ids' => 'required|array|min:1',
            'application_ids.*' => 'integer|exists:applications,id',
            'staff_id' => 'sometimes|integer|exists:users,id'
        ]);

        try {
            $file = $request->file('file');
            $fileName = time() . '_' . $file->getClientOriginalName();
            $filePath = $file->storeAs('transmittals', $fileName, 'public');

            $transmittal = Transmittal::create([
                'staff_id' => $request->input('staff_id'),
                'filename' => $file->getClientOriginalName(),
                'filepath' => $filePath,
                'status' => 'Pending'
            ]);

            // attach applications
            $transmittal->applications()->attach($request->input('application_ids'));

            // Create export log entry
            $exportLog = ExportLog::create([
                'user_id' => $request->input('staff_id'),
                'exportable_type' => Transmittal::class,
                'exportable_id' => $transmittal->id,
                'action' => 'send',
                'status' => 'success',
                'meta' => [
                    'local_path' => $filePath,
                    'original_filename' => $file->getClientOriginalName(),
                ],
            ]);

            $data = $transmittal->toArray();
            $data['export_log_id'] = $exportLog->id;

            return response()->json(['success' => true, 'data' => $data], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to create transmittal', 'error' => $e->getMessage()], 500);
        }
    }

    // Staff and director can list transmittals; staff sees their own, director sees all or pending
    public function index(Request $request)
    {
        $role = $request->query('role');
        $userId = $request->query('user_id');

        if ($role === 'director') {
            $transmittals = Transmittal::with(['applications', 'exportLog'])
                ->orderBy('created_at', 'desc')->get();
        } else {
            // staff: show their transmittals
            $transmittals = Transmittal::with(['applications', 'exportLog'])
                ->where('staff_id', $userId)
                ->orderBy('created_at', 'desc')->get();
        }

        // Attach export_log_id for frontend view button
        $transmittals = $transmittals->map(function($t) {
            $arr = $t->toArray();
            $arr['export_log_id'] = $t->exportLog?->id;
            return $arr;
        });
        return response()->json(['success' => true, 'data' => $transmittals]);
    }

    // show a specific transmittal
    public function show($id)
    {
        $transmittal = Transmittal::with('applications')->find($id);
        if (!$transmittal) {
            return response()->json(['success' => false, 'message' => 'Not found'], 404);
        }
        return response()->json(['success' => true, 'data' => $transmittal]);
    }

    // Director approves a transmittal
    public function approve(Request $request, $id)
    {
        $request->validate([
            'comment' => 'nullable|string',
            'user_id' => 'nullable|integer|exists:users,id'
        ]);

        $transmittal = Transmittal::with('applications')->find($id);
        if (!$transmittal) {
            return response()->json(['success' => false, 'message' => 'Not found'], 404);
        }

        $transmittal->status = 'Approved';
        if ($request->has('comment')) $transmittal->director_comment = $request->input('comment');
        $transmittal->save();

        // Optionally mark attached applications as final-approved (could add a field)
        // for now we return the updated transmittal
        return response()->json(['success' => true, 'message' => 'Transmittal approved', 'data' => $transmittal]);
    }

    // Director returns (requests changes) the transmittal
    public function returnToStaff(Request $request, $id)
    {
        $request->validate([
            'comment' => 'nullable|string',
            'user_id' => 'nullable|integer|exists:users,id'
        ]);

        $transmittal = Transmittal::with('applications')->find($id);
        if (!$transmittal) {
            return response()->json(['success' => false, 'message' => 'Not found'], 404);
        }

        $transmittal->status = 'Returned';
        if ($request->has('comment')) $transmittal->director_comment = $request->input('comment');
        $transmittal->save();

        return response()->json(['success' => true, 'message' => 'Transmittal returned to staff', 'data' => $transmittal]);
    }

    // download transmittal file
    public function download($id)
    {
        $transmittal = Transmittal::with('exportLog')->findOrFail($id);
        if (!$transmittal->exportLog) {
            return response()->json(['error' => 'No export log found'], 404);
        }

        return redirect("/api/exports/{$transmittal->exportLog->id}/download");
    }

    // Upload approved transmittals to Google Drive
    public function uploadToDrive(Request $request)
    {
        $request->validate([
            'transmittal_ids' => 'required|array|min:1',
            'transmittal_ids.*' => 'integer|exists:transmittals,id',
            'user_id' => 'required|integer|exists:users,id'
        ]);

        try {
            $transmittalIds = $request->input('transmittal_ids');
            $userId = $request->input('user_id');
            
            // Filter only approved transmittals
            $transmittals = Transmittal::with('exportLog')
                ->whereIn('id', $transmittalIds)
                ->where('status', 'Approved')
                ->get();

            if ($transmittals->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No approved transmittals found'
                ], 400);
            }

            $uploadedCount = 0;
            $skippedCount = 0;
            $results = [];

            foreach ($transmittals as $transmittal) {
                // Check if already uploaded to drive
                if ($transmittal->exportLog && $transmittal->exportLog->gdrive_file_id) {
                    $skippedCount++;
                    $results[] = [
                        'id' => $transmittal->id,
                        'status' => 'skipped',
                        'message' => 'Already uploaded to Drive',
                        'drive_link' => $transmittal->exportLog->gdrive_link
                    ];
                    continue;
                }

                // Create or update export log for drive upload
                $exportLog = $transmittal->exportLog;
                if (!$exportLog) {
                    $exportLog = ExportLog::create([
                        'user_id' => $userId,
                        'exportable_type' => Transmittal::class,
                        'exportable_id' => $transmittal->id,
                        'action' => 'upload_to_drive',
                        'status' => 'pending',
                        'meta' => [
                            'local_path' => $transmittal->filepath,
                            'original_filename' => $transmittal->filename,
                        ],
                    ]);
                } else {
                    $exportLog->update([
                        'action' => 'upload_to_drive',
                        'status' => 'pending'
                    ]);
                }

                // Dispatch the upload job
                UploadToDrive::dispatch($exportLog->id);
                
                $uploadedCount++;
                $results[] = [
                    'id' => $transmittal->id,
                    'status' => 'queued',
                    'message' => 'Upload queued successfully',
                    'export_log_id' => $exportLog->id
                ];
            }

            return response()->json([
                'success' => true,
                'message' => "Queued {$uploadedCount} file(s) for upload, skipped {$skippedCount}",
                'uploaded_count' => $uploadedCount,
                'skipped_count' => $skippedCount,
                'results' => $results
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload to Drive',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
