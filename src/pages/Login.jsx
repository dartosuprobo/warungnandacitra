import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Ganti pin menjadi password
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Gunakan email dan password untuk login
      const { error } = await signIn({ email, password });
      if (error) throw error;
      navigate('/'); // Redirect ke halaman utama setelah berhasil login
    } catch (error) {
      setError(error.message || 'Email atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#fffaf4] px-4 py-10 md:min-h-[calc(100vh-4.75rem)]">
      <div className="w-full max-w-md rounded-[2rem] border border-stone-100 bg-white p-6 shadow-xl shadow-stone-900/[0.06] sm:p-9">
        <div className="mb-7 text-center">
          <img src="/logo.svg" alt="" className="mx-auto mb-4 h-14 w-14" />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Selamat datang kembali</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">Masuk akun</h2>
        </div>
        {error && <p className="mb-4 rounded-2xl bg-red-50 p-3.5 text-sm text-red-700">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="email">Alamat Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm"
              required
            />
          </div>
          {/* Ganti input PIN menjadi Password */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-1 min-h-12 w-full rounded-xl bg-primary py-3 font-bold text-white shadow-lg shadow-orange-900/15 transition hover:bg-orange-600 disabled:bg-stone-400"
          >
            {loading ? 'Login...' : 'Login'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-500">
          Belum punya akun? <a href="/signup" className="font-bold text-primary hover:underline">Daftar di sini</a>
        </p>
      </div>
    </div>
  );
};

export default Login;