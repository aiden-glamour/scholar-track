import React, { useState, useEffect } from "react";
import { CheckCircle, ClipboardList, Users } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/axios";

const DirectorDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    pendingApplications: 0,
    approvedScholars: 0,
    totalApplications: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/director/dashboard');
      if (response.data.success) {
        setDashboardData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5FFF7] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-5 w-5 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-emerald-800 text-lg font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5FFF7] px-6 py-24">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-emerald-600">
            Director Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user?.name}! Oversee and review scholarship applications, manage scholar records, and monitor approvals.
          </p>
        </div>

        {/* Quick Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Applications */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-500 text-sm font-medium">Pending Applications</h2>
                <p className="text-3xl font-bold text-emerald-600 mt-1">{dashboardData.pendingApplications}</p>
              </div>
              <ClipboardList className="text-emerald-500" size={36} />
            </div>
          </div>

          {/* Approved Scholars */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-500 text-sm font-medium">Approved Scholars</h2>
                <p className="text-3xl font-bold text-blue-600 mt-1">{dashboardData.approvedScholars}</p>
              </div>
              <Users className="text-blue-500" size={36} />
            </div>
          </div>

          {/* Total Applications */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-gray-500 text-sm font-medium">Total Applications</h2>
                <p className="text-3xl font-bold text-emerald-600 mt-1">{dashboardData.totalApplications}</p>
              </div>
              <CheckCircle className="text-emerald-500" size={36} />
            </div>
          </div>
        </div>

        {/* Section for Review / Analytics */}
        <div className="mt-12 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Review Activity</h2>
          {dashboardData.recentActivities.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {dashboardData.recentActivities.map((activity, index) => (
                <li key={index} className="py-3 flex justify-between text-gray-600">
                  <span>{activity.message}</span>
                  <span className="text-sm text-emerald-600">{activity.time}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-center py-4">No recent activities</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DirectorDashboard;
