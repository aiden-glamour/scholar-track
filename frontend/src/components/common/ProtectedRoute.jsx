import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import LoginModal from './LoginModal';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated()) {
      setShowLogin(true);
    } else {
      setShowLogin(false);
    }
  }, [loading, isAuthenticated]);

  // While the auth context is verifying (e.g. checking stored token), show a spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-emerald-300 border-t-emerald-700 rounded-full animate-spin" />
      </div>
    );
  }

  // If authenticated, render the protected children
  if (isAuthenticated()) {
    return <>{children}</>;
  }

  // Not authenticated: show in-app login modal
  return (
    <>
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">You need to sign in to access this area.</p>
      </div>
    </>
  );
};

export default ProtectedRoute;
