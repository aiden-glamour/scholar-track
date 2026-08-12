import React, { useState, useEffect } from "react";
import { FileText, CheckCircle, Clock, Users } from "lucide-react";
import api from "../../api/axios";

const StaffDashboard = () => {
  const [data, setData] = useState({
    pending: 0,
    approved: 0,
    total_scholars: 0,
    recent_activities: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const staffName = user.name || "Staff User";

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get("/staff/dashboard");
        setData(response.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0FFF0] pt-24 px-6 flex items-center justify-center">
        <div className="text-emerald-800">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F0FFF0] pt-24 px-6 flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0FFF0] pt-24 px-6">
      {/* Header Section */}
      <div className="mb-8 text-center md:text-left">
        <h1 className="text-3xl font-bold text-emerald-800">
          Welcome back, <span className="text-green-700">{staffName}</span> 🌿
        </h1>
        <p className="text-gray-600 mt-1">
          Review applications, manage scholars, and oversee the scholarship process.
        </p>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Pending Applications */}
        <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="bg-orange-100 p-3 rounded-full">
              <Clock className="text-orange-600" size={28} />
            </div>
            <div>
              <h2 className="text-gray-800 font-semibold">Pending Applications</h2>
              <p className="text-gray-500 text-sm">{data.pending} awaiting review</p>
            </div>
          </div>
        </div>

        {/* Approved Applications */}
        <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-green-500">
          <div className="flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="text-green-600" size={28} />
            </div>
            <div>
              <h2 className="text-gray-800 font-semibold">Approved</h2>
              <p className="text-gray-500 text-sm">{data.approved} this month</p>
            </div>
          </div>
        </div>

        {/* Total Scholars */}
        <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-blue-500">
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="text-blue-600" size={28} />
            </div>
            <div>
              <h2 className="text-gray-800 font-semibold">Total Scholars</h2>
              <p className="text-gray-500 text-sm">{data.total_scholars} active</p>
            </div>
          </div>
        </div>

        {/* View Applications */}
        <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-purple-500 cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="bg-purple-100 p-3 rounded-full">
              <FileText className="text-purple-600" size={28} />
            </div>
            <div>
              <h2 className="text-gray-800 font-semibold">View Applications</h2>
              <p className="text-gray-500 text-sm">Manage submissions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-emerald-500">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          📋 Recent Activities
        </h2>
        <ul className="space-y-3 text-gray-700">
          {data.recent_activities.length > 0 ? (
            data.recent_activities.map((activity) => (
              <li key={activity.id} className="border-b pb-2">
                {activity.status === "Approved" ? "✅" : activity.status === "Pending" ? "⏳" : "📝"} Application form {activity.student_name} - {activity.status}.
              </li>
            ))
          ) : (
            <li>No recent activities.</li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default StaffDashboard;
