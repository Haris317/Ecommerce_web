import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FaShoppingCart } from 'react-icons/fa';
import Rating from '../ui/Rating';
import { addToCart } from '../../features/cart/cartSlice';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [imageUrl, setImageUrl] = useState('');
  const [imageError, setImageError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (product && product.images && product.images.length > 0) {
      // Add timestamp to prevent caching
      const timestamp = new Date().getTime();
      setImageUrl(`http://localhost:5000${product.images[0]}?t=${timestamp}`);
    }
  }, [product]);

  const handleImageError = () => {
    console.error(`Failed to load image for product: ${product.name}`);
    setImageError(true);
  };
  
  const toggleFavorite = (e) => {
    e.preventDefault();
    
    // Check if user is logged in before adding to favorites
    if (!user) {
      toast.info('Please sign in to add items to your wishlist', {
        position: "top-right",
        autoClose: 3000
      });
      navigate('/login');
      return;
    }
    
    setIsFavorite(!isFavorite);
  };
  
  const isNewProduct = () => {
    const productDate = new Date(product.createdAt);
    const currentDate = new Date();
    const diffTime = Math.abs(currentDate - productDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 14; // Consider as new if added in the last 14 days
  };
  
  // Add to cart handler
  const handleAddToCart = (e) => {
    e.preventDefault();
    
    // Enhanced check for user authentication
    const isLoggedIn = user && user.token;
    
    if (!isLoggedIn) {
      toast.info('Please sign in to add items to your cart', {
        position: "top-right",
        autoClose: 3000
      });
      
      // Store intended product in localStorage for potential redirect back
      localStorage.setItem('redirectAfterLogin', `/product/${product._id}`);
      
      // Redirect to login page
      navigate('/login');
      return;
    }
    
    // Add product to cart with quantity 1
    dispatch(addToCart({ ...product, qty: 1 }));
    
    // Show success toast
    toast.success(`${product.name} added to cart!`, {
      position: "top-right",
      autoClose: 2000
    });
  };

  return (
    <div className="product-card h-100">
      <Link to={`/product/${product._id}`}>
        {imageError ? (
          <div className="text-center p-5 bg-light">
            <span className="text-muted">Image not available</span>
          </div>
        ) : (
          <>
            <img
              src={imageUrl}
              className="card-img-top product-image p-3"
              alt={product.name}
              onError={handleImageError}
            />
            
            {/* Product Badges */}
            {product.discountPrice && (
              <div className="product-badge sale">
                Sale
              </div>
            )}
            {isNewProduct() && !product.discountPrice && (
              <div className="product-badge new">
                New
              </div>
            )}
          </>
        )}
      </Link>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <button 
          className="quick-action-btn" 
          onClick={toggleFavorite}
          title="Add to wishlist"
        >
          <i className={`fas fa-heart ${isFavorite ? 'text-danger' : ''}`}></i>
        </button>
        <Link 
          to={`/product/${product._id}`} 
          className="quick-action-btn"
          title="Quick view"
        >
          <i className="fas fa-eye"></i>
        </Link>
        <button 
          className="quick-action-btn" 
          onClick={handleAddToCart}
          title="Add to cart"
        >
          <i className="fas fa-shopping-cart"></i>
        </button>
      </div>
      
      <div className="card-body d-flex flex-column">
        <Link to={`/product/${product._id}`}>
          <h5 className="card-title">{product.name}</h5>
        </Link>
        <div className="product-ratings">
          <Rating
            value={product.ratings}
            text={`${product.numReviews} reviews`}
          />
        </div>
        <div className="mt-auto">
          {product.discountPrice ? (
            <div className="price-container">
              <span className="original-price">
                ${product.price.toFixed(2)}
              </span>
              <span className="discount-price">
                ${product.discountPrice.toFixed(2)}
              </span>
            </div>
          ) : (
            <div className="price-container">
              <span className="regular-price">${product.price.toFixed(2)}</span>
            </div>
          )}
        </div>
        <div className="d-flex gap-2 mt-3">
          <Link
            to={`/product/${product._id}`}
            className="btn product-button flex-grow-1"
          >
            <i className="fas fa-eye me-1"></i> View Details
          </Link>
          <button
            onClick={handleAddToCart}
            className="btn btn-success flex-grow-1"
            title="Add to cart"
          >
            <FaShoppingCart /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
