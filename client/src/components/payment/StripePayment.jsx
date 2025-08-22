import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { FaCreditCard, FaLock } from 'react-icons/fa';
import { createPaymentIntent, getStripeConfig, reset } from '../../features/payment/paymentSlice';
import { toast } from 'react-toastify';
import './StripePayment.css';

const CheckoutForm = ({ amount, onPaymentSuccess, onPaymentError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useDispatch();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const { paymentIntent, isLoading, isError, message } = useSelector((state) => state.payment);

  useEffect(() => {
    if (amount > 0) {
      dispatch(createPaymentIntent({ amount }));
    }
  }, [dispatch, amount]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const card = elements.getElement(CardElement);

    if (!paymentIntent?.clientSecret) {
      toast.error('Payment setup failed. Please try again.');
      setIsProcessing(false);
      return;
    }

    const { error, paymentIntent: confirmedPayment } = await stripe.confirmCardPayment(
      paymentIntent.clientSecret,
      {
        payment_method: {
          card: card,
        }
      }
    );

    setIsProcessing(false);

    if (error) {
      toast.error(error.message);
      onPaymentError && onPaymentError(error);
    } else if (confirmedPayment.status === 'succeeded') {
      toast.success('Payment successful!');
      onPaymentSuccess && onPaymentSuccess(confirmedPayment);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
        fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
        fontSmoothing: 'antialiased',
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="stripe-form">
      <div className="payment-header">
        <FaCreditCard />
        <h3>Payment Details</h3>
      </div>
      
      <div className="card-element-container">
        <CardElement options={cardElementOptions} />
      </div>
      
      <div className="payment-amount">
        <span>Total: ${amount.toFixed(2)}</span>
      </div>
      
      <button 
        type="submit" 
        disabled={!stripe || isProcessing || isLoading}
        className="pay-button"
      >
        {isProcessing ? (
          <>
            <div className="payment-spinner"></div>
            Processing...
          </>
        ) : (
          <>
            <FaLock />
            Pay ${amount.toFixed(2)}
          </>
        )}
      </button>
      
      <div className="payment-security">
        <FaLock />
        <span>Your payment information is secure and encrypted</span>
      </div>
    </form>
  );
};

const StripePayment = ({ amount, onPaymentSuccess, onPaymentError }) => {
  const dispatch = useDispatch();
  const { stripeConfig } = useSelector((state) => state.payment);
  const [stripePromise, setStripePromise] = useState(null);

  useEffect(() => {
    dispatch(getStripeConfig());
  }, [dispatch]);

  useEffect(() => {
    if (stripeConfig?.publishableKey) {
      setStripePromise(loadStripe(stripeConfig.publishableKey));
    }
  }, [stripeConfig]);

  if (!stripePromise) {
    return <div className="payment-loading">Loading payment system...</div>;
  }

  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm 
        amount={amount} 
        onPaymentSuccess={onPaymentSuccess}
        onPaymentError={onPaymentError}
      />
    </Elements>
  );
};

export default StripePayment;