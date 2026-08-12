import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    // If there is a stored token, set it and keep loading=true until we verify it
    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse user data:', e);
        // Clear invalid stored data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        setLoading(false);
      }
      // keep loading true here — verification effect will turn it false
      return;
    }

    // No stored token -> not authenticated and not loading
    setLoading(false);
  }, []);

  // Verify token is still valid with backend
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        // No token to verify
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await api.get('/me');
        // Token is valid, update user data if needed
        const freshUser = response.data.user;
        setUser(freshUser);
        localStorage.setItem('user', JSON.stringify(freshUser));
      } catch (error) {
        console.error('Token verification failed:', error);
        // Token is invalid, logout
        if (error.response?.status === 401) {
          await logout();
        } else {
          // For other errors, clear token to be safe
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const login = async (userId, pin) => {
    try {
      console.log('Login attempt:', { user_id: userId, pin: pin });
      const response = await api.post('/login', {
        user_id: userId,
        pin: pin
      });

      const { access_token, user: userData } = response.data;

      // Save to state and localStorage
      setToken(access_token);
      setUser(userData);
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));

      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error status:', error.response?.status);
      console.error('Login error response:', error.response?.data);

      const apiData = error.response?.data;
      const validationMessage = apiData?.errors
        ? Object.values(apiData.errors).flat().join(' ')
        : null;

      return {
        success: false,
        error:
          apiData?.message ||
          validationMessage ||
          'Login failed. Check your Student ID and PIN.',
      };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/logout');
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear state and localStorage regardless of API success
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Ensure loading is false so UI can react
      setLoading(false);
    }
  };

  const isAuthenticated = () => {
    return !!token && !!user;
  };

  const hasRole = (roles) => {
    if (!user) return false;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
