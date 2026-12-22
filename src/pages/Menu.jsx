import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useCart } from '../context/CartContext';
import { FaPlus } from 'react-icons/fa';

const ProductCard = ({ item, onAddToCart }) => {
  const getImageUrl = (name) => {
    const seed = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return `https://picsum.photos/seed/${seed}/400/300`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden group animate-fade-in-up">
      <div className="overflow-hidden h-40">
        <img src={getImageUrl(item.name)} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-800 h-12 truncate" title={item.name}>{item.name}</h3>
        <div className="flex justify-between items-center mt-4">
          <p className="text-xl font-extrabold text-orange-500">Rp {item.price.toLocaleString('id-ID')}</p>
          <button 
            onClick={() => onAddToCart(item)}
            className="bg-orange-100 text-primary p-2 rounded-full hover:bg-primary hover:text-white transition-all duration-300">
            <FaPlus />
          </button>
        </div>
      </div>
    </div>
  );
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

  if (loading) return <div className="flex justify-center items-center h-screen"><div className="text-xl font-bold text-primary">Memuat menu...</div></div>;
  if (error) return <div className="p-4 text-center text-red-600">Error: {error}</div>;

  return (
    <div className="bg-gray-50">
      {addedMessage && (
        <div className="fixed top-24 right-5 bg-green-600 text-white py-2 px-4 rounded-lg shadow-lg z-50 animate-bounce-in">
          {addedMessage}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative h-[50vh] sm:h-[60vh] flex items-center justify-center text-white text-center p-4">
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80" alt="Hero" className="absolute inset-0 w-full h-full object-cover"/>
        <div className="z-10 animate-fade-in-down">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">Warung Nanda Citra</h1>
          <h2 className="text-3xl sm:text-5xl font-bold text-primary">Untuk Setiap Suasana</h2>
          <p className="mt-4 max-w-2xl mx-auto">Temukan berbagai macam makanan dan minuman lezat yang disajikan langsung untuk Anda.</p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-8 px-4 sm:px-8 bg-gray-50 z-10">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Pilih Kategori</h2>
        {/* PERUBAHAN DI SINI: Kembali menggunakan overflow-x-auto dan menghapus flex-wrap */}
        <div className="flex justify-center gap-4 overflow-x-auto pb-4">
          {categories.map(category => (
            <div 
              key={category} 
              className="flex-shrink-0 w-24 text-center group cursor-pointer" 
              onClick={() => setSelectedCategory(category)}
            >
              <div className={`w-24 h-24 rounded-full bg-white shadow-md overflow-hidden p-2 border-4 transition-all duration-300 ${selectedCategory === category ? 'border-primary' : 'border-transparent group-hover:border-primary/30'}`}>
                 <img src={`https://picsum.photos/seed/${category}/100/100`} alt={category} className="w-full h-full object-cover rounded-full"/>
              </div>
              <p className={`mt-2 text-sm font-bold transition-colors duration-300 h-10 flex items-center justify-center text-center ${selectedCategory === category ? 'text-primary' : 'text-gray-700'}`}>{category}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Products Section */}
      <section className="px-4 sm:px-8 pb-12">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {filteredProducts.map(item => (
            <ProductCard key={item.id} item={item} onAddToCart={handleAddToCart} />
          ))}
        </div>
        {filteredProducts.length === 0 && !loading && (
          <div className="text-center col-span-full py-20">
            <p className="text-gray-500 text-lg">Tidak ada produk dalam kategori ini.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Menu;