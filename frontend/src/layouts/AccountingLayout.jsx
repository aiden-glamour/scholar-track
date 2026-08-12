// src/layouts/AccountingLayout.jsx
import React from "react";
import { useAuth } from "../contexts/AuthContext";
import LoginModal from "../components/common/LoginModal";
import SidebarLayout from "../components/layouts/SidebarLayout";
import {
  LayoutDashboard,
  FileCheck,
  Receipt,
  User
} from 'lucide-react';

const AccountingLayout = () => {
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

  const accountingMenuItems = [
    { name: "Dashboard", path: "/accounting/dashboard", icon: LayoutDashboard },
    { name: "Fund Utilizations", path: "/accounting/fund-utilizations", icon: FileCheck },
    { name: "ADA Reports", path: "/accounting/ada-reports", icon: Receipt },
    { name: "Profile", path: "/accounting/profile", icon: User },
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
      role="accounting"
      menuItems={accountingMenuItems}
      onLogout={handleLogout}
    />
  );
};

export default AccountingLayout;
