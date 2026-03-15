import { useEffect, useState } from 'react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export default function Home() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(${API_BASE}/stats)
      .then((response) => response.json())
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">African creators</p>
          <h1 className="text-4xl font-bold text-slate-900">Madora Gate</h1>
          <p className="text-lg text-slate-600">
            Receive PayPal earnings from Spotify, YouTube, Audiomack and withdraw through Airtel Money or Mpamba —
            everything in one secure pipeline.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              href="/dashboard"
              className="rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow"
            >
              Artist portal
            </Link>
            <Link
              href="/admin"
              className="rounded-full border border-slate-300 px-6 py-2 text-sm font-semibold text-slate-700"
            >
              Admin panel
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <StatCard
          label="Total paid"
          value={$}
        />
        <StatCard label="Artists" value={stats?.artists?.toLocaleString() || '0'} />
        <StatCard
          label="Largest payout"
          value={$}
        />
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow">
          <h2 className="text-xl font-semibold">Why artists choose Madora Gate</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>Automated PayPal deposit tracking with screenshot proofs.</li>
            <li>Local cashouts with Airtel Money or Mpamba + a transparent 10% fee.</li>
            <li>Track your wallet, pending earnings, and transaction history.</li>
            <li>Invite fellow creators and earn 1% on their withdrawals.</li>
            <li>Admin oversight for approvals, revenue, and user balances.</li>
          </ul>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-600 to-sky-500 p-6 text-white shadow-lg">
          <h2 className="text-xl font-semibold">Secure and compliant</h2>
          <p className="mt-3 text-sm">
            JWT sessions, hashed passwords, rate limiting, secure uploads, and transaction logging keep your data and
            money safe, even at scale.
          </p>
        </article>
      </section>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 p-6 text-center shadow-sm">
      <p className="text-sm uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}
