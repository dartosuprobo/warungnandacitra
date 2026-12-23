
import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiRefreshCw } from 'react-icons/fi';

const statusColors = {
  Menunggu: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Dimasak: 'bg-blue-100 text-blue-800 border-blue-300',
  'Siap diambil': 'bg-green-100 text-green-800 border-green-300',
  Selesai: 'bg-gray-100 text-gray-800 border-gray-300',
};

const normalizeStatus = (status) => {
  const normalized = String(status ?? '').trim().toLowerCase();
  const statuses = {
    menunggu: 'Menunggu',
    dimasak: 'Dimasak',
    siap: 'Siap diambil',
    'siap diambil': 'Siap diambil',
    selesai: 'Selesai',
  };

  return statuses[normalized] ?? null;
};

const Admin = () => {
  const { user, profile, profileLoading, profileError } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (profileLoading) {
    return <div className="p-8 text-center">Memuat akses admin...</div>;
  }

  if (profileError) {
    return <div className="p-8 text-center text-red-600">{profileError}</div>;
  }

  if (!profile?.is_admin) {
    return <Navigate to="/" replace />;
  }

  return <AdminDashboard />;
};

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id, created_at, order_number, status, delivery_address, delivery_latitude, delivery_longitude,
          order_items ( quantity, products ( name, price ) )
        `)
        .order('created_at', { ascending: true }); // Urutkan dari yang paling lama

      if (error) throw error;
      setOrders(data);
    } catch (err) {
      setError('Gagal memuat pesanan: ' + err.message);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const subscription = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, 
        (payload) => {
          console.log('Perubahan data pesanan diterima!', payload);
          fetchOrders(); // Ambil ulang semua data saat ada perubahan
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [fetchOrders]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      // Optimistic update not strictly needed due to realtime subscription,
      // but can make the UI feel faster.
      setOrders(prevOrders => 
        prevOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
      );

    } catch (err) {
      console.error('Error updating status:', err);
      alert('Gagal memperbarui status: ' + err.message);
    }
  };

  const getNextStatus = (currentStatus) => {
    const sequence = ['Menunggu', 'Dimasak', 'Siap diambil', 'Selesai'];
    const currentIndex = sequence.indexOf(normalizeStatus(currentStatus));
    return sequence[currentIndex + 1] || null;
  };

  const activeOrders = orders.filter(order => normalizeStatus(order.status) !== 'Selesai');

  return (
    <div className="p-4 sm:p-6 lg:p-8 font-sans bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Dasbor Pesanan</h1>
          <button onClick={fetchOrders} disabled={loading} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50">
            <FiRefreshCw className={loading ? 'animate-spin' : ''} />
            <span>Segarkan</span>
          </button>
        </div>

        {loading && <div className="text-center py-10">Memuat pesanan...</div>}
        {error && <div className="text-center py-10 text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {activeOrders.map(order => {
              const normalizedStatus = normalizeStatus(order.status);
              const orderItems = order.order_items ?? [];
              const nextStatus = getNextStatus(order.status);
              const total = orderItems.reduce((sum, item) => sum + item.quantity * (item.products?.price ?? 0), 0);

              return (
                <div key={order.id} className={`bg-white p-5 rounded-xl shadow-md border-l-4 ${(statusColors[normalizedStatus] ?? statusColors.Selesai).replace('bg-', 'border-').replace('-100', '-400')}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">#{order.order_number}</h2>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(order.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`text-xs font-bold capitalize px-3 py-1 rounded-full ${statusColors[normalizedStatus] ?? statusColors.Selesai}`}>
                      {normalizedStatus ?? order.status ?? 'Status tidak tersedia'}
                    </span>
                  </div>

                  {(order.delivery_address || (order.delivery_latitude != null && order.delivery_longitude != null)) && (
                    <div className="mt-3 border-t border-gray-200 pt-3 text-sm">
                      {order.delivery_address && (
                        <p className="text-gray-600">Alamat: {order.delivery_address}</p>
                      )}
                      {order.delivery_latitude != null && order.delivery_longitude != null && (
                        <a
                          href={`https://www.google.com/maps?q=${order.delivery_latitude},${order.delivery_longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block font-medium text-primary hover:underline"
                        >
                          Buka titik pengiriman
                        </a>
                      )}
                    </div>
                  )}
                  
                  <div className="mt-4 border-t border-gray-200 pt-3">
                    <ul className="space-y-2 text-sm">
                      {orderItems.map((item, index) => (
                        <li key={index} className="flex justify-between text-gray-700">
                          <span>{item.quantity}x {item.products?.name ?? 'Produk tidak ditemukan'}</span>
                          <span className="font-medium">Rp {(item.quantity * (item.products?.price ?? 0)).toLocaleString('id-ID')}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 border-t border-gray-200 pt-3 flex justify-between items-center">
                    <span className="font-bold text-md text-gray-800">Total</span>
                    <span className="font-bold text-lg text-gray-900">Rp {total.toLocaleString('id-ID')}</span>
                  </div>

                  {nextStatus && (
                    <div className="mt-4">
                      <button 
                        onClick={() => handleUpdateStatus(order.id, nextStatus)}
                        className="w-full py-2.5 px-4 text-sm font-bold text-white bg-primary rounded-lg hover:bg-orange-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                      >
                        Ubah ke "{nextStatus}"
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
         {!loading && activeOrders.length === 0 && (
            <div className="text-center py-20 px-6 bg-white rounded-2xl shadow-sm border border-gray-200 col-span-full">
                <h2 className="mt-6 text-2xl font-bold text-gray-800">Tidak Ada Pesanan Aktif</h2>
                <p className="mt-2 text-gray-500">Semua pesanan sudah selesai. Menunggu pesanan baru masuk.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Admin;