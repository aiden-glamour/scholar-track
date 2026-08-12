<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Endorsement;
use App\Models\User;
use Illuminate\Support\Facades\Validator;

class EndorsementController extends Controller
{
    /**
     * Send endorsement form to student
     */
    public function sendToStudent(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'student_id' => 'required|string|exists:users,user_id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Get the student user record
            $student = User::where('user_id', $request->student_id)->first();

            // Check if student already has a pending endorsement
            $existingEndorsement = Endorsement::where('user_id', $student->id)
                ->whereIn('status', ['pending'])
                ->first();

            if ($existingEndorsement) {
                return response()->json([
                    'success' => false,
                    'message' => 'Student already has a pending endorsement form'
                ], 400);
            }

            // Create a blank endorsement form for the student
            $endorsement = Endorsement::create([
                'user_id' => $student->id,
                'student_id' => $request->student_id,
                'last_name' => '',
                'given_name' => '',
                'middle_name' => '',
                'gender' => 'Male',
                'birth_date' => now()->toDateString(),
                'course_program' => $student->program ?? '',
                'year_level' => '',
                'street_barangay' => '',
                'town_municipality_city' => '',
                'province' => '',
                'zipcode' => '',
                'contact_number' => '',
                'email_address' => $student->email ?? '',
                'father_given_name' => '',
                'father_last_name' => '',
                'father_middle_name' => '',
                'mother_maiden_last_name' => '',
                'mother_given_name' => '',
                'mother_middle_name' => '',
                'parents_contact_number' => '',
                'parents_email_address' => '',
                'status' => 'pending',
                'workflow_status' => 'submitted'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Endorsement form sent to student successfully',
                'data' => $endorsement
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send endorsement form',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get student's pending endorsement forms
     */
    public function getStudentForms(Request $request)
    {
        try {
            $user = $request->user();
            
            $endorsements = Endorsement::where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $endorsements
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch endorsement forms',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Student submits filled endorsement form
     */
    public function submitForm(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'last_name' => 'required|string|max:255',
            'given_name' => 'required|string|max:255',
            'middle_name' => 'required|string|max:255',
            'gender' => 'required|in:Male,Female',
            'birth_date' => 'required|date',
            'course_program' => 'required|string|max:255',
            'year_level' => 'required|string|max:255',
            'street_barangay' => 'required|string|max:255',
            'town_municipality_city' => 'required|string|max:255',
            'province' => 'required|string|max:255',
            'zipcode' => 'required|string|max:255',
            'contact_number' => 'required|string|max:255',
            'email_address' => 'required|email|max:255',
            'father_given_name' => 'required|string|max:255',
            'father_last_name' => 'required|string|max:255',
            'father_middle_name' => 'required|string|max:255',
            'mother_maiden_last_name' => 'required|string|max:255',
            'mother_given_name' => 'required|string|max:255',
            'mother_middle_name' => 'required|string|max:255',
            'parents_contact_number' => 'required|string|max:255',
            'parents_email_address' => 'required|email|max:255'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = $request->user();
            $endorsement = Endorsement::where('id', $id)
                ->where('user_id', $user->id)
                ->firstOrFail();

            $endorsement->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Endorsement form submitted successfully',
                'data' => $endorsement
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to submit endorsement form',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all endorsements for staff/director
     */
    public function index(Request $request)
    {
        try {
            $query = Endorsement::with('user');

            // Filter by status if provided
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Filter by workflow status if provided
            if ($request->has('workflow_status')) {
                $query->where('workflow_status', $request->workflow_status);
            }

            $endorsements = $query->orderBy('created_at', 'desc')->get();

            return response()->json([
                'success' => true,
                'data' => $endorsements
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch endorsements',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get single endorsement
     */
    public function show($id)
    {
        try {
            $endorsement = Endorsement::with('user')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $endorsement
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Endorsement not found',
                'error' => $e->getMessage()
            ], 404);
        }
    }
}
