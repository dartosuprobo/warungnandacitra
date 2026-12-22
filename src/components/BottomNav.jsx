import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHome, FaListAlt, FaClipboardList, FaUser } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const { cartItems } = useCart();
  const { user } = useAuth();
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navLinkClasses = "flex flex-col items-center gap-1 text-gray-500";
  const activeNavLinkClasses = "text-primary";

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)] flex justify-around p-2 z-10">
      <NavLink to="/" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
        <FaHome size={22} />
        <span className="text-xs">Home</span>
      </NavLink>
      <NavLink to="/antrian" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
        <FaListAlt size={22} />
        <span className="text-xs">Antrian</span>
      </NavLink>
      <NavLink to="/pesanan-saya" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
        <div className="relative">
          <FaClipboardList size={22} />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
              {totalItems}
            </span>
          )}
        </div>
        <span className="text-xs">Pesanan</span>
      </NavLink>
      {user && (
        <NavLink to="/profil" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
          <FaUser size={22} />
          <span className="text-xs">Profil</span>
        </NavLink>
      )}
    </nav>
  );
};

export default BottomNav;