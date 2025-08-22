import axios from 'axios';

const API_URL = 'http://localhost:5000/api/products/';

// Get all products
const getProducts = async (params = {}) => {
  const { keyword = '', pageNumber = '', category = '', sort = '' } = params;

  try {
    // Build the URL with proper encoding
    const url = new URL(API_URL);

    // Add query parameters
    if (keyword) url.searchParams.append('search', keyword);
    if (pageNumber) url.searchParams.append('page', pageNumber);
    if (category) url.searchParams.append('category', category);
    if (sort) url.searchParams.append('sort', sort);

    // Make the request with optimized settings
    const response = await axios.get(url.toString(), {
      timeout: 15000, // Reduced to 15 seconds
      headers: {
        'Accept': 'application/json'
      }
    });

    // Check if the response has the expected structure
    if (!response.data || !response.data.data) {
      throw new Error('Invalid API response structure');
    }

    return {
      data: response.data.data,
      page: response.data.pagination?.next?.page - 1 || 1,
      pages: Math.ceil(response.data.count / 10),
      count: response.data.count,
    };
  } catch (error) {
    console.error('Error fetching products:', error);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to fetch products');
    }
    
    throw new Error('Network error. Please try again.');
  }
};

// Get product details
const getProductDetails = async (id) => {
  try {
    const response = await axios.get(`${API_URL}${id}`, {
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return response.data.data;
  } catch (error) {
    console.error('Error fetching product details:', error);
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. The server took too long to respond.');
    }
    throw error;
  }
};

// Create product review
const createProductReview = async (productId, review, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.post(
    `${API_URL}${productId}/reviews`,
    review,
    config
  );

  return response.data;
};

// Admin: Create product
const createProduct = async (productData, token) => {
  const config = {
    headers: {
      // For multipart/form-data, don't set Content-Type manually
      // Axios will set it with the correct boundary
      Authorization: `Bearer ${token}`,
    },
    timeout: 60000, // Increase timeout to 60 seconds for file uploads
  };

  try {
    const response = await axios.post(API_URL, productData, config);
    return response.data.data;
  } catch (error) {
    console.error('Error creating product:', error);

    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. The server took too long to respond.');
    }

    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      throw new Error(error.response.data.message || 'Server error');
    } else if (error.request) {
      // The request was made but no response was received
      throw new Error('No response received from server. Please check your network connection.');
    } else {
      // Something happened in setting up the request that triggered an Error
      throw error;
    }
  }
};

// Admin: Update product
const updateProduct = async (id, productData, token) => {
  const config = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.put(`${API_URL}${id}`, productData, config);
  return response.data.data;
};

// Admin: Delete product
const deleteProduct = async (id, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    timeout: 10000, // 10 second timeout for delete
  };

  try {
    await axios.delete(`${API_URL}${id}`, config);
    return id;
  } catch (error) {
    console.error('Error deleting product:', error);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Delete request timed out. Please try again.');
    }
    
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to delete product');
    }
    
    throw new Error('Network error. Please try again.');
  }
};

const productService = {
  getProducts,
  getProductDetails,
  createProductReview,
  createProduct,
  updateProduct,
  deleteProduct,
};

export default productService;
