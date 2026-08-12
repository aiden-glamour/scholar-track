<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Submission;
use Illuminate\Support\Facades\Storage;

class SubmissionController extends Controller
{
    // 🟢 Student uploads a file
    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:pdf,doc,docx|max:5120', // 5MB max
            'user_id' => 'required|exists:users,id',
        ]);

        $file = $request->file('file');
        $fileName = time() . '_' . $file->getClientOriginalName();
        $filePath = $file->storeAs('uploads', $fileName, 'public');

        $submission = Submission::create([
            'user_id' => $request->user_id,
            'file_name' => $fileName,
            'file_path' => $filePath,
        ]);

        return response()->json([
            'message' => 'File uploaded successfully.',
            'submission' => $submission
        ], 201);
    }

    // 🟢 Staff views all student submissions
    public function index()
    {
        $submissions = Submission::with('user:id,name,email')->latest()->get();

        return response()->json($submissions);
    }

    // 🟡 Staff can update status (approve/reject)
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,reviewed,approved,rejected'
        ]);

        $submission = Submission::findOrFail($id);
        $submission->update(['status' => $request->status]);

        return response()->json(['message' => 'Status updated successfully.']);
    }
}

