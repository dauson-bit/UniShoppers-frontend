  import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import './Products.css';

const AddProduct = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    condition: 'new',
    category: '',
    is_available: true,
    is_featured: false,
    is_best_seller: false,
    is_discount: false,
    discount_percentage: 0
  });
  
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  
  const { user, isSeller } = useAuth();
  const navigate = useNavigate();

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await apiService.getCategories();
        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setError('Failed to load categories. Please try again.');
      }
    };
    
    fetchCategories();
  }, []);

  // Redirect if not a seller
  useEffect(() => {
    if (user && !isSeller) {
      navigate('/dashboard');
    }
  }, [user, isSeller, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear validation errors when user types
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(prev => [...prev, ...files]);
  };

  const handleVideoChange = (e) => {
    const files = Array.from(e.target.files);
    setVideos(prev => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.price || formData.price <= 0) errors.price = 'Valid price is required';
    if (!formData.category) errors.category = 'Category is required';
    if (formData.is_discount && (formData.discount_percentage < 0 || formData.discount_percentage > 100)) {
      errors.discount_percentage = 'Discount percentage must be between 0 and 100';
    }
    if (images.length === 0) errors.images = 'At least one product image is required';
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');
    
    try {
      // Prepare the data for submission
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        discount_percentage: parseInt(formData.discount_percentage) || 0,
        category: parseInt(formData.category)
      };
      
      // Add files to the data
      if (images.length > 0) {
        productData.primary_image = images[0]; // First image as primary
        if (images.length > 1) {
          productData.additional_images = images.slice(1); // Rest as additional
        }
      }
      
      if (videos.length > 0) {
        productData.videos = videos;
      }
      
      console.log('Submitting product data:', productData);
      const result = await apiService.createProduct(productData);
      
      if (result) {
        navigate('/my-products');
      }
    } catch (err) {
      console.error('Product creation error:', err);
      setError(err.message || 'Failed to create product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !isSeller) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Access Denied</h2>
          <p>Only sellers can add products.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="add-product-container">
      <div className="add-product-card">
        <div className="add-product-header">
          <h2>Add New Product</h2>
          <p>Fill in the details to list your product</p>
        </div>
        
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="add-product-form">
          {/* Basic Information */}
          <div className="form-section">
            <h3>Basic Information</h3>
            
            <div className="form-group">
              <label htmlFor="name">Product Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={validationErrors.name ? 'error' : ''}
                required
                placeholder="Enter product name"
              />
              {validationErrors.name && (
                <span className="error-message">{validationErrors.name}</span>
              )}
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={validationErrors.description ? 'error' : ''}
                required
                placeholder="Describe your product in detail"
                rows="4"
              />
              {validationErrors.description && (
                <span className="error-message">{validationErrors.description}</span>
              )}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Price (KSh) *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className={validationErrors.price ? 'error' : ''}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
                {validationErrors.price && (
                  <span className="error-message">{validationErrors.price}</span>
                )}
              </div>
              
              <div className="form-group">
                <label htmlFor="condition">Condition *</label>
                <select
                  id="condition"
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  required
                >
                  <option value="new">New</option>
                  <option value="used">Used</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={validationErrors.category ? 'error' : ''}
                required
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {validationErrors.category && (
                <span className="error-message">{validationErrors.category}</span>
              )}
            </div>
          </div>
          
          {/* Discount Settings */}
          <div className="form-section">
            <h3>Discount Settings</h3>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_discount"
                  checked={formData.is_discount}
                  onChange={handleChange}
                />
                <span>This product is on discount</span>
              </label>
            </div>
            
            {formData.is_discount && (
              <div className="form-group">
                <label htmlFor="discount_percentage">Discount Percentage</label>
                <input
                  type="number"
                  id="discount_percentage"
                  name="discount_percentage"
                  value={formData.discount_percentage}
                  onChange={handleChange}
                  className={validationErrors.discount_percentage ? 'error' : ''}
                  min="0"
                  max="100"
                  placeholder="0"
                />
                {validationErrors.discount_percentage && (
                  <span className="error-message">{validationErrors.discount_percentage}</span>
                )}
              </div>
            )}
          </div>
          
          {/* Product Images */}
          <div className="form-section">
            <h3>Product Images *</h3>
            
            <div className="form-group">
              <label htmlFor="images">Upload Images</label>
              <input
                type="file"
                id="images"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className={validationErrors.images ? 'error' : ''}
              />
              <small>First image will be used as the primary image</small>
              {validationErrors.images && (
                <span className="error-message">{validationErrors.images}</span>
              )}
            </div>
            
            {images.length > 0 && (
              <div className="file-preview">
                <h4>Selected Images:</h4>
                {images.map((image, index) => (
                  <div key={index} className="file-item">
                    <span>{image.name} {index === 0 && '(Primary)'}</span>
                    <button type="button" onClick={() => removeImage(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Product Videos */}
          <div className="form-section">
            <h3>Product Videos (Optional)</h3>
            
            <div className="form-group">
              <label htmlFor="videos">Upload Videos</label>
              <input
                type="file"
                id="videos"
                accept="video/*"
                multiple
                onChange={handleVideoChange}
              />
              <small>Upload videos to showcase your product</small>
            </div>
            
            {videos.length > 0 && (
              <div className="file-preview">
                <h4>Selected Videos:</h4>
                {videos.map((video, index) => (
                  <div key={index} className="file-item">
                    <span>{video.name}</span>
                    <button type="button" onClick={() => removeVideo(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Product Settings */}
          <div className="form-section">
            <h3>Product Settings</h3>
            
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={formData.is_available}
                  onChange={handleChange}
                />
                <span>Product is available for sale</span>
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                />
                <span>Feature this product</span>
              </label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_best_seller"
                  checked={formData.is_best_seller}
                  onChange={handleChange}
                />
                <span>Mark as best seller</span>
              </label>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-outline"
              onClick={() => navigate('/my-products')}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating Product...' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
