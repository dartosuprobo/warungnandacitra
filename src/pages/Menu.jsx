import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ProductImage';
import PromoSlider from '../components/PromoSlider';
import { Link } from 'react-router-dom';
import { FaPlus, FaUtensils, FaGlassCheers, FaDrumstickBite, FaThLarge } from 'react-icons/fa';
import { FiMapPin, FiSearch, FiX } from 'react-icons/fi';

const ProductCard = ({ item, onAddToCart }) => {
  const regularPrice = Number(item.price);
  const promoPrice = Number(item.promo_price);
  const isPromo = Number.isFinite(promoPrice) && promoPrice > 0 && promoPrice < regularPrice;
  const currentPrice = isPromo ? promoPrice : regularPrice;

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-stone-900/10 sm:rounded-3xl">
      <div className="relative h-32 overflow-hidden bg-orange-50 sm:h-44">
        <ProductImage name={item.name} imageUrl={item.image_url} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
        {isPromo && <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white shadow sm:text-[10px]">Promo</span>}
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-10 text-xs font-bold leading-5 text-stone-800 sm:min-h-12 sm:text-base sm:leading-6" title={item.name}>
          <Link to={`/produk/${item.id}`} className="transition hover:text-primary">{item.name}</Link>
        </h3>
        <Link to={`/produk/${item.id}`} className="mt-1 inline-block text-xs font-semibold text-primary hover:underline">Lihat detail</Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-primary sm:text-lg">Rp {currentPrice.toLocaleString('id-ID')}</p>
            {isPromo && <p className="text-xs font-medium text-stone-400 line-through">Rp {regularPrice.toLocaleString('id-ID')}</p>}
          </div>
          <button
            type="button"
            aria-label={`Tambah ${item.name} ke keranjang`}
            disabled={item.stock != null && Number(item.stock) <= 0}
            onClick={() => onAddToCart({ ...item, price: currentPrice })}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-100 text-primary transition hover:scale-105 hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-400 sm:h-10 sm:w-10">
            {item.stock != null && Number(item.stock) <= 0 ? <span className="text-[9px] font-bold">Habis</span> : <FaPlus size={14} />}
          </button>
        </div>
        {item.stock != null && <p className="mt-2 text-[10px] font-medium text-stone-500 sm:text-xs">{Number(item.stock) > 0 ? `Stok ${item.stock}` : 'Stok habis'}</p>}
      </div>
    </article>
  );
};

const getCategoryIcon = (category) => {
  const normalized = String(category).toLowerCase();
  if (normalized.includes('minum')) return FaGlassCheers;
  if (normalized.includes('lalap')) return FaDrumstickBite;
  if (normalized.includes('makan')) return FaUtensils;
  return FaThLarge;
};

const Menu = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const { user, profile } = useAuth();
  const [addedMessage, setAddedMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddToCart = (product) => {
    if (!addToCart(product)) {
      setAddedMessage(`Stok ${product.name} tidak mencukupi.`);
      setTimeout(() => setAddedMessage(''), 2000);
      return;
    }
    setAddedMessage(`${product.name} ditambahkan!`);
    setTimeout(() => setAddedMessage(''), 2000);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase.from('products').select('*').eq('is_active', true).order('name');
        if (error) throw error;
        setProducts(data);
      } catch (error) {
        console.error("Supabase error:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = ['Semua', ...new Set(products.map(p => p.category))];
  const categoryProducts = selectedCategory === 'Semua'
    ? products
    : products.filter(product => product.category === selectedCategory);
  const filteredProducts = categoryProducts.filter(product => (
    String(product.name).toLowerCase().includes(searchQuery.trim().toLowerCase())
  ));

  if (loading) return <div className="grid min-h-[60vh] place-items-center text-base font-semibold text-primary">Memuat menu...</div>;
  if (error) return <div className="mx-auto my-12 max-w-xl rounded-2xl bg-red-50 p-5 text-center text-red-700">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-[#fffaf4]">
      {addedMessage && (
        <div role="status" className="fixed right-4 top-20 z-50 rounded-2xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-xl shadow-emerald-900/20 sm:right-8">
          {addedMessage}
        </div>
      )}

      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mb-3 flex items-center">
          <Link to={user ? '/profil' : '/login'} className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 text-left transition hover:text-primary">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-100 text-primary"><FiMapPin size={17} /></span>
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-stone-500">Alamat pengantaran</span>
              <span className="block truncate text-xs font-bold text-stone-800 sm:text-sm">
                {profile?.address || (user ? 'Atur alamat di profil' : 'Masuk untuk mengatur alamat')}
              </span>
            </span>
          </Link>
        </div>
        <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-stone-100 bg-white px-4 shadow-sm focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-100">
          <FiSearch className="shrink-0 text-stone-400" size={18} />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari makanan atau minuman..."
            aria-label="Cari menu"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-0 focus:ring-0"
          />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery('')} aria-label="Hapus pencarian" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700">
              <FiX size={16} />
            </button>
          )}
        </div>
      </section>
      <PromoSlider />

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Temukan favoritmu</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">Pilih kategori</h2>
          </div>
          <span className="hidden pb-1 text-sm text-stone-500 sm:block">Dimasak dengan sepenuh hati</span>
        </div>
        <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:gap-3 sm:px-0">
          {categories.map(category => {
            const CategoryIcon = getCategoryIcon(category);
            const selected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedCategory(category)}
                className={`flex min-w-[78px] max-w-[108px] shrink-0 flex-col items-center gap-2 rounded-2xl border px-3 py-3 text-center transition sm:w-max sm:min-w-[104px] sm:max-w-none sm:flex-row sm:gap-3 sm:px-4 sm:text-left ${selected ? 'border-orange-200 bg-orange-50 text-primary shadow-sm' : 'border-stone-100 bg-white text-stone-700 hover:border-orange-100 hover:bg-orange-50/60'}`}
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl sm:h-11 sm:w-11 ${selected ? 'bg-primary text-white' : 'bg-stone-100 text-stone-500'}`}>
                  <CategoryIcon size={18} />
                </span>
                <span className="line-clamp-2 text-xs font-bold leading-4 sm:whitespace-nowrap sm:text-sm">{category}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="menu" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Dibuat segar setiap hari</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {searchQuery ? 'Hasil pencarian' : selectedCategory === 'Semua' ? 'Menu pilihan' : selectedCategory}
            </h2>
          </div>
          <span className="pb-1 text-xs font-medium text-stone-500 sm:text-sm">{filteredProducts.length} pilihan</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredProducts.map(item => (
            <ProductCard key={item.id} item={item} onAddToCart={handleAddToCart} />
          ))}
        </div>
        {filteredProducts.length === 0 && !loading && (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <p className="text-stone-500">{searchQuery ? 'Menu tidak ditemukan. Coba kata kunci lain.' : 'Tidak ada produk dalam kategori ini.'}</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Menu;