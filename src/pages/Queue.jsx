import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const Queue = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('order_number, status')
        .in('status', ['Menunggu', 'Dimasak', 'Siap diambil', 'menunggu', 'dimasak', 'siap', 'siap diambil'])
        .order('order_number', { ascending: true });

      if (error) {
        console.error('Error fetching orders:', error);
        setError('Gagal memuat antrian. Silakan coba beberapa saat lagi.');
      } else {
        setOrders(data);
        setError('');
      }
      setLoading(false);
    };

    fetchOrders();
    const refreshInterval = setInterval(fetchOrders, 15000);
    return () => clearInterval(refreshInterval);
  }, []);

  const getStatusInfo = (status) => {
    switch (status.toLowerCase()) {
      case 'menunggu':
        return { text: 'Menunggu', color: 'bg-yellow-500' };
      case 'dimasak':
        return { text: 'Sedang Dimasak', color: 'bg-blue-500' };
      case 'siap':
      case 'siap diambil':
        return { text: 'Siap Diambil', color: 'bg-green-500' };
      default:
        return { text: 'Selesai', color: 'bg-gray-500' };
    }
  };

  return (
    <div className="min-h-screen bg-[#fffaf4] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 text-center sm:mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Pembaruan langsung</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">Papan antrian</h1>
          <p className="mt-2 text-sm text-stone-500 sm:text-lg">Lacak status pesanan Anda secara real-time.</p>
        </header>

        {loading ? (
          <div className="text-center py-16">
            <p className="text-base font-semibold text-primary">Memuat antrian...</p>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-3xl border border-red-100 bg-white px-6 py-16 text-center text-red-700 shadow-sm">{error}</div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-stone-100 bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-base text-stone-500 sm:text-lg">Tidak ada pesanan aktif saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {orders.map(order => {
              const statusInfo = getStatusInfo(order.status);
              return (
                <div key={order.order_number} className="relative overflow-hidden rounded-3xl border border-stone-100 bg-white p-5 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-7">
                  <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1.5 ${statusInfo.color} rounded-b-full`}></div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Nomor antrian</p>
                  <p className="my-3 text-5xl font-extrabold tracking-tight text-stone-900 sm:text-7xl">{order.order_number}</p>
                  <div className={`mt-2 inline-flex rounded-full px-4 py-2 text-xs font-bold text-white sm:text-sm ${statusInfo.color}`}>
                    {statusInfo.text}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Queue;