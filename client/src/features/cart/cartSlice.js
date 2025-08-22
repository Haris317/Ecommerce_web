import { createSlice } from '@reduxjs/toolkit';

// Get cart items from localStorage
const cartItemsFromStorage = localStorage.getItem('cartItems')
  ? JSON.parse(localStorage.getItem('cartItems'))
  : [];

const shippingAddressFromStorage = localStorage.getItem('shippingAddress')
  ? JSON.parse(localStorage.getItem('shippingAddress'))
  : {};

const paymentMethodFromStorage = localStorage.getItem('paymentMethod')
  ? JSON.parse(localStorage.getItem('paymentMethod'))
  : '';

const initialState = {
  cartItems: cartItemsFromStorage,
  shippingAddress: shippingAddressFromStorage,
  paymentMethod: paymentMethodFromStorage,
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      
      // Ensure we have a consistent product ID field
      const productId = item._id || item.product;
      if (!productId) {
        console.error('Missing product ID in cart item:', item);
        return; // Don't add items without a product ID
      }
      
      // Create a properly formatted cart item
      const cartItem = {
        product: productId, // This is the key property needed for the API
        name: item.name,
        image: item.image,
        price: item.price,
        countInStock: item.countInStock,
        quantity: item.qty || item.quantity || 1,
      };
      
      const existItem = state.cartItems.find((x) => x.product === productId);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.product === productId ? cartItem : x
        );
      } else {
        state.cartItems = [...state.cartItems, cartItem];
      }

      // Update localStorage
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (x) => x.product !== action.payload
      );

      // Update localStorage
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;

      // Update localStorage
      localStorage.setItem(
        'shippingAddress',
        JSON.stringify(state.shippingAddress)
      );
    },
    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;

      // Update localStorage
      localStorage.setItem(
        'paymentMethod',
        JSON.stringify(state.paymentMethod)
      );
    },
    clearCartItems: (state) => {
      state.cartItems = [];

      // Update localStorage
      localStorage.removeItem('cartItems');
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  saveShippingAddress,
  savePaymentMethod,
  clearCartItems,
} = cartSlice.actions;

export default cartSlice.reducer;
