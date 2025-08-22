import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getProducts } from '../features/products/productSlice';
import ProductCard from '../components/products/ProductCard';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';
import './Home.css';

const HomePage = () => {
  const dispatch = useDispatch();
  const { products, isLoading, isError, message } = useSelector(
    (state) => state.product
  );
  
  const [activeSlide, setActiveSlide] = useState(0);
  
  useEffect(() => {
    // Only get featured products if we don't already have products loaded
    if (products.length === 0 && !isLoading) {
      dispatch(getProducts({ sort: '-ratings', limit: 8 }));
    }
    
    // Auto slide for hero section
    const slideInterval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 5000);
    
    return () => clearInterval(slideInterval);
  }, [dispatch, products.length, isLoading]);
  
  const goToSlide = (index) => {
    setActiveSlide(index);
  };

  return (
    <div className="container">
      {/* Hero Section - Full Width Slider */}
      <div className="hero-container">
        <div className="hero-slider">
          <div className={`hero-slide ${activeSlide === 0 ? 'active' : ''}`}>
            <div className="hero-content">
              <p className="hero-subtitle">Premium Collection</p>
              <h1 className="hero-title">Welcome to Laptop Shop</h1>
              <p className="hero-description">
                Find the perfect laptop for your needs. We offer a wide range of
                laptops from top brands at competitive prices.
              </p>
              <div className="hero-button-group">
                <Link to="/products" className="btn hero-button">
                  Shop Now
                </Link>
                <Link to="/products?sort=newest" className="btn hero-button-outline">
                  New Arrivals
                </Link>
              </div>
            </div>
          </div>
          
          <div className={`hero-slide ${activeSlide === 1 ? 'active' : ''}`}>
            <div className="hero-content">
              <p className="hero-subtitle">Gaming Series</p>
              <h1 className="hero-title">Ultimate Gaming Laptops</h1>
              <p className="hero-description">
                Experience unmatched performance with our gaming laptops. 
                Featuring the latest GPUs and high refresh rate displays.
              </p>
              <div className="hero-button-group">
                <Link to="/products?category=Gaming%20Laptops" className="btn hero-button">
                  Gaming Collection
                </Link>
                <Link to="/contact" className="btn hero-button-outline">
                  Get Support
                </Link>
              </div>
            </div>
          </div>
          
          <div className={`hero-slide ${activeSlide === 2 ? 'active' : ''}`}>
            <div className="hero-content">
              <p className="hero-subtitle">Student Specials</p>
              <h1 className="hero-title">Back to School Deals</h1>
              <p className="hero-description">
                Affordable laptops perfect for students and remote learning.
                Special educational discounts available.
              </p>
              <div className="hero-button-group">
                <Link to="/products?category=Student%20Laptops" className="btn hero-button">
                  Student Offers
                </Link>
                <Link to="/about" className="btn hero-button-outline">
                  Learn More
                </Link>
              </div>
            </div>
          </div>
          
          <div className="slider-controls">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className={`slider-dot ${activeSlide === index ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
              ></div>
            ))}
          </div>
          
          <div className="animated-bar"></div>
        </div>
      </div>

      {/* Categories Section */}
      <h2 className="section-title">Shop by Category</h2>
      <div className="row mb-5">
        <div className="col-md-4 mb-4">
          <div className="category-card">
            <div className="category-card-body">
              <h3 className="category-title">Gaming Laptops</h3>
              <p className="category-desc">
                High-performance laptops designed for gaming with powerful
                graphics and processors.
              </p>
              <Link
                to="/products?category=Gaming%20Laptops"
                className="btn category-button"
              >
                View Gaming Laptops
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="category-card">
            <div className="category-card-body">
              <h3 className="category-title">Business Laptops</h3>
              <p className="category-desc">
                Professional laptops with security features and long battery
                life.
              </p>
              <Link
                to="/products?category=Business%20Laptops"
                className="btn category-button"
              >
                View Business Laptops
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="category-card">
            <div className="category-card-body">
              <h3 className="category-title">Student Laptops</h3>
              <p className="category-desc">
                Affordable and portable laptops perfect for students and everyday
                use.
              </p>
              <Link
                to="/products?category=Student%20Laptops"
                className="btn category-button"
              >
                View Student Laptops
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <h2 className="section-title">Featured Products</h2>
      {isLoading ? (
        <Loader />
      ) : isError ? (
        <Message variant="danger">{message}</Message>
      ) : (
        <div className="products-container">
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4 mb-4">
            {products.map((product) => (
              <div key={product._id} className="col product-card-wrapper">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/products" className="btn view-all-button">
              View All Products
            </Link>
          </div>
        </div>
      )}

      {/* Why Choose Us Section */}
      <div className="why-choose-section">
        <h2 className="section-title">Why Choose Us</h2>
        <div className="row">
          <div className="col-md-3 mb-4">
            <div className="feature-card">
              <i className="fas fa-shipping-fast feature-icon"></i>
              <h4 className="feature-title">Fast Shipping</h4>
              <p className="feature-desc">Free delivery on orders over $500</p>
            </div>
          </div>
          <div className="col-md-3 mb-4">
            <div className="feature-card">
              <i className="fas fa-undo feature-icon"></i>
              <h4 className="feature-title">Easy Returns</h4>
              <p className="feature-desc">30-day return policy</p>
            </div>
          </div>
          <div className="col-md-3 mb-4">
            <div className="feature-card">
              <i className="fas fa-lock feature-icon"></i>
              <h4 className="feature-title">Secure Payment</h4>
              <p className="feature-desc">Multiple payment options</p>
            </div>
          </div>
          <div className="col-md-3 mb-4">
            <div className="feature-card">
              <i className="fas fa-headset feature-icon"></i>
              <h4 className="feature-title">24/7 Support</h4>
              <p className="feature-desc">Customer support available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
