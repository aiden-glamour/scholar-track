<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Upload;
use App\Models\Student;
use Carbon\Carbon;

class DirectorController extends Controller
{
    /**
     * Get director dashboard data
     */
    public function dashboard()
    {
        try {
            // Get pending applications count
            $pendingApplications = Upload::where('status', 'pending')->count();

            // Get approved scholars count
            $approvedScholars = Upload::where('status', 'approved')->count();

            // Get total applications count
            $totalApplications = Upload::count();

            // Get recent activities (last 10 uploads with status changes)
            $recentUploads = Upload::with('user')
                ->orderBy('updated_at', 'desc')
                ->take(10)
                ->get();

            $recentActivities = [];
            foreach ($recentUploads as $upload) {
                $userName = $upload->user ? $upload->user->name : $upload->name;
                $timeAgo = $this->getTimeAgo($upload->updated_at);
                
                $message = '';
                if ($upload->status === 'approved') {
                    $message = "{$userName}'s application was approved";
                } elseif ($upload->status === 'rejected') {
                    $message = "{$userName}'s application was rejected";
                } else {
                    $message = "{$userName} submitted new application";
                }

                $recentActivities[] = [
                    'message' => $message,
                    'time' => $timeAgo
                ];
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'pendingApplications' => $pendingApplications,
                    'approvedScholars' => $approvedScholars,
                    'totalApplications' => $totalApplications,
                    'recentActivities' => $recentActivities
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dashboard data',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Calculate time ago from timestamp
     */
    private function getTimeAgo($timestamp)
    {
        $now = Carbon::now();
        $updated = Carbon::parse($timestamp);
        
        $diffInMinutes = $now->diffInMinutes($updated);
        $diffInHours = $now->diffInHours($updated);
        $diffInDays = $now->diffInDays($updated);

        if ($diffInMinutes < 60) {
            return $diffInMinutes === 1 ? '1 minute ago' : "{$diffInMinutes} minutes ago";
        } elseif ($diffInHours < 24) {
            return $diffInHours === 1 ? '1 hour ago' : "{$diffInHours} hours ago";
        } elseif ($diffInDays < 30) {
            return $diffInDays === 1 ? '1 day ago' : "{$diffInDays} days ago";
        } else {
            return $updated->format('M d, Y');
        }
    }
}
