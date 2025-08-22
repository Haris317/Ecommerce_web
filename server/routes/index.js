const express = require('express');
const router = express.Router();

const productRoutes = require('./productRoutes');
const userRoutes = require('./userRoutes');
const orderRoutes = require('./orderRoutes');
const uploadRoutes = require('./uploadRoutes');
const paymentRoutes = require('./paymentRoutes');
const categoryRoutes = require('./categoryRoutes');

// Server health check route
router.get('/ping', (req, res) => {
  res.status(200).json({ 
    status: 'success',
    message: 'Server is running', 
    timestamp: new Date().toISOString() 
  });
});

// API Routes
router.use('/products', productRoutes);
router.use('/users', userRoutes);
router.use('/orders', orderRoutes);
router.use('/upload', uploadRoutes);
router.use('/payments', paymentRoutes);
router.use('/categories', categoryRoutes);

module.exports = router; 