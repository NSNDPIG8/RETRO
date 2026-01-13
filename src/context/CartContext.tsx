
import React, { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react';
import { CartItem, Product } from '../AuthPage/types';
import { 
  HashRouter, 
  Routes, 
  Route, 
  Link as RouterLink, 
  useLocation, 
  useNavigate, 
  useParams, 
  Navigate 
} from 'react-router-dom';

interface CartContextType {
  cartItems: CartItem[];
  isCartOpen: boolean;
  addToCart: (product: Product, size: string, quantity?: number) => void;
  removeFromCart: (id: number | string, size: string) => void;
  updateQuantity: (id: number | string, size: string, quantity: number) => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  clearCart: () => void;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'vintro_cart';

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize cart from localStorage if available
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync with localStorage whenever cartItems changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const toggleCart = () => setIsCartOpen(prev => !prev);

  const openCart = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsCartOpen(true);
  };

  const closeCart = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setIsCartOpen(false);
    }, 300); // 300ms delay to allow user to move mouse from icon to drawer
  };

  const addToCart = (product: Product, size: string, quantity: number = 1) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === product.id && item.selectedSize === size);
      if (existingItem) {
        return prev.map(item =>
          (item.id === product.id && item.selectedSize === size)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity: quantity, selectedSize: size }];
    });
    openCart();
  };

  const removeFromCart = (id: number | string, size: string) => {
    setCartItems(prev => prev.filter(item => !(item.id === id && item.selectedSize === size)));
  };

  const updateQuantity = (id: number | string, size: string, quantity: number) => {
    if (quantity < 1) return;
    setCartItems(prev =>
      prev.map(item =>
        (item.id === id && item.selectedSize === size)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      isCartOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      toggleCart,
      openCart,
      closeCart,
      clearCart,
      cartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// --- RE-EXPORT REACT ROUTER DOM ---
// Thay thế Custom Router bằng thư viện chuẩn để tránh lỗi Context
export { HashRouter, Routes, Route, useLocation, useNavigate, useParams, Navigate };

// Wrapper cho Link để xử lý scroll top
export const Link: React.FC<any> = ({ children, to, className, onClick, ...props }) => {
  return (
    <RouterLink 
      to={to} 
      className={className}
      onClick={(e) => {
        if (onClick) onClick(e);
        window.scrollTo(0, 0);
      }}
      {...props}
    >
      {children}
    </RouterLink>
  );
};
    