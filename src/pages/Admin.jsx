
import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiClipboard, FiPackage, FiRefreshCw, FiSettings, FiUsers } from 'react-icons/fi';
import AdminProducts from '../components/AdminProducts';
import StoreSettingsForm from '../components/StoreSettingsForm';

const statusColors = {
  Menunggu: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Dimasak: 'bg-blue-100 text-blue-800 border-blue-300',
  'Siap diambil': 'bg-green-100 text-green-800 border-green-300',
  Selesai: 'bg-gray-100 text-gray-800 border-gray-300',
  Dibatalkan: 'bg-red-100 text-red-800 border-red-300',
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
  const { user: currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setUsersLoading(true);
      setUsersError(null);
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, phone, address, is_admin')
        .order('name', { ascending: true });

      if (error) throw error;
      setUsers(data ?? []);
    } catch (err) {
      setUsersError('Gagal memuat pengguna: ' + err.message);
      console.error('Error fetching users:', err);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleToggleAdmin = async (profileId, isAdmin) => {
    if (profileId === currentUser?.id && isAdmin) {
      alert('Anda tidak dapat mencabut status admin dari akun sendiri.');
      return;
    }

    setUpdatingUserId(profileId);
    try {
      const { error } = await supabase.rpc('set_profile_admin', {
        p_profile_id: profileId,
        p_is_admin: !isAdmin,
      });
      if (error) throw error;
      await fetchUsers();
    } catch (err) {
      console.error('Error updating user role:', err);
      alert('Gagal memperbarui pengguna: ' + err.message);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id, created_at, order_number, status, service_fee, delivery_address, delivery_latitude, delivery_longitude, cancelled_at,
          order_items ( quantity, price, products ( name, price ) )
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

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Batalkan pesanan ini dan kembalikan stoknya?')) return;
    try {
      const { error } = await supabase.rpc('admin_cancel_order', { p_order_id: String(orderId) });
      if (error) throw error;
      await fetchOrders();
    } catch (err) {
      console.error('Error cancelling order:', err);
      alert('Gagal membatalkan pesanan: ' + err.message);
    }
  };

  const getNextStatus = (currentStatus) => {
    const sequence = ['Menunggu', 'Dimasak', 'Siap diambil', 'Selesai'];
    const currentIndex = sequence.indexOf(normalizeStatus(currentStatus));
    return sequence[currentIndex + 1] || null;
  };

  const activeOrders = orders.filter(order => !order.cancelled_at && normalizeStatus(order.status) !== 'Selesai');
  const adminNavigation = [
    { href: '#admin-orders', label: 'Pesanan', icon: FiClipboard },
    { href: '#admin-products', label: 'Kelola produk', icon: FiPackage },
    { href: '#admin-users', label: 'Pengguna', icon: FiUsers },
    { href: '#admin-settings', label: 'Pengaturan warung', icon: FiSettings },
  ];

  return (
    <div className="min-h-screen bg-[#fffaf4] p-4 font-sans sm:p-6 lg:p-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="h-fit rounded-3xl border border-stone-100 bg-white p-2 shadow-sm lg:sticky lg:top-24 lg:p-4">
          <p className="mb-3 hidden px-3 pt-1 text-xs font-bold uppercase tracking-[0.16em] text-stone-400 lg:block">Navigasi admin</p>
          <nav aria-label="Navigasi dashboard admin" className="flex gap-2 overflow-x-auto lg:flex-col">
            {adminNavigation.map(({ href, label, icon: Icon }) => (
              <a key={href} href={href} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-stone-600 transition hover:bg-orange-50 hover:text-primary sm:text-sm lg:w-full">
                <Icon className="shrink-0" size={17} />
                <span className="whitespace-nowrap">{label}</span>
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <section id="admin-orders" className="scroll-mt-24">
            <div className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary sm:text-xs">Kelola hari ini</p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">Dasbor pesanan</h1>
              </div>
              <button onClick={fetchOrders} disabled={loading} className="flex min-h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50 sm:px-4 sm:text-sm">
                <FiRefreshCw className={loading ? 'animate-spin' : ''} />
                <span>Segarkan</span>
              </button>
            </div>

            {loading && <div className="rounded-2xl bg-white py-10 text-center text-stone-500">Memuat pesanan...</div>}
            {error && <div className="rounded-2xl border border-red-100 bg-red-50 p-4 py-6 text-center text-red-600">{error}</div>}

            {!loading && !error && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 lg:gap-5">
            {activeOrders.map(order => {
              const normalizedStatus = normalizeStatus(order.status);
              const displayStatus = order.cancelled_at ? 'Dibatalkan' : (normalizedStatus ?? order.status);
              const orderItems = order.order_items ?? [];
              const nextStatus = getNextStatus(order.status);
              const subtotal = orderItems.reduce(
                (sum, item) => sum + item.quantity * (item.price ?? item.products?.price ?? 0),
                0
              );
              const serviceFee = Number(order.service_fee) || 0;
              const total = subtotal + serviceFee;

              return (
                <div key={order.id} className={`rounded-3xl border border-stone-100 bg-white p-4 shadow-sm transition hover:shadow-lg sm:p-5 border-l-4 ${(statusColors[displayStatus] ?? statusColors.Selesai).replace('bg-', 'border-').replace('-100', '-400')}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-extrabold text-stone-900">#{order.order_number}</h2>
                      <p className="mt-1 text-xs text-stone-500">
                        {new Date(order.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-[10px] font-bold capitalize sm:text-xs ${statusColors[displayStatus] ?? statusColors.Selesai}`}>
                      {displayStatus ?? 'Status tidak tersedia'}
                    </span>
                  </div>

                  {(order.delivery_address || (order.delivery_latitude != null && order.delivery_longitude != null)) && (
                    <div className="mt-3 border-t border-gray-200 pt-3 text-sm">
                      {order.delivery_address && (
                        <p className="text-stone-600">Alamat: {order.delivery_address}</p>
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
                    <ul className="space-y-2 text-xs text-stone-700 sm:text-sm">
                      {orderItems.map((item, index) => (
                        <li key={index} className="flex justify-between text-gray-700">
                          <span>{item.quantity}x {item.products?.name ?? 'Produk tidak ditemukan'}</span>
                          <span className="font-medium">Rp {(item.quantity * (item.price ?? item.products?.price ?? 0)).toLocaleString('id-ID')}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 border-t border-gray-200 pt-3 flex justify-between items-center">
                    <span className="font-bold text-sm text-stone-800">Biaya layanan</span>
                    <span className="text-sm font-semibold text-stone-700">Rp {serviceFee.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="font-bold text-sm text-stone-800">Total</span>
                    <span className="text-base font-extrabold text-stone-900">Rp {total.toLocaleString('id-ID')}</span>
                  </div>

                  {nextStatus && (
                    <div className="mt-4">
                      <button 
                        onClick={() => handleUpdateStatus(order.id, nextStatus)}
                        className="min-h-11 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-600"
                      >
                        Ubah ke "{nextStatus}"
                      </button>
                    </div>
                  )}
                  {!order.cancelled_at && normalizeStatus(order.status) !== 'Selesai' && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      className="mt-2 min-h-11 w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-50"
                    >
                      Batalkan pesanan &amp; kembalikan stok
                    </button>
                  )}
                </div>
              );
            })}
              </div>
            )}
            {!loading && !error && activeOrders.length === 0 && (
              <div className="mt-4 rounded-3xl border border-stone-100 bg-white px-6 py-16 text-center shadow-sm">
                <h2 className="text-2xl font-bold text-stone-800">Tidak ada pesanan aktif</h2>
                <p className="mt-2 text-stone-500">Semua pesanan sudah selesai. Menunggu pesanan baru masuk.</p>
              </div>
            )}
          </section>

          <div className="mt-8 grid scroll-mt-24 gap-6">
            <section id="admin-products" className="scroll-mt-24">
              <AdminProducts />
            </section>
            <section id="admin-users" className="scroll-mt-24 rounded-3xl border border-stone-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Akses akun</p>
                  <h2 className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">Pengguna</h2>
                </div>
                <button
                  type="button"
                  onClick={fetchUsers}
                  disabled={usersLoading}
                  className="min-h-10 rounded-xl border border-stone-200 px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                >
                  Segarkan
                </button>
              </div>

              {usersLoading && <p className="py-8 text-center text-sm text-stone-500">Memuat pengguna...</p>}
              {usersError && <p className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">{usersError}</p>}

              {!usersLoading && !usersError && (
                users.length > 0 ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {users.map((item) => (
                      <article key={item.id} className="flex items-center gap-3 rounded-2xl border border-stone-100 p-4">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-orange-100 text-sm font-extrabold text-primary">
                          {(item.name || 'P').trim().charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-stone-900">{item.name || 'Pengguna'}</p>
                          <p className="mt-0.5 truncate text-xs text-stone-500">{item.phone || 'Nomor HP belum diisi'}</p>
                          <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${item.is_admin ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-600'}`}>
                            {item.is_admin ? 'Admin' : 'Pengguna'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleAdmin(item.id, item.is_admin)}
                          disabled={updatingUserId === item.id}
                          className={`min-h-10 shrink-0 rounded-xl px-3 text-xs font-bold disabled:opacity-50 ${item.is_admin ? 'border border-red-200 text-red-700 hover:bg-red-50' : 'bg-primary text-white hover:bg-orange-600'}`}
                        >
                          {updatingUserId === item.id ? 'Memproses...' : item.is_admin ? 'Cabut admin' : 'Jadikan admin'}
                        </button>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-stone-500">Belum ada pengguna terdaftar.</p>
                )
              )}
            </section>
            <section id="admin-settings" className="scroll-mt-24">
              <StoreSettingsForm />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;