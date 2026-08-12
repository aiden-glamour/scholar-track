<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Application;
use App\Models\Upload;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    /**
     * 🟩 Student uploads a scholarship form (creates upload record)
     */
    public function upload(Request $request)
    {
        try {
            $request->validate([
                'user_id' => 'required|string',
                'name' => 'required|string',
                'section' => 'nullable|string',
                'program' => 'nullable|string',
                'scholarship' => 'required|string',
                'file' => 'required|mimes:pdf,doc,docx|max:5120', // 5MB max
            ]);

            // Generate filename and save file
            $file = $request->file('file');
            $fileName = time() . '_' . $file->getClientOriginalName();
            $filePath = $file->storeAs('uploads', $fileName, 'public');

            // Create an upload record
            $upload = Upload::create([
                'user_id' => $request->user_id,
                'name' => $request->name,
                'section' => $request->section,
                'program' => $request->program,
                'scholarship' => $request->scholarship,
                'file_name' => $file->getClientOriginalName(),
                'file_path' => $filePath,
                'status' => 'pending',
            ]);

            return response()->json([
                'message' => 'Your application has been successfully submitted!',
                'upload' => $upload
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Upload failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🟢 Staff views all uploads/applications
     */
    public function index()
    {
        try {
            $uploads = Upload::select([
                'id',
                'user_id',
                'name',
                'section',
                'program',
                'scholarship',
                'file_name',
                'file_path',
                'status',
                'created_at',
                'updated_at'
            ])
            ->orderBy('created_at', 'desc')
            ->get();

            return response()->json([
                'success' => true,
                'data' => $uploads
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching uploads',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🟡 Download uploaded file
     */
    public function download($id)
    {
        $upload = Upload::findOrFail($id);
        $filePath = storage_path("app/public/{$upload->file_path}");

        if (!file_exists($filePath)) {
            return response()->json(['error' => 'File not found'], 404);
        }

        return response()->download($filePath, $upload->file_name);
    }

    /**
     * 🔴 Return application to student with comments
     */
    public function returnToStudent(Request $request, $id)
    {
        try {
            $request->validate([
                'comment' => 'required|string|max:1000',
            ]);

            $upload = Upload::findOrFail($id);
            
            // Update status to rejected with comment
            $upload->status = 'rejected';
            $upload->staff_comment = $request->comment;
            $upload->returned_at = now();
            $upload->save();

            return response()->json([
                'success' => true,
                'message' => 'Application returned to student successfully',
                'data' => $upload
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to return application',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
