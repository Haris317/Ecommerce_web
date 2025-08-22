import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Row, Col, ListGroup, Card, Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { FaChevronLeft, FaShoppingCart, FaHeart, FaCheck, FaTimes, FaStar, FaRegStar, FaSearch } from 'react-icons/fa';
import Rating from '../components/ui/Rating';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';
import Meta from '../components/layout/Meta';
import { getProductDetails, createProductReview, resetReviewState } from '../features/products/productSlice';
import { addToCart } from '../features/cart/cartSlice';
import config from '../config/config';
import './ProductDetail.css';

// Helper function to construct image URLs
// const getImageUrl = (imagePath) => {
//   if (!imagePath) return '/images/sample.jpg';
//   // Check if the image path already has http/https
//   if (imagePath.startsWith('http')) return imagePath;
//   // Check if it's a local path that doesn't start with '/'
//   if (!imagePath.startsWith('/')) return `/${imagePath}`;
//   // Add server URL for relative paths that start with '/'
//   return `http://localhost:5000${imagePath}`;
// };

// Error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-container">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message || 'Unknown error'}</p>
          <Button onClick={() => window.location.href = '/'}>Go Home</Button>
        </div>
      );
    }

    return this.props.children;
  }
}

const ProductDetailPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [activeImg, setActiveImg] = useState(0);
  const [showZoom, setShowZoom] = useState(false);

  const { id: productId } = useParams();

  // Fix: use "user" instead of "userInfo" to match the auth state structure
  const { user } = useSelector((state) => state.auth || {});

  const {
    product,
    isLoading: loading,
    isError: error,
    isSuccess,
    message: errorMessage,
    isLoading: loadingCreateReview,
    reviewSuccess: successCreateReview,
    reviewError: errorCreateReview,
    reviewMessage: reviewErrorMessage,
  } = useSelector((state) => state.product || {});

  // Add product to cart handler using useCallback
  const addToCartHandler = useCallback(() => {
    // Enhanced check for user authentication
    const isLoggedIn = user && user.token;
    
    if (!isLoggedIn) {
      toast.info('Please sign in to add items to your cart', {
        position: "top-right",
        autoClose: 3000
      });
      
      // Store current product ID in localStorage for potential redirect back after login
      localStorage.setItem('redirectAfterLogin', `/product/${productId}`);
      
      // Redirect to login page
      navigate('/login');
      return;
    }
    
    // Validate quantity before adding to cart
    const quantityToAdd = parseInt(qty);
    if (isNaN(quantityToAdd) || quantityToAdd < 1) {
      toast.error('Please select a valid quantity');
      return;
    }
    
    dispatch(addToCart({ ...product, qty: quantityToAdd }));
    
    // Show success toast instead of navigating to cart
    toast.success(`${product?.name} added to cart!`, {
      position: "top-right",
      autoClose: 2000
    });
    
    // Remove navigation to cart
    // navigate('/cart');
  }, [dispatch, product, qty, user, navigate, productId]);

  // Submit review handler using useCallback
  const submitReviewHandler = useCallback((e) => {
    e.preventDefault();
    
    // Reset the tracking ref so the toast can show again for this submission
    reviewToastShown.current = false;
    
    dispatch(
      createProductReview({
        productId,
        review: {
          rating,
          comment,
        },
      })
    );
  }, [dispatch, productId, rating, comment]);

  // Star rating click handler
  const handleStarClick = useCallback((star) => {
    setRating(star);
  }, []);

  // Reset state when component mounts or productId changes
  useEffect(() => {
    // Reset success/error states from previous product pages
    dispatch(resetReviewState());
    
    // Reset form
    setRating(0);
    setComment('');
    
    // Reset tracking ref
    reviewToastShown.current = false;
    
    // Cleanup on unmount
    return () => {
      dispatch(resetReviewState());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // First useEffect to handle product fetching
  useEffect(() => {
    if (!product || product._id !== productId) {
      dispatch(getProductDetails(productId));
    }
    
    // Debug product images when they are available
    if (product && product.images) {
      console.log('Product images:', product.images);
      console.log('Image URLs:', product.images.map(img => config.getImageUrl(img)));
    }
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, product]);

  // Second useEffect to handle review submission - use a ref to track if we've already shown the toast
  const reviewToastShown = React.useRef(false);
  
  useEffect(() => {
    // Only run if successCreateReview is true AND we haven't shown the toast yet
    if (successCreateReview && !reviewToastShown.current) {
      // Mark that we've shown the toast
      reviewToastShown.current = true;
      
      // Show success toast
      toast.success('Review submitted!');
      
      // Reset form
      setRating(0);
      setComment('');
      
      // Reset the success state to prevent continuous toasts
      dispatch(resetReviewState());
      
      // Refresh product details to show the new review
      dispatch(getProductDetails(productId));
    } else if (!successCreateReview) {
      // Reset the ref when successCreateReview becomes false
      reviewToastShown.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [successCreateReview]);

  // Check if product is new (less than 14 days old)
  const isNewProduct = (createdAt) => {
    if (!createdAt) return false;
    const productDate = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - productDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 14;
  };

  // Check if product is on sale - handle undefined discount
  const isOnSale = product && typeof product.discount === 'number' && product.discount > 0;

  // Calculate discount percentage - handle undefined discount
  const discountPercentage = product && typeof product.discount === 'number' 
    ? Math.round(product.discount * 100) 
    : 0;

  // Handle add to wishlist - implement auth check
  const handleAddToWishlist = useCallback((e) => {
    e.preventDefault();
    
    // Check if user is logged in
    if (!user) {
      toast.info('Please sign in to add items to your wishlist', {
        position: "top-right",
        autoClose: 3000
      });
      navigate('/login');
      return;
    }
    
    // Here you would add wishlist functionality
    toast.success(`${product?.name} added to wishlist!`, {
      position: "top-right",
      autoClose: 2000
    });
  }, [navigate, product, user]);

  // Add safety check for missing product data
  if (!product && !loading && !error) {
    return (
      <div className="product-detail-container">
        <div className="container-fluid px-2 px-md-3">
          <Link to="/" className="back-button">
            <FaChevronLeft /> Back to Products
          </Link>
          <Message>Product not found. Please try again later.</Message>
        </div>
      </div>
    );
  }
  
  return (
    <>
      {product && (
        <Meta 
          title={product.name} 
          description={product.description} 
        />
      )}
      
      <div className="product-detail-container">
        <div className="container-fluid px-2 px-md-3">
          <Link to="/" className="back-button">
            <FaChevronLeft /> Back to Products
          </Link>

          {loading ? (
            <Loader />
          ) : error ? (
            <Message variant="danger">{error}</Message>
          ) : (
            <>
              <Row className="g-4">
                <Col md={5}>
                  <div className="product-images-container">
                    {/* Product badges */}
                    <div className="product-badge-container">
                      {isNewProduct(product?.createdAt) && (
                        <span className="product-badge badge-new">New</span>
                      )}
                      {isOnSale && (
                        <span className="product-badge badge-sale">{discountPercentage}% Off</span>
                      )}
                      {product?.countInStock <= 5 && product?.countInStock > 0 && (
                        <span className="product-badge badge-bestseller">Limited Stock</span>
                      )}
                    </div>

                    {/* Main product image */}
                    <div className="main-image-container">
                      <img
                        src={config.getImageUrl(product?.images && product.images.length > 0 ? product.images[activeImg] : null)}
                        alt={product?.name}
                        className="main-image"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = config.getImageUrl('/images/sample.jpg');
                        }}
                      />
                      <div className="image-overlay">
                        <div className="zoom-icon">
                          <FaSearch />
                        </div>
                      </div>
                    </div>

                    {/* Thumbnails */}
                    {product?.images && product.images.length > 1 && (
                      <div className="thumbnails-container">
                        {product.images.map((img, index) => (
                          <img
                            key={index}
                            src={config.getImageUrl(img)}
                            alt={`${product.name} - thumbnail ${index + 1}`}
                            className={`thumbnail ${activeImg === index ? 'active' : ''}`}
                            onClick={() => setActiveImg(index)}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = config.getImageUrl('/images/sample.jpg');
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </Col>

                <Col md={4}>
                  <div className="product-info-container">
                    <h1 className="product-title">{product?.name}</h1>
                    
                    <div className="product-meta">
                      <div className="ratings-container">
                        <div className="rating-stars">
                          <Rating value={product?.rating} text={`${product?.numReviews} reviews`} />
                        </div>
                      </div>
                      <div className="product-id">ID: {product?._id}</div>
                    </div>

                    <div className="price-container">
                      {isOnSale ? (
                        <div className="sale-price-container">
                          <div className="old-price">${product?.price.toFixed(2)}</div>
                          <div className="sale-price">
                            ${(product?.price * (1 - (product?.discount || 0))).toFixed(2)}
                            <span className="discount-badge">{discountPercentage}% OFF</span>
                          </div>
                        </div>
                      ) : (
                        <div className="regular-price">${product?.price.toFixed(2)}</div>
                      )}
                    </div>

                    <div className="product-description">{product?.description}</div>

                    <div className="product-attributes">
                      <div className="attribute-item">
                        <div className="attribute-name">Brand:</div>
                        <div className="attribute-value">{product?.brand}</div>
                      </div>
                      <div className="attribute-item">
                        <div className="attribute-name">Category:</div>
                        <div className="attribute-value">{product?.category}</div>
                      </div>
                    </div>

                    <div className="product-availability">
                      {product?.countInStock > 0 ? (
                        <div className="in-stock">
                          <FaCheck /> In Stock ({product.countInStock} available)
                        </div>
                      ) : (
                        <div className="out-of-stock">
                          <FaTimes /> Out of Stock
                        </div>
                      )}
                    </div>
                  </div>
                </Col>

                <Col md={3}>
                  <div className="purchase-container">
                    <div className="price-summary">
                      <div className="price-row">
                        <div className="price-label">Price:</div>
                        <div className="price-value">
                          ${isOnSale 
                            ? (product?.price * (1 - (product?.discount || 0))).toFixed(2) 
                            : product?.price.toFixed(2)}
                        </div>
                      </div>
                      
                      <div className="price-row">
                        <div className="price-label">Status:</div>
                        <div className="price-value">
                          {product?.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
                        </div>
                      </div>
                    </div>

                    {product?.countInStock > 0 && (
                      <div className="quantity-selector">
                        <label htmlFor="quantity">Quantity</label>
                        <Form.Control
                          as="select"
                          id="quantity"
                          value={qty}
                          onChange={(e) => setQty(e.target.value)}
                          className="quantity-input"
                        >
                          {[...Array(Math.min(product.countInStock, 10)).keys()].map((x) => (
                            <option key={x + 1} value={x + 1}>
                              {x + 1}
                            </option>
                          ))}
                        </Form.Control>
                      </div>
                    )}

                    <Button 
                      className="cart-button" 
                      disabled={product?.countInStock === 0}
                      onClick={addToCartHandler}
                    >
                      <FaShoppingCart /> Add to Cart
                    </Button>

                    <Button className="add-to-wishlist" onClick={handleAddToWishlist}>
                      <FaHeart /> Add to Wishlist
                    </Button>
                  </div>
                </Col>
              </Row>

              <Row className="specs-container">
                <Col md={12}>
                  <h2 className="section-title">Specifications</h2>
                  <div className="specs-card">
                    <div className="specs-list">
                      {product?.specifications && Object.entries(product.specifications).map(([key, value]) => (
                        <div className="spec-item" key={key}>
                          <div className="spec-icon">
                            <FaCheck />
                          </div>
                          <div className="spec-content">
                            <div className="spec-name">{key}</div>
                            <div className="spec-value">{value}</div>
                          </div>
                        </div>
                      ))}
                      {(!product?.specifications || Object.keys(product.specifications).length === 0) && (
                        <p>No specification details available for this product.</p>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row className="reviews-container">
                <Col md={12}>
                  <h2 className="section-title">Reviews</h2>
                  <div className="reviews-card">
                    <div className="reviews-header">
                      <div className="reviews-title">Customer Reviews</div>
                      <div className="reviews-count">{product?.numReviews} Reviews</div>
                    </div>

                    {product?.reviews?.length === 0 ? (
                      <p>No reviews yet</p>
                    ) : (
                      <div>
                        {product?.reviews?.map((review) => (
                          <div key={review._id} className="review-item">
                            <div className="review-header">
                              <div className="reviewer-info">
                                <div className="reviewer-avatar">
                                  {review.name?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="reviewer-name">{review.name}</div>
                                  <div className="reviewer-date">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className="review-rating">
                                <Rating value={review.rating} />
                              </div>
                            </div>
                            <div className="review-text">{review.comment}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="add-review-container">
                      <h3 className="add-review-title">Write a Review</h3>
                      
                      {errorCreateReview && (
                        <Message variant="danger">{reviewErrorMessage}</Message>
                      )}
                      
                      {user ? (
                        <Form onSubmit={submitReviewHandler}>
                          <div className="rating-selector">
                            <div className="rating-label">Rating</div>
                            <div className="stars-input">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  type="button"
                                  key={star}
                                  className={`star-button ${star <= rating ? 'active' : ''}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleStarClick(star);
                                  }}
                                >
                                  {star <= rating ? <FaStar /> : <FaRegStar />}
                                </button>
                              ))}
                            </div>
                          </div>
                          <Form.Group controlId="comment">
                            <Form.Control
                              as="textarea"
                              placeholder="Write your review here..."
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              className="review-form-textarea"
                              required
                            />
                          </Form.Group>
                          <Button
                            type="submit"
                            disabled={loadingCreateReview}
                            className="submit-review-button"
                          >
                            {loadingCreateReview ? 'Submitting...' : 'Submit Review'}
                          </Button>
                        </Form>
                      ) : (
                        <div className="login-message">
                          <p>Please sign in to write a review</p>
                          <Link to="/login" className="login-link">
                            Sign In
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default function ProductDetailPageWrapper() {
  return (
    <ErrorBoundary>
      <ProductDetailPage />
    </ErrorBoundary>
  );
}
