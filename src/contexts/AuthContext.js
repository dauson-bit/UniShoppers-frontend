import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalType, setAuthModalType] = useState('login'); // 'login' or 'register'

  // Fetch user profile when token changes
  const fetchUserProfile = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const userData = await apiService.getProfile();
      setUser(userData);
      setError(null);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError(err.message || 'Failed to load user profile');
      // Clear invalid token
      setToken(null);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await apiService.login(username, password);
      
      // Assuming the API returns { token, user } on successful login
      if (data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please check your credentials.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    
    try {
      // Remove confirmPassword before sending to the API
      const { confirmPassword, ...registrationData } = userData;
      
      const data = await apiService.register(registrationData);
      
      // Assuming the API returns { token, user } on successful registration
      if (data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        throw new Error('Registration successful but no user data received');
      }
    } catch (err) {
      let errorMessage = 'Registration failed. Please try again.';
      
      // Handle validation errors from the API
      if (err.response) {
        const apiError = await err.response.json();
        errorMessage = apiError.detail || 
                      (apiError.email && apiError.email[0]) ||
                      (apiError.username && apiError.username[0]) ||
                      errorMessage;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Call the API to invalidate the token
    apiService.logout().catch(console.error);
    
    // Clear local auth state
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  // Expose validation methods
  const validateEmail = async (email) => {
    try {
      const response = await apiService.validateEmail(email);
      return { available: response.available, message: response.message };
    } catch (err) {
      console.error('Email validation error:', err);
      return { available: false, message: err.message || 'Failed to validate email' };
    }
  };

  const validateUsername = async (username) => {
    try {
      const response = await apiService.validateUsername(username);
      return { available: response.available, message: response.message };
    } catch (err) {
      console.error('Username validation error:', err);
      return { available: false, message: err.message || 'Failed to validate username' };
    }
  };

  // Show authentication modal
  const showLogin = () => {
    setAuthModalType('login');
    setShowAuthModal(true);
  };

  const showRegister = () => {
    setAuthModalType('register');
    setShowAuthModal(true);
  };

  const hideAuthModal = () => {
    setShowAuthModal(false);
    setError(null);
  };

  const switchToRegister = () => {
    setAuthModalType('register');
  };

  const switchToLogin = () => {
    setAuthModalType('login');
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    validateEmail,
    validateUsername,
    showAuthModal,
    authModalType,
    showLogin,
    showRegister,
    hideAuthModal,
    switchToRegister,
    switchToLogin,
    isAuthenticated: !!token,
    isSeller: user?.user_type === 'seller',
    isBuyer: user?.user_type === 'buyer' || !user?.user_type, // Default to buyer if user_type not set
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
