import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const Queue = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('order_number, status')
        .in('status', ['Menunggu', 'Dimasak', 'Siap diambil', 'menunggu', 'dimasak', 'siap', 'siap diambil'])
        .order('order_number', { ascending: true });

      if (error) {
        console.error('Error fetching orders:', error);
      } else {
        setOrders(data);
      }
      setLoading(false);
    };

    fetchOrders();

    const channel = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, 
        (payload) => {
          console.log('Change received!', payload);
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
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
    <div className="bg-light min-h-screen p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-dark">Papan Antrian</h1>
          <p className="mt-2 text-lg text-gray-500">Lacak status pesanan Anda secara real-time.</p>
        </header>

        {loading ? (
          <div className="text-center py-16">
            <p className="text-xl text-primary font-semibold">Memuat antrian...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-md">
            <p className="text-xl text-gray-500">Tidak ada pesanan aktif saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {orders.map(order => {
              const statusInfo = getStatusInfo(order.status);
              return (
                <div key={order.id} className="bg-white rounded-2xl shadow-lg p-6 text-center transform hover:-translate-y-2 transition-transform duration-300 animate-fade-in-up">
                  <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1.5 ${statusInfo.color} rounded-b-full`}></div>
                  <p className="text-sm text-gray-400">Nomor Antrian</p>
                  <p className="text-6xl sm:text-7xl font-extrabold text-dark my-2">{order.order_number}</p>
                  <div className={`mt-4 text-sm font-bold px-3 py-1.5 rounded-full inline-block text-white ${statusInfo.color}`}>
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