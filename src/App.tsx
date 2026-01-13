import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';

// Import Provider (Đảm bảo đường dẫn này đúng với file của bạn)
import { CartProvider } from './context/CartContext'; 

// Components & Overlays
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SearchOverlay from './components/SearchOverlay';
import ChatWidget from './components/ChatWidget';

// Pages
import Home from './pages/Home';
import AuthPage from './AuthPage/AuthPage';
import AccountPage from './pages/AccountPage';
import AdminDashboard from './admin/AdminDashboard';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ContactPage from './pages/ContactPage';
import NewsPage from './pages/NewsPage';
import BlogPostPage from './pages/BlogPostPage';
import AboutPage from './pages/AboutPage';

import { mockApi } from './utils/mockApi'; 
import { User } from './AuthPage/types';

// Bảo vệ Route Admin
const AdminRoute = ({ children, user }: { children: React.ReactNode, user: User | null }) => {
  if (!user) return <Navigate to="/login" replace />;
  if (!user.isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Khởi tạo user từ localStorage khi ứng dụng tải
  useEffect(() => {
    const currentUser = mockApi.getCurrentUser();
    setUser(currentUser);
  }, []);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    navigate(loggedInUser.isAdmin ? '/admin' : '/account');
  };

  const handleLogout = async () => { 
    await mockApi.logout(); 
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminRoute && (
        <Navbar 
          onOpenSearch={() => setIsSearchOpen(true)}
          currentUser={user} 
          onLogout={handleLogout} 
        />
      )}
      
      <main className={isAdminRoute ? "h-screen overflow-hidden" : "flex-grow"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<BlogPostPage />} />
          <Route path="/about" element={<AboutPage />} />
          
          <Route 
            path="/login" 
            element={user ? <Navigate to="/account" /> : <AuthPage onLogin={handleLoginSuccess} />} 
          />
          <Route 
            path="/account" 
            element={user ? <AccountPage user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/*" 
            element={
              <AdminRoute user={user}>
                <AdminDashboard user={user} />
              </AdminRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      
      {!isAdminRoute && (
        <>
          <Footer />
          <CartDrawer />
          <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
          <ChatWidget />
        </>
      )}
    </div>
  );
};

export default function App() {
  return (
    <Router>
      {/* Bao bọc toàn bộ AppContent bằng CartProvider để useCart() hoạt động */}
      <CartProvider>
        <AppContent />
      </CartProvider>
    </Router>
  );
}