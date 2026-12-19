import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  ExternalLink,
  FileEdit,
  FolderKanban,
  LayoutDashboard,
  Layers,
  Lock,
  Mail,
  Menu,
  Milestone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PUBLIC_SITE_URL } from '../data/storage';
import { AdminPinGate } from '../components/admin/AdminPinGate';
import { AdminTabId, OverviewTab } from '../components/admin/OverviewTab';
import { SiteContentTab } from '../components/admin/SiteContentTab';
import { ProjectsTab } from '../components/admin/ProjectsTab';
import { SkillsTab } from '../components/admin/SkillsTab';
import { JourneyTab } from '../components/admin/JourneyTab';
import { AchievementsTab } from '../components/admin/AchievementsTab';
import { MessagesTab } from '../components/admin/MessagesTab';

const SESSION_UNLOCK_KEY = 'varun_admin_cms_unlocked_v1';

const SIDEBAR_ITEMS: { id: AdminTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'content', label: 'Site Content', icon: <FileEdit className="h-4 w-4" /> },
  { id: 'projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4" /> },
  { id: 'skills', label: 'Skills', icon: <Layers className="h-4 w-4" /> },
  { id: 'journey', label: 'Journey', icon: <Milestone className="h-4 w-4" /> },
  { id: 'achievements', label: 'Recognition', icon: <Award className="h-4 w-4" /> },
  { id: 'messages', label: 'Messages', icon: <Mail className="h-4 w-4" /> },
];

export const AdminPage: React.FC = () => {
  const { data, unreadCount, storageError, clearStorageError } = usePortfolio();
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_UNLOCK_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newProjectSignal, setNewProjectSignal] = useState(0);

  useEffect(() => {
    document.title = `Admin CMS — ${data.siteContent.name}`;
  }, [data.siteContent.name]);

  const handleUnlock = () => {
    try {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, 'true');
    } catch {
      // ignore sessionStorage errors
    }
    setUnlocked(true);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {
      // ignore sessionStorage errors
    }
    setUnlocked(false);
  };

  const handleSelectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleQuickAddProject = () => {
    setActiveTab('projects');
    setNewProjectSignal((n) => n + 1);
  };

  if (!unlocked) {
    return <AdminPinGate onUnlock={handleUnlock} />;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-line-subtle px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-neural/45 bg-violet-neural/15 text-violet-neural">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold leading-none text-ink-primary">
              Neural CMS
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-ink-muted">
              {data.siteContent.initials} PORTFOLIO
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="text-ink-muted hover:text-ink-primary lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Admin CMS navigation">
        {SIDEBAR_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'border border-cyan-electric/40 bg-cyan-electric/15 text-cyan-electric'
                  : 'border border-transparent text-ink-secondary hover:bg-elevated hover:text-ink-primary'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-lime-signal px-1.5 font-mono text-[10px] font-bold text-midnight">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="space-y-2 border-t border-line-subtle p-4">
        <a
          href={PUBLIC_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-elevated px-4 py-2.5 text-xs font-semibold text-ink-primary transition-colors hover:border-cyan-electric hover:bg-surface"
        >
          <ExternalLink className="h-3.5 w-3.5 text-cyan-electric" />
          Open Live Site
        </a>
        <button
          type="button"
          onClick={handleLock}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-line-subtle px-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-rose-500/40 hover:text-rose-300"
        >
          <Lock className="h-3.5 w-3.5" />
          Lock CMS
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-midnight text-ink-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line-subtle bg-deep lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-midnight/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="relative z-10 w-72 border-r border-line-subtle bg-deep shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Status Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line-subtle bg-deep/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle bg-elevated text-ink-primary lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-electric">
                Admin CMS · Standalone Host
              </p>
              <p className="text-xs text-ink-muted">
                Last saved:{' '}
                <span className="font-mono text-ink-secondary">
                  {new Date(data.lastUpdated).toLocaleTimeString()}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className="hidden items-center gap-1.5 rounded-full border border-lime-signal/40 bg-lime-signal/15 px-3 py-1 font-mono text-[11px] font-semibold text-lime-signal sm:inline-flex"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-lime-signal animate-pulse" />
                {unreadCount} Unread
              </button>
            )}
            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line-bright bg-elevated px-3.5 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-cyan-electric hover:text-cyan-electric"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Live Site
            </a>
          </div>
        </header>

        {/* Storage Quota Warning Banner */}
        {storageError && (
          <div className="mx-4 mt-4 flex items-start justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 sm:mx-8">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={clearStorageError}
              className="text-amber-300 hover:text-amber-100"
              aria-label="Dismiss warning"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Tab Workspace */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {activeTab === 'overview' && (
                <OverviewTab
                  onNavigate={setActiveTab}
                  onAddProject={handleQuickAddProject}
                />
              )}
              {activeTab === 'content' && <SiteContentTab />}
              {activeTab === 'projects' && (
                <ProjectsTab openNewModalSignal={newProjectSignal} />
              )}
              {activeTab === 'skills' && <SkillsTab />}
              {activeTab === 'journey' && <JourneyTab />}
              {activeTab === 'achievements' && <AchievementsTab />}
              {activeTab === 'messages' && <MessagesTab />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
