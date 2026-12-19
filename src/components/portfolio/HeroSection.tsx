import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Terminal,
  Upload,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { copyToClipboard, normalizeExternalUrl } from '../../utils/links';
import { useToast } from '../shared/Toast';
import { NeuralCanvas } from './NeuralCanvas';

export const HeroSection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent } = data;
  const { showToast } = useToast();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyLink = async (key: string, value: string, label: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      showToast(`${label} copied to clipboard.`, 'info');
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2200);
    } else {
      showToast(`Could not copy ${label.toLowerCase()} automatically.`, 'error');
    }
  };

  const socialItems = [
    siteContent.githubUrl
      ? {
          key: 'github',
          label: 'GitHub',
          href: normalizeExternalUrl(siteContent.githubUrl),
          copyValue: normalizeExternalUrl(siteContent.githubUrl),
          external: true,
          icon: Github,
        }
      : null,
    siteContent.linkedinUrl
      ? {
          key: 'linkedin',
          label: 'LinkedIn',
          href: normalizeExternalUrl(siteContent.linkedinUrl),
          copyValue: normalizeExternalUrl(siteContent.linkedinUrl),
          external: true,
          icon: Linkedin,
        }
      : null,
    siteContent.email
      ? {
          key: 'email',
          label: siteContent.email.trim(),
          copyLabel: 'Email',
          href: `mailto:${siteContent.email.trim()}`,
          copyValue: siteContent.email.trim(),
          external: false,
          icon: Mail,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const handlePortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -8, y: px * 8 });
  };

  const hasResume = Boolean(siteContent.resumeUrl && siteContent.resumeUrl.trim().length > 0);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-midnight pb-20 pt-28 sm:pt-32 lg:pb-24"
    >
      {/* Subtle architectural grid overlay */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:56px_56px] opacity-25" />

      {/* Interactive 3D Neural Canvas */}
      <NeuralCanvas />

      {/* Ambient gradient blobs */}
      <div className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-cyan-electric/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-20 h-96 w-96 rounded-full bg-violet-neural/15 blur-[130px]" />

      <div className="section-container relative z-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="lg:col-span-7">
            {siteContent.showAvailability && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-lime-signal/30 bg-elevated/80 px-4 py-1.5 backdrop-blur-md"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-signal opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-signal" />
                </span>
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-lime-signal">
                  {siteContent.availabilityText}
                </span>
              </motion.div>
            )}

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-ink-primary sm:text-5xl lg:text-[58px]"
            >
              {siteContent.heroHeadlineStart}{' '}
              <span className="text-gradient-neural">{siteContent.heroHeadlineHighlight}</span>{' '}
              {siteContent.heroHeadlineEnd}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg"
            >
              {siteContent.heroSubtext}
            </motion.p>

            {/* Primary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-xl bg-cyan-electric px-6 py-3.5 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan"
              >
                {siteContent.heroPrimaryCta}
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-line-bright bg-elevated/70 px-6 py-3.5 text-sm font-semibold text-ink-primary backdrop-blur-sm transition-all hover:border-violet-neural/70 hover:bg-elevated"
              >
                {siteContent.heroSecondaryCta}
              </a>

              {hasResume && (
                <a
                  href={siteContent.resumeUrl}
                  download={siteContent.resumeFileName || 'Varun_Santosh_Purohit_Resume.pdf'}
                  target={siteContent.resumeUrl.startsWith('data:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-line-subtle px-5 py-3.5 font-mono text-xs font-medium text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric"
                >
                  <Download className="h-4 w-4" />
                  {siteContent.heroResumeLabel}
                </a>
              )}
            </motion.div>

            {/* Visible Social & Contact Pills (Redirect + Copy) */}
            {socialItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}
                className="mt-6 flex flex-wrap items-center gap-2.5"
              >
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  const isCopied = copiedKey === item.key;
                  const toastLabel = 'copyLabel' in item && item.copyLabel ? item.copyLabel : item.label;
                  return (
                    <div
                      key={item.key}
                      className="inline-flex items-center overflow-hidden rounded-xl border border-line-subtle bg-elevated/75 backdrop-blur-sm transition-colors hover:border-cyan-electric/50"
                    >
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs text-ink-primary transition-colors hover:text-cyan-electric"
                        title={`Open ${toastLabel}`}
                      >
                        <Icon className="h-3.5 w-3.5 text-cyan-electric" />
                        <span>{item.label}</span>
                        {item.external && (
                          <ExternalLink className="h-3 w-3 text-ink-muted" />
                        )}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(item.key, item.copyValue, toastLabel)}
                        className="flex items-center justify-center border-l border-line-subtle px-2.5 py-2 text-ink-secondary transition-colors hover:bg-deep hover:text-cyan-electric"
                        aria-label={`Copy ${toastLabel}`}
                        title={`Copy ${toastLabel}`}
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-lime-signal" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* Technical Identity Tags */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.32 }}
              className="mt-10 flex flex-wrap items-center gap-2.5"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                <Terminal className="h-3.5 w-3.5 text-cyan-electric" />
                Focus:
              </span>
              {siteContent.heroIdentityTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-line-subtle bg-deep/80 px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right Column: Sculptural Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.18 }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <div
              onMouseMove={handlePortraitMove}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              className="relative w-full max-w-[380px] [perspective:1000px]"
            >
              {/* Outer cyan-violet rim glow */}
              <div className="absolute -inset-[2px] rounded-[2rem] bg-neural-gradient opacity-55 blur-md" />
              <div className="absolute -inset-[1px] rounded-[2rem] bg-neural-gradient opacity-80" />

              <div
                style={{
                  transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  transition: 'transform 220ms ease-out',
                }}
                className="relative overflow-hidden rounded-[2rem] bg-deep p-2.5 shadow-card"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem] bg-midnight">
                  {siteContent.portraitUrl ? (
                    <img
                      src={siteContent.portraitUrl}
                      alt={siteContent.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    /* Architectural monogram placeholder until real photo is uploaded in /admin */
                    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_38%,rgba(72,214,232,0.16),rgba(16,26,45,0.92)_62%,#080D1B_100%)] p-8 text-center">
                      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:32px_32px] opacity-30" />
                      <div className="relative mb-6 flex h-32 w-32 items-center justify-center rounded-full border border-cyan-electric/45 bg-elevated/70 shadow-glow-cyan">
                        <div className="absolute inset-2 rounded-full border border-dashed border-violet-neural/45" />
                        <span className="font-heading text-4xl font-bold tracking-wider text-gradient-neural">
                          {siteContent.initials}
                        </span>
                      </div>
                      <p className="relative font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-electric">
                        Portrait Slot Ready
                      </p>
                      <p className="relative mt-2 max-w-[220px] text-xs leading-relaxed text-ink-muted">
                        Upload your real photograph inside the Admin CMS to personalize this frame.
                      </p>
                      <Link
                        to="/admin"
                        className="relative mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line-bright bg-elevated/80 px-3.5 py-2 font-mono text-[11px] text-ink-primary transition-colors hover:border-cyan-electric"
                      >
                        <Upload className="h-3.5 w-3.5 text-cyan-electric" />
                        Upload in /admin
                      </Link>
                    </div>
                  )}

                  {/* Subtle bottom gradient for floating glass caption */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-midnight/95 via-midnight/50 to-transparent" />
                </div>

                {/* Floating Glass Info Card */}
                <div className="glass-card relative mx-2 -mt-14 mb-2 rounded-2xl p-4 shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-base font-semibold leading-tight text-ink-primary">
                        {siteContent.portraitCaptionTitle}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-ink-secondary">
                        <MapPin className="h-3 w-3 shrink-0 text-cyan-electric" />
                        {siteContent.portraitCaptionSubtitle}
                      </p>
                    </div>
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-lime-signal shadow-[0_0_10px_#B7F36B]" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
