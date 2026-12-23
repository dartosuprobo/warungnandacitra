import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaUser, FaShoppingBag, FaAngleDown, FaSignOutAlt } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStoreSettings } from '../context/StoreSettingsContext';

const Header = () => {
  const { cartItems } = useCart();
  const { user, profile, signOut } = useAuth();
  const { settings } = useStoreSettings();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = async () => {
    await signOut();
    setDropdownOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-orange-100/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[76px] lg:px-8">
        <NavLink to="/" className="flex min-w-0 items-center gap-2.5">
          <img src="/logo.svg" alt="" className="h-9 w-9 shrink-0" />
          <span className="truncate text-base font-extrabold tracking-tight text-stone-800 sm:text-lg lg:text-xl">{settings.store_name}</span>
        </NavLink>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Navigasi utama">
          <NavLink to="/" end className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-orange-50 text-primary' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'}`}>Beranda</NavLink>
          <NavLink to="/antrian" className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-orange-50 text-primary' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'}`}>Antrian</NavLink>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="relative">
              <button
                type="button"
                aria-expanded={dropdownOpen}
                aria-label="Menu akun"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex min-h-11 items-center gap-2 rounded-full px-2.5 text-stone-600 transition hover:bg-orange-50 hover:text-primary sm:px-3"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-orange-100 text-primary"><FaUser size={14} /></span>
                <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">{profile?.name || 'Pengguna'}</span>
                <FaAngleDown className="hidden text-xs sm:block" />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-2xl border border-stone-100 bg-white p-1.5 shadow-xl shadow-stone-900/10">
                  <NavLink to="/profil" onClick={() => setDropdownOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50">Profil Saya</NavLink>
                  {profile?.is_admin && (
                    <NavLink to="/admin" onClick={() => setDropdownOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50">Dasbor Admin</NavLink>
                  )}
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50">
                    <FaSignOutAlt /> Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/login" aria-label="Masuk" className="flex min-h-11 items-center gap-2 rounded-full px-2.5 text-stone-600 transition hover:bg-orange-50 hover:text-primary sm:px-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-orange-100 text-primary"><FaUser size={14} /></span>
              <span className="hidden text-sm font-semibold sm:inline">Masuk</span>
            </NavLink>
          )}

          <NavLink to="/pesanan-saya" aria-label="Keranjang dan pesanan" className="relative grid h-11 w-11 place-items-center rounded-full bg-stone-100 text-stone-700 transition hover:bg-orange-100 hover:text-primary">
            <FaShoppingBag size={17} />
            <span className="sr-only">Keranjang</span>
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </NavLink>
        </div>
      </div>
    </header>
  );
};

export default Header;