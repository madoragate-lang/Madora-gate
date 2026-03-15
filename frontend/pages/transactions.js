import { useEffect, useState } from 'react';
import AuthForm from '../components/AuthForm';
import { apiRequest, readToken } from '../lib/api';

const formatMoney = (value) => Number(value ?? 0).toFixed(2);

export default function TransactionsPage() {
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/transactions');
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (readToken()) {
      setAuthenticated(true);
      fetchTransactions();
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Transaction history</h1>
        <p className="text-sm text-slate-500">Log in to see deposits, withdrawals, and referral commissions.</p>
        <AuthForm onAuth={() => setAuthenticated(true)} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Timeline</p>
          <h1 className="text-3xl font-semibold">Transaction history</h1>
        </div>
        <button
          onClick={fetchTransactions}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700"
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow">
        <div className="text-xs uppercase tracking-wide text-slate-500">Most recent first</div>
        <div className="mt-4 space-y-3">
          {transactions.length ? (
            transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{tx.type}</p>
                  <p className="text-xs text-slate-500">{new Date(tx.created_at).toLocaleString()}</p>
                </div>
                <p className="text-sm font-semibold text-slate-900"></p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No transactions recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
