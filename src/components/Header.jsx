import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaSearch, FaUser, FaShoppingCart, FaSignOutAlt, FaAngleDown } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { cartItems } = useCart();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navLinkClasses = "text-gray-600 hover:text-primary transition-colors duration-300";
  const activeNavLinkClasses = "text-primary font-bold";

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="hidden sm:flex sticky top-0 bg-white/80 backdrop-blur-lg shadow-sm z-10 items-center justify-between p-4 border-b">
      <div className="flex items-center gap-2">
        <img src="/logo.svg" alt="Logo" className="h-8 w-8" />
        <h1 className="text-2xl font-extrabold text-dark">Warung Nanda Citra</h1>
      </div>
      <nav className="flex items-center gap-8">
        <NavLink to="/" className={({ isActive }) => isActive ? activeNavLinkClasses : navLinkClasses}>Home</NavLink>
        <NavLink to="/antrian" className={({ isActive }) => isActive ? activeNavLinkClasses : navLinkClasses}>Antrian</NavLink>
      </nav>
      <div className="flex items-center gap-6">
        <button className="text-gray-600 hover:text-primary"><FaSearch size={20} /></button>
        
        {user ? (
          <div className="relative">
            <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 text-gray-600 hover:text-primary">
              <FaUser size={20} />
              <span>{profile?.name || 'Pengguna'}</span>
              <FaAngleDown />
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
                <NavLink to="/profil" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profil</NavLink>
                {profile?.is_admin && (
                  <NavLink to="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Dasbor Admin</NavLink>
                )}
                <button onClick={handleLogout} className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Logout</button>
              </div>
            )}
          </div>
        ) : (
          <NavLink to="/login" className="text-gray-600 hover:text-primary">
            <FaUser size={20} />
          </NavLink>
        )}

        <NavLink to="/pesanan-saya" className="relative text-gray-600 hover:text-primary">
          <FaShoppingCart size={24} />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
              {totalItems}
            </span>
          )}
        </NavLink>
      </div>
    </header>
  );
};

export default Header;