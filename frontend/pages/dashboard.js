import { useEffect, useState } from 'react';
import AuthForm from '../components/AuthForm';
import { apiRequest, readToken } from '../lib/api';

const formatMoney = (value) => Number(value ?? 0).toFixed(2);

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/dashboard');
      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (readToken()) {
      refresh();
    }
  }, []);

  if (!readToken()) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Artist dashboard</h1>
        <p className="text-sm text-slate-500">Log in or register to view wallet balances and transactions.</p>
        <AuthForm onAuth={refresh} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Verified wallet</p>
          <h1 className="text-3xl font-semibold">Artist dashboard</h1>
        </div>
        <button
          onClick={refresh}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Wallet balance (USD)" value={$} />
        <StatCard label="Withdrawable" value={$} />
        <StatCard label="Pending deposits" value={$} />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow">
        <h2 className="text-lg font-semibold">Recent transactions</h2>
        <div className="mt-4 space-y-3 text-sm">
          {dashboard?.recent_transactions?.length ? (
            dashboard.recent_transactions.map((receipt) => (
              <div
                key={receipt.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
              >
                <p className="font-medium text-slate-700">{receipt.type}</p>
                <p className="text-slate-500"></p>
              </div>
            ))
          ) : (
            <p className="text-slate-500">No transactions yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
