      import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import './Products.css';

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  
  const { user, isSeller } = useAuth();
  const navigate = useNavigate();

  // Redirect if not a seller
  useEffect(() => {
    if (user && !isSeller) {
      navigate('/dashboard');
    }
  }, [user, isSeller, navigate]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      if (!user || !isSeller) return;
      
      setLoading(true);
      try {
        const data = await apiService.getMyProducts(currentPage);
        
        if (data.results) {
          // Paginated response
          setProducts(data.results);
          setTotalPages(Math.ceil(data.count / 10));
          setTotalProducts(data.count);
        } else if (Array.isArray(data)) {
          // Non-paginated response
          setProducts(data);
          setTotalProducts(data.length);
          setTotalPages(1);
        } else {
          setProducts([]);
          setTotalProducts(0);
          setTotalPages(1);
        }
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError('Failed to load products. Please try again.');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [user, isSeller, currentPage]);

  // Filter products based on selected filter
  useEffect(() => {
    let filtered = products;
    
    switch (filter) {
      case 'available':
        filtered = products.filter(product => product.is_available);
        break;
      case 'unavailable':
        filtered = products.filter(product => !product.is_available);
        break;
      default:
        filtered = products;
    }
    
    setFilteredProducts(filtered);
  }, [products, filter]);

  const handleToggleAvailability = async (productId, currentStatus) => {
    try {
      await apiService.updateProduct(productId, { is_available: !currentStatus });
      
      // Update local state
      setProducts(prev => prev.map(product => 
        product.id === productId 
          ? { ...product, is_available: !currentStatus }
          : product
      ));
    } catch (err) {
      console.error('Failed to update product:', err);
      setError('Failed to update product availability.');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await apiService.deleteProduct(productId);
      
      // Remove from local state
      setProducts(prev => prev.filter(product => product.id !== productId));
      setTotalProducts(prev => prev - 1);
    } catch (err) {
      console.error('Failed to delete product:', err);
      setError('Failed to delete product.');
    }
  };

  if (!user || !isSeller) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Access Denied</h2>
          <p>Only sellers can view this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your products...</p>
      </div>
    );
  }

  return (
    <div className="my-products-container">
      <div className="my-products-header">
        <h2>My Products</h2>
        <Link to="/add-product" className="btn btn-primary">
          Add New Product
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="products-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Products ({totalProducts})
        </button>
        <button 
          className={`filter-btn ${filter === 'available' ? 'active' : ''}`}
          onClick={() => setFilter('available')}
        >
          Available ({products.filter(p => p.is_available).length})
        </button>
        <button 
          className={`filter-btn ${filter === 'unavailable' ? 'active' : ''}`}
          onClick={() => setFilter('unavailable')}
        >
          Unavailable ({products.filter(p => !p.is_available).length})
        </button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          <h3>No products found</h3>
          <p>
            {filter === 'all' 
              ? "You haven't added any products yet." 
              : `No ${filter} products found.`
            }
          </p>
          {filter === 'all' && (
            <Link to="/add-product" className="btn btn-primary">
              Add Your First Product
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card seller-product">
                <div className="product-image">
                  {product.images && product.images.length > 0 ? (
                    <img 
                      src={product.images.find(img => img.is_primary)?.image || product.images[0]?.image} 
                      alt={product.name}
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                  
                  <div className="product-badges">
                    {product.is_featured && <span className="badge featured">Featured</span>}
                    {product.is_best_seller && <span className="badge best-seller">Best Seller</span>}
                    {product.is_discount && <span className="badge discount">-{product.discount_percentage}%</span>}
                    {!product.is_available && <span className="badge unavailable">Unavailable</span>}
                  </div>
                </div>
                
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-description">
                    {product.description.length > 100 
                      ? `${product.description.substring(0, 100)}...` 
                      : product.description
                    }
                  </p>
                  
                  <div className="product-details">
                    <div className="price-info">
                      {product.is_discount ? (
                        <>
                          <span className="original-price">KSh {product.price}</span>
                          <span className="discounted-price">KSh {product.discounted_price}</span>
                        </>
                      ) : (
                        <span className="price">KSh {product.price}</span>
                      )}
                    </div>
                    
                    <div className="product-stats">
                      <span className="condition">{product.condition}</span>
                      <span className="views">{product.views_count} views</span>
                      {product.average_rating > 0 && (
                        <span className="rating">★ {product.average_rating.toFixed(1)}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="product-actions">
                    <Link 
                      to={`/product/${product.id}`} 
                      className="btn btn-outline btn-sm"
                    >
                      View
                    </Link>
                    <Link 
                      to={`/edit-product/${product.id}`} 
                      className="btn btn-outline btn-sm"
                    >
                      Edit
                    </Link>
                    <button 
                      className={`btn btn-sm ${product.is_available ? 'btn-warning' : 'btn-success'}`}
                      onClick={() => handleToggleAvailability(product.id, product.is_available)}
                    >
                      {product.is_available ? 'Mark Unavailable' : 'Mark Available'}
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                className="btn btn-outline"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              
              <div className="page-info">
                Page {currentPage} of {totalPages}
              </div>
              
              <button 
                className="btn btn-outline"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyProducts;
