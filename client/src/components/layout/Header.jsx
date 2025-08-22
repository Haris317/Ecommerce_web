import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaShoppingCart, FaUser, FaSignOutAlt, FaSignInAlt, FaLaptop, FaHome, FaBoxOpen } from 'react-icons/fa';
import { logout } from '../../features/auth/authSlice';
import './Header.css'; // We'll create this CSS file

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  // Helper function to safely access user properties
  const getUserProperty = (property) => {
    if (!user) return null;
    // Direct property access
    if (user[property] !== undefined) return user[property];
    // Nested user object (from login/register)
    if (user.user && user.user[property] !== undefined) return user.user[property];
    return null;
  };

  // Calculate total items in cart
  const cartItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const onLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  // Toggle dropdown
  const toggleDropdown = (e) => {
    e.preventDefault();
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Check if link is active
  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen) {
        const dropdown = document.querySelector('.custom-dropdown');
        if (dropdown && !dropdown.contains(event.target)) {
          setIsDropdownOpen(false);
        }
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Get user name and role safely
  const userName = getUserProperty('name') || 'User';
  const userRole = getUserProperty('role');
  const isAdmin = userRole === 'admin';

  return (
    <header className={`modern-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <div className="logo-container">
          <Link to="/" className="logo">
            <FaLaptop className="logo-icon" />
            <span className="logo-text">TechHub</span>
          </Link>
        </div>
        
        <div className="mobile-toggle" onClick={toggleMobileMenu}>
          <div className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <nav className={`main-nav ${mobileMenuOpen ? 'active' : ''}`}>
          <ul className="nav-links">
            <li className={`nav-item ${isActive('/')}`}>
              <Link to="/" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                <FaHome className="nav-icon" />
                <span>Home</span>
              </Link>
            </li>
            <li className={`nav-item ${isActive('/products')}`}>
              <Link to="/products" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                <FaBoxOpen className="nav-icon" />
                <span>Products</span>
              </Link>
            </li>
          </ul>
          
          <ul className="nav-actions">
            <li className={`nav-item cart-item ${isActive('/cart')}`}>
              <Link to="/cart" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
                <div className="icon-container">
                  <FaShoppingCart className="nav-icon" />
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                </div>
                
              </Link>
            </li>
            
            {user ? (
              <li className={`nav-item custom-dropdown ${isDropdownOpen ? 'active' : ''}`}>
                <a
                  href="#"
                  className="nav-link dropdown-toggle"
                  onClick={toggleDropdown}
                >
                  <FaUser className="nav-icon" />
                  <span>{userName}</span>
                </a>
                <ul className={`dropdown-menu ${isDropdownOpen ? 'show' : ''}`}>
                  <li>
                    <Link className="dropdown-item" to="/profile" onClick={() => {
                      setIsDropdownOpen(false);
                      setMobileMenuOpen(false);
                    }}>
                      Profile
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/order-history" onClick={() => {
                      setIsDropdownOpen(false);
                      setMobileMenuOpen(false);
                    }}>
                      Orders
                    </Link>
                  </li>
                  {isAdmin && (
                    <>
                      <li className="dropdown-divider"></li>
                      <li>
                        <Link className="dropdown-item admin-link" to="/admin/dashboard" onClick={() => {
                          setIsDropdownOpen(false);
                          setMobileMenuOpen(false);
                        }}>
                          Dashboard
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item admin-link" to="/admin/products" onClick={() => {
                          setIsDropdownOpen(false);
                          setMobileMenuOpen(false);
                        }}>
                          Products
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item admin-link" to="/admin/orders" onClick={() => {
                          setIsDropdownOpen(false);
                          setMobileMenuOpen(false);
                        }}>
                          Orders
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item admin-link" to="/admin/users" onClick={() => {
                          setIsDropdownOpen(false);
                          setMobileMenuOpen(false);
                        }}>
                          Users
                        </Link>
                      </li>
                    </>
                  )}
                  <li className="dropdown-divider"></li>
                  <li>
                    <button className="dropdown-item logout-item" onClick={() => {
                      onLogout();
                      setIsDropdownOpen(false);
                      setMobileMenuOpen(false);
                    }}>
                      <FaSignOutAlt /> Logout
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <li className={`nav-item ${isActive('/login')}`}>
                <Link to="/login" className="nav-link login-link" onClick={() => setMobileMenuOpen(false)}>
                  <FaSignInAlt className="nav-icon" />
                  <span>Login</span>
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
