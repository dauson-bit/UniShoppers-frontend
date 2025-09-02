import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import './Cart.css';

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    try {
      const cartData = await apiService.getCart();
      setCart(cartData);
    } catch (error) {
      setError('Failed to load cart');
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await apiService.updateCartItem(itemId, newQuantity);
      fetchCart(); // Refresh cart
    } catch (error) {
      setError('Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await apiService.removeFromCart(itemId);
      fetchCart(); // Refresh cart
    } catch (error) {
      setError('Failed to remove item');
    }
  };

  const createOrder = async () => {
    try {
      await apiService.createOrder();
      alert('Order created successfully!');
      fetchCart(); // Refresh cart
    } catch (error) {
      setError('Failed to create order');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="cart-container">
        <div className="auth-required">
          <h2>Please Login</h2>
          <p>You need to be logged in to view your cart.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="cart-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading cart...</p>
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="cart-container">
        <div className="empty-cart">
          <h2>Your Cart is Empty</h2>
          <p>Start shopping to add items to your cart!</p>
          <a href="/products" className="btn btn-primary">Browse Products</a>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <span className="item-count">{cart.items.length} items</span>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="cart-content">
        <div className="cart-items">
          {cart.items.map(item => (
            <div key={item.id} className="cart-item">
              <div className="item-image">
                {item.product.primary_image ? (
                  <img src={item.product.primary_image} alt={item.product.name} />
                ) : (
                  <div className="placeholder">📦</div>
                )}
              </div>

              <div className="item-details">
                <h3 className="item-name">{item.product.name}</h3>
                <p className="item-condition">Condition: {item.product.condition}</p>
                <p className="seller-info">
                  🏫 Seller: {item.product.seller?.university}
                </p>
                <button 
                  className="contact-seller-btn"
                  onClick={() => alert(`Contact: ${item.product.seller?.email || 'No contact info'}`)}
                >
                  Contact Seller
                </button>
              </div>

              <div className="item-quantity">
                <button 
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                  +
                </button>
              </div>

              <div className="item-price">
                <span className="price">${item.product.price}</span>
                <span className="total">${(item.product.price * item.quantity).toFixed(2)}</span>
              </div>

              <button 
                className="remove-btn"
                onClick={() => removeItem(item.id)}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-line">
            <span>Subtotal:</span>
            <span>${cart.total_price}</span>
          </div>
          <div className="summary-line total">
            <span>Total:</span>
            <span>${cart.total_price}</span>
          </div>
          <button 
            className="checkout-btn"
            onClick={createOrder}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
