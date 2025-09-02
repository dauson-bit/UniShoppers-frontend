import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = ({ children, requireSeller = false }) => {
  const { isAuthenticated, isSeller, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="auth-required">
        <h2>Authentication Required</h2>
        <p>Please log in to access this page.</p>
      </div>
    );
  }

  if (requireSeller && !isSeller) {
    return (
      <div className="seller-required">
        <h2>Seller Access Required</h2>
        <p>This page is only available to sellers.</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
