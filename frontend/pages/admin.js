import { useEffect, useState } from 'react';
import AuthForm from '../components/AuthForm';
import { apiRequest, readToken } from '../lib/api';

export default function AdminPage() {
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    setAlert('');
    try {
      const [metricsRes, depositRes, withdrawalRes, usersRes] = await Promise.all([
        apiRequest('/admin/metrics'),
        apiRequest('/admin/deposits'),
        apiRequest('/admin/withdrawals'),
        apiRequest('/admin/users'),
      ]);
      setMetrics(metricsRes);
      setDeposits(depositRes.deposits || []);
      setWithdrawals(withdrawalRes.withdrawals || []);
      setUsers(usersRes.users || []);
    } catch (err) {
      setAlert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (readToken()) {
      setAuthenticated(true);
      fetchAdminData();
    }
  }, []);

  const handleAction = async (path) => {
    try {
      await apiRequest(path, { method: 'POST' });
      setAlert('Action completed');
      fetchAdminData();
    } catch (err) {
      setAlert(err.message);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Admin dashboard</h1>
        <p className="text-sm text-slate-500">Only admins can approve deposits and withdrawals.</p>
        <AuthForm
          onAuth={() => {
            setAuthenticated(true);
            fetchAdminData();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Revenue & approvals</p>
          <h1 className="text-3xl font-semibold">Admin dashboard</h1>
        </div>
        <button
          onClick={fetchAdminData}
          className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-700"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      {alert && <p className="text-sm text-red-600">{alert}</p>}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total paid" value={$} />
        <StatCard label="Platform revenue" value={$} />
        <StatCard label="Artists" value={metrics?.artists?.toLocaleString() || '0'} />
        <StatCard label="Largest payout" value={$} />
      </div>
      <Section title="Pending deposits">
        {deposits.length ? (
          deposits.slice(0, 5).map((deposit) => (
            <Card key={deposit.id}>
              <div>
                <p className="text-sm font-medium text-slate-700">{deposit.platform}</p>
                <p className="text-xs text-slate-500">{deposit.transaction_id}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900"></p>
                <p className="text-xs text-slate-500">{deposit.status}</p>
                <div className="mt-2 flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleAction(/admin/deposits//approve)}
                    className="rounded-full bg-green-500 px-2 py-1 font-semibold text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(/admin/deposits//reject)}
                    className="rounded-full border border-slate-300 px-2 py-1 text-slate-700"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <p className="text-sm text-slate-500">No pending deposits.</p>
        )}
      </Section>
      <Section title="Pending withdrawals">
        {withdrawals.length ? (
          withdrawals.slice(0, 5).map((withdrawal) => (
            <Card key={withdrawal.id}>
              <div>
                <p className="text-sm font-medium text-slate-700">{withdrawal.payout_method}</p>
                <p className="text-xs text-slate-500">{withdrawal.phone}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900"></p>
                <p className="text-xs text-slate-500">{withdrawal.status}</p>
                {withdrawal.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleAction(/admin/withdrawals//approve)}
                    className="mt-2 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Approve
                  </button>
                )}
              </div>
            </Card>
          ))
        ) : (
          <p className="text-sm text-slate-500">No pending withdrawals.</p>
        )}
      </Section>
      <Section title="Artist balances">
        {users.length ? (
          <div className="space-y-2">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2 text-sm">
                <p>{user.name}</p>
                <p className="text-slate-500"></p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No artists.</p>
        )}
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3 space-y-2">{children}</div>
    </section>
  );
}

function Card({ children }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3 shadow-sm">
      {children}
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
