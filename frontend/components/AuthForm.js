import { useState } from 'react';
import { apiRequest, writeToken } from '../lib/api';

export default function AuthForm({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '', referral_code: '' });
  const [message, setMessage] = useState(null);

  const isRegister = mode === 'register';

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const path = mode === 'register' ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password, referral_code: form.referral_code }
        : { email: form.email, password: form.password };
      const data = await apiRequest(path, { method: 'POST', body: JSON.stringify(payload) });
      writeToken(data.token);
      setMessage('Authentication successful');
      onAuth?.(data.user);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{isRegister ? 'Create artist account' : 'Artist login'}</h3>
        <button
          type="button"
          className="text-sm text-blue-600"
          onClick={() => setMode(isRegister ? 'login' : 'register')}
        >
          {isRegister ? 'Already registered?' : 'Need an account?'}
        </button>
      </div>
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {isRegister && (
          <input
            className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
            placeholder="Full name"
            value={form.name}
            onChange={handleChange('name')}
            required={isRegister}
          />
        )}
        <input
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          required
        />
        <input
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={handleChange('password')}
          required
        />
        {isRegister && (
          <input
            className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
            placeholder="Referral code (optional)"
            value={form.referral_code}
            onChange={handleChange('referral_code')}
          />
        )}
        <button
          type="submit"
          className="w-full rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          {isRegister ? 'Register artist' : 'Log in'}
        </button>
        {message && <p className="text-sm text-red-600">{message}</p>}
      </form>
    </div>
  );
}
