import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Menu from './pages/Menu';
import ProductDetail from './pages/ProductDetail';
import Queue from './pages/Queue';
import MyOrders from './pages/MyOrders';
import Admin from './pages/Admin';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { StoreSettingsProvider, useStoreSettings } from './context/StoreSettingsContext';
import WhatsAppButton from './components/WhatsAppButton';

const AppLayout = () => {
  const { error: settingsError } = useStoreSettings();

  return (
    <Router>
      {settingsError && (
        <div role="alert" className="bg-red-50 px-4 py-2 text-center text-xs font-medium text-red-700 sm:text-sm">
          Gagal memuat pengaturan warung: {settingsError}
        </div>
      )}
      <div className="min-h-screen bg-[#fffaf4] font-sans text-stone-800">
        <Header />
        <main className="pb-24 md:pb-0">
          <Routes>
            <Route path="/" element={<Menu />} />
            <Route path="/produk/:productId" element={<ProductDetail />} />
            <Route path="/antrian" element={<Queue />} />
            <Route path="/pesanan-saya" element={<MyOrders />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/kebijakan-privasi" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="border-t border-orange-100 bg-white px-4 py-5 text-center text-xs text-stone-500">
          <Link to="/kebijakan-privasi" className="font-semibold hover:text-primary">Kebijakan Privasi</Link>
        </footer>
        <BottomNav />
        <WhatsAppButton />
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <StoreSettingsProvider>
          <AppLayout />
        </StoreSettingsProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;