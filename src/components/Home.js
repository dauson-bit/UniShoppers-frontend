import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import ProductCard from './products/ProductCard';
import './Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      const [productsData, categoriesData] = await Promise.all([
        apiService.getProducts({ limit: 20 }),
        apiService.getCategories()
      ]);
      setProducts(productsData.results || productsData);
      setCategories(Array.isArray(categoriesData) ? categoriesData : categoriesData.results || []);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const featuredProducts = products.slice(0, 6);
  const discountedProducts = products.filter(p => p.discount_percentage > 0).slice(0, 4);
  const bestSellers = products.filter(p => p.view_count > 10).slice(0, 4);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading UniShoppers...</p>
      </div>
    );
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Your Campus Your Marketplace</h1>
          <p className="hero-subtitle">
            Buy and sell with fellow students in your university community
          </p>
          {user && (
            <p className="hero-welcome">
              Welcome back, {user.first_name}! 
              <span className="university-badge">{user.university}</span>
            </p>
          )}
        </div>
        <div className="hero-image">
          <div className="hero-graphic"></div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="categories-grid">
            {Array.isArray(categories) && categories.slice(0, 6).map(category => (
              <a 
                key={category.id} 
                href={`/products?category=${category.id}`}
                className="category-card"
              >
                <div className="category-icon">🏷️</div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="products-section">
        <div className="container">
          <h2 className="section-title">Featured Products</h2>
          <div className="products-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="section-footer">
            <a href="/products" className="btn btn-outline">View All Products</a>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="products-section">
          <div className="container">
            <h2 className="section-title">Best Sellers</h2>
            <div className="products-grid">
              {bestSellers.map(product => (
                <ProductCard key={product.id} product={product} showBadge="⭐ Popular" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Discounted Products */}
      {discountedProducts.length > 0 && (
        <section className="products-section">
          <div className="container">
            <h2 className="section-title">Special Offers</h2>
            <div className="products-grid">
              {discountedProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  showBadge={`${product.discount_percentage}% OFF`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
};

export default Home;
