// src/components/common/RegisterModal.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, Hash, Lock, CheckCircle, AlertCircle } from "lucide-react";
import api from "../../api/axios";

const RegisterModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    school_id: "",
    section: "",
    program: "",
    pin: "",
    confirmPin: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.school_id.trim()) {
      newErrors.school_id = "School ID is required";
    }

    if (!formData.section.trim()) {
      newErrors.section = "Section is required";
    }

    if (!formData.program.trim()) {
      newErrors.program = "Program is required";
    }

    if (!formData.pin) {
      newErrors.pin = "PIN is required";
    } else if (formData.pin.length !== 4 || !/^\d{4}$/.test(formData.pin)) {
      newErrors.pin = "PIN must be exactly 4 digits";
    }

    if (!formData.confirmPin) {
      newErrors.confirmPin = "Please confirm your PIN";
    } else if (formData.pin !== formData.confirmPin) {
      newErrors.confirmPin = "PINs do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});
    setSuccessMessage("");

    try {
      await api.post("/register", {
        user_id: formData.school_id,
        name: formData.name,
        email: formData.email,
        section: formData.section,
        program: formData.program,
        pin: formData.pin,
        role: "student",
      });

      setSuccessMessage("Registration successful! You can now login.");
      
      setFormData({
        name: "",
        email: "",
        school_id: "",
        section: "",
        program: "",
        pin: "",
        confirmPin: "",
      });

      setTimeout(() => {
        setSuccessMessage("");
        onClose();
      }, 2000);

    } catch (error) {
      if (error.response?.data?.errors) {
        const serverErrors = {};
        Object.keys(error.response.data.errors).forEach(key => {
          if (key === "user_id") {
            serverErrors.school_id = error.response.data.errors[key][0];
          } else {
            serverErrors[key] = error.response.data.errors[key][0];
          }
        });
        setErrors(serverErrors);
      } else {
        setErrors({ general: error.response?.data?.message || "Registration failed. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      email: "",
      school_id: "",
      section: "",
      program: "",
      pin: "",
      confirmPin: "",
    });
    setErrors({});
    setSuccessMessage("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
            >
              {/* Header */}
              <div className="bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <User className="text-white" size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Create Your Account</h2>
                    <p className="text-emerald-100 text-sm">Join ScholarTrack at MinSU</p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
                {/* Success Message */}
                {successMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3"
                  >
                    <CheckCircle className="text-emerald-600 shrink-0" size={20} />
                    <p className="text-emerald-700 text-sm">{successMessage}</p>
                  </motion.div>
                )}

                {/* General Error */}
                {errors.general && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3"
                  >
                    <AlertCircle className="text-red-600 shrink-0" size={20} />
                    <p className="text-red-700 text-sm">{errors.general}</p>
                  </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Two Column Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left Column */}
                    <div className="space-y-5">
                      {/* Full Name */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.name
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="Juan Dela Cruz"
                          />
                        </div>
                        {errors.name && (
                          <p className="text-red-600 text-xs mt-1">{errors.name}</p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.email
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="your.email@minsu.edu.ph"
                          />
                        </div>
                        {errors.email && (
                          <p className="text-red-600 text-xs mt-1">{errors.email}</p>
                        )}
                      </div>

                      {/* School ID */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          School ID <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="text"
                            name="school_id"
                            value={formData.school_id}
                            onChange={handleChange}
                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.school_id
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="2024-12345"
                          />
                        </div>
                        {errors.school_id && (
                          <p className="text-red-600 text-xs mt-1">{errors.school_id}</p>
                        )}
                        <p className="text-gray-500 text-xs mt-1">This will be your login username</p>
                      </div>

                      {/* Section */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Section <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="section"
                            value={formData.section}
                            onChange={handleChange}
                            className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.section
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="e.g., BSIT 3-A"
                          />
                        </div>
                        {errors.section && (
                          <p className="text-red-600 text-xs mt-1">{errors.section}</p>
                        )}
                      </div>

                      {/* Program */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Program <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="program"
                            value={formData.program}
                            onChange={handleChange}
                            className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.program
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="e.g., Bachelor of Science in Information Technology"
                          />
                        </div>
                        {errors.program && (
                          <p className="text-red-600 text-xs mt-1">{errors.program}</p>
                        )}
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-5">
                      {/* PIN */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          4-Digit PIN <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="password"
                            name="pin"
                            value={formData.pin}
                            onChange={handleChange}
                            maxLength={4}
                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.pin
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="••••"
                          />
                        </div>
                        {errors.pin && (
                          <p className="text-red-600 text-xs mt-1">{errors.pin}</p>
                        )}
                        <p className="text-gray-500 text-xs mt-1">Create a 4-digit PIN for login</p>
                      </div>

                      {/* Confirm PIN */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Confirm PIN <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="password"
                            name="confirmPin"
                            value={formData.confirmPin}
                            onChange={handleChange}
                            maxLength={4}
                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              errors.confirmPin
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-emerald-500 focus:border-emerald-500"
                            }`}
                            placeholder="••••"
                          />
                        </div>
                        {errors.confirmPin && (
                          <p className="text-red-600 text-xs mt-1">{errors.confirmPin}</p>
                        )}
                      </div>

                      {/* Info Box */}
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                        <h4 className="font-semibold text-emerald-900 text-sm mb-2">Quick Tips</h4>
                        <ul className="text-xs text-emerald-700 space-y-1">
                          <li>• Use your official MinSU school ID</li>
                          <li>• Use your MinSU email if available</li>
                          <li>• Remember your PIN for login</li>
                          <li>• All fields marked with * are required</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-center gap-3 pt-4 border-t">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className={`flex-1 py-2.5 rounded-lg font-semibold text-white transition-all ${
                        isLoading
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                      }`}
                    >
                      {isLoading ? "Creating Account..." : "Register"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default RegisterModal;
