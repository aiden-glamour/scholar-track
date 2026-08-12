<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Student;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    // 🟢 Register new user (students go to students table, others to users table)
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|string',
            'name' => 'required|string|max:255',
            'email' => 'nullable|email',
            'section' => 'nullable|string|max:255',
            'program' => 'nullable|string|max:255',
            'pin' => 'required|string|size:4|regex:/^\d{4}$/',
            'role' => 'required|in:student,staff,director,admin,accounting',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // If student, save to BOTH students table AND users table
        if ($request->role === 'student') {
            // Check if student_id already exists in students table
            if (Student::where('student_id', $request->user_id)->exists()) {
                return response()->json([
                    'errors' => ['user_id' => ['This Student ID is already registered.']]
                ], 422);
            }

            // Check if student_id already exists in users table
            if (User::where('user_id', $request->user_id)->exists()) {
                return response()->json([
                    'errors' => ['user_id' => ['This Student ID is already registered.']]
                ], 422);
            }

            // Check if email already exists in students table
            if ($request->email && Student::where('email', $request->email)->exists()) {
                return response()->json([
                    'errors' => ['email' => ['This email is already registered.']]
                ], 422);
            }

            // Check if email already exists in users table
            if ($request->email && User::where('email', $request->email)->exists()) {
                return response()->json([
                    'errors' => ['email' => ['This email is already registered.']]
                ], 422);
            }

            // Create in students table
            $student = Student::create([
                'student_id' => $request->user_id,
                'name' => $request->name,
                'email' => $request->email,
                'section' => $request->section,
                'program' => $request->program,
                'pin' => $request->pin,
            ]);

            // Also create in users table for authentication
            $user = User::create([
                'user_id' => $request->user_id,
                'name' => $request->name,
                'email' => $request->email ?: $request->user_id . '@student.minsu.edu.ph',
                'section' => $request->section,
                'program' => $request->program,
                'pin' => $request->pin,
                'role' => 'student',
            ]);

            return response()->json([
                'message' => 'Student registered successfully.',
                'user' => [
                    'id' => $student->id,
                    'user_id' => $student->student_id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'section' => $student->section,
                    'program' => $student->program,
                    'role' => 'student',
                ],
            ], 201);
        } 
        // Otherwise, save to users table (staff, director, accounting, admin)
        else {
            // Check if user_id already exists
            if (User::where('user_id', $request->user_id)->exists()) {
                return response()->json([
                    'errors' => ['user_id' => ['This User ID is already registered.']]
                ], 422);
            }

            // Check if email already exists
            if ($request->email && User::where('email', $request->email)->exists()) {
                return response()->json([
                    'errors' => ['email' => ['This email is already registered.']]
                ], 422);
            }

            $user = User::create([
                'user_id' => $request->user_id,
                'name' => $request->name,
                'email' => $request->email,
                'section' => $request->section,
                'program' => $request->program,
                'pin' => $request->pin,
                'role' => $request->role,
            ]);

            return response()->json([
                'message' => 'User registered successfully.',
                'user' => [
                    'id' => $user->id,
                    'user_id' => $user->user_id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'section' => $user->section,
                    'program' => $user->program,
                    'role' => $user->role,
                ],
            ], 201);
        }
    }

    // 🟢 Login with user_id + 4-digit PIN (checks users table, students data is synced there)
    public function login(Request $request)
    {
        // Normalize inputs to handle any formatting issues
        $userId = trim((string) $request->input('user_id', ''));
        $pin = preg_replace('/\D/', '', (string) $request->input('pin', '')); // Extract only digits

        Log::info('Login attempt', [
            'user_id' => $userId,
            'pin_length' => strlen($pin),
        ]);

        // Validate normalized inputs
        if (empty($userId) || strlen($pin) !== 4) {
            Log::warning('Invalid credentials format');
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        // Find user in users table
        $user = User::where('user_id', $userId)->first();

        if (!$user) {
            Log::warning('User not found', ['user_id' => $userId]);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if ((string) $user->pin !== $pin) {
            Log::warning('PIN mismatch', ['user_id' => $userId]);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        // Create Sanctum token
        $token = $user->createToken('auth-token')->plainTextToken;

        Log::info('Login successful', ['user_id' => $userId, 'role' => $user->role]);

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'user_id' => $user->user_id,
                'name' => $user->name,
                'email' => $user->email,
                'section' => $user->section,
                'program' => $user->program,
                'role' => $user->role,
            ],
        ]);
    }

    // 🟢 Logout - revoke current token
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }

    // 🟢 Get current authenticated user
    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()
        ]);
    }
}
