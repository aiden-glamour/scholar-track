<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ExportLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

#[\Illuminate\Routing\Controller]
#[\Illuminate\Routing\Middleware\SubstituteBindings]
class ExportLogController extends Controller
{

    public function index(Request $request)
    {
        $query = ExportLog::with(['user:id,name,email', 'exportable']);

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by type
        if ($request->has('exportable_type')) {
            $query->where('exportable_type', $request->exportable_type);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        // Sort by
        $sortField = $request->input('sort_by', 'created_at');
        $sortDirection = $request->input('sort_direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $perPage = $request->input('per_page', 15);
        
        return response()->json([
            'data' => $query->paginate($perPage),
            'meta' => [
                'statuses' => ExportLog::distinct('status')->pluck('status'),
                'types' => ExportLog::distinct('exportable_type')->pluck('exportable_type'),
            ]
        ]);
    }

    public function show(ExportLog $exportLog)
    {
        return response()->json([
            'data' => $exportLog->load(['user:id,name,email', 'exportable'])
        ]);
    }

    public function retry(ExportLog $exportLog)
    {
        if (!in_array($exportLog->status, ['failed', 'error'])) {
            return response()->json(['message' => 'Only failed exports can be retried'], 400);
        }

        // Update status and clear error
        $exportLog->update([
            'status' => 'pending',
            'error' => null
        ]);

        // Dispatch upload job
        dispatch(new \App\Jobs\UploadToDrive($exportLog));

        return response()->json([
            'message' => 'Export retry initiated',
            'data' => $exportLog
        ]);
    }

    public function stats()
    {
        $today = Carbon::today();
        $thisWeek = Carbon::now()->startOfWeek();
        $thisMonth = Carbon::now()->startOfMonth();

        return response()->json([
            'summary' => [
                'total' => ExportLog::count(),
                'pending' => ExportLog::where('status', 'pending')->count(),
                'processing' => ExportLog::where('status', 'processing')->count(),
                'failed' => ExportLog::where('status', 'failed')->orWhere('status', 'error')->count(),
                'success' => ExportLog::where('status', 'success')->count(),
            ],
            'today' => [
                'total' => ExportLog::whereDate('created_at', $today)->count(),
                'success' => ExportLog::whereDate('created_at', $today)->where('status', 'success')->count(),
                'failed' => ExportLog::whereDate('created_at', $today)
                    ->where(function($q) {
                        $q->where('status', 'failed')->orWhere('status', 'error');
                    })->count(),
            ],
            'this_week' => [
                'total' => ExportLog::where('created_at', '>=', $thisWeek)->count(),
                'by_type' => ExportLog::where('created_at', '>=', $thisWeek)
                    ->selectRaw('exportable_type, count(*) as count')
                    ->groupBy('exportable_type')
                    ->get(),
            ],
            'this_month' => [
                'total' => ExportLog::where('created_at', '>=', $thisMonth)->count(),
                'by_status' => ExportLog::where('created_at', '>=', $thisMonth)
                    ->selectRaw('status, count(*) as count')
                    ->groupBy('status')
                    ->get(),
            ],
        ]);
    }

    public function clear(Request $request)
    {
        $request->validate([
            'status' => 'required|in:success,failed,error',
            'older_than_days' => 'required|integer|min:1'
        ]);

        $date = Carbon::now()->subDays($request->older_than_days);
        
        $query = ExportLog::where('status', $request->status)
            ->where('created_at', '<', $date);

        $count = $query->count();
        $query->delete();

        return response()->json([
            'message' => "{$count} {$request->status} export logs older than {$request->older_than_days} days have been cleared",
            'count' => $count
        ]);
    }
}