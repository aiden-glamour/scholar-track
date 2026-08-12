import React, { useState, useEffect } from "react";
import { FileCheck, Clock, CheckCircle, AlertCircle } from "lucide-react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";

const AccountingDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    underReview: 0,
    sentToDirector: 0,
    completed: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const accountingName = user.name || "Accounting Officer";

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch reports under accounting review
        const response = await api.get("/fund-utilizations", { params: { role: 'accounting' } });
        const reports = response.data;
        
        const underReview = reports.filter(r => r.status === 'Under Accounting Review').length;
        const sentToDirector = reports.filter(r => r.status === 'Under Director Review').length;
        const completed = reports.filter(r => r.status === 'Completed').length;
        
        setData({
          underReview,
          sentToDirector,
          completed,
          total: reports.length
        });
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0FFF0] flex items-center justify-center">
        <div className="text-emerald-800">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F0FFF0] flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" style={{ background: 'linear-gradient(to bottom right, rgb(236, 253, 245), white, rgb(240, 253, 250))' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome back, <span className="text-emerald-700">{accountingName}</span> 💼
          </h1>
          <p className="text-gray-600 mt-1">
            Review and process fund utilization reports from staff members.
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Under Review */}
          <div 
            onClick={() => navigate('/accounting/fund-utilizations')}
            className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-blue-500 cursor-pointer transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <Clock className="text-blue-600" size={28} />
              </div>
              <div>
                <h2 className="text-gray-800 font-semibold">Under Review</h2>
                <p className="text-3xl font-bold text-blue-600 mt-1">{data.underReview}</p>
                <p className="text-gray-500 text-sm">Awaiting action</p>
              </div>
            </div>
          </div>

          {/* Sent to Director */}
          <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-purple-500">
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 p-3 rounded-full">
                <FileCheck className="text-purple-600" size={28} />
              </div>
              <div>
                <h2 className="text-gray-800 font-semibold">With Director</h2>
                <p className="text-3xl font-bold text-purple-600 mt-1">{data.sentToDirector}</p>
                <p className="text-gray-500 text-sm">Pending approval</p>
              </div>
            </div>
          </div>

          {/* Completed */}
          <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-green-500">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="text-green-600" size={28} />
              </div>
              <div>
                <h2 className="text-gray-800 font-semibold">Completed</h2>
                <p className="text-3xl font-bold text-green-600 mt-1">{data.completed}</p>
                <p className="text-gray-500 text-sm">Approved reports</p>
              </div>
            </div>
          </div>

          {/* Total Reports */}
          <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-all border-t-4 border-emerald-500">
            <div className="flex items-center gap-4">
              <div className="bg-emerald-100 p-3 rounded-full">
                <AlertCircle className="text-emerald-600" size={28} />
              </div>
              <div>
                <h2 className="text-gray-800 font-semibold">Total Reports</h2>
                <p className="text-3xl font-bold text-emerald-600 mt-1">{data.total}</p>
                <p className="text-gray-500 text-sm">In system</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/accounting/fund-utilizations')}
              className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-left"
            >
              <FileCheck className="w-6 h-6 text-blue-600" />
              <div>
                <div className="font-semibold text-gray-800">Review Reports</div>
                <div className="text-sm text-gray-600">Process fund utilization reports</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/accounting/profile')}
              className="flex items-center gap-3 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors text-left"
            >
              <AlertCircle className="w-6 h-6 text-emerald-600" />
              <div>
                <div className="font-semibold text-gray-800">View Profile</div>
                <div className="text-sm text-gray-600">Manage your account settings</div>
              </div>
            </button>
          </div>
        </div>

        {/* Information Card */}
        <div className="mt-6 bg-linear-to-r from-blue-50 to-emerald-50 rounded-lg p-6 border border-blue-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-blue-600 mt-1 shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Workflow Process</h3>
              <ol className="text-sm text-gray-700 space-y-2 list-decimal list-inside">
                <li><strong>Review:</strong> Check fund utilization reports submitted by staff</li>
                <li><strong>Forward:</strong> Send approved reports to the director for final approval</li>
                <li><strong>Return:</strong> Return reports to staff if revisions are needed</li>
                <li><strong>Track:</strong> Monitor the status of all reports in the system</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountingDashboard;
