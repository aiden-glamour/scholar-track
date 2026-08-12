<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use Illuminate\Http\Request;

class ApplicationController extends Controller
{
    public function index()
    {
        return response()->json([
            'total' => Application::count(),
            'validated' => Application::where('status', 'Validated')->count(),
            'forwarded' => Application::where('status', 'Forwarded')->count(),
            'rejected' => Application::where('status', 'Rejected')->count(),
            'recent' => Application::latest()->take(5)->get(),
        ]);
    }

    public function staffDashboard()
    {
        return response()->json([
            'pending' => Application::where('status', 'Pending')->count(),
            'approved' => Application::where('status', 'Validated')->count(), // Assuming validated are approved
            'total_scholars' => Application::where('status', 'Validated')->count(), // Assuming validated are scholars
            'recent_activities' => Application::latest()->take(3)->get(['id', 'name', 'status', 'updated_at']),
        ]);
    }

    /**
     * Staff forwards an application to the director for review
     */
    public function forwardApplication($id, Request $request)
    {
        $application = Application::find($id);
        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        // Only forward if currently pending or returned
        if (!in_array($application->status, ['Pending', 'Rejected'])) {
            return response()->json(['success' => false, 'message' => 'Application cannot be forwarded in its current status'], 400);
        }

        $application->status = 'Forwarded';
        // optional: store who forwarded or any notes
        if ($request->has('note')) {
            $application->review_notes = $request->input('note');
        }
        if ($request->has('user_id')) {
            $application->forwarded_by = $request->input('user_id');
        }
        $application->save();

        return response()->json(['success' => true, 'message' => 'Application forwarded to director', 'data' => $application]);
    }

    /**
     * Director validates (approves) an application
     */
    public function validateApplication($id, Request $request)
    {
        $application = Application::find($id);
        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        // Only director should validate when status is Forwarded
        if ($application->status !== 'Forwarded') {
            return response()->json(['success' => false, 'message' => 'Only forwarded applications can be validated'], 400);
        }

        $application->status = 'Validated';
        if ($request->has('note')) {
            $application->review_notes = $request->input('note');
        }
        if ($request->has('user_id')) {
            $application->reviewer_id = $request->input('user_id');
        }
        $application->save();

        return response()->json(['success' => true, 'message' => 'Application validated', 'data' => $application]);
    }

    /**
     * Director requests changes / rejects an application and returns to staff
     */
    public function rejectApplication($id, Request $request)
    {
        $application = Application::find($id);
        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        // Director can mark as Rejected (final) or request changes (return to staff)
        $final = $request->input('final', false);
        if ($final) {
            $application->status = 'Rejected';
        } else {
            // return to staff for changes
            $application->status = 'Pending';
        }

        if ($request->has('note')) {
            $application->review_notes = $request->input('note');
        }
        if ($request->has('user_id')) {
            $application->reviewer_id = $request->input('user_id');
        }

        $application->save();

        return response()->json(['success' => true, 'message' => $final ? 'Application rejected' : 'Changes requested and returned to staff', 'data' => $application]);
    }
}
