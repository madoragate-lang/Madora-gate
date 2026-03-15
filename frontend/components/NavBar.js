import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readToken, writeToken } from '../lib/api';

export default function NavBar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(Boolean(readToken()));
  }, []);

  const handleLogout = () => {
    writeToken(null);
    setIsAuthenticated(false);
    window.location.reload();
  };

  return (
    <header className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Madora Gate
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/" className="hover:text-blue-200">
            Home
          </Link>
          <Link href="/dashboard" className="hover:text-blue-200">
            Dashboard
          </Link>
          <Link href="/deposit" className="hover:text-blue-200">
            Deposit
          </Link>
          <Link href="/withdraw" className="hover:text-blue-200">
            Withdraw
          </Link>
          <Link href="/transactions" className="hover:text-blue-200">
            Transactions
          </Link>
          <Link href="/admin" className="hover:text-blue-200">
            Admin
          </Link>
        </nav>
        {isAuthenticated ? (
          <button onClick={handleLogout} className="rounded border border-white/40 px-3 py-1 text-sm">
            Logout
          </button>
        ) : (
          <span className="text-xs uppercase tracking-wide">Artist portal</span>
        )}
      </div>
    </header>
  );
}
