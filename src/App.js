import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Sidebar from './components/layout/Sidebar';
import Home from './components/Home';
import Profile from './components/Profile';
import Login from './components/auth/Login';
import MultiStepRegister from './components/auth/MultiStepRegister';
import AddProduct from './components/products/AddProduct';
import MyProducts from './components/products/MyProducts';
import './App.css';

// Login Page Component
const LoginPage = () => {
  const navigate = useNavigate();
  
  const handleClose = () => {
    navigate('/');
  };
  
  const handleSwitchToRegister = () => {
    navigate('/register');
  };
  
  return (
    <Login 
      onClose={handleClose}
      onSwitchToRegister={handleSwitchToRegister}
    />
  );
};

// Register Page Component
const RegisterPage = () => {
  const navigate = useNavigate();
  
  const handleClose = () => {
    navigate('/');
  };
  
  const handleSwitchToLogin = () => {
    navigate('/login');
  };
  
  return (
    <div className="auth-container">
      <div className="auth-modal">
        <div className="auth-header">
          <h2>Create Account</h2>
          <button className="close-btn" onClick={handleClose}>×</button>
        </div>
        <div className="auth-content">
          <MultiStepRegister />
        </div>
        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <button 
              className="link-btn" 
              onClick={handleSwitchToLogin}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children, requireSeller = false }) => {
  const { user, isSeller } = useAuth();
  const navigate = useNavigate();
  
  React.useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (requireSeller && !isSeller) {
      navigate('/');
    }
  }, [user, isSeller, requireSeller, navigate]);
  
  if (!user || (requireSeller && !isSeller)) {
    return null;
  }
  
  return children;
};

// App Content Component (needs to be inside AuthProvider)
const AppContent = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <Router>
      <div className="App">
        <Navbar onToggleSidebar={toggleSidebar} cartItemCount={0} />
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/videos" element={<div>Videos - Coming Soon</div>} />
            <Route path="/chats" element={<div>Chats - Coming Soon</div>} />
            <Route path="/cart" element={<div>Cart - Coming Soon</div>} />
            <Route path="/product/:id" element={<div>Product Details - Coming Soon</div>} />
            <Route path="/products" element={<div>Products - Coming Soon</div>} />
            <Route path="/categories" element={<div>Categories - Coming Soon</div>} />
            <Route path="/add-product" element={
              <ProtectedRoute requireSeller={true}>
                <AddProduct />
              </ProtectedRoute>
            } />
            <Route path="/my-products" element={
              <ProtectedRoute requireSeller={true}>
                <MyProducts />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        
        <Footer />
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
