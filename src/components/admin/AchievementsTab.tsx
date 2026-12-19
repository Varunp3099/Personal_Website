import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Edit3, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { AchievementCategory, AchievementEntry } from '../../types/portfolio';
import { normalizeExternalUrl } from '../../utils/links';
import { useToast } from '../shared/Toast';

const CATEGORIES: AchievementCategory[] = [
  'Publication',
  'Award',
  'Certification',
  'Hackathon',
  'Open Source',
];

const EMPTY_ENTRY: Omit<AchievementEntry, 'id'> = {
  category: 'Publication',
  title: '',
  issuer: '',
  date: '',
  description: '',
  link: '',
  linkLabel: '',
  badge: '',
  tags: [],
};

export const AchievementsTab: React.FC = () => {
  const { data, addAchievement, updateAchievement, deleteAchievement } = usePortfolio();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<AchievementEntry, 'id'>>(EMPTY_ENTRY);
  const [tagsInput, setTagsInput] = useState('');
  const [filterCat, setFilterCat] = useState<AchievementCategory | 'All'>('All');

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_ENTRY);
    setTagsInput('');
    setModalOpen(true);
  };

  const openEdit = (entry: AchievementEntry) => {
    setEditingId(entry.id);
    setForm({
      category: entry.category,
      title: entry.title,
      issuer: entry.issuer,
      date: entry.date,
      description: entry.description,
      link: entry.link ?? '',
      linkLabel: entry.linkLabel ?? '',
      badge: entry.badge ?? '',
      tags: entry.tags,
    });
    setTagsInput(entry.tags.join(', '));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Title is required.', 'error');
      return;
    }

    const payload: Omit<AchievementEntry, 'id'> = {
      ...form,
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      date: form.date.trim(),
      description: form.description.trim(),
      link: form.link?.trim() || '',
      linkLabel: form.linkLabel?.trim() || '',
      badge: form.badge?.trim() || '',
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (editingId) {
      updateAchievement(editingId, payload);
      showToast('Achievement entry updated.', 'success');
    } else {
      addAchievement(payload);
      showToast('Achievement entry added.', 'success');
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    if (filterCat === 'All') return data.achievements;
    return data.achievements.filter((a) => a.category === filterCat);
  }, [data.achievements, filterCat]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink-primary">
            Publications, Awards &amp; Contributions
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage publications, awards, certifications, hackathons, and open-source contributions.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90"
        >
          <Plus className="h-4 w-4" />
          Add Entry
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-all ${
              filterCat === cat
                ? 'border-cyan-electric bg-cyan-electric/15 text-cyan-electric'
                : 'border-line-subtle bg-elevated/60 text-ink-secondary hover:border-line-bright hover:text-ink-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filtered.map((entry) => {
          const externalUrl = entry.link ? normalizeExternalUrl(entry.link) : '';
          return (
            <div
              key={entry.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line-subtle bg-elevated/80 p-5 sm:flex-row sm:items-start"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-cyan-electric/35 bg-cyan-electric/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-electric">
                    {entry.category}
                  </span>
                  {entry.badge && (
                    <span className="rounded-md border border-line-bright bg-midnight/80 px-2 py-0.5 font-mono text-[11px] text-ink-primary">
                      {entry.badge}
                    </span>
                  )}
                  {entry.date && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                      <Calendar className="h-3.5 w-3.5 text-cyan-electric/80" />
                      {entry.date}
                    </span>
                  )}
                </div>

                <h3 className="font-heading text-lg font-semibold text-ink-primary">{entry.title}</h3>
                {entry.issuer && (
                  <p className="font-mono text-xs text-cyan-electric">{entry.issuer}</p>
                )}
                <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
                  {entry.description}
                </p>

                {entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-line-subtle bg-midnight/65 px-2 py-0.5 font-mono text-[11px] text-ink-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {externalUrl && (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 pt-1 font-mono text-xs text-cyan-electric hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {entry.linkLabel || externalUrl}
                  </a>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(entry)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle bg-deep px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:border-cyan-electric hover:text-cyan-electric"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteAchievement(entry.id);
                    showToast('Achievement entry deleted.', 'info');
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line-subtle bg-deep text-ink-muted transition-colors hover:border-rose-500/40 hover:text-rose-300"
                  aria-label={`Delete ${entry.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-subtle bg-elevated/40 p-10 text-center text-sm text-ink-secondary">
            No entries in this category yet. Click &ldquo;Add Entry&rdquo; to create one.
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-midnight/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line-bright bg-deep p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line-subtle pb-4">
                <h3 className="font-heading text-xl font-bold text-ink-primary">
                  {editingId ? 'Edit Recognition Entry' : 'New Recognition Entry'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-ink-muted hover:text-ink-primary"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value as AchievementCategory })
                      }
                      className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      Date / Year
                    </label>
                    <input
                      type="text"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      placeholder="e.g., Mar 2026 or 2026"
                      className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Paper title, Award name, Certification, Hackathon, or PR"
                    className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      Issuer / Venue / Repository
                    </label>
                    <input
                      type="text"
                      value={form.issuer}
                      onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                      placeholder="IEEE, Coursera, MLH, GitHub repo..."
                      className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      Highlight Badge (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      placeholder="e.g., 1st Place, Verified, Merged PR"
                      className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Concise summary of impact, outcome, or contribution..."
                    className="w-full resize-none rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      External URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.link}
                      onChange={(e) => setForm({ ...form, link: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      Link Label (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.linkLabel}
                      onChange={(e) => setForm({ ...form, linkLabel: e.target.value })}
                      placeholder="Read Paper, Verify, View PR..."
                      className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="RAG, PyTorch, Open Source"
                    className="w-full rounded-xl border border-line-subtle bg-midnight/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan-electric focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-line-subtle pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-line-subtle px-4 py-2 text-sm text-ink-secondary hover:text-ink-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-electric px-5 py-2 text-sm font-semibold text-midnight hover:bg-cyan-electric/90"
                  >
                    {editingId ? 'Save Changes' : 'Add Entry'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
