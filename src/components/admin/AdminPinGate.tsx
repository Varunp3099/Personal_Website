import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PUBLIC_SITE_URL } from '../../data/storage';

interface AdminPinGateProps {
  onUnlock: () => void;
}

export const AdminPinGate: React.FC<AdminPinGateProps> = ({ onUnlock }) => {
  const { data } = usePortfolio();
  const expectedPin = data.siteContent.adminPin || 'admin123';

  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expectedPin) {
      setError('');
      onUnlock();
    } else {
      setError('Incorrect PIN. Please check the default hint below and try again.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-midnight px-5 py-12">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:48px_48px] opacity-20" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-neural/15 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-md rounded-2xl border border-line-subtle bg-elevated/90 p-7 shadow-card backdrop-blur-xl sm:p-8"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-neural/40 bg-violet-neural/15 text-violet-neural">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle bg-deep px-3 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-ink-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Live Site
          </a>
        </div>

        <h1 className="mt-6 font-heading text-2xl font-bold text-ink-primary">
          Admin CMS Access
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Enter your admin PIN to manage portfolio copy, images, projects, skills, timeline entries,
          and contact inbox messages.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="admin-label">
              Admin PIN / Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="admin-pin-input"
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter PIN"
                autoFocus
                className="admin-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPin((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && (
              <p className="mt-1.5 text-xs text-rose-400" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-electric py-3 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan"
          >
            Unlock CMS Dashboard
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-line-subtle bg-midnight/70 px-4 py-3 text-xs text-ink-muted">
          <span className="font-mono text-cyan-electric">Test Hint:</span> Default PIN is{' '}
          <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-ink-primary">
            admin123
          </code>
          . You can change it inside Site Content settings. Stored in{' '}
          <code className="font-mono">sessionStorage</code> for this browser tab.
        </div>
      </motion.div>
    </div>
  );
};
