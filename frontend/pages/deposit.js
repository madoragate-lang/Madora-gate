import { useEffect, useRef, useState } from 'react';
import AuthForm from '../components/AuthForm';
import { multipartRequest, readToken } from '../lib/api';

const platforms = ['Spotify', 'YouTube', 'Audiomack', 'Other'];

export default function DepositPage() {
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [form, setForm] = useState({ platform: platforms[0], amount_usd: '', transaction_id: '' });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    setAuthenticated(Boolean(readToken()));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!fileRef.current?.files?.length) {
      setStatus('Screenshot is required');
      return;
    }
    const payload = new FormData();
    payload.append('platform', form.platform);
    payload.append('amount_usd', form.amount_usd);
    payload.append('transaction_id', form.transaction_id);
    payload.append('screenshot', fileRef.current.files[0]);

    setLoading(true);
    setStatus('');
    try {
      await multipartRequest('/deposits', payload);
      setStatus('Deposit submitted. Admin approval pending.');
      setForm({ ...form, amount_usd: '', transaction_id: '' });
      fileRef.current.value = null;
    } catch (err) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Submit a deposit</h1>
        <p className="text-sm text-slate-500">Login or register to track your PayPal earnings.</p>
        <AuthForm onAuth={() => setAuthenticated(true)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Submit a deposit</h1>
      <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">Source platform</label>
        <select
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          value={form.platform}
          onChange={(event) => setForm((prev) => ({ ...prev, platform: event.target.value }))}
        >
          {platforms.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <label className="block text-sm font-medium text-slate-700">Amount (USD)</label>
        <input
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          type="number"
          step="0.01"
          min="0"
          value={form.amount_usd}
          onChange={(event) => setForm((prev) => ({ ...prev, amount_usd: event.target.value }))}
          required
        />
        <label className="block text-sm font-medium text-slate-700">PayPal transaction ID</label>
        <input
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          value={form.transaction_id}
          onChange={(event) => setForm((prev) => ({ ...prev, transaction_id: event.target.value }))}
          required
        />
        <label className="block text-sm font-medium text-slate-700">Screenshot (PNG/JPG/WebP)</label>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="text-sm text-slate-500" required />
        {status && <p className="text-sm text-red-600">{status}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          {loading ? 'Submitting...' : 'Send deposit for approval'}
        </button>
      </form>
    </div>
  );
}
