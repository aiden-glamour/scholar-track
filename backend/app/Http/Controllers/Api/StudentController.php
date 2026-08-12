<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Student;
use App\Models\User;

class StudentController extends Controller
{
    /**
     * Get student profile data
     */
    public function profile($id)
    {
        try {
            // First, get the user record passed as {id} (this is users.id from frontend)
            $user = User::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Try to find a matching Student by student_id (university id) or email
            $student = Student::where('student_id', $user->user_id)
                ->orWhere('email', $user->email)
                ->first();

            if ($student) {
                // Build a consistent payload with possible missing fields filled as null
                $payload = [
                    'id' => $student->id,
                    'user_id' => $user->id,
                    'name' => $student->name,
                    'student_id' => $student->student_id ?? $user->user_id,
                    'email' => $student->email ?? $user->email,
                    'course' => $student->course ?? null,
                    'year' => $student->year ?? null,
                    'contact' => $student->contact ?? null,
                    'address' => $student->address ?? null,
                    'status' => $student->status ?? 'Active',
                ];

                return response()->json([
                    'success' => true,
                    'data' => $payload
                ]);
            }

            // Fallback: return profile built from the users table when no Student record exists
            $fallback = [
                'id' => null,
                'user_id' => $user->id,
                'name' => $user->name,
                'student_id' => $user->user_id ?? null,
                'email' => $user->email ?? null,
                'course' => null,
                'year' => null,
                'contact' => null,
                'address' => null,
                'status' => 'Active',
            ];

            return response()->json([
                'success' => true,
                'data' => $fallback
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching profile',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update student profile
     */
    public function update(Request $request, $id)
    {
        try {
            $request->validate([
                'name' => 'sometimes|string|max:255',
                'email' => 'sometimes|email|max:255',
                'course' => 'sometimes|string|max:255',
                'year' => 'sometimes|string|max:50',
                'contact' => 'sometimes|string|max:20',
                'address' => 'sometimes|string|max:500',
            ]);

            // Find the user and then find or create a Student record matching the user's university id
            $user = User::find($id);
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            $student = Student::where('student_id', $user->user_id)
                ->orWhere('email', $user->email)
                ->first();

            if (!$student) {
                // create new student record
                $student = new Student();
                $student->student_id = $user->user_id ?? null;
                $student->email = $user->email ?? null;
            }

            // Only update allowed fields on the students table
            $fillable = ['name', 'email', 'course', 'year', 'contact', 'address', 'status'];
            foreach ($fillable as $field) {
                if ($request->has($field)) {
                    $student->{$field} = $request->input($field);
                }
            }

            $student->save();

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'data' => $student
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * List all scholars (for staff view) with filtering, search, and pagination
     */
    public function index(Request $request)
    {
        try {
            $query = Student::query();

            // Search by name, student_id, or email
            if ($request->has('search') && $request->search) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('student_id', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }

            // Filter by program
            if ($request->has('program') && $request->program) {
                $query->where('program', $request->program);
            }

            // Filter by section
            if ($request->has('section') && $request->section) {
                $query->where('section', $request->section);
            }

            // Get pagination parameters
            $perPage = $request->get('per_page', 10);
            $page = $request->get('page', 1);

            // Get paginated results
            $scholars = $query->select([
                'id',
                'student_id',
                'name',
                'email',
                'section',
                'program',
                'created_at',
                'updated_at'
            ])
            ->orderBy('name', 'asc')
            ->paginate($perPage);

            // Get unique programs for filter dropdown
            $programs = Student::whereNotNull('program')
                ->distinct()
                ->pluck('program')
                ->sort()
                ->values();

            return response()->json([
                'success' => true,
                'data' => $scholars->items(),
                'pagination' => [
                    'current_page' => $scholars->currentPage(),
                    'last_page' => $scholars->lastPage(),
                    'per_page' => $scholars->perPage(),
                    'total' => $scholars->total(),
                    'from' => $scholars->firstItem(),
                    'to' => $scholars->lastItem(),
                ],
                'programs' => $programs
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching scholars',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get student by student_id (user_id)
     */
    public function show($studentId)
    {
        try {
            $student = Student::where('student_id', $studentId)->first();

            if (!$student) {
                // Fallback to users table
                $user = User::where('user_id', $studentId)->first();
                
                if (!$user) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Student not found'
                    ], 404);
                }

                return response()->json([
                    'success' => true,
                    'data' => $user
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => $student
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching student',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get dashboard data for student
     */
    public function dashboard(Request $request)
    {
        try {
            $user = $request->user();

            // Get applications count
            $applicationsCount = \App\Models\Upload::where('user_id', $user->user_id)->count();

            // Get notifications count (placeholder - implement actual notifications later)
            $notificationsCount = 0;

            // Get recent activities
            $recentActivities = [];
            $uploads = \App\Models\Upload::where('user_id', $user->user_id)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get();

            foreach ($uploads as $upload) {
                $icon = '📄';
                if ($upload->status === 'approved') {
                    $icon = '✅';
                } elseif ($upload->status === 'rejected') {
                    $icon = '❌';
                }

                $recentActivities[] = [
                    'icon' => $icon,
                    'message' => 'Application submitted: ' . ($upload->scholarship ?? 'TDP Scholarship'),
                    'date' => $upload->created_at->format('M d, Y')
                ];
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'applicationsCount' => $applicationsCount,
                    'notificationsCount' => $notificationsCount,
                    'recentActivities' => $recentActivities
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching dashboard data',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get student applications
     */
    public function applications(Request $request)
    {
        try {
            $user = $request->user();

            $applications = \App\Models\Upload::where('user_id', $user->user_id)
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $applications
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching applications',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}