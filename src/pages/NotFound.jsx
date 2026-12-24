import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="mx-auto my-12 max-w-xl rounded-3xl border border-stone-100 bg-white p-8 text-center shadow-sm sm:my-20">
    <p className="text-sm font-bold uppercase tracking-widest text-primary">404</p>
    <h1 className="mt-2 text-2xl font-extrabold text-stone-900">Halaman tidak ditemukan</h1>
    <p className="mt-2 text-sm text-stone-500">Tautan mungkin sudah berubah atau tidak tersedia.</p>
    <Link to="/" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-5 font-bold text-white hover:bg-orange-600">Kembali ke menu</Link>
  </div>
);

export default NotFound;
