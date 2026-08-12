// src/layouts/StaffLayout.jsx
import React from "react";
import { useAuth } from "../contexts/AuthContext";
import LoginModal from "../components/common/LoginModal";
import SidebarLayout from "../components/layouts/SidebarLayout";
import {
  LayoutDashboard,
  Users,
  FileText,
  Send,
  CreditCard,
  Award,
  FileCheck,
  Receipt,
  User
} from 'lucide-react';

const StaffLayout = () => {
  const { logout, loading, isAuthenticated } = useAuth();
  
  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/';
    }
  };

  const staffMenuItems = [
    { name: "Dashboard", path: "/staff/dashboard", icon: LayoutDashboard },
    { name: "Scholars", path: "/staff/scholars", icon: Users },
    { name: "Applications", path: "/staff/applications", icon: FileText },
    { name: "Endorsements", path: "/staff/endorsements", icon: FileCheck },
    { name: "Transmittals", path: "/staff/transmittals", icon: Send },
    { name: "Billings", path: "/staff/billings", icon: CreditCard },
    { name: "Certifications", path: "/staff/certifications", icon: Award },
    { name: "Fund Utilizations", path: "/staff/fund-utilizations", icon: FileCheck },
    { name: "ADA Reports", path: "/staff/ada-reports", icon: Receipt },
    { name: "Profile", path: "/staff/profile", icon: User },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-honeydew-50 via-white to-emerald-50">
        <div className="w-12 h-12 border-4 border-emerald-300 border-t-emerald-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (!loading && !isAuthenticated()) {
    return (
      <>
        <LoginModal isOpen={true} onClose={() => {}} />
        <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-honeydew-50 via-white to-emerald-50">
          <p className="text-gray-600">You need to sign in to access this area.</p>
        </div>
      </>
    );
  }

  return (
    <SidebarLayout
      role="staff"
      menuItems={staffMenuItems}
      onLogout={handleLogout}
    />
  );
};

export default StaffLayout;
