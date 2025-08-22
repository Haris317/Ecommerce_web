import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import { login, reset } from '../features/auth/authSlice';
import { toast } from 'react-toastify';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';
import './Auth.css';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const { email, password } = formData;

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  const redirect = location.search ? location.search.split('=')[1] : '/';

  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    if (isSuccess || user) {
      // Check if there's a redirectAfterLogin value in localStorage
      const redirectPath = localStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        // Clear the localStorage item
        localStorage.removeItem('redirectAfterLogin');
        // Navigate to the saved path
        navigate(redirectPath);
      } else {
        // Use the regular redirect parameter
        navigate(redirect);
      }
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch, redirect]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    const userData = {
      email,
      password,
    };

    dispatch(login(userData));
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-card-body">
          <h1 className="auth-title">
            <FaSignInAlt /> Login
          </h1>

          {isLoading && (
            <div className="auth-loader">
              <Loader />
            </div>
          )}

          <form onSubmit={onSubmit}>
            <div className="auth-form-group">
              <label htmlFor="email" className="auth-form-label">
                Email Address
              </label>
              <input
                type="email"
                className="auth-form-control"
                id="email"
                name="email"
                value={email}
                onChange={onChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="password" className="auth-form-label">
                Password
              </label>
              <input
                type="password"
                className="auth-form-control"
                id="password"
                name="password"
                value={password}
                onChange={onChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="auth-submit-btn" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              New Customer?{' '}
              <Link
                to={
                  redirect
                    ? `/register?redirect=${redirect}`
                    : '/register'
                }
              >
                <FaUserPlus /> Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
