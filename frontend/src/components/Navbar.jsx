// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { ArrowRight, Menu, X, UserPlus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = ({ onLoginClick, onRegisterClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMenuOpen]);

  const navLinks = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How It Works" },
    { href: "#about", label: "About" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#F0FFF0]/80 backdrop-blur-xl shadow-lg shadow-emerald-900/5 py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-12 xl:px-16">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5 group">
            <img
              src="/minsu-logo.jpg"
              alt="MinSU Logo"
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-200"
            />
            <span className="text-xl font-extrabold tracking-tight text-gray-900">
              Scholar<span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">Track</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative px-4 py-2 text-sm font-medium text-gray-600 hover:text-emerald-700 transition-colors group"
              >
                {link.label}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-emerald-500 rounded-full group-hover:w-2/3 transition-all duration-300" />
              </a>
            ))}
          </nav>

          {/* Desktop Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={onRegisterClick}
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 px-5 py-2.5 rounded-full border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 hover:border-emerald-300 transition-all duration-200"
            >
              <UserPlus size={16} />
              Register
            </button>
            <button
              onClick={onLoginClick}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-full bg-linear-to-r from-emerald-600 to-teal-600 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              Sign In
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <motion.button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            whileTap={{ scale: 0.9 }}
            className="lg:hidden relative z-50 p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <AnimatePresence mode="wait">
              {isMenuOpen ? (
                <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <X size={24} />
                </motion.div>
              ) : (
                <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Menu size={24} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setIsMenuOpen(false)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 w-[min(85vw,360px)] bg-[#F0FFF0]/95 backdrop-blur-xl shadow-2xl z-50 flex flex-col"
            >
              {/* Mobile menu header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <img
                    src="/minsu-logo.jpg"
                    alt="MinSU Logo"
                    className="h-9 w-9 rounded-full object-contain"
                  />
                  <span className="font-bold text-gray-900">ScholarTrack</span>
                </div>
              </div>

              {/* Nav links */}
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {navLinks.map((link, i) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    initial={{ x: 40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-medium text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-all"
                  >
                    {link.label}
                  </motion.a>
                ))}
              </nav>

              {/* Bottom actions */}
              <div className="px-6 pb-8 pt-4 border-t border-gray-100 space-y-3">
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  onClick={() => { onRegisterClick(); setIsMenuOpen(false); }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-emerald-700 border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-all"
                >
                  <UserPlus size={18} />
                  Create Account
                </motion.button>
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  onClick={() => { onLoginClick(); setIsMenuOpen(false); }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white bg-linear-to-r from-emerald-600 to-teal-600 shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all"
                >
                  Sign In
                  <ArrowRight size={18} />
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
