import axios from 'axios';

const API_URL = 'http://localhost:5000/api/payment/';

// Get Stripe config
const getStripeConfig = async () => {
  const response = await axios.get(`${API_URL}config`);
  return response.data;
};

// Create payment intent
const createPaymentIntent = async (paymentData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.post(`${API_URL}create-intent`, paymentData, config);
  return response.data;
};

// Confirm payment
const confirmPayment = async (paymentIntentId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.post(`${API_URL}confirm`, { paymentIntentId }, config);
  return response.data;
};

const paymentService = {
  getStripeConfig,
  createPaymentIntent,
  confirmPayment,
};

export default paymentService;