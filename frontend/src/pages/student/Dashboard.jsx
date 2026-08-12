import React, { useState, useEffect } from "react";
import { FileDown, ClipboardList, Bell, User, TrendingUp, Calendar, CheckCircle, AlertCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    applicationsCount: 0,
    notificationsCount: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/student/dashboard');
        if (response.data.success) {
          setDashboardData(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 to-teal-50 pt-20 pb-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Hero Header */}
        <div className="bg-linear-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 mb-6 shadow-lg">
          <div className="flex items-center justify-between text-white">
            <div>
              <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.name}! 👋</h1>
              <p className="text-emerald-100 text-sm">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
              <TrendingUp size={16} />
              <span className="text-sm font-medium">Active Scholar</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Stats */}
          <div className="lg:col-span-1 space-y-4">
            {/* Applications Card */}
            <Link to="/student/applications" className="block bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-5 border-l-4 border-emerald-500">
              <div className="flex items-center justify-between mb-3">
                <div className="bg-emerald-100 p-3 rounded-lg">
                  <ClipboardList className="text-emerald-600" size={24} />
                </div>
                <span className="text-sm font-semibold text-emerald-600">View All</span>
              </div>
              <p className="text-sm text-gray-500 mb-1">My Applications</p>
              <p className="text-3xl font-bold text-gray-800">{dashboardData.applicationsCount}</p>
              <p className="text-xs text-gray-400 mt-1">Total submissions</p>
            </Link>

            {/* Notifications Card */}
            <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-5 border-l-4 border-amber-500 cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="bg-amber-100 p-3 rounded-lg relative">
                  <Bell className="text-amber-600" size={24} />
                  {dashboardData.notificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {dashboardData.notificationsCount}
                    </span>
                  )}
                </div>
                {dashboardData.notificationsCount > 0 && (
                  <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded">New</span>
                )}
              </div>
              <p className="text-sm text-gray-500 mb-1">Notifications</p>
              <p className="text-3xl font-bold text-gray-800">{dashboardData.notificationsCount}</p>
              <p className="text-xs text-gray-400 mt-1">Pending alerts</p>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-md p-5">
              <h3 className="text-sm font-bold text-gray-700 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Link to="/student/applications" className="flex items-center gap-3 p-2 rounded-lg hover:bg-emerald-50 transition-colors group">
                  <div className="bg-emerald-100 p-2 rounded group-hover:bg-emerald-200">
                    <FileDown className="text-emerald-600" size={16} />
                  </div>
                  <span className="text-sm text-gray-700 font-medium">Submit Application</span>
                </Link>
                <Link to="/student/endorsements" className="flex items-center gap-3 p-2 rounded-lg hover:bg-blue-50 transition-colors group">
                  <div className="bg-blue-100 p-2 rounded group-hover:bg-blue-200">
                    <ClipboardList className="text-blue-600" size={16} />
                  </div>
                  <span className="text-sm text-gray-700 font-medium">View Endorsements</span>
                </Link>
                <Link to="/student/profile" className="flex items-center gap-3 p-2 rounded-lg hover:bg-purple-50 transition-colors group">
                  <div className="bg-purple-100 p-2 rounded group-hover:bg-purple-200">
                    <User className="text-purple-600" size={16} />
                  </div>
                  <span className="text-sm text-gray-700 font-medium">Update Profile</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column - Recent Activities */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 h-full">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <Calendar className="text-emerald-600" size={20} />
                </div>
                <h2 className="text-lg font-bold text-gray-800">Recent Activities</h2>
              </div>
              
              {dashboardData.recentActivities.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-linear-to-r hover:from-emerald-50 hover:to-teal-50 transition-all border border-transparent hover:border-emerald-200">
                      <div className="w-8 h-8 rounded-full bg-linear-to-br from-emerald-100 to-teal-100 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle className="text-emerald-600" size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 font-medium">{activity.message}</p>
                        {activity.date && (
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <Calendar size={12} />
                            {activity.date}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <AlertCircle className="text-gray-400" size={32} />
                  </div>
                  <p className="text-gray-600 font-medium mb-2">No recent activities yet</p>
                  <p className="text-gray-400 text-sm mb-4">Start your scholarship journey by submitting your first application!</p>
                  <Link 
                    to="/student/applications" 
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 text-white font-medium rounded-lg hover:shadow-lg transition-all"
                  >
                    <FileDown size={18} />
                    <span>Submit Application</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
