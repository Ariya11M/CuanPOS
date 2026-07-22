import { useState } from 'react';
import api from '../api/axios';

export default function Login({ onLoginSuccess }) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      let res;
      if (isAdminMode) {
        res = await api.post('/login/admin', { email, password });
      } else {
        res = await api.post('/login/mobile', { pin });
      }

      const { token, user } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      onLoginSuccess(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-2">
          {isAdminMode ? 'Login Admin POS' : 'Login Kasir POS'}
        </h2>
        
        {error && <div className="mb-4 text-sm text-red-600 bg-red-100 p-3 rounded-lg">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdminMode ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  required
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-1">PIN Kasir (4 Digit)</label>
              <input
                type="password"
                maxLength={4}
                required
                placeholder="****"
                className="w-full border rounded-lg p-2 text-center text-2xl tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition cursor-pointer"
          >
            Masuk
          </button>
        </form>

        <button
          onClick={() => setIsAdminMode(!isAdminMode)}
          className="mt-4 text-xs text-center w-full text-blue-600 hover:underline cursor-pointer"
        >
          {isAdminMode ? 'Masuk sebagai Kasir (PIN)' : 'Masuk sebagai Admin (Email)'}
        </button>
      </div>
    </div>
  );
}