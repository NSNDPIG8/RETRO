
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, Product } from '../../AuthPage/types';
import { RootState } from '../store';

interface CartState {
  items: CartItem[];
  isQuickCartOpen: boolean;
  // Added comment above fix: Added isDrawerOpen property to manage the visibility state of the side cart drawer.
  isDrawerOpen: boolean;
}

const initialState: CartState = {
  items: [],
  isQuickCartOpen: false,
  isDrawerOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product: Product; size: string; quantity: number }>) => {
      const { product, size, quantity } = action.payload;
      
      const existingItem = state.items.find(
        (item) => String(item.id) === String(product.id) && item.selectedSize === size
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          ...product,
          selectedSize: size,
          quantity: quantity,
        });
      }
      
      // Open the small floating cart dropdown in the navbar
      state.isQuickCartOpen = true;
    },
    removeFromCart: (state, action: PayloadAction<{ productId: string | number; size: string }>) => {
      state.items = state.items.filter(
        (item) => !(String(item.id) === String(action.payload.productId) && item.selectedSize === action.payload.size)
      );
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string | number; size: string; quantity: number }>
    ) => {
      const { productId, size, quantity } = action.payload;
      const item = state.items.find((item) => String(item.id) === String(productId) && item.selectedSize === size);
      if (item) {
        item.quantity = Math.max(1, quantity);
      }
    },
    setQuickCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isQuickCartOpen = action.payload;
    },
    // Added comment above fix: Added setDrawerOpen action to toggle the sidebar cart drawer.
    setDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isDrawerOpen = action.payload;
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, setQuickCartOpen, setDrawerOpen } = cartSlice.actions;

// Selectors
export const selectCartTotal = (state: RootState) =>
  state.cart.items.reduce((total, item) => total + item.price * item.quantity, 0);

export const selectTotalCartItems = (state: RootState) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0);

export default cartSlice.reducer;
