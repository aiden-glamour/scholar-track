// src/pages/admin/Logs.jsx
import React from "react";

export default function Logs() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-800">System Logs</h1>
      <p className="text-gray-600 mt-2">
        Here you can review recent system activities and admin actions.
      </p>

      <div className="mt-6 bg-white rounded-lg shadow p-4">
        <table className="min-w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="py-2 px-3 text-gray-700 font-medium">Date</th>
              <th className="py-2 px-3 text-gray-700 font-medium">User</th>
              <th className="py-2 px-3 text-gray-700 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b hover:bg-gray-50">
              <td className="py-2 px-3">2025-11-01</td>
              <td className="py-2 px-3">Admin</td>
              <td className="py-2 px-3">Logged in to dashboard</td>
            </tr>
            <tr className="border-b hover:bg-gray-50">
              <td className="py-2 px-3">2025-11-01</td>
              <td className="py-2 px-3">Staff</td>
              <td className="py-2 px-3">Approved scholar application</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
