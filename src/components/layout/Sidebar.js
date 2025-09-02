import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Layout.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { isAuthenticated, user, isSeller, logout } = useAuth();

  const menuItems = [
    { name: 'Home', path: '/', icon: '🏠' },
    { name: 'Products', path: '/products', icon: '📦' },
    { name: 'Categories', path: '/categories', icon: '📂' },
  ];

  const userMenuItems = isAuthenticated ? [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'My Orders', path: '/orders', icon: '📋' },
    { name: 'Cart', path: '/cart', icon: '🛒' },
    ...(isSeller ? [
      { name: 'My Products', path: '/my-products', icon: '📦' },
      { name: 'Add Product', path: '/add-product', icon: '➕' },
      { name: 'Sales', path: '/sales', icon: '💰' }
    ] : []),
    { name: 'Profile', path: '/profile', icon: '👤' },
    { name: 'Settings', path: '/settings', icon: '⚙️' }
  ] : [];

  const handleLinkClick = () => {
    // Close the sidebar when a link is clicked on mobile
    if (window.innerWidth <= 768) {
      onClose();
    }
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Menu</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close menu">×</button>
        </div>

        <div className="sidebar-content">
          <div className="menu-section">
            <h4>Browse</h4>
            <ul className="menu-list">
              {menuItems.map((item, index) => (
                <li key={index}>
                  <Link 
                    to={item.path} 
                    className="menu-item"
                    onClick={handleLinkClick}
                  >
                    <span className="menu-icon">{item.icon}</span>
                    <span className="menu-text">{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {isAuthenticated ? (
            <div className="menu-section">
              <h4>My Account</h4>
              <div className="user-info">
                <span className="user-name">{user?.first_name} {user?.last_name}</span>
                <span className="user-type">{user?.user_type}</span>
                <span className="user-university">{user?.university}</span>
              </div>
              <ul className="menu-list">
                {userMenuItems.map((item, index) => (
                  <li key={index}>
                    <Link 
                      to={item.path} 
                      className="menu-item"
                      onClick={handleLinkClick}
                    >
                      <span className="menu-icon">{item.icon}</span>
                      <span className="menu-text">{item.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="sidebar-footer">
            {isAuthenticated ? (
              <button 
                className="logout-btn-sidebar" 
                onClick={() => {
                  logout();
                  onClose();
                }}
              >
                <span className="menu-icon">🚪</span>
                <span className="menu-text">Logout</span>
              </button>
            ) : (
              <div className="auth-buttons">
                <Link 
                  to="/login" 
                  className="auth-btn-sidebar primary"
                  onClick={handleLinkClick}
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="auth-btn-sidebar secondary"
                  onClick={handleLinkClick}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
