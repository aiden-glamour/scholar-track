// src/layouts/AdminLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import { useAuth } from "../contexts/AuthContext";
import LoginModal from "../components/common/LoginModal";

const AdminLayout = () => {
  const tabs = ["Dashboard", "Export Logs", "Excel Manager"];
  const { loading, logout } = useAuth();
  const { isAuthenticated } = useAuth();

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
    <div className="min-h-screen bg-gray-50">
      <Navbar
        role="Admin"
        tabs={tabs}
        onLogout={async () => {
          try {
            await logout();
          } catch (e) {
            console.error('Admin logout error', e);
          }
          window.location.href = '/';
        }}
      />
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
