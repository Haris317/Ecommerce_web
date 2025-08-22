import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaTrash, FaArrowLeft, FaShoppingCart } from 'react-icons/fa';
import { addToCart, removeFromCart } from '../features/cart/cartSlice';
import Message from '../components/ui/Message';

const CartPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  // Calculate prices
  const itemsPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const shippingPrice = itemsPrice > 500 ? 0 : 25;
  const taxPrice = Number((0.15 * itemsPrice).toFixed(2));
  const totalPrice = (itemsPrice + shippingPrice + taxPrice).toFixed(2);

  const updateCartHandler = (product, quantity) => {
    dispatch(addToCart({ ...product, quantity }));
  };

  const removeFromCartHandler = (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    if (!user) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="container my-4">
      <h1 className="mb-4">Shopping Cart</h1>
      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <FaShoppingCart size={50} className="text-muted mb-3" />
          <h2>Your cart is empty</h2>
          <p className="lead">
            Looks like you haven't added any products to your cart yet.
          </p>
          <Link to="/products" className="btn btn-primary mt-3">
            <FaArrowLeft className="me-2" /> Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="row">
          <div className="col-md-8">
            <div className="list-group mb-4">
              {cartItems.map((item) => (
                <div className="list-group-item" key={item.product}>
                  <div className="row align-items-center">
                    <div className="col-md-2">
                      <img
                        src={`http://localhost:5000${item.image}`}
                        alt={item.name}
                        className="img-fluid rounded"
                      />
                    </div>
                    <div className="col-md-3">
                      <Link to={`/product/${item.product}`}>{item.name}</Link>
                    </div>
                    <div className="col-md-2">${item.price.toFixed(2)}</div>
                    <div className="col-md-2">
                      <select
                        className="form-select"
                        value={item.quantity}
                        onChange={(e) =>
                          updateCartHandler(
                            item,
                            Number(e.target.value)
                          )
                        }
                      >
                        {[...Array(item.stock).keys()].map((x) => (
                          <option key={x + 1} value={x + 1}>
                            {x + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-2">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                    <div className="col-md-1">
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeFromCartHandler(item.product)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/products" className="btn btn-outline-primary">
              <FaArrowLeft className="me-2" /> Continue Shopping
            </Link>
          </div>
          <div className="col-md-4">
            <div className="card">
              <div className="card-body">
                <h2 className="card-title">Order Summary</h2>
                <hr />
                <div className="d-flex justify-content-between mb-2">
                  <span>Items ({cartItems.reduce((acc, item) => acc + item.quantity, 0)}):</span>
                  <span>${itemsPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping:</span>
                  <span>${shippingPrice.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Tax:</span>
                  <span>${taxPrice.toFixed(2)}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-4">
                  <span className="fw-bold">Total:</span>
                  <span className="fw-bold">${totalPrice}</span>
                </div>
                <div className="d-grid">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={cartItems.length === 0}
                    onClick={checkoutHandler}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
