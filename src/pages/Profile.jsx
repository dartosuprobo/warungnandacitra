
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
    return <div className="p-8 text-center">Memuat profil...</div>;
  }

  if (profileError || !profile) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-red-600">
          {profileError || 'Profil belum ditemukan.'}
        </p>
        <button
          onClick={reloadProfile}
          className="rounded-md bg-primary px-4 py-2 text-white hover:bg-orange-600"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6">Profil Saya</h2>
        {message && <p className="bg-green-100 text-green-700 p-3 rounded-md mb-4">{message}</p>}
        <form onSubmit={handleUpdate}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Nama</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Nomor HP</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Alamat</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              rows="3"
            ></textarea>
          </div>
          <div className="mb-6">
            <label className="mb-2 block text-gray-700">Titik Lokasi Rumah</label>
            <Suspense fallback={<p className="py-8 text-center text-gray-500">Memuat peta...</p>}>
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
            className="w-full bg-primary text-white py-2 rounded-md hover:bg-orange-600 transition-colors"
          >
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
        <button
          onClick={handleLogout}
          className="w-full bg-red-500 text-white py-2 rounded-md hover:bg-red-600 transition-colors mt-4"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;