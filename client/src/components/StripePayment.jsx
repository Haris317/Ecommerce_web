import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { useDispatch } from 'react-redux';
import { payOrder } from '../features/orders/orderSlice';
import { toast } from 'react-toastify';
import axios from 'axios';

const stripePromise = loadStripe('pk_test_51RFwhHRvgGj7eTuEEBuJLXL4jcP2aNlTtlWRRKDqHcL61TOfgn7fyyWp7swEYEctcExRAIvP75dSoNYGn0iuYO4500VzeaytJB');

const CheckoutForm = ({ order, token }) => {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useDispatch();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    try {
      // Create payment intent
      const { data } = await axios.post(
        'http://localhost:5000/api/payment/create-intent',
        {
          amount: order.totalPrice,
          orderId: order._id
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const { clientSecret } = data;

      // Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      if (result.error) {
        toast.error(result.error.message);
      } else {
        // Payment succeeded
        const paymentResult = {
          id: result.paymentIntent.id,
          status: result.paymentIntent.status,
          update_time: new Date().toISOString(),
          payer: { email_address: 'customer@example.com' }
        };

        dispatch(payOrder({ orderId: order._id, paymentResult }));
        toast.success('Payment successful!');
      }
    } catch (error) {
      toast.error('Payment failed: ' + error.message);
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label">Card Details</label>
        <div className="p-3 border rounded">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
              },
            }}
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn btn-primary w-100"
      >
        {processing ? 'Processing...' : `Pay $${order.totalPrice.toFixed(2)}`}
      </button>
    </form>
  );
};

const StripePayment = ({ order, token }) => {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm order={order} token={token} />
    </Elements>
  );
};

export default StripePayment;