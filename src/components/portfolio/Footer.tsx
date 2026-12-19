import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, ShieldCheck } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { normalizeExternalUrl } from '../../utils/links';

export const Footer: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent } = data;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line-subtle/70 bg-deep/80 py-12">
      <div className="section-container">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-electric/35 bg-elevated font-heading text-xs font-bold text-ink-primary">
                {siteContent.initials}
              </span>
              <span className="font-heading text-base font-semibold text-ink-primary">
                {siteContent.name}
              </span>
            </div>
            <p className="mt-2.5 max-w-md text-sm text-ink-secondary">
              {siteContent.footerTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-ink-secondary">
            <a href="#about" className="transition-colors hover:text-cyan-electric">
              About
            </a>
            <a href="#skills" className="transition-colors hover:text-cyan-electric">
              Skills
            </a>
            <a href="#projects" className="transition-colors hover:text-cyan-electric">
              Projects
            </a>
            <a href="#journey" className="transition-colors hover:text-cyan-electric">
              Journey
            </a>
            <a href="#contact" className="transition-colors hover:text-cyan-electric">
              Contact
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-violet-neural transition-colors hover:text-ink-primary"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-line-subtle/60 pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-ink-muted">
            © {year} {siteContent.name}. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            {siteContent.githubUrl && (
              <a
                href={normalizeExternalUrl(siteContent.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title={normalizeExternalUrl(siteContent.githubUrl)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {siteContent.linkedinUrl && (
              <a
                href={normalizeExternalUrl(siteContent.linkedinUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title={normalizeExternalUrl(siteContent.linkedinUrl)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle text-ink-secondary transition-colors hover:border-violet-neural/60 hover:text-violet-neural"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {siteContent.email && (
              <a
                href={`mailto:${siteContent.email.trim()}`}
                aria-label="Email"
                title={siteContent.email.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
