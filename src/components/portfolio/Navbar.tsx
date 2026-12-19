import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Journey', href: '#journey' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent } = data;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-nav border-b border-line-subtle/80 py-3 shadow-lg shadow-midnight/50'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="section-container flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a
          href="#home"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label={siteContent.name}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-electric/35 bg-elevated/90 font-heading text-sm font-bold tracking-wider text-ink-primary transition-colors group-hover:border-cyan-electric">
            {siteContent.initials}
          </span>
          <div className="hidden flex-col sm:flex">
            <span className="flex items-center gap-1.5 font-heading text-sm font-semibold leading-none text-ink-primary">
              {siteContent.name.split(' ')[0]}{' '}
              <span className="text-ink-secondary">
                {siteContent.name.split(' ').slice(-1)[0]}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-electric shadow-[0_0_8px_#48D6E8] animate-pulse-slow" />
            </span>
            <span className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-ink-muted">
              {siteContent.roleSubtitle}
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated/70 hover:text-ink-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            className="hidden items-center rounded-lg bg-cyan-electric px-4 py-2 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan sm:inline-flex"
          >
            {siteContent.navCtaLabel}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line-subtle bg-elevated/60 text-ink-primary transition-colors hover:border-cyan-electric/60 lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-b border-line-subtle bg-deep/95 backdrop-blur-xl lg:hidden"
          >
            <div className="section-container flex flex-col gap-1.5 py-5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-4 py-3 text-base font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-cyan-electric"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 flex flex-col gap-2.5 border-t border-line-subtle pt-4">
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-lg bg-cyan-electric px-4 py-3 text-sm font-semibold text-midnight"
                >
                  {siteContent.navCtaLabel}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
