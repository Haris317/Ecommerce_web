import axios from 'axios';

// Make sure this matches your actual server URL
const API_URL = 'http://localhost:5000/api/orders/';

// Create order
const createOrder = async (orderData, token) => {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    timeout: 10000, // Add a timeout of 10 seconds
  };

  try {
    console.log('Sending order to API:', API_URL);
    console.log('Order data:', JSON.stringify(orderData, null, 2));
    
    // Verify connection to the server first
    try {
      await axios.get('http://localhost:5000/api/ping', { timeout: 3000 }).catch(() => {
        console.log('Ping request failed, but proceeding with order attempt');
      });
    } catch (pingError) {
      console.log('Server ping failed, but proceeding with order attempt');
    }
    
    const response = await axios.post(API_URL, orderData, config);
    console.log('Order API response:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('Order API error:', error.response?.data || error.message);
    
    // Format the error message for better understanding
    if (error.response) {
      const errorMsg = error.response.data?.message || 'Server returned an error';
      console.error(`Status: ${error.response.status}. Message: ${errorMsg}`);
      
      // Special handling for 500 errors
      if (error.response.status === 500) {
        console.error('Server 500 error. This could be due to:');
        console.error('- Invalid order data format');
        console.error('- Missing required fields');
        console.error('- Database connection issues');
        console.error('- Server implementation error');
        
        // Suggest more specific error message
        throw new Error('Server error (500): The order could not be processed. Please check server logs for details.');
      }
      
      throw new Error(errorMsg);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received from server');
      throw new Error('No response from server. Please check if the backend server is running at http://localhost:5000.');
    } else {
      // Something happened in setting up the request
      console.error('Error setting up request:', error.message);
      throw new Error(`Request setup error: ${error.message}`);
    }
  }
};

// Get order details
const getOrderDetails = async (id, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    console.log(`Fetching order details for ID: ${id}`);
    const response = await axios.get(`${API_URL}${id}`, config);
    console.log('Order details response:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching order details:', error.response?.data || error.message);
    
    // Format the error message for better understanding
    if (error.response) {
      const errorMsg = error.response.data?.message || 'Server returned an error';
      console.error(`Status: ${error.response.status}. Message: ${errorMsg}`);
      
      // Special handling for specific error codes
      if (error.response.status === 404) {
        throw new Error('Order not found - it may have been deleted or the ID is incorrect');
      } else if (error.response.status === 401) {
        throw new Error('You are not authorized to view this order');
      } else if (error.response.status === 500) {
        console.error('Server 500 error details:', error.response.data);
        throw new Error('Server error: The order could not be retrieved. Check server logs for details.');
      }
      
      throw new Error(errorMsg);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received from server for order details');
      throw new Error('No response from server. Please check if the backend server is running.');
    } else {
      // Something happened in setting up the request
      console.error('Error setting up request:', error.message);
      throw new Error(`Request setup error: ${error.message}`);
    }
  }
};

// Pay order
const payOrder = async (orderId, paymentResult, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.put(
    `${API_URL}${orderId}/pay`,
    paymentResult,
    config
  );
  return response.data.data;
};

// Get logged in user orders
const getMyOrders = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(`${API_URL}myorders`, config);
  return response.data.data;
};

// Admin: Get all orders
const getOrders = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(API_URL, config);
  return response.data.data;
};

// Admin: Update order to delivered
const deliverOrder = async (orderId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.put(
    `${API_URL}${orderId}/deliver`,
    {},
    config
  );
  return response.data.data;
};

// Admin: Update order status
const updateOrderStatus = async (orderId, status, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.put(
    `${API_URL}${orderId}/status`,
    { status },
    config
  );
  return response.data.data;
};

const orderService = {
  createOrder,
  getOrderDetails,
  payOrder,
  getMyOrders,
  getOrders,
  deliverOrder,
  updateOrderStatus,
};

export default orderService;
