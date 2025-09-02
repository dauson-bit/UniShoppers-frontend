// API service layer for UniShoppers
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Token ${token}` } : {};
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      // For 204 No Content responses
      if (response.status === 204) {
        return { success: true };
      }
      
      const data = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        throw new Error(data.detail || data.message || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // ========== AUTHENTICATION ==========
  async login(username, password) {
    return this.request('/users/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async logout() {
    // Clear the token from localStorage
    localStorage.removeItem('token');
    return this.request('/users/logout/', { method: 'POST' });
  }

  // ========== REGISTRATION ==========
  async getRegions() {
    return this.request('/users/regions/');
  }

  async getUniversities(regionId) {
    return this.request(`/users/regions/${regionId}/universities/`);
  }

  async validateEmail(email) {
    return this.request('/users/validate-email/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async validateUsername(username) {
    return this.request('/users/validate-username/', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  }

  async register(userData) {
    return this.request('/users/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // ========== USER PROFILE ==========
  async getProfile() {
    return this.request('/users/profile/');
  }

  async updateProfile(profileData) {
    return this.request('/users/profile/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async uploadProfilePicture(formData) {
    return this.request('/users/profile/picture/', {
      method: 'POST',
      headers: {},
      body: formData,
    });
  }

  async updateTheme(themeMode) {
    return this.request('/users/profile/theme/', {
      method: 'PUT',
      body: JSON.stringify({ theme_mode: themeMode }),
    });
  }

  // ========== PRODUCTS ==========
  async getCategories() {
    return this.request('/products/categories/');
  }

  async getProducts(params = {}) {
    const queryParams = new URLSearchParams();
    
    // Add common query parameters
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.offset) queryParams.append('offset', params.offset);
    if (params.category) queryParams.append('category', params.category);
    if (params.search) queryParams.append('search', params.search);
    if (params.ordering) queryParams.append('ordering', params.ordering);
    if (params.condition) queryParams.append('condition', params.condition);
    if (params.min_price) queryParams.append('min_price', params.min_price);
    if (params.max_price) queryParams.append('max_price', params.max_price);
    
    const queryString = queryParams.toString();
    const endpoint = queryString ? `/products/?${queryString}` : '/products/';
    
    return this.request(endpoint);
  }

  async getProduct(productId) {
    return this.request(`/products/${productId}/`);
  }

  async validateProductStep(step, data) {
    return this.request('/products/validate-step/', {
      method: 'POST',
      body: JSON.stringify({ step, ...data }),
    });
  }

  async createProduct(productData) {
    const formData = new FormData();
    
    // Append all product data to formData
    Object.entries(productData).forEach(([key, value]) => {
      if (key === 'primary_image') {
        // Handle primary image
        if (value) {
          formData.append('primary_image', value);
        }
      } else if (key === 'additional_images') {
        // Handle additional images
        if (Array.isArray(value)) {
          value.forEach(file => formData.append('additional_images', file));
        }
      } else if (key === 'videos') {
        // Handle videos
        if (Array.isArray(value)) {
          value.forEach(file => formData.append('videos', file));
        }
      } else if (value !== null && value !== undefined) {
        formData.append(key, value);
      }
    });

    return this.request('/products/create/', {
      method: 'POST',
      headers: {},
      body: formData,
    });
  }

  async getMyProducts(page = 1, limit = 20) {
    const queryParams = new URLSearchParams();
    queryParams.append('page', page);
    queryParams.append('limit', limit);
    
    return this.request(`/products/my-products/?${queryParams.toString()}`);
  }

  async updateProduct(productId, productData) {
    return this.request(`/products/${productId}/manage/`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(productId) {
    return this.request(`/products/${productId}/manage/`, {
      method: 'DELETE',
    });
  }

  // ========== PRODUCT IMAGES ==========
  async addProductImages(productId, images) {
    const formData = new FormData();
    images.forEach(image => {
      formData.append('images', image);
    });

    return this.request(`/products/${productId}/images/`, {
      method: 'POST',
      headers: {},
      body: formData,
    });
  }

  async deleteProductImage(productId, imageId) {
    return this.request(`/products/${productId}/images/${imageId}/`, {
      method: 'DELETE',
    });
  }

  async setPrimaryImage(productId, imageId) {
    return this.request(`/products/${productId}/images/${imageId}/primary/`, {
      method: 'PUT',
    });
  }

  // ========== CART ==========
  async getCart() {
    return this.request('/orders/cart/');
  }

  async addToCart(productId, quantity = 1) {
    return this.request('/orders/cart/items/', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    });
  }

  async updateCartItem(itemId, quantity) {
    return this.request(`/orders/cart/items/${itemId}/`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(itemId) {
    return this.request(`/orders/cart/items/${itemId}/`, {
      method: 'DELETE',
    });
  }

  // ========== ORDERS ==========
  async createOrder() {
    return this.request('/orders/create/', {
      method: 'POST',
    });
  }

  async getMyOrders() {
    return this.request('/orders/my-orders/');
  }

  async getMySales() {
    return this.request('/orders/my-sales/');
  }

  // ========== DISPUTES ==========
  async createDispute(orderItemId, reason, description) {
    return this.request('/orders/disputes/', {
      method: 'POST',
      body: JSON.stringify({
        order_item: orderItemId,
        reason,
        description,
      }),
    });
  }

  async getDisputes() {
    return this.request('/orders/disputes/');
  }
}

// Create an instance of ApiService
const apiService = new ApiService();

// Export individual methods for easier importing
export const getProfile = () => apiService.getProfile();
export const updateProfile = (profileData) => apiService.updateProfile(profileData);

export default apiService;
