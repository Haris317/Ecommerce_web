import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getOrders } from '../../features/orders/orderSlice';
import { getProducts } from '../../features/products/productSlice';
import Loader from '../../components/ui/Loader';
import Message from '../../components/ui/Message';

const DashboardPage = () => {
  const dispatch = useDispatch();

  const { orders, isLoading: ordersLoading } = useSelector(
    (state) => state.order
  );
  const { products, isLoading: productsLoading } = useSelector(
    (state) => state.product
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getOrders());
    dispatch(getProducts());
  }, [dispatch]);

  // Calculate statistics
  const totalSales = orders
    ? orders.reduce((acc, order) => acc + order.totalPrice, 0)
    : 0;
  const paidOrders = orders ? orders.filter((order) => order.isPaid).length : 0;
  const deliveredOrders = orders
    ? orders.filter((order) => order.isDelivered).length
    : 0;
  const lowStockProducts = products
    ? products.filter((product) => product.stock < 5).length
    : 0;

  if (!user || user.user.role !== 'admin') {
    return <Message variant="danger">Access denied. Admin only.</Message>;
  }

  return (
    <div className="container my-4">
      <h1 className="mb-4">Admin Dashboard</h1>

      {(ordersLoading || productsLoading) && <Loader />}

      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card bg-primary text-white h-100">
            <div className="card-body">
              <h5 className="card-title">Total Sales</h5>
              <h2 className="card-text">${totalSales.toFixed(2)}</h2>
            </div>
            <div className="card-footer d-flex align-items-center justify-content-between">
              <Link to="/admin/orders" className="text-white">
                View Details
              </Link>
              <i className="fas fa-angle-right"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-success text-white h-100">
            <div className="card-body">
              <h5 className="card-title">Products</h5>
              <h2 className="card-text">{products ? products.length : 0}</h2>
            </div>
            <div className="card-footer d-flex align-items-center justify-content-between">
              <Link to="/admin/products" className="text-white">
                View Details
              </Link>
              <i className="fas fa-angle-right"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-warning text-white h-100">
            <div className="card-body">
              <h5 className="card-title">Orders</h5>
              <h2 className="card-text">{orders ? orders.length : 0}</h2>
            </div>
            <div className="card-footer d-flex align-items-center justify-content-between">
              <Link to="/admin/orders" className="text-white">
                View Details
              </Link>
              <i className="fas fa-angle-right"></i>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card bg-danger text-white h-100">
            <div className="card-body">
              <h5 className="card-title">Low Stock</h5>
              <h2 className="card-text">{lowStockProducts}</h2>
            </div>
            <div className="card-footer d-flex align-items-center justify-content-between">
              <Link to="/admin/products" className="text-white">
                View Details
              </Link>
              <i className="fas fa-angle-right"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title">Recent Orders</h5>
            </div>
            <div className="card-body">
              {ordersLoading ? (
                <Loader />
              ) : orders && orders.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order._id}>
                          <td>{order._id.substring(0, 8)}...</td>
                          <td>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td>${order.totalPrice.toFixed(2)}</td>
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
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Message>No orders found</Message>
              )}
            </div>
            <div className="card-footer">
              <Link to="/admin/orders" className="btn btn-primary">
                View All Orders
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title">Order Statistics</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <h6>Paid Orders</h6>
                <div className="progress">
                  <div
                    className="progress-bar bg-success"
                    role="progressbar"
                    style={{
                      width: `${
                        orders && orders.length > 0
                          ? (paidOrders / orders.length) * 100
                          : 0
                      }%`,
                    }}
                    aria-valuenow={paidOrders}
                    aria-valuemin="0"
                    aria-valuemax={orders ? orders.length : 0}
                  >
                    {paidOrders} / {orders ? orders.length : 0}
                  </div>
                </div>
              </div>
              <div className="mb-3">
                <h6>Delivered Orders</h6>
                <div className="progress">
                  <div
                    className="progress-bar bg-primary"
                    role="progressbar"
                    style={{
                      width: `${
                        orders && orders.length > 0
                          ? (deliveredOrders / orders.length) * 100
                          : 0
                      }%`,
                    }}
                    aria-valuenow={deliveredOrders}
                    aria-valuemin="0"
                    aria-valuemax={orders ? orders.length : 0}
                  >
                    {deliveredOrders} / {orders ? orders.length : 0}
                  </div>
                </div>
              </div>
              <div className="mb-3">
                <h6>Processing Orders</h6>
                <div className="progress">
                  <div
                    className="progress-bar bg-warning"
                    role="progressbar"
                    style={{
                      width: `${
                        orders && orders.length > 0
                          ? ((orders.length - deliveredOrders) / orders.length) *
                            100
                          : 0
                      }%`,
                    }}
                    aria-valuenow={
                      orders ? orders.length - deliveredOrders : 0
                    }
                    aria-valuemin="0"
                    aria-valuemax={orders ? orders.length : 0}
                  >
                    {orders ? orders.length - deliveredOrders : 0} /{' '}
                    {orders ? orders.length : 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
