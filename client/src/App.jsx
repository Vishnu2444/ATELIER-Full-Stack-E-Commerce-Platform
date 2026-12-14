import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import DynamicBackground from './components/DynamicBackground';
import Navbar from './components/Navbar';
import CategoryRibbon from './components/CategoryRibbon';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import OrdersPage from './pages/OrdersPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <CurrencyProvider>
            <AuthProvider>
              <CartProvider>
                <DynamicBackground />
                <div className="min-h-screen w-full relative z-10 flex flex-col">
                  <Navbar />
                  <CategoryRibbon />
                  <CartDrawer />
                  <Routes>
                    <Route path="/" element={<CatalogPage />} />
                    <Route path="/products/:idOrSlug" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/admin" element={<AdminPage />} />
                  </Routes>
                  <Footer />
                </div>
              </CartProvider>
            </AuthProvider>
          </CurrencyProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
