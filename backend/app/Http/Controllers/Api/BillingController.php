<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use App\Models\ExportLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BillingController extends Controller
{
    public function index(Request $request)
    {
        // If staff_id provided, return that staff's billings
        if ($request->has('staff_id')) {
            return Billing::where('staff_id', $request->get('staff_id'))->orderBy('created_at','desc')->get();
        }

        // If role=director or director_id provided, return billings pending review
        if ($request->get('role') === 'director') {
            $billings = Billing::with('exportLog')
                ->where('status', 'For Review')
                ->orderBy('sent_at','desc')->get();
            // Attach export_log_id for frontend view button
            return $billings->map(function($b) {
                return array_merge($b->toArray(), [
                    'export_log_id' => $b->exportLog?->id
                ]);
            });
        }

        // default: return all
        $billings = Billing::with('exportLog')->orderBy('created_at','desc')->get();
        return $billings->map(function($b) {
            return array_merge($b->toArray(), [
                'export_log_id' => $b->exportLog?->id
            ]);
        });
    }

    public function store(Request $request)
    {
        $request->validate([
            'staff_id' => 'required|integer',
            'file' => 'required|file|mimes:xls,xlsx,csv,pdf',
            'billing_type' => 'required|in:New,Continuing',
        ]);

        $file = $request->file('file');
        $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('billings', $filename, 'public');

        $billing = Billing::create([
            'staff_id' => $request->get('staff_id'),
            'filename' => $file->getClientOriginalName(),
            'filepath' => $path,
            'billing_type' => $request->get('billing_type'),
            'status' => 'Draft',
        ]);

        // Create export log entry using authenticated user
        $exportLog = ExportLog::create([
            'user_id' => $request->user()->id, // Use authenticated user instead of staff_id
            'exportable_type' => Billing::class,
            'exportable_id' => $billing->id,
            'action' => 'send',
            'status' => 'success',
            'meta' => [
                'local_path' => $path,
                'original_filename' => $file->getClientOriginalName(),
            ],
        ]);

        $data = $billing->toArray();
        $data['export_log_id'] = $exportLog->id;

        return response()->json(['message' => 'Billing uploaded', 'billing' => $data], 201);
    }

    public function download($id)
    {
        $billing = Billing::with('exportLog')->findOrFail($id);
        if (!$billing->exportLog) {
            return response()->json(['error' => 'No export log found'], 404);
        }

        return redirect("/api/exports/{$billing->exportLog->id}/download");
    }

    public function forReview($id, Request $request)
    {
        $billing = Billing::findOrFail($id);
        $billing->status = 'For Review';
        $billing->sent_at = now();
        // optional: set director_id if provided
        if ($request->has('director_id')) {
            $billing->director_id = $request->get('director_id');
        }
        $billing->save();

        return response()->json(['message' => 'Billing sent for review', 'billing' => $billing]);
    }

    public function approve($id, Request $request)
    {
        $billing = Billing::findOrFail($id);
        $request->validate(['director_id' => 'required|integer']);
        $billing->status = 'Approved';
        $billing->director_id = $request->get('director_id');
        $billing->director_comment = $request->get('comment');
        $billing->reviewed_at = now();
        $billing->save();

        return response()->json(['message' => 'Billing approved', 'billing' => $billing]);
    }

    public function returnToStaff($id, Request $request)
    {
        $billing = Billing::findOrFail($id);
        $request->validate(['director_id' => 'required|integer', 'comment' => 'required|string']);
        $billing->status = 'Returned';
        $billing->director_id = $request->get('director_id');
        $billing->director_comment = $request->get('comment');
        $billing->reviewed_at = now();
        $billing->save();

        return response()->json(['message' => 'Billing returned to staff', 'billing' => $billing]);
    }
}
