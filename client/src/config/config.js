// API configuration
const config = {
  // Server base URL
  API_BASE_URL: 'http://localhost:5000',
  
  // API endpoints
  API_ENDPOINTS: {
    PRODUCTS: '/api/products',
    USERS: '/api/users',
    ORDERS: '/api/orders',
    UPLOADS: '/uploads'
  },
  
  // Helper functions
  getImageUrl: (imagePath) => {
    if (!imagePath) return `${config.API_BASE_URL}/images/sample.jpg`;
    
    // Check if the image path already has http/https
    if (imagePath.startsWith('http')) return imagePath;
    
    // Handle different path formats
    let cleanPath = imagePath;
    
    // Remove leading slash if present
    if (cleanPath.startsWith('/')) {
      cleanPath = cleanPath.substring(1);
    }
    
    // Ensure the path starts with uploads/
    if (!cleanPath.startsWith('uploads/')) {
      cleanPath = `uploads/${cleanPath}`;
    }
    
    // Return full URL
    return `${config.API_BASE_URL}/${cleanPath}`;
  }
};

export default config; 