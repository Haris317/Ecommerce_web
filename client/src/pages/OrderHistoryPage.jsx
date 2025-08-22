import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMyOrders } from '../features/orders/orderSlice';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';
import { FaClock, FaTruck, FaCheck, FaBoxOpen } from 'react-icons/fa';

const OrderHistoryPage = () => {
  const dispatch = useDispatch();

  const { orders, isLoading, isError, message } = useSelector(
    (state) => state.order
  );

  useEffect(() => {
    dispatch(getMyOrders());
  }, [dispatch]);
  
  // Function to render status badge with appropriate color
  const renderStatusBadge = (status) => {
    let badgeClass = 'bg-secondary';
    let icon = <FaClock />;
    
    switch(status) {
      case 'Processing':
        badgeClass = 'bg-warning text-dark';
        icon = <FaClock className="me-1" />;
        break;
      case 'Shipped':
        badgeClass = 'bg-primary';
        icon = <FaTruck className="me-1" />;
        break;
      case 'Delivered':
        badgeClass = 'bg-success';
        icon = <FaCheck className="me-1" />;
        break;
      case 'Cancelled':
        badgeClass = 'bg-danger';
        icon = <FaBoxOpen className="me-1" />;
        break;
      default:
        badgeClass = 'bg-secondary';
    }
    
    return (
      <span className={`badge ${badgeClass} p-2`}>
        {icon} {status}
      </span>
    );
  };

  return (
    <div className="container my-5">
      <h1 className="mb-4">Order History</h1>
      {isLoading ? (
        <Loader />
      ) : isError ? (
        <Message variant="danger">{message}</Message>
      ) : orders.length === 0 ? (
        <Message>You have no orders</Message>
      ) : (
        <div className="card shadow">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-striped table-hover mb-0">
                <thead className="table-light">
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
                  {orders.map((order) => (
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
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
