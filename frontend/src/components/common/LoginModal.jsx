import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";

export default function LoginModal({ isOpen, onClose }) {
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await login(studentId, pin);
      
      if (result.success) {
        const user = result.user;
        
        // Redirect by role
        if (user.role === "student") navigate("/student/dashboard");
        else if (user.role === "staff") navigate("/staff/dashboard");
        else if (user.role === "director") navigate("/director/dashboard");
        else if (user.role === "admin") navigate("/admin/dashboard");
        else if (user.role === "accounting") navigate("/accounting/dashboard");

        onClose();
      } else {
        setError(result.error || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      console.error("Login failed:", err);
      setError("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputsRef = useRef([]);

  // Handle single input change (also supports multi-digit paste)
  const handlePinInputChange = (e, idx) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) return;

    // Build new pin array
    const pinArr = pin.split("");
    for (let i = 0; i < raw.length && idx + i < 4; i++) {
      pinArr[idx + i] = raw[i];
    }

    const newPin = pinArr.join("").slice(0, 4);
    setPin(newPin);

    // Move focus to the next empty input (or to the last filled)
    const nextIndex = Math.min(3, idx + raw.length);
    let focusIndex = null;
    for (let i = idx + 1; i <= nextIndex; i++) {
      if (!newPin[i]) { focusIndex = i; break; }
    }
    if (focusIndex === null) focusIndex = Math.min(nextIndex + 1, 3);
    // If computed index is out of bounds, clamp
    focusIndex = Math.max(0, Math.min(3, focusIndex));
    inputsRef.current[focusIndex]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    const key = e.key;
    if (key === "Backspace") {
      e.preventDefault();
      const pinArr = pin.split("");
      if (pinArr[idx]) {
        // delete this digit
        pinArr[idx] = "";
        setPin(pinArr.join(""));
        inputsRef.current[idx]?.focus();
      } else {
        // move to previous and clear
        const prev = Math.max(0, idx - 1);
        pinArr[prev] = "";
        setPin(pinArr.join(""));
        inputsRef.current[prev]?.focus();
      }
    } else if (key === "ArrowLeft") {
      e.preventDefault();
      const prev = Math.max(0, idx - 1);
      inputsRef.current[prev]?.focus();
    } else if (key === "ArrowRight") {
      e.preventDefault();
      const next = Math.min(3, idx + 1);
      inputsRef.current[next]?.focus();
    }
  };

  const handlePaste = (e, idx) => {
    e.preventDefault();
    const paste = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
    if (!paste) return;
    const pinArr = pin.split("");
    for (let i = 0; i < paste.length && idx + i < 4; i++) {
      pinArr[idx + i] = paste[i];
    }
    const newPin = pinArr.join("").slice(0, 4);
    setPin(newPin);
    const focusIndex = Math.min(3, idx + paste.length - 1);
    inputsRef.current[focusIndex]?.focus();
  };

  // Ensure pin state length never exceeds 4
  useEffect(() => {
    if (pin.length > 4) setPin(pin.slice(0, 4));
  }, [pin]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Background Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, backdropFilter: "blur(5px)" }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 z-40"
          ></motion.div>

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 flex items-center justify-center z-50"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-[90%] max-w-md p-8 border border-emerald-100">
              <h2 className="text-2xl font-extrabold text-emerald-800 text-center mb-2">
                Welcome Back 🎓
              </h2>
              <p className="text-gray-600 text-center text-sm mb-6">
                Sign in to your ScholarTrack account
              </p>

              <form onSubmit={handleLogin} className="space-y-6">
                {/* User ID / Student ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Student ID / Account Number
                  </label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. MBC002345-003456"
                    className="w-full px-4 py-2 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Students: Use your Student ID | Staff: Use your Account Number
                  </p>
                </div>

                {/* PIN Input - modern design */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    4-Digit PIN
                  </label>
                  <div className="flex justify-between gap-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <input
                        key={i}
                        ref={(el) => (inputsRef.current[i] = el)}
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={pin[i] || ""}
                        onChange={(e) => handlePinInputChange(e, i)}
                        onKeyDown={(e) => handleKeyDown(e, i)}
                        onPaste={(e) => handlePaste(e, i)}
                        aria-label={`PIN digit ${i + 1}`}
                        className="w-12 h-12 text-center text-xl font-bold border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      />
                    ))}
                  </div>
                </div>

                {error && (
                  <p className="text-red-600 text-sm font-medium text-center">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || pin.length !== 4}
                  className={`w-full py-2.5 rounded-lg font-semibold shadow transition ${
                    pin.length === 4
                      ? "bg-emerald-700 text-yellow-100 hover:bg-emerald-800"
                      : "bg-gray-300 text-gray-600 cursor-not-allowed"
                  }`}
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>

              <button
                onClick={onClose}
                className="mt-6 text-sm text-gray-500 hover:text-gray-800 w-full text-center"
              >
                Close
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
