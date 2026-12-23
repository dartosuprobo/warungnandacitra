
import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiBox } from 'react-icons/fi';

const MyOrders = () => {
  const { cartItems, addToCart, removeFromCart, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [pastOrders, setPastOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const deliveryFee = 2000;
  const total = subtotal + deliveryFee;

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

    try {
      const { data: orderNumberData, error: rpcError } = await supabase.rpc('get_daily_order_number');
      if (rpcError) throw rpcError;

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumberData,
          user_id: user.id,
          delivery_address: deliveryAddress,
          delivery_latitude: hasDeliveryCoordinates ? Number(profile.latitude) : null,
          delivery_longitude: hasDeliveryCoordinates ? Number(profile.longitude) : null,
        })
        .select()
        .single();
      if (orderError) throw orderError;

      const orderItems = cartItems.map(item => ({
        order_id: orderData.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      alert(`Pesanan Anda (No. ${orderNumberData}) berhasil dibuat!`);
      clearCart();
      navigate('/antrian');

    } catch (error) {
      console.error("Error creating order:", error);
      alert(`Gagal membuat pesanan: ${error.message}`);
    }
  };

  const renderCart = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-12">
      <div className="lg:col-span-2 space-y-4">
        {cartItems.map(item => (
          <div key={item.id} className="flex items-center bg-white p-4 rounded-2xl shadow-sm border">
            <img src={`https://picsum.photos/seed/${item.id}/100/100`} alt={item.name} className="w-20 h-20 lg:w-24 lg:h-24 rounded-xl object-cover"/>
            <div className="flex-grow mx-4">
              <h3 className="font-bold text-lg text-gray-800">{item.name}</h3>
              <p className="text-sm text-gray-500">Rp {item.price.toLocaleString('id-ID')}</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => removeFromCart(item.id)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                {item.quantity === 1 ? <FaTrash size={12} className="text-red-500" /> : <FaMinus size={12} />}
              </button>
              <span className="font-bold w-5 text-center">{item.quantity}</span>
              <button onClick={() => addToCart(item)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                <FaPlus size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="lg:col-span-1 mt-8 lg:mt-0">
        <div className="bg-white rounded-2xl shadow-sm border p-6 sticky top-28">
          <h2 className="text-2xl font-bold mb-6">Ringkasan</h2>
          <div className="space-y-4">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>Rp {subtotal.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between text-gray-600"><span>Biaya Layanan</span><span>Rp {deliveryFee.toLocaleString('id-ID')}</span></div>
            <div className="border-t my-4"></div>
            <div className="flex justify-between text-xl font-bold"><span>Total</span><span>Rp {total.toLocaleString('id-ID')}</span></div>
          </div>
          <button onClick={handleCreateOrder} className="w-full mt-8 py-4 bg-primary text-white font-bold text-lg rounded-full hover:bg-orange-600 transition-all">
            {user ? 'Buat Pesanan' : 'Login untuk Memesan'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderOrderHistory = () => (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3"><FiBox /> Riwayat Pesanan Saya</h2>
      {loadingHistory ? <p>Memuat riwayat...</p> : 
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
              <div key={order.id} className="border-b pb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-lg">Pesanan #{order.order_number}</span>
                  <span className={`px-3 py-1 text-sm font-bold rounded-full ${order.status === 'Selesai' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{order.status}</span>
                </div>
                <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleString('id-ID')}</p>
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
              </div>
            ))}
          </div>
        )
      }
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="mb-8 lg:mb-12 text-center lg:text-left">
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">{cartItems.length > 0 ? 'Keranjang Saya' : 'Pesanan Saya'}</h1>
          <p className="mt-2 text-lg text-gray-500">{cartItems.length > 0 ? 'Selesaikan pesanan Anda.' : 'Lihat riwayat pesanan Anda di sini.'}</p>
        </div>
        {cartItems.length > 0 ? renderCart() : renderOrderHistory()}
      </div>
    </div>
  );
};

export default MyOrders;