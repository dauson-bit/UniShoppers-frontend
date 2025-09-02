import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Products.css';

const ProductCard = ({ product, showBadge }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleProductClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/login');
      return;
    }
    // Allow normal navigation for authenticated users
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    // Add to cart logic will be implemented later
    console.log('Add to cart:', product.id);
  };

  const formatPrice = (price) => {
    return `${price.toLocaleString()} TSh`;
  };

  const getDiscountedPrice = () => {
    if (product.discount_percentage > 0) {
      return product.price * (1 - product.discount_percentage / 100);
    }
    return product.price;
  };

  // Get all product images (primary + additional)
  const getProductImages = () => {
    const images = [];
    if (product.primary_image) {
      images.push(product.primary_image);
    }
    if (product.additional_images && product.additional_images.length > 0) {
      images.push(...product.additional_images);
    }
    return images;
  };

  const productImages = getProductImages();
  const hasMultipleImages = productImages.length > 1;

  const nextImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => 
      prev === productImages.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => 
      prev === 0 ? productImages.length - 1 : prev - 1
    );
  };

  const goToImage = (index, e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex(index);
  };

  return (
    <div className="product-card">
      <Link 
        to={`/product/${product.id}`} 
        className="product-link"
        onClick={handleProductClick}
      >
        <div className="product-image">
          {productImages.length > 0 ? (
            <>
              <img 
                src={productImages[currentImageIndex]} 
                alt={`${product.name} - ${currentImageIndex + 1} of ${productImages.length}`}
                onError={(e) => {
                  e.target.src = '/placeholder-product.png';
                }}
              />
              
              {hasMultipleImages && (
                <>
                  <button className="image-nav prev" onClick={prevImage}>
                    ‹
                  </button>
                  <button className="image-nav next" onClick={nextImage}>
                    ›
                  </button>
                  
                  <div className="image-counter">
                    {currentImageIndex + 1}/{productImages.length}
                  </div>
                  
                  <div className="image-dots">
                    {productImages.map((_, index) => (
                      <button
                        key={index}
                        className={`image-dot ${index === currentImageIndex ? 'active' : ''}`}
                        onClick={(e) => goToImage(index, e)}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="product-placeholder">🏷️</div>
          )}
          
          {showBadge && (
            <div className="product-badge">{showBadge}</div>
          )}
          
          {!product.is_available && (
            <div className="product-overlay">
              <span className="sold-out">Sold Out</span>
            </div>
          )}
        </div>

        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          
          <div className="product-condition">
            <span className="condition-label">Condition:</span>
            <span className="condition-badge">{product.condition}</span>
          </div>
          
          <div className="product-pricing">
            <span className="price-label">Price:</span>
            {product.discount_percentage > 0 ? (
              <>
                <span className="original-price">{formatPrice(product.price)}</span>
                <span className="discounted-price">{formatPrice(getDiscountedPrice())}</span>
              </>
            ) : (
              <span className="current-price">{formatPrice(product.price)}</span>
            )}
          </div>

          <div className="product-meta">
            <div className="seller-info">
              <span className="location-icon">📍</span>
              <span className="meta-value">{product.seller?.university || 'Unknown University'}</span>
            </div>
          </div>
        </div>
      </Link>

      <div className="product-actions">
        <button 
          className="add-to-cart-btn"
          onClick={handleAddToCart}
          disabled={!product.is_available}
        >
          {product.is_available ? '🛒 Add to Cart' : 'Sold Out'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
