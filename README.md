# UniShoppers - Campus Marketplace Platform

A React frontend for the campus marketplace platform designed for university students to buy and sell products within their campus communities.

## 🎓 Project Overview

UniShoppers is a campus marketplace web application with a Django REST Framework backend and React frontend. This repository contains the React frontend implementation.

### Key Features Implemented

- **Authentication System**: Login/Register with multi-step registration including region and university selection
- **Regional Filtering**: Users see products from their region with same university products prioritized
- **Role-Based Access**: Buyer and Seller roles with different UI features
- **Product Management**: Product cards, grid layouts, and detailed views
- **Shopping Cart**: Add to cart, quantity management, and checkout functionality
- **Responsive Design**: Mobile-first design with UniShoppers brand color (#8E44AD)

## 🏗️ Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── ProtectedRoute.js
│   │   └── Auth.css
│   ├── layout/
│   │   ├── Navbar.js
│   │   ├── Footer.js
│   │   ├── Sidebar.js
│   │   └── Layout.css
│   ├── products/
│   │   ├── ProductCard.js
│   │   └── Products.css
│   ├── cart/
│   │   ├── Cart.js
│   │   └── Cart.css
│   ├── Home.js
│   └── Home.css
├── contexts/
│   └── AuthContext.js
├── services/
│   └── api.js
├── App.js
├── App.css
└── index.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Django backend running (see backend documentation)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   # Create .env file in root directory
   REACT_APP_API_URL=http://localhost:8000
   ```

4. Start the development server:
   ```bash
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000) to view the app

## 🎨 Design System

- **Primary Color**: #8E44AD (UniShoppers Purple)
- **Typography**: System fonts with fallbacks
- **Layout**: Mobile-first responsive design
- **Components**: Consistent card-based design system

## 📱 Features

### Authentication
- **Login**: Username/password authentication
- **Registration**: Multi-step process with region/university selection
- **Protected Routes**: Role-based access control

### Home Page
- **Hero Section**: "Your Campus Your Marketplace" with welcome message
- **Categories**: Product category grid
- **Featured Products**: Product showcase
- **Best Sellers**: Popular products section
- **Special Offers**: Discounted products

### Product System
- **Product Cards**: Consistent design with images, pricing, and seller info
- **Regional Filtering**: Automatic filtering based on user's region
- **Product Details**: Comprehensive product information
- **Rating System**: 5-star rating display

### Shopping Cart
- **Add to Cart**: Product quantity management
- **Cart Management**: Update quantities, remove items
- **Seller Contact**: Direct seller communication
- **Checkout**: Order creation process

### Layout Components
- **Navbar**: Logo, cart icon, user menu, hamburger menu
- **Footer**: Quick access navigation with icons
- **Sidebar**: Expandable menu with user-specific options

## 🔧 API Integration

The frontend integrates with Django REST API endpoints:

- **Authentication**: `/api/auth/` (login, register, profile)
- **Products**: `/api/products/` (listing, details, categories)
- **Cart**: `/api/orders/cart/` (cart management)
- **Orders**: `/api/orders/` (order creation, history)

## 📦 Dependencies

### Current Dependencies
- React 19.1.1
- React DOM 19.1.1
- React Scripts 5.0.1

### Recommended Additional Dependencies
```bash
npm install axios react-router-dom react-icons
```

## 🎯 Next Steps

1. **Install Router**: Add React Router for navigation
2. **Add Icons**: Integrate React Icons for better UI
3. **API Integration**: Connect with Django backend
4. **Testing**: Add unit and integration tests
5. **Performance**: Optimize bundle size and loading

## 🔗 Backend Integration

This frontend is designed to work with the UniShoppers Django backend. Ensure the backend is running and accessible at the configured API URL.

## 📄 Available Scripts

- `npm start`: Development server
- `npm build`: Production build
- `npm test`: Run tests
- `npm run eject`: Eject from Create React App

## 🤝 Contributing

1. Follow the established component structure
2. Use the design system colors and spacing
3. Ensure responsive design for all components
4. Add proper error handling and loading states

## 📧 Support

For issues and questions, please refer to the project documentation or contact the development team.

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
