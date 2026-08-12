// src/pages/director/Profile.jsx
import React from "react";
import { useAuth } from "../../contexts/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F0FFF0] p-6">
      <h1 className="text-2xl font-semibold text-gray-800">Director Profile</h1>
      <p className="text-gray-600 mt-2">
        View and manage your director account details here.
      </p>

      <div className="mt-6 bg-white rounded-lg shadow p-6 max-w-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium">Account Number</label>
            <input
              type="text"
              value={user?.user_id || 'N/A'}
              readOnly
              className="w-full mt-1 border rounded-lg px-3 py-2 text-gray-700 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium">Name</label>
            <input
              type="text"
              value={user?.name || 'N/A'}
              readOnly
              className="w-full mt-1 border rounded-lg px-3 py-2 text-gray-700 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium">Email</label>
            <input
              type="email"
              value={user?.email || 'N/A'}
              readOnly
              className="w-full mt-1 border rounded-lg px-3 py-2 text-gray-700 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium">Section</label>
            <input
              type="text"
              value={user?.section || 'N/A'}
              readOnly
              className="w-full mt-1 border rounded-lg px-3 py-2 text-gray-700 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium">Program</label>
            <input
              type="text"
              value={user?.program || 'N/A'}
              readOnly
              className="w-full mt-1 border rounded-lg px-3 py-2 text-gray-700 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium">Role</label>
            <input
              type="text"
              value={user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'N/A'}
              readOnly
              className="w-full mt-1 border rounded-lg px-3 py-2 text-gray-700 bg-gray-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
