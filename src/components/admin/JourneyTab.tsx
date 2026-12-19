import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, Calendar, Edit3, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { JourneyCategory, JourneyEntry } from '../../types/portfolio';
import {
  formatJourneyDateRange,
  isEducationOrExperience,
  JourneySortOrder,
  sortJourneyEntries,
  toDateInputValue,
} from '../../utils/journey';
import { useToast } from '../shared/Toast';

const CATEGORIES: JourneyCategory[] = ['Education', 'Experience'];

const EMPTY_ENTRY: Omit<JourneyEntry, 'id'> = {
  date: '',
  dateTime: '',
  endDate: '',
  isOngoing: false,
  title: '',
  organization: '',
  category: 'Experience',
  description: '',
  tags: [],
};

export const JourneyTab: React.FC = () => {
  const { data, addJourneyEntry, updateJourneyEntry, deleteJourneyEntry } = usePortfolio();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<JourneyEntry, 'id'>>(EMPTY_ENTRY);
  const [tagsInput, setTagsInput] = useState('');
  const [filterCat, setFilterCat] = useState<JourneyCategory | 'All'>('All');
  const [sortOrder, setSortOrder] = useState<JourneySortOrder>('desc');

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_ENTRY,
      dateTime: toDateInputValue(),
      endDate: '',
      isOngoing: false,
    });
    setTagsInput('');
    setModalOpen(true);
  };

  const openEdit = (entry: JourneyEntry) => {
    setEditingId(entry.id);
    setForm({
      date: entry.date,
      dateTime: entry.dateTime ? toDateInputValue(entry.dateTime) : toDateInputValue(),
      endDate: entry.endDate ? toDateInputValue(entry.endDate) : '',
      isOngoing: Boolean(entry.isOngoing),
      title: entry.title,
      organization: entry.organization,
      category: entry.category,
      description: entry.description,
      tags: entry.tags,
    });
    setTagsInput(entry.tags.join(', '));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Title / Role is required.', 'error');
      return;
    }

    const startDate = form.dateTime || toDateInputValue();
    const endDate = !form.isOngoing ? form.endDate || '' : '';

    if (!form.isOngoing && endDate && endDate < startDate) {
      showToast('End date cannot be earlier than start date.', 'error');
      return;
    }

    const payload: Omit<JourneyEntry, 'id'> = {
      ...form,
      date: form.date.trim() || (form.isOngoing ? 'Ongoing' : 'Present'),
      dateTime: startDate,
      endDate,
      isOngoing: Boolean(form.isOngoing),
      title: form.title.trim(),
      organization: form.organization.trim(),
      description: form.description.trim(),
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (editingId) {
      updateJourneyEntry(editingId, payload);
      showToast('Timeline entry updated.', 'success');
    } else {
      addJourneyEntry(payload);
      showToast('Timeline entry added.', 'success');
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const validEntries = data.journeyEntries.filter((e) =>
      isEducationOrExperience(e.category)
    );
    const base =
      filterCat === 'All'
        ? validEntries
        : validEntries.filter((e) => e.category === filterCat);
    return sortJourneyEntries(base, sortOrder);
  }, [data.journeyEntries, filterCat, sortOrder]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink-primary">
            Journey Manager
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage Education and Experience milestones with date ranges.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-electric px-5 py-3 text-sm font-semibold text-midnight hover:bg-cyan-electric/90"
        >
          <Plus className="h-4 w-4" />
          Add Entry
        </button>
      </div>

      {/* Category Filter Pills & Sort Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                filterCat === cat
                  ? 'border-cyan-electric bg-cyan-electric/15 text-cyan-electric'
                  : 'border-line-subtle bg-elevated text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-elevated px-3.5 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-cyan-electric/50 hover:text-cyan-electric"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-cyan-electric" />
          {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}
        </button>
      </div>

      {/* Entries */}
      <div className="space-y-3">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col gap-4 rounded-2xl border border-line-subtle bg-elevated/80 p-5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-violet-neural/40 bg-violet-neural/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-neural">
                  {entry.category}
                </span>
                <span className="font-mono text-xs text-ink-muted">{entry.date}</span>
                {formatJourneyDateRange(entry) && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-secondary">
                    <Calendar className="h-3.5 w-3.5 text-cyan-electric/80" />
                    {formatJourneyDateRange(entry)}
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-heading text-lg font-semibold text-ink-primary">
                {entry.title}
              </h3>
              <p className="font-mono text-xs text-cyan-electric">{entry.organization}</p>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                {entry.description}
              </p>
              {entry.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-line-subtle bg-midnight/70 px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(entry)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-bright bg-deep px-3 text-xs font-medium text-ink-primary hover:border-cyan-electric"
              >
                <Edit3 className="h-3.5 w-3.5 text-cyan-electric" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteJourneyEntry(entry.id);
                  showToast('Timeline entry removed.', 'info');
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-subtle bg-deep px-3 text-xs font-medium text-ink-secondary hover:border-rose-500/50 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line-subtle bg-midnight/40 py-10 text-center text-sm text-ink-muted">
            No entries in this category yet.
          </p>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-midnight/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-xl rounded-2xl border border-line-subtle bg-deep p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-xl font-bold text-ink-primary">
                  {editingId ? 'Edit Journey Entry' : 'Add Journey Entry'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-ink-muted hover:text-ink-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="admin-label">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, category: e.target.value as JourneyCategory }))
                      }
                      className="admin-input"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-deep">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="admin-label">Date / Period</label>
                    <input
                      type="text"
                      value={form.date}
                      onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                      placeholder="e.g. 2026 or Jan 2026 – Present"
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="admin-label">Start Date</label>
                      <input
                        type="date"
                        value={toDateInputValue(form.dateTime)}
                        onChange={(e) => setForm((p) => ({ ...p, dateTime: e.target.value }))}
                        className="admin-input font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="admin-label">End Date</label>
                      <input
                        type="date"
                        disabled={Boolean(form.isOngoing)}
                        value={form.isOngoing ? '' : toDateInputValue(form.endDate)}
                        onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                        className="admin-input font-mono text-xs disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </div>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isOngoing)}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          isOngoing: e.target.checked,
                          endDate: e.target.checked ? '' : p.endDate,
                        }))
                      }
                      className="h-4 w-4 rounded border-line-subtle bg-midnight text-cyan-electric focus:ring-cyan-electric"
                    />
                    Ongoing / Present
                  </label>
                </div>

                <div>
                  <label className="admin-label">Title / Role *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">Organization / Institution</label>
                  <input
                    type="text"
                    value={form.organization}
                    onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="admin-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="CNN, Research, Computer Vision"
                    className="admin-input font-mono text-xs"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-line-subtle px-5 py-2.5 text-sm text-ink-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-electric px-6 py-2.5 text-sm font-semibold text-midnight"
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
