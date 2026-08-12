import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/axios";

export default function Profile() {
  const { user } = useAuth();
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // First try to get student-specific data from students table
        const response = await api.get(`/students/${user.user_id}`);
        if (response.data.success) {
          setStudentData(response.data.data);
        } else {
          // Fallback to user data from auth context
          setStudentData(user);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        // Fallback to user data from auth context
        setStudentData(user);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[honeydew]">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-5 w-5 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-emerald-800 text-lg font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // If loading completed but no student data was returned, show a friendly message
  if (!studentData) {
    return (
      <div className="min-h-screen bg-[honeydew] p-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white shadow-lg rounded-2xl p-6 text-center">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Profile not found</h2>
          <p className="text-sm text-gray-600 mb-4">We couldn't find your profile information. Please try logging in again.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[honeydew] p-6">
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-green-800 mb-6 text-center">
          Student Profile
        </h1>

        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-green-200 rounded-full flex items-center justify-center text-green-800 font-bold text-3xl mb-4">
            {studentData.name.charAt(0)}
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-1">
            {studentData.name}
          </h2>
          <p className="text-gray-500 mb-6">{studentData.program || 'Program not specified'}</p>
        </div>

        {/* Profile Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600">
              Student ID
            </label>
            <p className="mt-1 text-gray-800 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
              {studentData.user_id || studentData.student_id}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600">
              Email
            </label>
            <p className="mt-1 text-gray-800 bg-green-50 px-3 py-2 rounded-lg border border-green-200 break-all">
              {studentData.email || 'Not provided'}
            </p>
          </div>

          {studentData.section && (
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Section
              </label>
              <p className="mt-1 text-gray-800 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                {studentData.section}
              </p>
            </div>
          )}

          {studentData.program && (
            <div className={studentData.section ? '' : 'sm:col-span-2'}>
              <label className="block text-sm font-medium text-gray-600">
                Program
              </label>
              <p className="mt-1 text-gray-800 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                {studentData.program}
              </p>
            </div>
          )}

          <div className="sm:col-span-2 text-center mt-6">
            <span className="inline-block px-4 py-2 text-sm font-semibold rounded-full bg-green-200 text-green-800">
              Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
