import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, reset } from '../features/auth/authSlice';
import { getMyOrders } from '../features/orders/orderSlice';
import { toast } from 'react-toastify';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';

const ProfilePage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
    phone: '',
  });
  
  const [activeTab, setActiveTab] = useState('profile');

  const { name, email, password, confirmPassword, address, phone } = formData;

  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );
  
  const { orders, isLoading: ordersLoading, isError: ordersError, message: ordersMessage } = useSelector(
    (state) => state.order
  );
  
  // Helper function to safely access user properties
  const getUserProperty = (property) => {
    if (!user) return null;
    // Direct property access
    if (user[property] !== undefined) return user[property];
    // Nested user object (from login/register)
    if (user.user && user.user[property] !== undefined) return user.user[property];
    return null;
  };

  useEffect(() => {
    if (user) {
      setFormData({
        name: getUserProperty('name') || '',
        email: getUserProperty('email') || '',
        password: '',
        confirmPassword: '',
        address: getUserProperty('address') || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: '',
        },
        phone: getUserProperty('phone') || '',
      });
    }

    if (isError) {
      toast.error(message);
    }

    if (isSuccess) {
      toast.success('Profile updated successfully');
    }

    dispatch(reset());
    dispatch(getMyOrders());
  }, [user, isError, isSuccess, message, dispatch]);

  const onChange = (e) => {
    if (e.target.name.includes('.')) {
      const [parent, child] = e.target.name.split('.');
      setFormData((prevState) => ({
        ...prevState,
        [parent]: {
          ...prevState[parent],
          [child]: e.target.value,
        },
      }));
    } else {
      setFormData((prevState) => ({
        ...prevState,
        [e.target.name]: e.target.value,
      }));
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
    } else {
      const userData = {
        name,
        email,
        password: password ? password : undefined,
        address,
        phone,
      };

      dispatch(updateProfile(userData));
    }
  };

  // Function to render status badge with appropriate color
  const renderStatusBadge = (status) => {
    let badgeClass = 'bg-secondary';
    
    switch(status) {
      case 'Processing':
        badgeClass = 'bg-warning text-dark';
        break;
      case 'Shipped':
        badgeClass = 'bg-primary';
        break;
      case 'Delivered':
        badgeClass = 'bg-success';
        break;
      case 'Cancelled':
        badgeClass = 'bg-danger';
        break;
      default:
        badgeClass = 'bg-secondary';
    }
    
    return <span className={`badge ${badgeClass}`}>{status}</span>;
  };

  return (
    <div className="container my-5">
      <h1 className="mb-4">My Account</h1>
      
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile Information
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            My Orders
          </button>
        </li>
      </ul>
      
      {activeTab === 'profile' ? (
        <div className="card shadow">
          <div className="card-body p-4">
            {isLoading && <Loader />}

            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  value={name}
                  onChange={onChange}
                  placeholder="Enter your name"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={email}
                  onChange={onChange}
                  placeholder="Enter your email"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={password}
                  onChange={onChange}
                  placeholder="Enter new password (leave blank to keep current)"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={onChange}
                  placeholder="Confirm new password"
                />
              </div>

              <h3 className="mb-3">Address</h3>

              <div className="mb-3">
                <label htmlFor="street" className="form-label">
                  Street
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="street"
                  name="address.street"
                  value={address.street}
                  onChange={onChange}
                  placeholder="Enter street address"
                />
              </div>

              <div className="row mb-3">
                <div className="col">
                  <label htmlFor="city" className="form-label">
                    City
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="city"
                    name="address.city"
                    value={address.city}
                    onChange={onChange}
                    placeholder="Enter city"
                  />
                </div>
                <div className="col">
                  <label htmlFor="state" className="form-label">
                    State
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="state"
                    name="address.state"
                    value={address.state}
                    onChange={onChange}
                    placeholder="Enter state"
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col">
                  <label htmlFor="zipCode" className="form-label">
                    Zip Code
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="zipCode"
                    name="address.zipCode"
                    value={address.zipCode}
                    onChange={onChange}
                    placeholder="Enter zip code"
                  />
                </div>
                <div className="col">
                  <label htmlFor="country" className="form-label">
                    Country
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="country"
                    name="address.country"
                    value={address.country}
                    onChange={onChange}
                    placeholder="Enter country"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="phone" className="form-label">
                  Phone
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="phone"
                  name="phone"
                  value={phone}
                  onChange={onChange}
                  placeholder="Enter phone number"
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Update Profile
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="card shadow">
          <div className="card-body p-4">
            <h2 className="mb-3">My Orders</h2>
            {ordersLoading ? (
              <Loader />
            ) : ordersError ? (
              <Message variant="danger">{ordersMessage}</Message>
            ) : orders?.length === 0 ? (
              <Message>You have no orders</Message>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>DATE</th>
                      <th>TOTAL</th>
                      <th>PAID</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders?.map((order) => (
                      <tr key={order._id}>
                        <td>{order._id}</td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>${order.totalPrice.toFixed(2)}</td>
                        <td>
                          {order.isPaid ? (
                            <span className="text-success">✓</span>
                          ) : (
                            <span className="text-danger">✗</span>
                          )}
                        </td>
                        <td>
                          {renderStatusBadge(order.status)}
                        </td>
                        <td>
                          <Link
                            to={`/order/${order._id}`}
                            className="btn btn-sm btn-primary"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
