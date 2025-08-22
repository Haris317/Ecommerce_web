import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getOrders, updateOrderStatus } from '../../features/orders/orderSlice';
import Loader from '../../components/ui/Loader';
import Message from '../../components/ui/Message';
import { toast } from 'react-toastify';

const OrdersPage = () => {
  const dispatch = useDispatch();
  const [statusFilter, setStatusFilter] = useState('All');

  const { orders, isLoading, isError, message } = useSelector(
    (state) => state.order
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.user.role === 'admin') {
      dispatch(getOrders());
    }
  }, [dispatch, user]);

  const updateStatusHandler = (orderId, status) => {
    dispatch(updateOrderStatus({ orderId, status }));
    toast.success(`Order status updated to ${status}`);
  };

  const filteredOrders = statusFilter === 'All'
    ? orders
    : orders?.filter(order => order.status === statusFilter);

  if (!user || user.user.role !== 'admin') {
    return <Message variant="danger">Access denied. Admin only.</Message>;
  }

  return (
    <div className="container my-4">
      <h1 className="mb-4">Orders</h1>

      <div className="mb-4">
        <div className="btn-group">
          <button
            className={`btn ${
              statusFilter === 'All' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => setStatusFilter('All')}
          >
            All
          </button>
          <button
            className={`btn ${
              statusFilter === 'Processing' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => setStatusFilter('Processing')}
          >
            Processing
          </button>
          <button
            className={`btn ${
              statusFilter === 'Shipped' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => setStatusFilter('Shipped')}
          >
            Shipped
          </button>
          <button
            className={`btn ${
              statusFilter === 'Delivered' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => setStatusFilter('Delivered')}
          >
            Delivered
          </button>
          <button
            className={`btn ${
              statusFilter === 'Cancelled' ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => setStatusFilter('Cancelled')}
          >
            Cancelled
          </button>
        </div>
      </div>

      {isLoading ? (
        <Loader />
      ) : isError ? (
        <Message variant="danger">{message}</Message>
      ) : filteredOrders?.length === 0 ? (
        <Message>No orders found</Message>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>USER</th>
                <th>DATE</th>
                <th>TOTAL</th>
                <th>PAID</th>
                <th>DELIVERED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders?.map((order) => (
                <tr key={order._id}>
                  <td>{order._id}</td>
                  <td>{order.user?.name}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>${order.totalPrice.toFixed(2)}</td>
                  <td>
                    {order.isPaid ? (
                      new Date(order.paidAt).toLocaleDateString()
                    ) : (
                      <span className="text-danger">Not Paid</span>
                    )}
                  </td>
                  <td>
                    {order.isDelivered ? (
                      new Date(order.deliveredAt).toLocaleDateString()
                    ) : (
                      <span className="text-danger">Not Delivered</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        order.status === 'Delivered'
                          ? 'bg-success'
                          : order.status === 'Shipped'
                          ? 'bg-primary'
                          : order.status === 'Cancelled'
                          ? 'bg-danger'
                          : 'bg-warning'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex">
                      <Link
                        to={`/order/${order._id}`}
                        className="btn btn-sm btn-info me-2"
                      >
                        Details
                      </Link>
                      <div className="dropdown">
                        <button
                          className="btn btn-sm btn-secondary dropdown-toggle"
                          type="button"
                          id={`dropdownMenuButton-${order._id}`}
                          data-bs-toggle="dropdown"
                          aria-expanded="false"
                        >
                          Update
                        </button>
                        <ul
                          className="dropdown-menu"
                          aria-labelledby={`dropdownMenuButton-${order._id}`}
                        >
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() =>
                                updateStatusHandler(order._id, 'Processing')
                              }
                            >
                              Processing
                            </button>
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() =>
                                updateStatusHandler(order._id, 'Shipped')
                              }
                            >
                              Shipped
                            </button>
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() =>
                                updateStatusHandler(order._id, 'Delivered')
                              }
                            >
                              Delivered
                            </button>
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() =>
                                updateStatusHandler(order._id, 'Cancelled')
                              }
                            >
                              Cancelled
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
