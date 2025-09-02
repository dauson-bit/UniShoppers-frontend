import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import './Auth.css';

const MultiStepRegister = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    user_type: 'buyer',
    region: '',
    university: ''
  });
  
  const [regions, setRegions] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [validationErrors, setValidationErrors] = useState({});
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // Fetch regions on component mount
  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const data = await apiService.getRegions();
        // Ensure data is an array
        setRegions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to fetch regions:', error);
        setError('Failed to load regions. Please check your connection and try again.');
      }
    };
    
    fetchRegions();
  }, []);

  // Fetch universities when region changes
  useEffect(() => {
    const fetchUniversities = async () => {
      if (formData.region) {
        try {
          const data = await apiService.getUniversities(formData.region);
          // Ensure data is an array
          setUniversities(Array.isArray(data) ? data : []);
        } catch (error) {
          console.error('Failed to fetch universities:', error);
          setError('Failed to load universities. Please try again.');
        }
      } else {
        setUniversities([]);
      }
    };

    fetchUniversities();
  }, [formData.region]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear validation errors when user types
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep = async (currentStep) => {
    const errors = {};
    
    switch (currentStep) {
      case 1: // University step
        if (!formData.region) errors.region = 'Please select a region';
        if (!formData.university) errors.university = 'Please select a university';
        break;
        
      case 2: // Account step
        if (!formData.email) errors.email = 'Email is required';
        if (!formData.username) errors.username = 'Username is required';
        
        if (!formData.password) {
          errors.password = 'Password is required';
        } else if (formData.password.length < 8) {
          errors.password = 'Password must be at least 8 characters long';
        }
        
        if (!formData.confirmPassword) {
          errors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
          errors.confirmPassword = 'Passwords do not match';
        }
        break;
        
      case 3: // Profile step
        if (!formData.first_name?.trim()) errors.first_name = 'First name is required';
        if (!formData.last_name?.trim()) errors.last_name = 'Last name is required';
        
        if (!formData.phone_number?.trim()) {
          errors.phone_number = 'Phone number is required';
        } else if (!/^\+?[0-9\s-]{10,}$/.test(formData.phone_number)) {
          errors.phone_number = 'Please enter a valid phone number';
        }
        break;
        
      default:
        break;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = async (e) => {
    e.preventDefault();
    const isValid = await validateStep(step);
    
    if (isValid) {
      setError('');
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Prepare the data for submission
      const { confirmPassword, ...submitData } = formData;
      
      // Call the register function from AuthContext
      const result = await register(submitData);
      
      if (result.success) {
        // Redirect to dashboard or home page after successful registration
        navigate('/dashboard');
      } else {
        setError(result.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during registration. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Render progress indicator
  const renderProgress = () => (
    <div className="progress-steps">
      {[1, 2, 3].map((stepNum) => (
        <div 
          key={stepNum} 
          className={`step ${step === stepNum ? 'active' : step > stepNum ? 'completed' : ''}`}
        >
          <div className="step-number">{stepNum}</div>
          <div className="step-label">
            {stepNum === 1 ? 'University' : stepNum === 2 ? 'Account' : 'Profile'}
          </div>
        </div>
      ))}
    </div>
  );

  // Render step 1: University Information
  const renderStep1 = () => (
    <>
      <h2>Your University</h2>
      <p className="form-subtitle">Select your university to connect with campus buyers and sellers</p>
      
      <div className="form-group">
        <label htmlFor="region">Region *</label>
        <select
          id="region"
          name="region"
          value={formData.region}
          onChange={handleChange}
          className={validationErrors.region ? 'error' : ''}
          required
        >
          <option value="">Select a region</option>
          {regions.map(region => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
        {validationErrors.region && (
          <span className="error-message">{validationErrors.region}</span>
        )}
      </div>
      
      {formData.region && (
        <div className="form-group">
          <label htmlFor="university">University *</label>
          <select
            id="university"
            name="university"
            value={formData.university}
            onChange={handleChange}
            className={validationErrors.university ? 'error' : ''}
            disabled={!formData.region}
            required
          >
            <option value="">Select a university</option>
            {universities.map(university => (
              <option key={university} value={university}>
                {university}
              </option>
            ))}
          </select>
          {validationErrors.university && (
            <span className="error-message">{validationErrors.university}</span>
          )}
        </div>
      )}
      
      <div className="form-actions">
        <button type="button" onClick={handleNext} className="btn btn-primary">
          Continue
        </button>
      </div>
      
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </>
  );

  // Render step 2: Account Information
  const renderStep2 = () => (
    <>
      <h2>Create Your Account</h2>
      <p className="form-subtitle">Enter your account details to get started</p>
      
      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={validationErrors.email ? 'error' : ''}
          required
          placeholder="Enter your email"
        />
        {validationErrors.email && (
          <span className="error-message">{validationErrors.email}</span>
        )}
      </div>
      
      <div className="form-group">
        <label htmlFor="username">Username *</label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          className={validationErrors.username ? 'error' : ''}
          required
          placeholder="Choose a username"
        />
        {validationErrors.username && (
          <span className="error-message">{validationErrors.username}</span>
        )}
      </div>
      
      <div className="form-group">
        <label htmlFor="password">Password *</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className={validationErrors.password ? 'error' : ''}
          required
          placeholder="Create a password"
        />
        {validationErrors.password && (
          <span className="error-message">{validationErrors.password}</span>
        )}
      </div>
      
      <div className="form-group">
        <label htmlFor="confirmPassword">Confirm Password *</label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          className={validationErrors.confirmPassword ? 'error' : ''}
          required
          placeholder="Confirm your password"
        />
        {validationErrors.confirmPassword && (
          <span className="error-message">{validationErrors.confirmPassword}</span>
        )}
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={handleBack} className="btn btn-outline">
          Back
        </button>
        <button type="button" onClick={handleNext} className="btn btn-primary">
          Continue
        </button>
      </div>
    </>
  );

  // Render step 3: Personal Information
  const renderStep3 = () => (
    <>
      <h2>Tell Us About Yourself</h2>
      <p className="form-subtitle">We'd like to know you better</p>
      
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="first_name">First Name *</label>
          <input
            type="text"
            id="first_name"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className={validationErrors.first_name ? 'error' : ''}
            required
            placeholder="Your first name"
          />
          {validationErrors.first_name && (
            <span className="error-message">{validationErrors.first_name}</span>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="last_name">Last Name *</label>
          <input
            type="text"
            id="last_name"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className={validationErrors.last_name ? 'error' : ''}
            required
            placeholder="Your last name"
          />
          {validationErrors.last_name && (
            <span className="error-message">{validationErrors.last_name}</span>
          )}
        </div>
      </div>
      
      <div className="form-group">
        <label htmlFor="phone_number">Phone Number *</label>
        <input
          type="tel"
          id="phone_number"
          name="phone_number"
          value={formData.phone_number}
          onChange={handleChange}
          className={validationErrors.phone_number ? 'error' : ''}
          required
          placeholder="Enter your phone number"
        />
        {validationErrors.phone_number && (
          <span className="error-message">{validationErrors.phone_number}</span>
        )}
      </div>
      
      <div className="form-group">
        <label>Account Type *</label>
        <div className="radio-group">
          <label className="radio-label">
            <input
              type="radio"
              name="user_type"
              value="buyer"
              checked={formData.user_type === 'buyer'}
              onChange={handleChange}
            />
            <span>Buyer</span>
          </label>
          <label className="radio-label">
            <input
              type="radio"
              name="user_type"
              value="seller"
              checked={formData.user_type === 'seller'}
              onChange={handleChange}
            />
            <span>Seller</span>
          </label>
        </div>
      </div>
      
      <div className="form-actions">
        <button type="button" onClick={handleBack} className="btn btn-outline">
          Back
        </button>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </div>
      
      <div className="terms-text">
        By creating an account, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.
      </div>
    </>
  );

  return (
    <div className="auth-container">
      <div className="auth-card">
        {renderProgress()}
        
        {error && <div className="alert alert-error">{error}</div>}
        
        <form onSubmit={step === 3 ? handleSubmit : handleNext}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </form>
      </div>
    </div>
  );
};

export default MultiStepRegister;
