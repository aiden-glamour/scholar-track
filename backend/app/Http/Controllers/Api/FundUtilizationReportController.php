<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FundUtilizationReport;
use App\Models\ExportLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FundUtilizationReportController extends Controller
{
    public function index(Request $request)
    {
        // Staff view - their reports
        if ($request->has('staff_id')) {
            return FundUtilizationReport::where('staff_id', $request->get('staff_id'))
                ->orderBy('created_at', 'desc')
                ->get();
        }

        // Accounting view - pending accounting reviews
        if ($request->get('role') === 'accounting') {
            $reports = FundUtilizationReport::with('exportLog')
                ->where('status', 'Under Accounting Review')
                ->orderBy('sent_to_accounting_at', 'desc')
                ->get();
            return $reports->map(function($report) {
                return array_merge($report->toArray(), [
                    'export_log_id' => $report->exportLog?->id
                ]);
            });
        }

        // Director view - pending director reviews
        if ($request->get('role') === 'director') {
            $reports = FundUtilizationReport::with('exportLog')
                ->where('status', 'Under Director Review')
                ->orderBy('sent_to_director_at', 'desc')
                ->get();
            return $reports->map(function($report) {
                return array_merge($report->toArray(), [
                    'export_log_id' => $report->exportLog?->id
                ]);
            });
        }

        return FundUtilizationReport::orderBy('created_at', 'desc')->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'staff_id' => 'required|integer',
            'file' => 'required|file|mimes:pdf',
        ]);

        $file = $request->file('file');
        $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('fund-utilizations', $filename, 'public');

        $report = FundUtilizationReport::create([
            'staff_id' => $request->get('staff_id'),
            'filename' => $file->getClientOriginalName(),
            'filepath' => $path,
            'status' => 'Pending',
        ]);

        // Create export log entry
        $userId = $request->user() ? $request->user()->id : $request->get('staff_id');
        
        $exportLog = ExportLog::create([
            'user_id' => $userId,
            'exportable_type' => FundUtilizationReport::class,
            'exportable_id' => $report->id,
            'action' => 'create',
            'status' => 'success',
            'meta' => [
                'local_path' => $path,
                'original_filename' => $file->getClientOriginalName(),
            ],
        ]);

        $data = $report->toArray();
        $data['export_log_id'] = $exportLog->id;

        return response()->json([
            'message' => 'Fund Utilization Report uploaded successfully',
            'report' => $data
        ], 201);
    }

    public function download($id)
    {
        $report = FundUtilizationReport::with('exportLog')->findOrFail($id);
        if (!$report->exportLog) {
            return response()->json(['error' => 'No export log found'], 404);
        }

        return redirect("/api/exports/{$report->exportLog->id}/download");
    }

    public function sendToAccounting($id, Request $request)
    {
        $request->validate([
            'staff_id' => 'required|integer',
        ]);

        $report = FundUtilizationReport::findOrFail($id);
        $report->status = 'Under Accounting Review';
        $report->sent_to_accounting_at = now();
        $report->staff_comment = $request->get('comment');
        $report->save();

        return response()->json([
            'message' => 'Report sent to accounting',
            'report' => $report
        ]);
    }

    public function sendToDirector($id, Request $request)
    {
        $request->validate([
            'accounting_id' => 'required|integer',
        ]);

        $report = FundUtilizationReport::findOrFail($id);
        $report->status = 'Under Director Review';
        $report->accounting_id = $request->get('accounting_id');
        $report->sent_to_director_at = now();
        $report->accounting_comment = $request->get('comment');
        $report->save();

        return response()->json([
            'message' => 'Report sent to director',
            'report' => $report
        ]);
    }

    public function returnToStaff($id, Request $request)
    {
        $request->validate([
            'comment' => 'required|string',
        ]);

        $report = FundUtilizationReport::findOrFail($id);
        $report->status = 'Returned to Staff';
        $report->reviewed_at = now();
        
        // Determine who is returning it
        if ($request->has('director_id')) {
            $report->director_id = $request->get('director_id');
            $report->director_comment = $request->get('comment');
        } elseif ($request->has('accounting_id')) {
            $report->accounting_id = $request->get('accounting_id');
            $report->accounting_comment = $request->get('comment');
        }
        
        $report->save();

        return response()->json([
            'message' => 'Report returned to staff',
            'report' => $report
        ]);
    }

    public function approve($id, Request $request)
    {
        $request->validate([
            'director_id' => 'required|integer',
        ]);

        $report = FundUtilizationReport::findOrFail($id);
        $report->status = 'Completed';
        $report->director_id = $request->get('director_id');
        $report->director_comment = $request->get('comment');
        $report->reviewed_at = now();
        $report->save();

        return response()->json([
            'message' => 'Report approved',
            'report' => $report
        ]);
    }
}

