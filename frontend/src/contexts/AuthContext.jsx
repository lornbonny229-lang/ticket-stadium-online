import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Load synchronously from localStorage — no async delay
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('auth_token') || null);
  const [loading, setLoading] = useState(false); // already loaded synchronously

  useEffect(() => {
    // Validate token is still valid in background — don't block UI
    const storedToken = localStorage.getItem('auth_token');
    if (!storedToken) { setLoading(false); }
  }, []);

  const googleLogin = async (credential, profile) => {
    try {
      // Send Google profile to backend to find/create user
      const response = await api.post('/auth/google', {
        credential,
        name:    profile?.name,
        email:   profile?.email,
        picture: profile?.picture,
        sub:     profile?.sub,
      });
      const { token: authToken, user: userData } = response.data.data;
      setToken(authToken);
      setUser(userData);
      localStorage.setItem('auth_token', authToken);
      localStorage.setItem('user', JSON.stringify(userData));
      return { data: response.data, error: null };
    } catch (error) {
      return { data: null, error: error.response?.data?.message || 'Google login failed.' };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: authToken, user: userData } = response.data.data;
      
      setToken(authToken);
      setUser(userData);
      localStorage.setItem('auth_token', authToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      return { data: response.data, error: null };
    } catch (error) {
      return { 
        data: null, 
        error: error.response?.data?.message || 'Login failed. Please try again.' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { token: authToken, user: newUser } = response.data.data;
      
      setToken(authToken);
      setUser(newUser);
      localStorage.setItem('auth_token', authToken);
      localStorage.setItem('user', JSON.stringify(newUser));
      
      return { data: response.data, error: null };
    } catch (error) {
      return { 
        data: null, 
        error: error.response?.data?.message || error.response?.data?.errors || 'Registration failed. Please try again.' 
      };
    }
  };

  const logout = async () => {
    try {
      // Only call API if we have a token
      const token = localStorage.getItem('auth_token');
      if (token) {
        await api.post('/auth/logout');
      }
    } catch (error) {
      // Log error but don't prevent logout
      console.log('Logout API error (non-critical):', error.message);
    } finally {
      // Always clear local state regardless of API call result
      setToken(null);
      setUser(null);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    }
  };

  const getUser = () => {
    return user;
  };

  const updateProfile = async (userData) => {
    try {
      // Support both FormData (with avatar) and plain objects
      const isFormData = userData instanceof FormData;
      // PHP only reads uploaded form data on POST, so send the PUT as a POST.
      if (isFormData) userData.set('_method', 'PUT');
      const response = isFormData
        ? await api.post('/auth/profile', userData, { headers: { 'Content-Type': 'multipart/form-data' } })
        : await api.put('/auth/profile', userData);
      const updatedUser = response.data.data;
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      return { data: response.data, error: null };
    } catch (error) {
      return { 
        data: null, 
        error: error.response?.data?.message || error.response?.data?.errors || 'Profile update failed.' 
      };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    getUser,
    updateProfile,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff',
    googleLogin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
