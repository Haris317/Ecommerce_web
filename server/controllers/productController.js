const Product = require('../models/Product');
const path = require('path');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'search'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach((param) => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(
      /\b(gt|gte|lt|lte|in)\b/g,
      (match) => `$${match}`
    );

    // Parse the query once to avoid duplicate parsing
    const parsedQuery = JSON.parse(queryStr);

    // Build the base query
    let queryObj = {};

    // Merge the parsed query
    Object.assign(queryObj, parsedQuery);

    // Special handling for category
    if (req.query.category) {
      queryObj.category = req.query.category;
    }

    // Add search criteria if provided (handle both 'search' and 'keyword' parameters)
    const searchTerm = req.query.search || req.query.keyword;
    if (searchTerm) {
      queryObj = {
        ...queryObj,
        $text: { $search: searchTerm },
      };
    }

    // Create the query with lean() for better performance
    let query = Product.find(queryObj).lean();

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Get total count with the same query conditions
    // Use estimatedDocumentCount for better performance if no filters
    let countQuery;
    if (Object.keys(queryObj).length === 0) {
      countQuery = Product.estimatedDocumentCount();
    } else {
      countQuery = Product.countDocuments(queryObj);
    }

    // Apply pagination to the main query
    query = query.skip(startIndex).limit(limit);

    // Execute both queries in parallel
    const [products, total] = await Promise.all([query, countQuery]);

    // Pagination result
    const pagination = {};
    const endIndex = page * limit;

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    // Send response
    res.status(200).json({
      success: true,
      count: total,
      pagination,
      data: products,
    });
  } catch (error) {
    console.error('Error in getProducts:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id of ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res) => {
  try {
    console.log('Creating product - Request received');
    console.log('Request body:', req.body);
    console.log('Request files:', req.files ? `${req.files.length} files received` : 'No files received');

    // Log headers for debugging
    console.log('Request headers:', {
      'content-type': req.headers['content-type'],
      'authorization': req.headers['authorization'] ? 'Authorization header present' : 'No authorization header'
    });

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one product image',
      });
    }

    console.log(`Files uploaded: ${req.files.length}`);

    // Log file details
    req.files.forEach((file, index) => {
      console.log(`File ${index + 1}:`, {
        fieldname: file.fieldname,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      });
    });

    // Add images array from uploaded files
    req.body.images = req.files.map((file) => `/uploads/${path.basename(file.path)}`);
    console.log('Image paths:', req.body.images);

    // Check for required fields
    const requiredFields = ['name', 'price', 'brand', 'category', 'description', 'stock'];
    const missingFields = requiredFields.filter(field => !req.body[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    // Parse specifications if it's a JSON string
    if (req.body.specifications && typeof req.body.specifications === 'string') {
      try {
        req.body.specifications = JSON.parse(req.body.specifications);
        console.log('Parsed specifications:', req.body.specifications);
      } catch (err) {
        console.error('Error parsing specifications:', err);
        // If parsing fails, set to empty object
        req.body.specifications = {};
      }
    } else if (!req.body.specifications) {
      // Set default specifications if not provided
      req.body.specifications = {
        processor: 'Not specified',
        ram: 'Not specified',
        storage: 'Not specified',
        display: 'Not specified',
        graphics: 'Not specified',
        operatingSystem: 'Not specified',
        battery: 'Not specified',
        weight: 'Not specified',
        ports: 'Not specified',
      };
    }

    // Convert numeric strings to numbers
    if (req.body.price) req.body.price = Number(req.body.price);
    if (req.body.stock) req.body.stock = Number(req.body.stock);

    // Log the data being saved
    console.log('Creating product with data:', {
      name: req.body.name,
      price: req.body.price,
      brand: req.body.brand,
      category: req.body.category,
      stock: req.body.stock,
      imagesCount: req.body.images.length
    });

    // Create the product
    console.log('Creating product in database...');
    const product = await Product.create(req.body);
    console.log(`Product created with ID: ${product._id}`);

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Error creating product:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        error: messages.join(', '),
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate product name or other unique field',
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating product',
      error: error.message,
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id of ${req.params.id}`,
      });
    }

    // Parse specifications if it's a JSON string
    if (req.body.specifications && typeof req.body.specifications === 'string') {
      try {
        req.body.specifications = JSON.parse(req.body.specifications);
        console.log('Parsed specifications for update:', req.body.specifications);
      } catch (err) {
        console.error('Error parsing specifications during update:', err);
        // If parsing fails, keep existing specifications
        req.body.specifications = product.specifications;
      }
    }

    // Handle existingImages if provided
    if (req.body.existingImages && typeof req.body.existingImages === 'string') {
      try {
        req.body.existingImages = JSON.parse(req.body.existingImages);
      } catch (err) {
        console.error('Error parsing existingImages:', err);
        req.body.existingImages = [];
      }
    }

    // If existingImages is provided, use it as the base for the images array
    if (req.body.existingImages) {
      req.body.images = Array.isArray(req.body.existingImages) 
        ? [...req.body.existingImages] 
        : req.body.existingImages;
      // Remove the temporary field
      delete req.body.existingImages;
    }

    // Add new images if files are uploaded
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${path.basename(file.path)}`);
      
      if (req.body.images) {
        // If images is already an array, extend it
        if (Array.isArray(req.body.images)) {
          req.body.images = [...req.body.images, ...newImages];
        } else {
          // If it's not an array (could be a single string), create an array
          req.body.images = [req.body.images, ...newImages];
        }
      } else {
        // If no images in request body yet, start with new ones
        req.body.images = newImages;
      }
    } else if (!req.body.images) {
      // If no images provided in request and no new uploads, keep existing images
      req.body.images = product.images;
    }

    // Convert numeric strings to numbers
    if (req.body.price) req.body.price = Number(req.body.price);
    if (req.body.stock) req.body.stock = Number(req.body.stock);

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    console.log('Updated product:', product);

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id of ${req.params.id}`,
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
exports.createProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id of ${req.params.id}`,
      });
    }

    // Check if user already reviewed
    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user.id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: 'Product already reviewed',
      });
    }

    const review = {
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user.id,
    };

    product.reviews.push(review);

    product.numReviews = product.reviews.length;

    product.ratings =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Review added',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};
