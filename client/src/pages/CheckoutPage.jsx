import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  saveShippingAddress,
  savePaymentMethod,
  clearCartItems
} from '../features/cart/cartSlice';
import { createOrder } from '../features/orders/orderSlice';
import { toast } from 'react-toastify';
import Loader from '../components/ui/Loader';
import { FaTruck, FaCreditCard, FaCheckCircle, FaArrowLeft, FaArrowRight, FaShoppingCart } from 'react-icons/fa';
import './Checkout.css';
import axios from 'axios';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { cartItems, shippingAddress, paymentMethod: savedPaymentMethod } =
    useSelector((state) => state.cart);
  const { order, isLoading, isSuccess, isError, message } = useSelector((state) => state.order);

  // Shipping address state
  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState(
    savedPaymentMethod || 'PayPal'
  );

  // Checkout steps state
  const [step, setStep] = useState(1);

  // Calculate prices
  const itemsPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const shippingPrice = itemsPrice > 500 ? 0 : 25;
  const taxPrice = Number((0.15 * itemsPrice).toFixed(2));
  const totalPrice = (itemsPrice + shippingPrice + taxPrice).toFixed(2);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=checkout');
    }

    if (cartItems.length === 0) {
      navigate('/cart');
    }

    if (isSuccess && order) {
      navigate(`/order/${order._id}`);
    }
  }, [navigate, user, cartItems, isSuccess, order]);

  // Helper function to check if a string looks like a valid MongoDB ObjectId
  const isValidObjectId = (id) => {
    return id && typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/);
  };

  const submitShippingAddress = (e) => {
    e.preventDefault();
    dispatch(
      saveShippingAddress({ address, city, postalCode, country })
    );
    setStep(2);
  };

  const submitPaymentMethod = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    setStep(3);
  };

  const placeOrderHandler = () => {
    try {
      // Check if required information is filled
      if (!address || !city || !postalCode || !country) {
        toast.error('Please complete your shipping information');
        setStep(1);
        return;
      }
      
      if (!paymentMethod) {
        toast.error('Please select a payment method');
        setStep(2);
        return;
      }
      
      // Validate cart items
      const invalidItems = cartItems.filter(item => !item.product);
      if (invalidItems.length > 0) {
        console.error('Invalid cart items found:', invalidItems);
        toast.error('Some items in your cart are invalid. Please remove them and try again.');
        return;
      }
      
      // Check for valid MongoDB ObjectIds
      const itemsWithInvalidIds = cartItems.filter(item => !isValidObjectId(item.product));
      if (itemsWithInvalidIds.length > 0) {
        console.error('Items with invalid MongoDB IDs:', itemsWithInvalidIds);
        toast.error('Some product IDs in your cart are not in the correct format. This may cause order processing to fail.');
      }
      
      // Format order items correctly
      const orderItems = cartItems.map((item) => {
        // Ensure item has a valid image path
        let imagePath = item.image;
        
        // If image is missing or null, set a default image path
        if (!imagePath) {
          console.warn(`Item ${item.name} is missing an image, using default image`);
          imagePath = '/uploads/sample.jpg';
        }
        
        // If image doesn't start with a slash, add one
        if (imagePath && !imagePath.startsWith('/')) {
          imagePath = '/' + imagePath;
        }
        
        return {
          product: item.product,  // This should be the MongoDB ID string
          name: item.name,
          quantity: item.quantity || 1,
          image: imagePath,
          price: item.price
        };
      });
      
      // Ensure payment method matches one of the allowed values in the model
      const validPaymentMethod = paymentMethod === 'Cash on Delivery' || 
                                paymentMethod === 'PayPal' || 
                                paymentMethod === 'Credit Card' 
                                ? paymentMethod 
                                : 'PayPal'; // Default to PayPal if not valid
      
      // Ensure valid values for price calculations
      const validItemsPrice = parseFloat(itemsPrice) || 0;
      const validShippingPrice = parseFloat(shippingPrice) || 0;
      const validTaxPrice = parseFloat(taxPrice) || 0;
      const validTotalPrice = parseFloat(totalPrice) || 0;
      
      // Log the order data for debugging
      console.log('Submitting order with data:', {
        orderItems,
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: validPaymentMethod,
        itemsPrice: validItemsPrice,
        shippingPrice: validShippingPrice,
        taxPrice: validTaxPrice,
        totalPrice: validTotalPrice
      });
      
      // Dispatch create order action
      dispatch(
        createOrder({
          orderItems,
          shippingAddress: {
            address,
            city,
            postalCode,
            country,
          },
          paymentMethod: validPaymentMethod,
          itemsPrice: validItemsPrice,
          shippingPrice: validShippingPrice,
          taxPrice: validTaxPrice,
          totalPrice: validTotalPrice,
        })
      )
        .unwrap()
        .then((data) => {
          console.log('Order created successfully:', data);
          toast.success('Order placed successfully!');
          dispatch(clearCartItems());
          // Navigate to order page after short delay
          setTimeout(() => {
            navigate(`/order/${data._id}`);
          }, 1500);
        })
        .catch((error) => {
          console.error('Order creation error:', error);
          if (error.response && error.response.data) {
            toast.error(`Order error: ${error.response.data.message || error.message}`);
          } else {
            toast.error('Failed to place order. Please check server connection or try again later.');
          }
        });
    } catch (error) {
      console.error('Order placement error:', error);
      toast.error('An error occurred while preparing your order');
    }
  };

  // Test order function - can be used to diagnose order issues
  const testOrderConnection = async () => {
    try {
      // Create a simple test order
      const testOrderData = {
        orderItems: [
          {
            name: "Test Product",
            quantity: 1,
            image: "/uploads/sample.jpg",
            price: 19.99,
            product: "650d9b4d0c5b7c2d3e4f5a6b" // Make sure this is a valid product ID format
          }
        ],
        shippingAddress: {
          address: "123 Test St",
          city: "Test City",
          postalCode: "12345",
          country: "Test Country"
        },
        paymentMethod: "PayPal", // Must be one of: 'PayPal', 'Credit Card', or 'Cash on Delivery'
        itemsPrice: 19.99,
        shippingPrice: 0,
        taxPrice: 0,
        totalPrice: 19.99
      };
      
      console.log('Testing order connection with data:', testOrderData);
      
      // Make a direct axios call to test the connection
      const token = user.token;
      const response = await axios.post(
        'http://localhost:5000/api/orders',
        testOrderData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          timeout: 5000
        }
      );
      
      console.log('Test order response:', response.data);
      toast.success('Test order connection successful!');
    } catch (error) {
      console.error('Test order error:', error);
      if (error.response) {
        toast.error(`Server error: ${error.response.status} - ${error.response.data.message || 'Unknown error'}`);
      } else if (error.request) {
        toast.error('No response from server. Is the server running?');
      } else {
        toast.error(`Error: ${error.message}`);
      }
    }
  };

  // More thorough cart debugging function
  const debugCartItems = () => {
    console.log('CART DEBUGGING:');
    console.log('Total items in cart:', cartItems.length);
    
    console.log('CART ITEM INSPECTION:');
    cartItems.forEach((item, index) => {
      console.log(`Item ${index + 1}:`);
      console.log('- Name:', item.name);
      console.log('- Product ID:', item.product);
      console.log('- Product ID type:', typeof item.product);
      console.log('- Valid MongoDB ID format:', isValidObjectId(item.product));
      console.log('- Quantity:', item.quantity);
      console.log('- Price:', item.price);
      console.log('- Image:', item.image);
      console.log('- Has valid image path?', !!item.image);
      console.log('-------------------');
    });
    
    // Check order data format requirements
    console.log('CHECKING AGAINST ORDER SCHEMA:');
    console.log('All items have product ID?', cartItems.every(item => !!item.product));
    console.log('All items have valid MongoDB format IDs?', cartItems.every(item => isValidObjectId(item.product)));
    console.log('All items have image paths?', cartItems.every(item => !!item.image));
    console.log('Payment method is valid?', ['PayPal', 'Credit Card', 'Cash on Delivery'].includes(paymentMethod));
    console.log('All required shipping fields present?', !!(address && city && postalCode && country));
    
    // Display a toast with results
    toast.info('Cart debugging info logged to console.');
  };

  // Function to clear and reset the cart data
  const resetCartData = () => {
    if (window.confirm('This will clear your entire cart. Are you sure?')) {
      dispatch(clearCartItems());
      toast.success('Cart has been cleared. You can now add items again.');
      // Redirect to products page
      navigate('/products');
    }
  };

  return (
    <div className="container my-4">
      <div className="row mb-4">
        <div className="col">
          <div className="checkout-steps d-flex justify-content-center mb-4">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>
              <FaTruck className="step-icon" />
              <span className="step-text">Shipping</span>
            </div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <FaCreditCard className="step-icon" />
              <span className="step-text">Payment</span>
            </div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <FaCheckCircle className="step-icon" />
              <span className="step-text">Place Order</span>
            </div>
          </div>
        </div>
      </div>

      {isLoading && <Loader />}
      
      {isError && (
        <div className="alert alert-danger mb-4">
          <h4 className="alert-heading">Error Processing Your Order</h4>
          <p>We encountered a problem while processing your order: {message}</p>
          <hr />
          <p className="mb-0">Common causes and solutions:</p>
          <ul className="mt-2">
            <li><strong>Server connection:</strong> Ensure the backend is running at http://localhost:5000</li>
            <li><strong>Authentication:</strong> Your session may have expired, try signing in again</li>
            <li><strong>Product IDs:</strong> The cart may contain invalid products</li>
            <li><strong>Data format:</strong> Order data might need to match the expected format</li>
          </ul>
          <div className="mt-3">
            <button 
              className="btn btn-sm btn-outline-primary me-2" 
              onClick={() => console.log('Current cart data:', cartItems)}
            >
              Log Cart Data
            </button>
            <button 
              className="btn btn-sm btn-outline-primary me-2" 
              onClick={testOrderConnection}
            >
              Test Server Connection
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={resetCartData}
            >
              Reset Cart
            </button>
          </div>
        </div>
      )}

      <div className="row">
        <div className="col-md-8">
          {step === 1 && (
            <div className="card mb-4">
              <div className="card-body">
                <h2 className="card-title">Shipping Address</h2>
                <form onSubmit={submitShippingAddress}>
                  <div className="mb-3">
                    <label htmlFor="address" className="form-label">
                      Address
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="address"
                      placeholder="Enter address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="city" className="form-label">
                      City
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="city"
                      placeholder="Enter city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="postalCode" className="form-label">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="postalCode"
                      placeholder="Enter postal code"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="country" className="form-label">
                      Country
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="country"
                      placeholder="Enter country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary">
                    Continue <FaArrowRight className="ms-2" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="card mb-4">
              <div className="card-body">
                <h2 className="card-title">Payment Method</h2>
                <form onSubmit={submitPaymentMethod}>
                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="paymentMethod"
                        id="PayPal"
                        value="PayPal"
                        checked={paymentMethod === 'PayPal'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor="PayPal">
                        PayPal or Credit Card
                      </label>
                    </div>
                    {paymentMethod === 'PayPal' && (
                      <div className="mt-2 ms-4 payment-details">
                        <div className="d-flex gap-2 mb-2">
                          <img src="/images/paypal-logo.png" alt="PayPal" width="60" onError={(e) => e.target.style.display = 'none'} />
                          <img src="/images/credit-cards.png" alt="Credit Cards" width="120" onError={(e) => e.target.style.display = 'none'} />
                        </div>
                        <p className="text-muted small">
                          You'll be redirected to PayPal to complete your payment securely.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="paymentMethod"
                        id="CreditCard"
                        value="Credit Card"
                        checked={paymentMethod === 'Credit Card'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor="CreditCard">
                        Credit Card (Direct)
                      </label>
                    </div>
                    {paymentMethod === 'Credit Card' && (
                      <div className="mt-2 ms-4 payment-details">
                        <div className="mb-3">
                          <label htmlFor="cardNumber" className="form-label">Card Number</label>
                          <input type="text" className="form-control" id="cardNumber" placeholder="1234 5678 9012 3456" />
                        </div>
                        <div className="row mb-3">
                          <div className="col-md-6">
                            <label htmlFor="expiry" className="form-label">Expiry Date</label>
                            <input type="text" className="form-control" id="expiry" placeholder="MM/YY" />
                          </div>
                          <div className="col-md-6">
                            <label htmlFor="cvv" className="form-label">CVV</label>
                            <input type="text" className="form-control" id="cvv" placeholder="123" />
                          </div>
                        </div>
                        <div className="mb-3">
                          <label htmlFor="nameOnCard" className="form-label">Name on Card</label>
                          <input type="text" className="form-control" id="nameOnCard" />
                        </div>
                        <p className="text-muted small">
                          Your card information is transmitted securely using industry-standard encryption.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="paymentMethod"
                        id="COD"
                        value="Cash on Delivery"
                        checked={paymentMethod === 'Cash on Delivery'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor="COD">
                        Cash on Delivery
                      </label>
                    </div>
                    {paymentMethod === 'Cash on Delivery' && (
                      <div className="mt-2 ms-4 payment-details">
                        <p className="text-muted small">
                          Pay with cash when your order is delivered to your doorstep.
                          <br />
                          Additional fee of $5 may apply for Cash on Delivery orders.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-between">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setStep(1)}
                    >
                      <FaArrowLeft className="me-2" /> Back
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Continue <FaArrowRight className="ms-2" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="card mb-4">
              <div className="card-body">
                <h2 className="card-title">Order Summary</h2>
                <div className="mb-4">
                  <h3>Shipping</h3>
                  <p>
                    <strong>Address:</strong> {address}, {city} {postalCode},{' '}
                    {country}
                  </p>
                </div>

                <div className="mb-4">
                  <h3>Payment Method</h3>
                  <p>
                    <strong>Method:</strong> {paymentMethod}
                  </p>
                </div>

                <div className="mb-4">
                  <h3>Order Items</h3>
                  <div className="list-group">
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
                          <div className="col-md-6">{item.name}</div>
                          <div className="col-md-4 text-end">
                            {item.quantity} x ${item.price.toFixed(2)} = $
                            {(item.quantity * item.price).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setStep(2)}
                  >
                    <FaArrowLeft className="me-2" /> Back
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title">Order Summary</h2>
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span>Items:</span>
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
              {step === 3 && (
                <>
                  <div className="alert alert-info mb-3">
                    <small>
                      <strong>Note:</strong> For this demo, ensure your backend server is running at http://localhost:5000. 
                      The order may not process if the server is not available.
                    </small>
                    <button 
                      type="button" 
                      className="btn btn-sm btn-link text-primary" 
                      onClick={() => {
                        debugCartItems();
                      }}
                    >
                      Debug Cart
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-sm btn-link text-primary ms-2" 
                      onClick={testOrderConnection}
                    >
                      Test Connection
                    </button>
                  </div>
                
                  <div className="alert alert-warning mb-3">
                    <small>
                      <strong>Important:</strong> Each product must have a valid image path.
                      If you're seeing errors about missing images, try clearing your cart and adding items again.
                    </small>
                    <button
                      type="button"
                      className="btn btn-sm btn-link text-warning"
                      onClick={resetCartData}
                    >
                      Reset Cart
                    </button>
                  </div>
                  
                  <div className="d-grid">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={cartItems.length === 0}
                      onClick={placeOrderHandler}
                    >
                      <FaShoppingCart className="me-2" /> Place Order
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
