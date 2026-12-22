import React from 'react';

const Sidebar = () => {
  return (
    <div className="hidden lg:block w-64 bg-gray-800 text-white p-4">
      <h2 className="text-2xl font-bold mb-4">Warung Nanda Citra</h2>
      <nav>
        <ul>
          <li className="mb-2"><a href="#" className="hover:text-gray-300">Menu</a></li>
          <li className="mb-2"><a href="#" className="hover:text-gray-300">Antrian</a></li>
          <li className="mb-2"><a href="#" className="hover:text-gray-300">Pesanan Saya</a></li>
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;