import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="modern-footer">
      <div className="footer-wave"></div>
      <div className="footer-particles">
        {/* Static particles */}
        {[...Array(20)].map((_, index) => (
          <div 
            key={index}
            className="particle"
            style={{
              width: `${Math.random() * 6 + 2}px`,
              height: `${Math.random() * 6 + 2}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.1,
              animationDuration: `${Math.random() * 20 + 10}s`,
              animationDelay: `${Math.random() * 5}s`
            }}
          ></div>
        ))}
      </div>
      
      <div className="container footer-content">
        <div className="row">
          <div className="col-lg-4 col-md-6 mb-4 mb-md-0 footer-column footer-brand">
            <h3>TechWorld Shop</h3>
            <p>
              Your one-stop destination for premium electronics and accessories.
              We offer the latest models from top brands at competitive prices with
              exceptional service and support.
            </p>
            <div className="social-icons">
              <a href="#" className="social-icon">
                <FaFacebook />
              </a>
              <a href="#" className="social-icon">
                <FaTwitter />
              </a>
              <a href="#" className="social-icon">
                <FaInstagram />
              </a>
              <a href="#" className="social-icon">
                <FaLinkedin />
              </a>
            </div>
          </div>
          
          <div className="col-lg-2 col-md-6 mb-4 mb-md-0 footer-column">
            <h5>Shop</h5>
            <ul className="footer-links">
              <li>
                <Link to="/products?category=Laptops">
                  Laptops
                </Link>
              </li>
              <li>
                <Link to="/products?category=Smartphones">
                  Smartphones
                </Link>
              </li>
              <li>
                <Link to="/products?category=Accessories">
                  Accessories
                </Link>
              </li>
              <li>
                <Link to="/products">
                  All Products
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="col-lg-2 col-md-6 mb-4 mb-md-0 footer-column">
            <h5>Support</h5>
            <ul className="footer-links">
              <li>
                <Link to="/contact">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/shipping">
                  Shipping
                </Link>
              </li>
              <li>
                <Link to="/returns">
                  Returns
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="col-lg-4 col-md-6 mb-4 mb-md-0 footer-column">
            <h5>Newsletter</h5>
            <p>
              Subscribe to our newsletter for the latest updates and exclusive offers.
            </p>
            <div className="newsletter-form">
              <input
                type="email"
                className="newsletter-input"
                placeholder="Your email address"
                aria-label="Your email address"
              />
              <button
                className="newsletter-btn"
                type="button"
              >
                Subscribe
              </button>
            </div>
            
            <div className="mt-4">
              <div className="d-flex align-items-center mb-2">
                <FaMapMarkerAlt className="me-2" style={{color: '#ff008c'}} />
                <span>123 Tech Street, Digital City, 10001</span>
              </div>
              <div className="d-flex align-items-center mb-2">
                <FaPhone className="me-2" style={{color: '#ff008c'}} />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="d-flex align-items-center">
                <FaEnvelope className="me-2" style={{color: '#ff008c'}} />
                <span>support@techworld.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <div className="container">
          <p>
            &copy; {currentYear} <span>TechWorld Shop</span>. All rights reserved. Designed with ❤️
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
