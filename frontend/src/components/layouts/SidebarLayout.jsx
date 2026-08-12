import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import NotificationBell from '../common/NotificationBell';
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  FileText,
  Send,
  CreditCard,
  Award,
  User,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const SidebarLayout = ({ role = 'staff', menuItems = [], onLogout, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-emerald-50 to-teal-50">
      {/* Sidebar - Full Height from Top */}
      <aside
        className={`fixed top-0 left-0 h-screen bg-white border-r border-gray-200 shadow-xl transition-all duration-500 ease-in-out z-50 hidden lg:block ${
          sidebarOpen ? 'w-64' : 'w-24'
        }`}
      >
        {/* Logo Section - Inside Sidebar Top */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 h-16 transition-all duration-300">
          <div className={`flex items-center gap-2 transition-all duration-300 ${!sidebarOpen && 'justify-center w-full'}`}>
            <div className="bg-linear-to-r from-emerald-500 to-teal-500 p-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:rotate-6">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span 
              className={`text-lg font-bold bg-linear-to-r from-emerald-600 to-teal-600 text-transparent bg-clip-text transition-all duration-300 ${
                sidebarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-0 w-0'
              }`}
            >
              ScholarTrack
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-emerald-50 transition-all duration-300 shrink-0 hover:scale-110 active:scale-95 group"
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? (
              <ChevronLeft size={20} className="text-gray-600 group-hover:text-emerald-600 transition-colors" />
            ) : (
              <ChevronRight size={20} className="text-gray-600 group-hover:text-emerald-600 transition-colors" />
            )}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-emerald-200 scrollbar-track-transparent">
          <ul className="space-y-1 px-3">
            {menuItems.map((item, index) => {
              const active = isActive(item.path);
              return (
                <li 
                  key={item.path}
                  className="animate-fadeIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group relative overflow-hidden ${
                      active
                        ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200 scale-105'
                        : 'text-gray-700 hover:bg-linear-to-r hover:from-emerald-50 hover:to-teal-50 hover:scale-105 hover:shadow-md'
                    }`}
                    title={!sidebarOpen ? item.name : ''}
                  >
                    {/* Icon with animation */}
                    <div className={`${active ? 'animate-pulse' : 'group-hover:scale-110 group-hover:rotate-6'} transition-all duration-300`}>
                      <item.icon size={20} className={sidebarOpen ? '' : 'mx-auto'} />
                    </div>
                    
                    {/* Text with smooth transition */}
                    {sidebarOpen && (
                      <span className="font-medium transition-all duration-300 group-hover:translate-x-1">
                        {item.name}
                      </span>
                    )}
                    
                    {/* Active indicator bar */}
                    {active && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full animate-slideIn" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Decorative gradient at bottom */}
        <div className="h-20 bg-linear-to-t from-emerald-50/50 to-transparent pointer-events-none" />
      </aside>

      {/* Top Navbar - Positioned to Right of Sidebar */}
      <nav
        className={`fixed top-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-md transition-all duration-500 ease-in-out ${
          sidebarOpen ? 'left-64' : 'left-24'
        } hidden lg:block`}
      >
        <div className="flex items-center justify-end px-6 py-3 h-16">
          {/* Right side - Notifications, User info & Logout */}
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2 px-3 py-1.5 bg-linear-to-r from-gray-50 to-emerald-50 rounded-lg border border-emerald-100 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
              <div className="bg-emerald-100 p-1.5 rounded-md">
                <User size={18} className="text-emerald-600" />
              </div>
              <span className="text-sm font-semibold text-gray-700 capitalize">{role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-linear-to-r from-red-500 to-red-600 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 group"
            >
              <LogOut size={18} className="group-hover:rotate-12 transition-transform duration-300" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-md">
        <div className="flex items-center justify-between px-4 py-3 h-16">
          {/* Mobile Menu Button & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-emerald-50 transition-all duration-300 hover:scale-110 active:scale-95"
            >
              {mobileMenuOpen ? (
                <X size={24} className="text-gray-700 rotate-0 transition-transform duration-300" />
              ) : (
                <Menu size={24} className="text-gray-700" />
              )}
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-linear-to-r from-emerald-500 to-teal-500 p-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 hover:rotate-6">
                <GraduationCap size={20} className="text-white" />
              </div>
              <span className="text-lg font-bold bg-linear-to-r from-emerald-600 to-teal-600 text-transparent bg-clip-text">
                ScholarTrack
              </span>
            </div>
          </div>

          {/* Right side - Notifications & Logout */}
          <div className="flex items-center gap-2">
            <NotificationBell />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-linear-to-r from-red-500 to-red-600 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 group"
            >
              <LogOut size={18} className="group-hover:rotate-12 transition-transform duration-300" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 animate-fadeIn">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white shadow-2xl overflow-y-auto animate-slideInLeft">
            <nav className="py-4">
              <ul className="space-y-1 px-3">
                {menuItems.map((item, index) => {
                  const active = isActive(item.path);
                  return (
                    <li 
                      key={item.path}
                      className="animate-fadeIn"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <Link
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group relative overflow-hidden ${
                          active
                            ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200'
                            : 'text-gray-700 hover:bg-linear-to-r hover:from-emerald-50 hover:to-teal-50 hover:scale-105 hover:shadow-md'
                        }`}
                      >
                        <div className={`${active ? 'animate-pulse' : 'group-hover:scale-110 group-hover:rotate-6'} transition-all duration-300`}>
                          <item.icon size={20} />
                        </div>
                        <span className="font-medium transition-all duration-300 group-hover:translate-x-1">{item.name}</span>
                        {active && (
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full animate-slideIn" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content with fade-in animation */}
      <main
        className={`transition-all duration-500 ease-in-out pt-16 min-h-screen ${
          sidebarOpen ? 'lg:ml-64 lg:pt-16' : 'lg:ml-24 lg:pt-16'
        }`}
      >
        <div className="p-6">
          <div className="animate-fadeIn">
            {children || <Outlet />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SidebarLayout;
