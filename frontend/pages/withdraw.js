import { useEffect, useState } from 'react';
import AuthForm from '../components/AuthForm';
import { apiRequest, readToken } from '../lib/api';

const payoutMethods = ['Airtel Money', 'Mpamba'];

export default function WithdrawPage() {
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [form, setForm] = useState({ amount_usd: '', payout_method: payoutMethods[0], phone: '' });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAuthenticated(Boolean(readToken()));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus('');
    try {
      await apiRequest('/withdrawals', {
        method: 'POST',
        body: JSON.stringify({
          amount_usd: form.amount_usd,
          payout_method: form.payout_method,
          phone: form.phone,
        }),
      });
      setStatus('Withdrawal request sent. Admin will approve it shortly.');
      setForm({ ...form, amount_usd: '', phone: '' });
    } catch (err) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Request withdrawal</h1>
        <p className="text-sm text-slate-500">Log in to convert USD earnings into Airtel Money or Mpamba.</p>
        <AuthForm onAuth={() => setAuthenticated(true)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Request withdrawal</h1>
      <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">Amount USD</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.amount_usd}
          onChange={(event) => setForm((prev) => ({ ...prev, amount_usd: event.target.value }))}
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          required
        />
        <label className="block text-sm font-medium text-slate-700">Payout method</label>
        <select
          value={form.payout_method}
          onChange={(event) => setForm((prev) => ({ ...prev, payout_method: event.target.value }))}
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
        >
          {payoutMethods.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
        <label className="block text-sm font-medium text-slate-700">Mobile money number</label>
        <input
          type="text"
          value={form.phone}
          onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
          className="w-full rounded border border-slate-200 px-3 py-2 text-sm"
          required
        />
        {status && <p className="text-sm text-red-600">{status}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          {loading ? 'Submitting...' : 'Send withdrawal request'}
        </button>
      </form>
    </div>
  );
}
