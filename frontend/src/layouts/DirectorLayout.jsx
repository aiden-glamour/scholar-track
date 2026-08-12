// src/layouts/DirectorLayout.jsx
import React from "react";
import { useAuth } from "../contexts/AuthContext";
import LoginModal from "../components/common/LoginModal";
import SidebarLayout from "../components/layouts/SidebarLayout";
import { LayoutDashboard, FileSearch, User, Send, CreditCard, Award, FileCheck, DollarSign, Receipt, Package } from "lucide-react";

const DirectorLayout = () => {
  const { logout, loading, isAuthenticated } = useAuth();

  const directorMenuItems = [
    { name: "Dashboard", path: "/director/dashboard", icon: LayoutDashboard },
    { name: "Review Applications", path: "/director/review", icon: FileSearch },
    { name: "Endorsement", path: "/director/transmittals", icon: Send },
    { name: "Endorsed Forms", path: "/director/endorsed-forms", icon: FileCheck },
    { name: "Billings", path: "/director/billings", icon: CreditCard },
    { name: "Certifications", path: "/director/certifications", icon: Award },
    { name: "Fund Utilizations", path: "/director/fund-utilizations", icon: DollarSign },
    { name: "ADA Reports", path: "/director/ada-reports", icon: Receipt },
    { name: "Outgoing ", path: "/director/outgoing", icon: Package },
    { name: "Profile", path: "/director/profile", icon: User },
  ];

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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-emerald-300 border-t-emerald-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (!loading && !isAuthenticated()) {
    return (
      <>
        <LoginModal isOpen={true} onClose={() => {}} />
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-600">You need to sign in to access this area.</p>
        </div>
      </>
    );
  }

  return (
    <SidebarLayout 
      role="director" 
      menuItems={directorMenuItems} 
      onLogout={handleLogout}
    />
  );
};

export default DirectorLayout;
