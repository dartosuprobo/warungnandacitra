import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import PromoSlider from '../components/PromoSlider';
import { FaPlus, FaUtensils, FaGlassCheers, FaDrumstickBite, FaThLarge } from 'react-icons/fa';

const ProductCard = ({ item, onAddToCart }) => {
  const regularPrice = Number(item.price);
  const promoPrice = Number(item.promo_price);
  const isPromo = Number.isFinite(promoPrice) && promoPrice > 0 && promoPrice < regularPrice;
  const currentPrice = isPromo ? promoPrice : regularPrice;

  return (
    <article className="group overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-900/10">
      <div className="relative h-36 overflow-hidden bg-orange-50 sm:h-44">
        <ProductImage name={item.name} imageUrl={item.image_url} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
        {isPromo && <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow">Promo</span>}
      </div>
      <div className="p-3.5 sm:p-4">
        <h3 className="line-clamp-2 min-h-12 text-sm font-bold leading-6 text-stone-800 sm:text-base" title={item.name}>{item.name}</h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-base font-extrabold text-primary sm:text-lg">Rp {currentPrice.toLocaleString('id-ID')}</p>
            {isPromo && <p className="text-xs font-medium text-stone-400 line-through">Rp {regularPrice.toLocaleString('id-ID')}</p>}
          </div>
          <button
            type="button"
            aria-label={`Tambah ${item.name} ke keranjang`}
            onClick={() => onAddToCart({ ...item, price: currentPrice })}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-100 text-primary transition hover:scale-105 hover:bg-primary hover:text-white">
            <FaPlus size={14} />
          </button>
        </div>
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
  const [addedMessage, setAddedMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const handleAddToCart = (product) => {
    addToCart(product);
    setAddedMessage(`${product.name} ditambahkan!`);
    setTimeout(() => setAddedMessage(''), 2000);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase.from('products').select('*').order('name');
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
  const filteredProducts = selectedCategory === 'Semua'
    ? products
    : products.filter(product => product.category === selectedCategory);

  if (loading) return <div className="grid min-h-[60vh] place-items-center text-base font-semibold text-primary">Memuat menu...</div>;
  if (error) return <div className="mx-auto my-12 max-w-xl rounded-2xl bg-red-50 p-5 text-center text-red-700">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-[#fffaf4]">
      {addedMessage && (
        <div role="status" className="fixed right-4 top-20 z-50 rounded-2xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-xl shadow-emerald-900/20 sm:right-8">
          {addedMessage}
        </div>
      )}

      <section className="px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="relative mx-auto flex min-h-[390px] max-w-7xl items-center overflow-hidden rounded-[2rem] bg-stone-900 px-6 py-12 text-white shadow-xl shadow-orange-950/10 sm:min-h-[440px] sm:px-10 lg:min-h-[500px] lg:px-16">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1800&q=85" alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/65 to-stone-950/15" />
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-orange-100 backdrop-blur sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Hangat, lezat, siap menemani hari
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Rasa rumahan,<br /><span className="text-orange-300">selalu bikin rindu.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              Nikmati pilihan makanan dan minuman favorit yang disiapkan segar untuk menemani setiap suasana.
            </p>
            <a href="#menu" className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white shadow-lg shadow-orange-950/25 transition hover:-translate-y-0.5 hover:bg-orange-600">
              Lihat menu <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Temukan favoritmu</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">Pilih kategori</h2>
          </div>
          <span className="hidden pb-1 text-sm text-stone-500 sm:block">Dimasak dengan sepenuh hati</span>
        </div>
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map(category => {
            const CategoryIcon = getCategoryIcon(category);
            const selected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedCategory(category)}
                className={`flex w-max shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${selected ? 'border-orange-200 bg-orange-50 text-primary shadow-sm' : 'border-stone-100 bg-white text-stone-700 hover:border-orange-100 hover:bg-orange-50/60'}`}
              >
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${selected ? 'bg-primary text-white' : 'bg-stone-100 text-stone-500'}`}>
                  <CategoryIcon size={18} />
                </span>
                <span className="whitespace-nowrap text-sm font-bold">{category}</span>
              </button>
            );
          })}
        </div>
      </section>

      <PromoSlider />

      <section id="menu" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Dibuat segar setiap hari</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {selectedCategory === 'Semua' ? 'Menu pilihan' : selectedCategory}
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
            <p className="text-stone-500">Tidak ada produk dalam kategori ini.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Menu;