import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../shared/Toast';

const STRICT_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactSection: React.FC = () => {
  const { data, submitContactMessage } = usePortfolio();
  const { siteContent } = data;
  const { showToast } = useToast();

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [copied, setCopied] = useState(false);

  const validate = (form: FormValues): FormErrors => {
    const next: FormErrors = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!STRICT_EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address (e.g., name@domain.com).';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }
    return next;
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const result = submitContactMessage(values);
    if (!result.ok) {
      showToast(result.error ?? 'Could not send message. Please try again.', 'error');
      return;
    }

    setValues({ name: '', email: '', subject: '', message: '' });
    setErrors({});
    showToast('Message sent! It is now visible inside the Admin Panel Inbox.', 'success');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.email);
      setCopied(true);
      showToast('Email copied to clipboard.', 'info');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Could not copy email automatically.', 'error');
    }
  };

  return (
    <section id="contact" className="relative border-t border-line-subtle/60 bg-midnight py-24 lg:py-28">
      <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-cyan-electric/10 blur-[120px]" />

      <div className="section-container relative z-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="tech-label">{siteContent.contactLabel}</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
              {siteContent.contactHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary">
              {siteContent.contactSubtext}
            </p>

            <div className="mt-8 space-y-4">
              {/* Email Card with Copy Button */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-line-subtle bg-elevated/75 p-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-electric/30 bg-cyan-electric/10 text-cyan-electric">
                    <Mail className="h-[18px] w-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      Email
                    </p>
                    <a
                      href={`mailto:${siteContent.email}`}
                      className="block truncate text-sm font-medium text-ink-primary transition-colors hover:text-cyan-electric"
                    >
                      {siteContent.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-subtle bg-deep text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric"
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {copied ? <Check className="h-4 w-4 text-lime-signal" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              {/* Location Card */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-line-subtle bg-elevated/75 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-neural/30 bg-violet-neural/10 text-violet-neural">
                  <MapPin className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                    Location
                  </p>
                  <p className="text-sm font-medium text-ink-primary">{siteContent.location}</p>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap gap-3 pt-2">
                {siteContent.githubUrl && (
                  <a
                    href={siteContent.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-line-subtle bg-elevated/75 px-4 py-2.5 font-mono text-xs text-ink-primary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>
                )}
                {siteContent.linkedinUrl && (
                  <a
                    href={siteContent.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-line-subtle bg-elevated/75 px-4 py-2.5 font-mono text-xs text-ink-primary transition-colors hover:border-violet-neural/60 hover:text-violet-neural"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right: Interactive Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-line-subtle bg-elevated/80 p-6 shadow-card sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="admin-label">
                    Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Your name"
                    className={`admin-input ${
                      errors.name ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30' : ''
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-400" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="admin-label">
                    Email <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@company.com"
                    className={`admin-input ${
                      errors.email ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30' : ''
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-subject" className="admin-label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={values.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="AI Engineering Role / Project Collaboration"
                  className="admin-input"
                />
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="admin-label">
                  Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Tell me about the opportunity, project, or question..."
                  className={`admin-input resize-y ${
                    errors.message ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30' : ''
                  }`}
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-[11px] text-ink-muted">
                  Direct client-side delivery to the CMS inbox · No CAPTCHA or OTP
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-electric px-6 py-3 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
