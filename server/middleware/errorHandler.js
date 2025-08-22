// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  
  // MongoDB error handling
  if (err.name === 'MongoServerError') {
    if (err.code === 16755) {
      // Text search not enabled
      return res.status(500).json({
        success: false,
        message: 'Text search is not enabled for this collection',
        error: err.message,
      });
    }
  }

  // Default error response
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = errorHandler;
