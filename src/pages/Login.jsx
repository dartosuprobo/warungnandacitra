
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error } = await signIn({
        email: `${phone}@warungnandacitra.app`,
        password: pin,
      });

      if (error) throw error;

      // Redirect ke halaman utama setelah berhasil login
      navigate('/');

    } catch (error) {
      setError(error.message || 'Nomor HP atau PIN salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">Login</h2>
        {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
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
            {loading ? 'Masuk...' : 'Login'}
          </button>
        </form>
        <p className="text-center mt-4">
          Belum punya akun? <a href="/signup" className="text-primary hover:underline">Daftar di sini</a>
        </p>
      </div>
    </div>
  );
};

export default Login;