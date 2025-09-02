import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Layout.css';

const Footer = () => {
  const { isAuthenticated, showLogin } = useAuth();

  const handleProfileClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      showLogin();
    }
  };

  const footerItems = [
    { name: 'Home', icon: '🏠', path: '/' },
    { name: 'Videos', icon: '📹', path: '/videos' },
    { name: 'Chats', icon: '💬', path: '/chats' },
    { name: 'Profile', icon: '👤', path: '/profile', onClick: handleProfileClick }
  ];

  return (
    <footer className="footer">
      <div className="footer-container">
        {footerItems.map((item, index) => (
          <Link 
            key={index}
            to={item.path}
            className="footer-item"
            onClick={item.onClick}
          >
            <span className="footer-icon">{item.icon}</span>
            <span className="footer-text">{item.name}</span>
          </Link>
        ))}
      </div>
    </footer>
  );
};

export default Footer;
