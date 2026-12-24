
import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import ProductImage from '../components/ProductImage';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiBox } from 'react-icons/fi';

const MyOrders = () => {
  const { cartItems, addToCart, removeFromCart, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { settings } = useStoreSettings();
  const [pastOrders, setPastOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);

  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const serviceFee = Number(settings.service_fee) || 0;
  const total = subtotal + serviceFee;

  useEffect(() => {
    const fetchPastOrders = async () => {
      if (!user) return;
      setLoadingHistory(true);
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*, products(name))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (error) throw error;
        setPastOrders(data);
      } catch (error) {
        console.error("Error fetching past orders:", error);
      } finally {
        setLoadingHistory(false);
      }
    };

    if (cartItems.length === 0) {
      fetchPastOrders();
    }
  }, [user, cartItems.length]);

  const handleCreateOrder = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (cartItems.length === 0) {
      alert("Keranjang Anda kosong!");
      return;
    }

    const hasDeliveryCoordinates = profile?.latitude != null
      && profile?.longitude != null
      && Number.isFinite(Number(profile.latitude))
      && Number.isFinite(Number(profile.longitude));
    const deliveryAddress = profile?.address?.trim() || null;

    if (!deliveryAddress && !hasDeliveryCoordinates) {
      alert('Isi alamat atau pilih titik lokasi rumah di Profil sebelum membuat pesanan.');
      navigate('/profil');
      return;
    }

    setCreatingOrder(true);
    try {
      const { data: orderData, error: orderError } = await supabase.rpc('create_customer_order', {
        p_items: cartItems.map(item => ({ product_id: String(item.id), quantity: item.quantity })),
        p_delivery_address: deliveryAddress,
        p_delivery_latitude: hasDeliveryCoordinates ? Number(profile.latitude) : null,
        p_delivery_longitude: hasDeliveryCoordinates ? Number(profile.longitude) : null,
      });
      if (orderError) throw orderError;

      alert(`Pesanan Anda (No. ${orderData.order_number}) berhasil dibuat. Total Rp ${Number(orderData.total).toLocaleString('id-ID')}. Pembayaran dilakukan langsung di warung.`);
      clearCart();
      navigate('/antrian');

    } catch (error) {
      console.error("Error creating order:", error);
      alert(`Gagal membuat pesanan: ${error.message}`);
    } finally {
      setCreatingOrder(false);
    }
  };

  const renderCart = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-12">
      <div className="lg:col-span-2 space-y-4">
        {cartItems.map(item => (
          <div key={item.id} className="flex items-center rounded-3xl border border-stone-100 bg-white p-3 shadow-sm sm:p-4">
            <ProductImage name={item.name} className="h-16 w-16 shrink-0 rounded-2xl sm:h-20 sm:w-20 lg:h-24 lg:w-24" />
            <div className="mx-3 min-w-0 flex-grow sm:mx-4">
              <h3 className="truncate font-bold text-stone-800 sm:text-lg">{item.name}</h3>
              <p className="mt-1 text-sm font-semibold text-primary">Rp {item.price.toLocaleString('id-ID')}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button aria-label={`Kurangi ${item.name}`} onClick={() => removeFromCart(item.id)} className="grid h-9 w-9 place-items-center rounded-full bg-stone-100 text-stone-600 transition hover:bg-orange-100 hover:text-primary">
                {item.quantity === 1 ? <FaTrash size={12} className="text-red-500" /> : <FaMinus size={12} />}
              </button>
              <span className="font-bold w-5 text-center">{item.quantity}</span>
              <button aria-label={`Tambah ${item.name}`} disabled={item.stock != null && item.quantity >= Number(item.stock)} onClick={() => addToCart(item)} className="grid h-9 w-9 place-items-center rounded-full bg-stone-100 text-stone-600 transition hover:bg-orange-100 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40">
                <FaPlus size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="lg:col-span-1 mt-8 lg:mt-0">
        <div className="sticky top-24 rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-6 text-xl font-extrabold text-stone-900 sm:text-2xl">Ringkasan</h2>
          <div className="space-y-4">
            <p className="rounded-xl bg-orange-50 p-3 text-xs leading-5 text-orange-900 sm:text-sm">Pembayaran dilakukan langsung di warung. Pembayaran QRIS belum tersedia.</p>
            <div className="flex justify-between text-sm text-stone-600"><span>Subtotal perkiraan</span><span>Rp {subtotal.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between text-sm text-stone-600"><span>Biaya Layanan</span><span>Rp {serviceFee.toLocaleString('id-ID')}</span></div>
            <div className="border-t my-4"></div>
            <div className="flex justify-between text-lg font-extrabold text-stone-900"><span>Total perkiraan</span><span>Rp {total.toLocaleString('id-ID')}</span></div>
            <p className="text-xs leading-5 text-stone-500">Harga dan stok akhir diverifikasi saat pesanan dibuat. Lihat <Link to="/kebijakan-privasi" className="font-semibold text-primary hover:underline">Kebijakan Privasi</Link>.</p>
          </div>
          <button onClick={handleCreateOrder} disabled={creatingOrder} className="mt-8 min-h-12 w-full rounded-2xl bg-primary py-3.5 text-base font-bold text-white shadow-lg shadow-orange-900/15 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60 sm:text-lg">
            {creatingOrder ? 'Membuat pesanan...' : user ? 'Buat Pesanan' : 'Login untuk Memesan'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderOrderHistory = () => (
    <div className="rounded-3xl border border-stone-100 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-6 flex items-center gap-3 text-xl font-extrabold text-stone-900 sm:text-2xl"><FiBox className="text-primary" /> Riwayat Pesanan Saya</h2>
      {loadingHistory ? <p className="py-8 text-center text-stone-500">Memuat riwayat...</p> :
        pastOrders.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500">Anda belum pernah membuat pesanan.</p>
            <button onClick={() => navigate('/')} className="mt-6 px-6 py-2 bg-primary text-white font-bold rounded-full hover:bg-orange-600">
              Mulai Belanja
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {pastOrders.map(order => (
              <div key={order.id} className="border-b border-stone-100 pb-5 last:border-0">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-stone-900 sm:text-lg">Pesanan #{order.order_number}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold sm:text-sm ${order.cancelled_at ? 'bg-red-50 text-red-700' : order.status === 'Selesai' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>{order.cancelled_at ? 'Dibatalkan' : order.status}</span>
                </div>
                <p className="text-xs text-stone-500 sm:text-sm">{new Date(order.created_at).toLocaleString('id-ID')}</p>
                {order.delivery_address && (
                  <p className="mt-2 text-sm text-gray-600">Alamat pengiriman: {order.delivery_address}</p>
                )}
                {order.delivery_latitude != null && order.delivery_longitude != null && (
                  <a
                    href={`https://www.google.com/maps?q=${order.delivery_latitude},${order.delivery_longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm text-primary hover:underline"
                  >
                    Lihat titik pengiriman
                  </a>
                )}
                <ul className="mt-2 space-y-1">
                  {order.order_items.map(item => (
                    <li key={item.id} className="flex justify-between text-sm">
                      <span>{item.products.name} x {item.quantity}</span>
                      <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-stone-100 pt-3 text-sm">
                  <div className="flex justify-between text-stone-500">
                    <span>Biaya layanan</span>
                    <span>Rp {(Number(order.service_fee) || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="mt-1 flex justify-between font-extrabold text-stone-900">
                    <span>Total</span>
                    <span>Rp {(order.order_items.reduce((sum, item) => sum + item.price * item.quantity, 0) + (Number(order.service_fee) || 0)).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fffaf4] font-sans">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-7 sm:mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Belanja mudah</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">{cartItems.length > 0 ? 'Keranjang saya' : 'Pesanan saya'}</h1>
          <p className="mt-2 text-sm text-stone-500 sm:text-base">{cartItems.length > 0 ? 'Selesaikan pesanan Anda.' : 'Lihat riwayat pesanan Anda di sini.'}</p>
        </div>
        {cartItems.length > 0 ? renderCart() : renderOrderHistory()}
      </div>
    </div>
  );
};

export default MyOrders;