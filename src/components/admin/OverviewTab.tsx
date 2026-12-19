import React, { useRef, useState } from 'react';
import {
  Download,
  FileEdit,
  FolderKanban,
  HardDrive,
  Layers,
  Mail,
  Milestone,
  Plus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../shared/Toast';

export type AdminTabId =
  | 'overview'
  | 'content'
  | 'projects'
  | 'skills'
  | 'journey'
  | 'achievements'
  | 'messages';

interface OverviewTabProps {
  onNavigate: (tab: AdminTabId) => void;
  onAddProject: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ onNavigate, onAddProject }) => {
  const {
    data,
    unreadCount,
    storageUsageKB,
    exportJson,
    importJson,
    resetToDefaults,
  } = usePortfolio();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalSkills = data.skillCategories.reduce((sum, c) => sum + c.skills.length, 0);

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `varun-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported complete portfolio backup as JSON.', 'success');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const res = importJson(raw);
      if (!res.ok) {
        showToast(res.error ?? 'Failed to import JSON backup.', 'error');
      } else {
        showToast('Portfolio data restored from JSON backup!', 'success');
      }
    } catch {
      showToast('Could not read the selected JSON file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetToDefaults();
    setConfirmReset(false);
    showToast('Portfolio reset to original seeded data.', 'info');
  };

  const recentMessages = data.messages.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-2xl font-bold text-ink-primary">Dashboard Overview</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Live changes saved here immediately sync to the public portfolio via{' '}
          <code className="font-mono text-xs text-cyan-electric">PortfolioContext</code> &amp;{' '}
          <code className="font-mono text-xs text-cyan-electric">localStorage</code>.
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line-subtle bg-elevated/80 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Total Projects
            </span>
            <FolderKanban className="h-[18px] w-[18px] text-cyan-electric" />
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-ink-primary">
            {data.projects.length}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {data.projects.filter((p) => p.featured).length} featured case study
          </p>
        </div>

        <div className="rounded-2xl border border-line-subtle bg-elevated/80 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Total Skills
            </span>
            <Layers className="h-[18px] w-[18px] text-violet-neural" />
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-ink-primary">{totalSkills}</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Across {data.skillCategories.length} categories
          </p>
        </div>

        <div className="rounded-2xl border border-line-subtle bg-elevated/80 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Timeline Entries
            </span>
            <Milestone className="h-[18px] w-[18px] text-cyan-electric" />
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-ink-primary">
            {data.journeyEntries.length}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Education, experience, research &amp; more
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('messages')}
          className={`rounded-2xl border p-5 text-left transition-all ${
            unreadCount > 0
              ? 'border-lime-signal/55 bg-lime-signal/10 hover:border-lime-signal'
              : 'border-line-subtle bg-elevated/80 hover:border-cyan-electric/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                unreadCount > 0 ? 'text-lime-signal' : 'text-ink-muted'
              }`}
            >
              Unread Messages
            </span>
            <Mail
              className={`h-[18px] w-[18px] ${unreadCount > 0 ? 'text-lime-signal' : 'text-ink-muted'}`}
            />
          </div>
          <p
            className={`mt-3 font-heading text-3xl font-bold ${
              unreadCount > 0 ? 'text-lime-signal' : 'text-ink-primary'
            }`}
          >
            {unreadCount}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {data.messages.length} total inbox{' '}
            {data.messages.length === 1 ? 'message' : 'messages'}
          </p>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-line-subtle bg-elevated/80 p-6 lg:col-span-6">
          <h3 className="font-heading text-lg font-semibold text-ink-primary">Quick Actions</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={onAddProject}
              className="flex flex-col items-start gap-2 rounded-xl border border-cyan-electric/35 bg-cyan-electric/10 p-4 text-left transition-colors hover:bg-cyan-electric/20"
            >
              <Plus className="h-5 w-5 text-cyan-electric" />
              <span className="text-sm font-semibold text-ink-primary">Add Project</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="flex flex-col items-start gap-2 rounded-xl border border-lime-signal/35 bg-lime-signal/10 p-4 text-left transition-colors hover:bg-lime-signal/20"
            >
              <Mail className="h-5 w-5 text-lime-signal" />
              <span className="text-sm font-semibold text-ink-primary">View Inbox</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('content')}
              className="flex flex-col items-start gap-2 rounded-xl border border-violet-neural/35 bg-violet-neural/10 p-4 text-left transition-colors hover:bg-violet-neural/20"
            >
              <FileEdit className="h-5 w-5 text-violet-neural" />
              <span className="text-sm font-semibold text-ink-primary">Edit Hero Text</span>
            </button>
          </div>
        </div>

        {/* Backup & Storage */}
        <div className="rounded-2xl border border-line-subtle bg-elevated/80 p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading text-lg font-semibold text-ink-primary">
              Backup &amp; Data Management
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-midnight px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
              <HardDrive className="h-3 w-3 text-cyan-electric" />
              {storageUsageKB} KB used
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            Export a complete JSON snapshot before making large updates or migrating to a remote
            database later.
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-electric px-4 py-2.5 text-xs font-semibold text-midnight transition-colors hover:bg-cyan-electric/90"
            >
              <Download className="h-3.5 w-3.5" />
              Export Data (JSON)
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-line-bright bg-deep px-4 py-2.5 text-xs font-semibold text-ink-primary transition-colors hover:border-cyan-electric/60"
            >
              <Upload className="h-3.5 w-3.5 text-violet-neural" />
              Import Data (JSON)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleReset}
              onBlur={() => setConfirmReset(false)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
                confirmReset
                  ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                  : 'border-line-subtle bg-midnight text-ink-secondary hover:border-rose-500/50 hover:text-rose-300'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset ? 'Click Again to Confirm Reset' : 'Reset to Defaults'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Inbox Preview */}
      <div className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-heading text-lg font-semibold text-ink-primary">
            Recent Contact Messages
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="font-mono text-xs text-cyan-electric hover:underline"
          >
            Open full inbox →
          </button>
        </div>

        {recentMessages.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line-subtle bg-midnight/40 px-4 py-6 text-center text-sm text-ink-muted">
            No messages yet. Submit the Contact Form on the live portfolio to see it appear here
            instantly.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-line-subtle/60">
            {recentMessages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => onNavigate('messages')}
                className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-midnight/30"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {!msg.isRead && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-lime-signal" />
                    )}
                    <p className="truncate text-sm font-medium text-ink-primary">{msg.name}</p>
                    <span className="hidden truncate font-mono text-xs text-ink-muted sm:inline">
                      ({msg.email})
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-secondary">{msg.subject}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                  {new Date(msg.timestamp).toLocaleDateString()}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
