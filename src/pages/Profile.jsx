
import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LocationPicker = lazy(() => import('../components/LocationPicker'));

const Profile = () => {
  const { user, profile, profileLoading, profileError, reloadProfile, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (profile) {
      setName(profile.name || '');
      setPhone(profile.phone || '');
      setAddress(profile.address || '');
      setLatitude(profile.latitude ?? null);
      setLongitude(profile.longitude ?? null);
    }
  }, [user, profile, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const { error } = await updateProfile({ name, phone, address, latitude, longitude });
      if (error) throw error;
      setMessage('Profil berhasil diperbarui!');
    } catch (error) {
      setMessage('Gagal memperbarui profil.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (!user) {
    return null;
  }

  if (profileLoading) {
    return <div className="grid min-h-[60vh] place-items-center font-semibold text-primary">Memuat profil...</div>;
  }

  if (profileError || !profile) {
    return (
      <div className="mx-auto my-12 max-w-xl rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <p className="mb-4 text-red-600">
          {profileError || 'Profil belum ditemukan.'}
        </p>
        <button
          onClick={reloadProfile}
          className="min-h-11 rounded-xl bg-primary px-5 py-2.5 font-semibold text-white hover:bg-orange-600"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf4] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-stone-100 bg-white p-5 shadow-xl shadow-stone-900/[0.05] sm:p-8 lg:p-10">
        <div className="mb-7 border-b border-stone-100 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Akun Anda</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">Profil Saya</h2>
          <p className="mt-2 text-sm text-stone-500">Pastikan informasi dan lokasi pengiriman Anda selalu benar.</p>
        </div>
        {message && <p role="status" className="mb-5 rounded-2xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700">{message}</p>}
        <form onSubmit={handleUpdate}>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-stone-700">Nama</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm"
            />
          </div>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-stone-700">Nomor HP</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              className="min-h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm"
            />
          </div>
          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold text-stone-700">Alamat</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm"
              rows="3"
            ></textarea>
          </div>
          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold text-stone-700">Titik Lokasi Rumah</label>
            <Suspense fallback={<p className="rounded-xl bg-stone-50 py-8 text-center text-sm text-stone-500">Memuat peta...</p>}>
              <LocationPicker
                latitude={latitude}
                longitude={longitude}
                onSelect={(nextLatitude, nextLongitude) => {
                  setLatitude(nextLatitude);
                  setLongitude(nextLongitude);
                }}
              />
            </Suspense>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-12 w-full rounded-xl bg-primary py-3 font-bold text-white shadow-lg shadow-orange-900/15 transition hover:bg-orange-600 disabled:opacity-60"
          >
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
        <button
          onClick={handleLogout}
          className="mt-3 min-h-12 w-full rounded-xl border border-red-100 bg-red-50 py-3 font-semibold text-red-600 transition hover:bg-red-100"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;