// src/layouts/StudentLayout.jsx
import React, { useState } from "react";
import Navbar from "../components/common/Navbar";
import LoginModal from "../components/common/LoginModal";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, Outlet, useLocation } from "react-router-dom";

const StudentLayout = () => {
  const location = useLocation();
  const { logout, loading } = useAuth();
  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();
  
  const tabs = [
    { name: "Dashboard", path: "/student/dashboard" },
    { name: "Applications", path: "/student/applications" },
    { name: "Endorsements", path: "/student/endorsements" },
    { name: "Profile", path: "/student/profile" }
  ];
  
  // Determine active tab based on current route
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('applications')) return 'Applications';
    if (path.includes('endorsements')) return 'Endorsements';
    if (path.includes('profile')) return 'Profile';
    return 'Dashboard';
  };

  const activeTab = getActiveTab();

  const handleTabChange = (tabName) => {
    const tab = tabs.find(t => t.name === tabName);
    if (tab) {
      navigate(tab.path);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[honeydew]-50">
        <div className="w-12 h-12 border-4 border-emerald-300 border-t-emerald-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (!loading && !isAuthenticated()) {
    return (
      <>
        <LoginModal isOpen={true} onClose={() => {}} />
        <div className="min-h-screen flex items-center justify-center bg-[honeydew]-50">
          <p className="text-gray-600">You need to sign in to access this area.</p>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[honeydew]-50">
      <Navbar
        role="Student"
        tabs={tabs.map(t => t.name)}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onLogout={handleLogout}
      />
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default StudentLayout;
