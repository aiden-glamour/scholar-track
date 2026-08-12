<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AdaReport;
use App\Models\ExportLog;
use Illuminate\Support\Facades\Storage;

class AdaReportController extends Controller
{
    public function index(Request $request)
    {
        $query = AdaReport::query();

        if ($request->has('staff_id')) {
            $query->where('staff_id', $request->staff_id);
        } elseif ($request->has('role')) {
            if ($request->role === 'accounting') {
                $query->where('status', 'Under Accounting Review');
            } elseif ($request->role === 'director') {
                $query->where('status', 'Under Director Review');
            }
        }

        $reports = $query->orderBy('created_at', 'desc')->get();

        foreach ($reports as $report) {
            $exportLog = ExportLog::where('related_type', 'ada_report')
                ->where('related_id', $report->id)
                ->first();
            $report->export_log_id = $exportLog ? $exportLog->id : null;
        }

        return response()->json($reports);
    }

    public function store(Request $request)
    {
        $request->validate([
            'staff_id' => 'required|integer',
            'file' => 'required|file|mimes:pdf',
        ]);

        $file = $request->file('file');
        $filename = time() . '_' . $file->getClientOriginalName();
        $filepath = $file->storeAs('ada_reports', $filename, 'public');

        $report = AdaReport::create([
            'staff_id' => $request->staff_id,
            'filename' => $filename,
            'filepath' => $filepath,
            'status' => 'Pending',
        ]);

        $exportLog = ExportLog::create([
            'user_id' => $request->staff_id,
            'export_type' => 'ada_report',
            'filename' => $filename,
            'filepath' => $filepath,
            'related_type' => 'ada_report',
            'related_id' => $report->id,
        ]);

        $report->export_log_id = $exportLog->id;

        return response()->json([
            'message' => 'ADA Report created successfully',
            'report' => $report
        ], 201);
    }

    public function download($id)
    {
        $report = AdaReport::findOrFail($id);
        $exportLog = ExportLog::where('related_type', 'ada_report')
            ->where('related_id', $report->id)
            ->firstOrFail();

        return redirect()->route('exports.download', ['id' => $exportLog->id]);
    }

    public function sendToAccounting($id, Request $request)
    {
        $request->validate([
            'staff_id' => 'required|integer',
            'comment' => 'nullable|string',
        ]);

        $report = AdaReport::findOrFail($id);
        $report->status = 'Under Accounting Review';
        $report->sent_to_accounting_at = now();
        $report->staff_comment = $request->get('comment');
        $report->save();

        return response()->json([
            'message' => 'Report sent to accounting successfully',
            'report' => $report
        ]);
    }

    public function sendToDirector($id, Request $request)
    {
        $request->validate([
            'accounting_id' => 'required|integer',
            'comment' => 'nullable|string',
        ]);

        $report = AdaReport::findOrFail($id);
        $report->status = 'Under Director Review';
        $report->accounting_id = $request->accounting_id;
        $report->sent_to_director_at = now();
        $report->accounting_comment = $request->get('comment');
        $report->save();

        return response()->json([
            'message' => 'Report sent to director successfully',
            'report' => $report
        ]);
    }

    public function returnToStaff($id, Request $request)
    {
        $request->validate([
            'comment' => 'required|string',
        ]);

        $report = AdaReport::findOrFail($id);
        $report->status = 'Returned to Staff';
        $report->reviewed_at = now();

        if ($request->has('director_id')) {
            $report->director_id = $request->director_id;
            $report->director_comment = $request->comment;
        } elseif ($request->has('accounting_id')) {
            $report->accounting_id = $request->accounting_id;
            $report->accounting_comment = $request->comment;
        }

        $report->save();

        return response()->json([
            'message' => 'Report returned to staff successfully',
            'report' => $report
        ]);
    }

    public function approve($id, Request $request)
    {
        $request->validate([
            'director_id' => 'required|integer',
            'comment' => 'nullable|string',
        ]);

        $report = AdaReport::findOrFail($id);
        $report->status = 'Completed';
        $report->director_id = $request->director_id;
        $report->reviewed_at = now();
        $report->director_comment = $request->get('comment');
        $report->save();

        return response()->json([
            'message' => 'Report approved successfully',
            'report' => $report
        ]);
    }
}
