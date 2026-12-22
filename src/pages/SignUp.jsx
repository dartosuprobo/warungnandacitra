import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignUp = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState(''); // Tambahkan state untuk email
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pin.length !== 6) {
      setError('PIN harus 6 digit.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      // PERBAIKAN: Gunakan email asli untuk pendaftaran
      const { data, error } = await signUp({
        email: email,
        password: pin,
        options: {
          data: {
            name: name,
            phone: phone,
          }
        }
      });

      if (error) throw error;
      
      // Redirect ke halaman login setelah berhasil mendaftar
      alert('Pendaftaran berhasil! Silakan login dengan email dan PIN Anda.');
      navigate('/login');

    } catch (error) {
      setError(error.message || 'Gagal mendaftar. Pastikan email belum terdaftar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">Daftar Akun Baru</h2>
        {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2" htmlFor="name">Nama Lengkap</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
          </div>
          {/* TAMBAHKAN: Kolom input untuk email */}
          <div className="mb-4">
            <label className="block text-gray-700 mb-2" htmlFor="email">Alamat Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2" htmlFor="phone">Nomor HP</label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2" htmlFor="pin">PIN (6 digit)</label>
            <input
              type="password"
              id="pin"
              maxLength="6"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-2 rounded-md hover:bg-orange-600 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>
        <p className="text-center mt-4">
          Sudah punya akun? <a href="/login" className="text-primary hover:underline">Login di sini</a>
        </p>
      </div>
    </div>
  );
};

export default SignUp;