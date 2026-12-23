import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Menu from './pages/Menu';
import Queue from './pages/Queue';
import MyOrders from './pages/MyOrders';
import Admin from './pages/Admin';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-[#fffaf4] font-sans text-stone-800">
            <Header />
            <main className="pb-24 md:pb-0">
              <Routes>
                <Route path="/" element={<Menu />} />
                <Route path="/antrian" element={<Queue />} />
                <Route path="/pesanan-saya" element={<MyOrders />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/profil" element={<Profile />} />
              </Routes>
            </main>
            <BottomNav />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;