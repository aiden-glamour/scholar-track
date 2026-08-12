<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certification;
use App\Models\ExportLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CertificationController extends Controller
{
    public function index(Request $request)
    {
        // Staff view - their certifications
        if ($request->has('staff_id')) {
            return Certification::where('staff_id', $request->get('staff_id'))
                ->orderBy('created_at', 'desc')
                ->get();
        }

        // Director view - pending reviews
        if ($request->get('role') === 'director') {
            $certs = Certification::with('exportLog')
                ->where('status', 'Under Review')
                ->orderBy('sent_at', 'desc')
                ->get();
            // Attach export_log_id for frontend view button
            return $certs->map(function($cert) {
                return array_merge($cert->toArray(), [
                    'export_log_id' => $cert->exportLog?->id
                ]);
            });
        }

        return Certification::orderBy('created_at', 'desc')->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'staff_id' => 'required|integer',
            'file' => 'required|file|mimes:xls,xlsx,csv,pdf',
        ]);

        $file = $request->file('file');
        $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('certifications', $filename, 'public');

        $certification = Certification::create([
            'staff_id' => $request->get('staff_id'),
            'filename' => $file->getClientOriginalName(),
            'filepath' => $path,
            'status' => 'Pending',
        ]);

        // Create export log entry using authenticated user or staff_id as fallback
        $userId = $request->user() ? $request->user()->id : $request->get('staff_id');
        
        $exportLog = ExportLog::create([
            'user_id' => $userId,
            'exportable_type' => Certification::class,
            'exportable_id' => $certification->id,
            'action' => 'send',
            'status' => 'success',
            'meta' => [
                'local_path' => $path,
                'original_filename' => $file->getClientOriginalName(),
            ],
        ]);

        $data = $certification->toArray();
        $data['export_log_id'] = $exportLog->id;

        return response()->json([
            'message' => 'Certification uploaded successfully',
            'certification' => $data
        ], 201);
    }

    public function download($id)
    {
        $certification = Certification::with('exportLog')->findOrFail($id);
        if (!$certification->exportLog) {
            return response()->json(['error' => 'No export log found'], 404);
        }

        return redirect("/api/exports/{$certification->exportLog->id}/download");
    }

    public function sendForReview($id)
    {
        $certification = Certification::findOrFail($id);
        $certification->status = 'Under Review';
        $certification->sent_at = now();
        $certification->save();

        return response()->json([
            'message' => 'Certification sent for review',
            'certification' => $certification
        ]);
    }

    public function approve($id, Request $request)
    {
        $request->validate([
            'director_id' => 'required|integer',
        ]);

        $certification = Certification::findOrFail($id);
        $certification->status = 'Approved';
        $certification->director_id = $request->get('director_id');
        $certification->director_comment = $request->get('comment');
        $certification->reviewed_at = now();
        $certification->save();

        return response()->json([
            'message' => 'Certification approved',
            'certification' => $certification
        ]);
    }

    public function returnToStaff($id, Request $request)
    {
        $request->validate([
            'director_id' => 'required|integer',
            'comment' => 'required|string',
        ]);

        $certification = Certification::findOrFail($id);
        $certification->status = 'Returned';
        $certification->director_id = $request->get('director_id');
        $certification->director_comment = $request->get('comment');
        $certification->reviewed_at = now();
        $certification->save();

        return response()->json([
            'message' => 'Certification returned to staff',
            'certification' => $certification
        ]);
    }
}