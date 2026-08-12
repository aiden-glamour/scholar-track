import React, { useState } from "react";
import { Menu, X, GraduationCap } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const Navbar = ({ role, tabs, activeTab, onTabChange, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = {
    admin: [
      { name: "Dashboard", path: "/admin/dashboard" },
      { name: "Export Logs", path: "/admin/export-logs" },
      { name: "Excel Manager", path: "/admin/excel-manager" },
    ],
     staff: [
       { name: "Dashboard", path: "/staff/dashboard" },
       { name: "Scholars", path: "/staff/scholars" },
       { name: "Applications", path: "/staff/applications" },
       { name: "Transmittals", path: "/staff/transmittals" },
       { name: "Billings", path: "/staff/billings" },
       { name: "Certifications", path: "/staff/certifications" },
     ],
    director: [
      { name: "Dashboard", path: "/director/dashboard" },
      { name: "Review", path: "/director/review" },
      { name: "Transmittals", path: "/director/transmittals" },
      { name: "Billings", path: "/director/billings" },
      { name: "Certifications", path: "/director/certifications" },
      { name: "Profile", path: "/director/profile" },
    ],
  };

  const items = navItems[role?.toLowerCase()] || [];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-honeydew/80 border-b border-emerald-100 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="bg-linear-to-r from-emerald-500 to-teal-500 p-2 rounded-xl shadow-md">
              <GraduationCap size={22} className="text-white" />
            </div>
            <span className="text-lg font-bold bg-linear-to-r from-emerald-600 to-teal-600 text-transparent bg-clip-text">
              ScholarTrack
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {/* For route-based navigation */}
            {items.length > 0 &&
              items.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative font-medium text-sm tracking-wide transition-all duration-200 ${
                      active
                        ? "text-emerald-700"
                        : "text-gray-700 hover:text-emerald-600"
                    }`}
                  >
                    {item.name}
                    {active && (
                      <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-linear-to-r from-emerald-400 to-teal-400 rounded-full"></span>
                    )}
                  </Link>
                );
              })}

            {/* For tab-based (Student) navigation */}
            {tabs &&
              tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => onTabChange(tab)}
                  className={`relative font-medium text-sm tracking-wide transition-all duration-200 ${
                    activeTab === tab
                      ? "text-emerald-700 border-b-2 border-emerald-500"
                      : "text-gray-700 hover:text-emerald-600"
                  }`}
                >
                  {tab}
                </button>
              ))}

            {/* Logout */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="ml-6 px-4 py-2 text-sm font-medium text-white bg-linear-to-r from-emerald-500 to-teal-500 rounded-lg hover:opacity-90 transition"
              >
                Logout
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-700 hover:text-emerald-600 transition"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col bg-white/95 backdrop-blur-lg border-t border-emerald-100 shadow-lg">
          {/* Route-based links */}
          {items.length > 0 &&
            items.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "text-emerald-700 bg-emerald-50"
                      : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}

          {/* Tab-based links (Student) */}
          {tabs &&
            tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  onTabChange(tab);
                  setIsOpen(false);
                }}
                className={`text-left px-6 py-3 text-sm font-medium transition-all duration-200 ${
                  activeTab === tab
                    ? "text-emerald-700 bg-emerald-50"
                    : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                {tab}
              </button>
            ))}
            {/* Mobile Logout */}
            {onLogout && (
              <button
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="text-left px-6 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
              >
                Logout
              </button>
            )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
