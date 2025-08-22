import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaArrowLeft, FaTruck, FaCheck, FaBoxOpen, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import {
  getOrderDetails,
  payOrder,
  deliverOrder,
  resetOrder,
  updateOrderStatus,
} from '../features/orders/orderSlice';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';
import StripePayment from '../components/StripePayment';
import { toast } from 'react-toastify';
import './Orders.css';

const OrderPage = () => {
  const { id: orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [newStatus, setNewStatus] = useState('');
  const [notFound, setNotFound] = useState(false);

  const { order, isLoading, isError, message } = useSelector(
    (state) => state.order
  );
  const { user, token } = useSelector((state) => state.auth);

  // Retry mechanism
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  useEffect(() => {
    // Clear any previous order state when loading a new order
    dispatch(resetOrder());
    
    // Add better error logging
    console.log(`Attempting to fetch order with ID: ${orderId}`);
    
    const fetchOrderDetails = () => {
      // Get order details with enhanced error handling
      dispatch(getOrderDetails(orderId))
        .unwrap()
        .then(orderData => {
          console.log('Successfully fetched order:', orderData);
          setNewStatus(orderData.status || 'Processing');
          setNotFound(false); // Reset not found state on success
        })
        .catch(error => {
          console.error('Error fetching order details:', error);
          
          // Check for specific error conditions
          if (typeof error === 'string' && error.includes('not found')) {
            setNotFound(true);
            toast.error('Order not found - it may have been deleted or the ID is incorrect');
          } else if (typeof error === 'string' && error.includes('not authorized')) {
            toast.error('You are not authorized to view this order');
            // Redirect to login after a delay if not authorized
            setTimeout(() => navigate('/login'), 2000);
          } else if (retryCount < maxRetries) {
            // Retry after a delay
            toast.info(`Retrying to fetch order... (${retryCount + 1}/${maxRetries})`);
            setTimeout(() => {
              setRetryCount(prev => prev + 1);
              fetchOrderDetails();
            }, 2000); // 2 second delay before retry
          } else {
            toast.error(`Failed to load order: ${error}`);
          }
        });
    };
    
    fetchOrderDetails();
      
  }, [dispatch, orderId, navigate, maxRetries]);



  const successPaymentHandler = (paymentResult) => {
    dispatch(payOrder({ orderId, paymentResult }));
    toast.success('Payment successful');
  };

  const deliverHandler = () => {
    dispatch(deliverOrder(orderId));
    toast.success('Order marked as delivered');
  };
  
  const updateStatusHandler = () => {
    if (newStatus && newStatus !== order.status) {
      dispatch(updateOrderStatus({ orderId, status: newStatus }));
      toast.success(`Order status updated to ${newStatus}`);
    }
  };
  
  const getStatusIcon = (status) => {
    switch(status) {
      case 'Processing':
        return <FaClock className="text-warning" />;
      case 'Shipped':
        return <FaTruck className="text-primary" />;
      case 'Delivered':
        return <FaCheck className="text-success" />;
      case 'Cancelled':
        return <FaBoxOpen className="text-danger" />;
      default:
        return <FaClock className="text-secondary" />;
    }
  };
  
  const getProgressBarWidth = (status) => {
    switch(status) {
      case 'Processing': return '25%';
      case 'Shipped': return '75%';
      case 'Delivered': return '100%';
      case 'Cancelled': return '100%';
      default: return '0%';
    }
  };
  
  const getProgressBarClass = (status) => {
    switch(status) {
      case 'Processing': return 'bg-warning';
      case 'Shipped': return 'bg-primary';
      case 'Delivered': return 'bg-success';
      case 'Cancelled': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  return (
    <div className="container my-4">
      <Link to="/profile" className="btn btn-light mb-4">
        <FaArrowLeft /> Go Back
      </Link>
      
      {isLoading ? (
        <Loader />
      ) : isError ? (
        <Message variant="danger">{message}</Message>
      ) : !order ? (
        <Message variant="info">Order not found or still loading...</Message>
      ) : (
        <>
          <h1 className="mb-4">Order {order._id}</h1>
          
          {/* Order Status Tracker */}
          <div className="card mb-4">
            <div className="card-body">
              <h2 className="card-title">Order Status</h2>
              
              <div className="d-flex align-items-center mb-3">
                <span className="me-2">{getStatusIcon(order.status)}</span>
                <span className={`badge ${
                  order.status === 'Delivered'
                    ? 'bg-success'
                    : order.status === 'Shipped'
                    ? 'bg-primary'
                    : order.status === 'Cancelled'
                    ? 'bg-danger'
                    : 'bg-warning text-dark'
                } p-2`}>
                  {order.status}
                </span>
                <span className="ms-2">
                  {order.status === 'Delivered' && `(${new Date(order.deliveredAt).toLocaleDateString()})`}
                </span>
              </div>
              
              {order.status !== 'Cancelled' && (
                <div className="progress mb-3" style={{ height: '20px' }}>
                  <div 
                    className={`progress-bar ${getProgressBarClass(order.status)}`}
                    role="progressbar" 
                    style={{ width: getProgressBarWidth(order.status) }}
                    aria-valuenow={order.status === 'Processing' ? 25 : order.status === 'Shipped' ? 75 : 100} 
                    aria-valuemin="0" 
                    aria-valuemax="100"
                  >
                    {order.status}
                  </div>
                </div>
              )}
              
              <div className="d-flex justify-content-between mb-3">
                <span className="text-center">
                  <FaClock className={order.status === 'Processing' || order.status === 'Shipped' || order.status === 'Delivered' ? 'text-success' : 'text-secondary'} />
                  <br />
                  Processing
                </span>
                <span className="text-center">
                  <FaTruck className={order.status === 'Shipped' || order.status === 'Delivered' ? 'text-success' : 'text-secondary'} />
                  <br />
                  Shipped
                </span>
                <span className="text-center">
                  <FaCheck className={order.status === 'Delivered' ? 'text-success' : 'text-secondary'} />
                  <br />
                  Delivered
                </span>
              </div>
              
              {user && user?.user?.role === 'admin' && (
                <div className="mt-3">
                  <h5>Update Status</h5>
                  <div className="d-flex">
                    <select 
                      className="form-select me-2" 
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <button 
                      className="btn btn-primary"
                      onClick={updateStatusHandler}
                      disabled={newStatus === order.status}
                    >
                      Update
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="row">
            <div className="col-md-8">
              <div className="card mb-4">
                <div className="card-body">
                  <h2 className="card-title">Shipping</h2>
                  <p>
                    <strong>Name: </strong> {user?.user?.name || 'N/A'}
                  </p>
                  <p>
                    <strong>Email: </strong> {user?.user?.email || 'N/A'}
                  </p>
                  <p>
                    <strong>Address: </strong>
                    {order.shippingAddress?.address || 'N/A'}, {order.shippingAddress?.city || 'N/A'}{' '}
                    {order.shippingAddress?.postalCode || 'N/A'},{' '}
                    {order.shippingAddress?.country || 'N/A'}
                  </p>
                  {order.isDelivered ? (
                    <Message variant="success">
                      Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                    </Message>
                  ) : (
                    <Message variant="warning">Not Delivered</Message>
                  )}
                </div>
              </div>

              <div className="card mb-4">
                <div className="card-body">
                  <h2 className="card-title">Payment Method</h2>
                  <p>
                    <strong>Method: </strong>
                    {order.paymentMethod}
                  </p>
                  {order.isPaid ? (
                    <Message variant="success">
                      Paid on {new Date(order.paidAt).toLocaleDateString()}
                    </Message>
                  ) : (
                    <Message variant="warning">Not Paid</Message>
                  )}
                </div>
              </div>

              <div className="card mb-4">
                <div className="card-body">
                  <h2 className="card-title">Order Items</h2>
                  {!order.orderItems || order.orderItems.length === 0 ? (
                    <Message>Order is empty</Message>
                  ) : (
                    <div className="list-group">
                      {order.orderItems.map((item, index) => (
                        <div className="list-group-item" key={index}>
                          <div className="row align-items-center">
                            <div className="col-md-2">
                              {item.image ? (
                                <img
                                  src={`http://localhost:5000${item.image}`}
                                  alt={item.name || 'Product'}
                                  className="img-fluid rounded"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div className="bg-light d-flex align-items-center justify-content-center rounded" style={{height: '80px'}}>
                                  <span className="text-muted">No Image</span>
                                </div>
                              )}
                            </div>
                            <div className="col-md-6">
                              <Link to={`/product/${item.product}`}>
                                {item.name}
                              </Link>
                            </div>
                            <div className="col-md-4">
                              {item.quantity} x ${(item.price || 0).toFixed(2)} = $
                              {((item.quantity || 0) * (item.price || 0)).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card">
                <div className="card-body">
                  <h2 className="card-title">Order Summary</h2>
                  <div className="list-group list-group-flush">
                    <div className="list-group-item d-flex justify-content-between">
                      <span>Items</span>
                      <span>${(order.itemsPrice || 0).toFixed(2)}</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between">
                      <span>Shipping</span>
                      <span>${(order.shippingPrice || 0).toFixed(2)}</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between">
                      <span>Tax</span>
                      <span>${(order.taxPrice || 0).toFixed(2)}</span>
                    </div>
                    <div className="list-group-item d-flex justify-content-between">
                      <span>Total</span>
                      <span>${(order.totalPrice || 0).toFixed(2)}</span>
                    </div>
                  </div>

                  {!order.isPaid && (
                    <div className="mt-3">
                      <h5>Payment</h5>
                      <StripePayment order={order} token={token} />
                    </div>
                  )}

                  {user && user?.user?.role === 'admin' && order?.isPaid && !order?.isDelivered && (
                    <div className="d-grid mt-3">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={deliverHandler}
                      >
                        Mark As Delivered
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default OrderPage;
