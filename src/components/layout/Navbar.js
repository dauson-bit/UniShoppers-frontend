import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Layout.css';

const Navbar = ({ onToggleSidebar, cartItemCount = 0 }) => {
  const navigate = useNavigate();

  const handleCartClick = () => {
    navigate('/cart');
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-left">
            <div className="logo">
              <span className="logo-text">UniShoppers</span>
            </div>
          </div>

          <div className="navbar-right">
            <div className="cart-icon" onClick={handleCartClick}>
              <span className="cart-symbol">🛒</span>
              {cartItemCount > 0 && (
                <span className="cart-badge">{cartItemCount}</span>
              )}
            </div>
            
            <button 
              className="hamburger-btn"
              onClick={onToggleSidebar}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </nav>

    </>
  );
};

export default Navbar;
