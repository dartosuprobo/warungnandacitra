import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHome, FaListAlt, FaClipboardList, FaUser } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const { cartItems } = useCart();
  const { user } = useAuth();
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navLinkClasses = "flex min-w-14 flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-stone-500 transition-colors";
  const activeNavLinkClasses = "bg-orange-50 text-primary";

  return (
    <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/80 bg-white/95 px-2 pt-2 shadow-[0_-8px_30px_rgba(41,37,36,0.08)] backdrop-blur-xl md:hidden" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.5rem)' }}>
      <div className="mx-auto flex max-w-lg items-center justify-around">
      <NavLink to="/" end className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
        <FaHome size={22} />
        <span className="text-[11px] font-semibold">Beranda</span>
      </NavLink>
      <NavLink to="/antrian" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
        <FaListAlt size={22} />
        <span className="text-[11px] font-semibold">Antrian</span>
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
        <span className="text-[11px] font-semibold">Pesanan</span>
      </NavLink>
      {user && (
        <NavLink to="/profil" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
          <FaUser size={22} />
          <span className="text-[11px] font-semibold">Profil</span>
        </NavLink>
      )}
      </div>
    </nav>
  );
};

export default BottomNav;