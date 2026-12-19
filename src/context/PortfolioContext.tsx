import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AchievementEntry,
  ApproachStage,
  ContactMessage,
  JourneyEntry,
  PortfolioData,
  Project,
  SiteContent,
  SkillCategory,
} from '../types/portfolio';
import { SEED_PORTFOLIO_DATA } from '../data/seedData';
import { PORTFOLIO_STORAGE_KEY, portfolioStorage } from '../data/storage';
import { getStorageUsageKB } from '../utils/image';
import { sortJourneyEntries } from '../utils/journey';

interface SaveResult {
  ok: boolean;
  error?: string;
}

interface PortfolioContextValue {
  data: PortfolioData;
  unreadCount: number;
  storageUsageKB: number;
  storageError: string | null;
  clearStorageError: () => void;

  // Site Content
  updateSiteContent: (patch: Partial<SiteContent>) => SaveResult;
  updateApproachStage: (id: string, patch: Partial<ApproachStage>) => SaveResult;

  // Projects CRUD
  addProject: (project: Omit<Project, 'id' | 'order'>) => SaveResult;
  updateProject: (id: string, patch: Partial<Project>) => SaveResult;
  deleteProject: (id: string) => SaveResult;
  moveProject: (id: string, direction: 'up' | 'down') => SaveResult;
  setFeaturedProject: (id: string, featured: boolean) => SaveResult;

  // Skills CRUD
  addSkillCategory: (category: Omit<SkillCategory, 'id'>) => SaveResult;
  updateSkillCategory: (id: string, patch: Partial<SkillCategory>) => SaveResult;
  deleteSkillCategory: (id: string) => SaveResult;
  addSkillToCategory: (categoryId: string, skill: string) => SaveResult;
  removeSkillFromCategory: (categoryId: string, skill: string) => SaveResult;

  // Journey CRUD
  addJourneyEntry: (entry: Omit<JourneyEntry, 'id'>) => SaveResult;
  updateJourneyEntry: (id: string, patch: Partial<JourneyEntry>) => SaveResult;
  deleteJourneyEntry: (id: string) => SaveResult;

  // Achievements CRUD
  addAchievement: (entry: Omit<AchievementEntry, 'id'>) => SaveResult;
  updateAchievement: (id: string, patch: Partial<AchievementEntry>) => SaveResult;
  deleteAchievement: (id: string) => SaveResult;

  // Messages Inbox
  submitContactMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => SaveResult;
  toggleMessageRead: (id: string) => SaveResult;
  setMessageRead: (id: string, isRead: boolean) => SaveResult;
  markAllMessagesRead: () => SaveResult;
  deleteMessage: (id: string) => SaveResult;

  // Backup / Restore
  exportJson: () => string;
  importJson: (raw: string) => SaveResult;
  resetToDefaults: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(() =>
    portfolioStorage.load(SEED_PORTFOLIO_DATA)
  );
  const [storageError, setStorageError] = useState<string | null>(null);
  const [storageUsageKB, setStorageUsageKB] = useState<number>(() =>
    getStorageUsageKB(PORTFOLIO_STORAGE_KEY)
  );
  const lastUpdatedRef = useRef<string>(data.lastUpdated);
  const isSavingRef = useRef<boolean>(false);

  useEffect(() => {
    lastUpdatedRef.current = data.lastUpdated;
  }, [data.lastUpdated]);

  const syncToApi = useCallback((payload: PortfolioData) => {
    isSavingRef.current = true;
    void portfolioStorage
      .saveToApi(payload)
      .then((serverData) => {
        if (serverData) {
          lastUpdatedRef.current = serverData.lastUpdated;
          portfolioStorage.save(serverData);
          setData(serverData);
        }
        setStorageError(null);
      })
      .catch(() => {
        setStorageError(
          'Could not reach the shared Portfolio API server. Changes are saved locally in this browser only.'
        );
      })
      .finally(() => {
        isSavingRef.current = false;
      });
  }, []);

  // Initial load & live cross-host polling from the shared API server
  useEffect(() => {
    let cancelled = false;

    const pullFromApi = async (seedIfMissing: boolean) => {
      if (isSavingRef.current) return;
      try {
        const result = await portfolioStorage.loadFromApi(SEED_PORTFOLIO_DATA);
        if (cancelled || isSavingRef.current) return;

        if (!result.exists) {
          if (seedIfMissing) {
            const initial = portfolioStorage.load(SEED_PORTFOLIO_DATA);
            syncToApi(initial);
          }
          return;
        }

        if (result.data && result.data.lastUpdated !== lastUpdatedRef.current) {
          lastUpdatedRef.current = result.data.lastUpdated;
          portfolioStorage.save(result.data);
          setData(result.data);
          setStorageUsageKB(getStorageUsageKB(PORTFOLIO_STORAGE_KEY));
          setStorageError(null);
        }
      } catch {
        // Offline or API not started yet — keep using local cache silently on read
      }
    };

    void pullFromApi(true);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void pullFromApi(false);
      }
    }, 4000);

    const handleFocus = () => {
      void pullFromApi(false);
    };
    window.addEventListener('focus', handleFocus);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === PORTFOLIO_STORAGE_KEY && event.newValue) {
        try {
          const next = portfolioStorage.load(SEED_PORTFOLIO_DATA);
          setData(next);
          setStorageUsageKB(getStorageUsageKB(PORTFOLIO_STORAGE_KEY));
        } catch {
          // ignore malformed external event
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, [syncToApi]);

  const persist = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData): SaveResult => {
      let result: SaveResult = { ok: true };
      setData((prev) => {
        const next: PortfolioData = {
          ...updater(prev),
          lastUpdated: new Date().toISOString(),
        };
        const saved = portfolioStorage.save(next);
        result = saved;
        if (!saved.ok) {
          setStorageError(saved.error ?? 'Storage save failed.');
          return prev;
        }
        lastUpdatedRef.current = next.lastUpdated;
        setStorageError(null);
        setStorageUsageKB(getStorageUsageKB(PORTFOLIO_STORAGE_KEY));
        syncToApi(next);
        return next;
      });
      return result;
    },
    [syncToApi]
  );

  const clearStorageError = useCallback(() => setStorageError(null), []);

  // Site Content
  const updateSiteContent = useCallback(
    (patch: Partial<SiteContent>) =>
      persist((prev) => ({
        ...prev,
        siteContent: { ...prev.siteContent, ...patch },
      })),
    [persist]
  );

  const updateApproachStage = useCallback(
    (id: string, patch: Partial<ApproachStage>) =>
      persist((prev) => ({
        ...prev,
        approachStages: prev.approachStages.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    [persist]
  );

  // Projects CRUD
  const addProject = useCallback(
    (project: Omit<Project, 'id' | 'order'>) =>
      persist((prev) => {
        const maxOrder = prev.projects.reduce((max, p) => Math.max(max, p.order), -1);
        const newProject: Project = {
          ...project,
          id: generateId('proj'),
          order: maxOrder + 1,
        };
        const baseList = project.featured
          ? prev.projects.map((p) => ({ ...p, featured: false }))
          : prev.projects;
        return {
          ...prev,
          projects: [...baseList, newProject],
        };
      }),
    [persist]
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<Project>) =>
      persist((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id === id) return { ...p, ...patch };
          if (patch.featured === true) return { ...p, featured: false };
          return p;
        }),
      })),
    [persist]
  );

  const deleteProject = useCallback(
    (id: string) =>
      persist((prev) => {
        const remaining = prev.projects
          .filter((p) => p.id !== id)
          .sort((a, b) => a.order - b.order)
          .map((p, idx) => ({ ...p, order: idx }));
        return { ...prev, projects: remaining };
      }),
    [persist]
  );

  const moveProject = useCallback(
    (id: string, direction: 'up' | 'down') =>
      persist((prev) => {
        const sorted = [...prev.projects].sort((a, b) => a.order - b.order);
        const index = sorted.findIndex((p) => p.id === id);
        if (index === -1) return prev;
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= sorted.length) return prev;
        const swapped = [...sorted];
        [swapped[index], swapped[targetIndex]] = [swapped[targetIndex], swapped[index]];
        return {
          ...prev,
          projects: swapped.map((p, idx) => ({ ...p, order: idx })),
        };
      }),
    [persist]
  );

  const setFeaturedProject = useCallback(
    (id: string, featured: boolean) =>
      persist((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id === id) return { ...p, featured };
          if (featured) return { ...p, featured: false };
          return p;
        }),
      })),
    [persist]
  );

  // Skills CRUD
  const addSkillCategory = useCallback(
    (category: Omit<SkillCategory, 'id'>) =>
      persist((prev) => ({
        ...prev,
        skillCategories: [...prev.skillCategories, { ...category, id: generateId('cat') }],
      })),
    [persist]
  );

  const updateSkillCategory = useCallback(
    (id: string, patch: Partial<SkillCategory>) =>
      persist((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    [persist]
  );

  const deleteSkillCategory = useCallback(
    (id: string) =>
      persist((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.filter((c) => c.id !== id),
      })),
    [persist]
  );

  const addSkillToCategory = useCallback(
    (categoryId: string, skill: string) => {
      const trimmed = skill.trim();
      if (!trimmed) return { ok: false, error: 'Skill name cannot be empty.' };
      return persist((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.map((c) => {
          if (c.id !== categoryId) return c;
          const exists = c.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase());
          if (exists) return c;
          return { ...c, skills: [...c.skills, trimmed] };
        }),
      }));
    },
    [persist]
  );

  const removeSkillFromCategory = useCallback(
    (categoryId: string, skill: string) =>
      persist((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.map((c) =>
          c.id === categoryId ? { ...c, skills: c.skills.filter((s) => s !== skill) } : c
        ),
      })),
    [persist]
  );

  // Journey CRUD
  const addJourneyEntry = useCallback(
    (entry: Omit<JourneyEntry, 'id'>) =>
      persist((prev) => ({
        ...prev,
        journeyEntries: sortJourneyEntries([
          { ...entry, id: generateId('journey') },
          ...prev.journeyEntries,
        ]),
      })),
    [persist]
  );

  const updateJourneyEntry = useCallback(
    (id: string, patch: Partial<JourneyEntry>) =>
      persist((prev) => ({
        ...prev,
        journeyEntries: sortJourneyEntries(
          prev.journeyEntries.map((e) => (e.id === id ? { ...e, ...patch } : e))
        ),
      })),
    [persist]
  );

  const deleteJourneyEntry = useCallback(
    (id: string) =>
      persist((prev) => ({
        ...prev,
        journeyEntries: prev.journeyEntries.filter((e) => e.id !== id),
      })),
    [persist]
  );

  // Achievements
  const addAchievement = useCallback(
    (entry: Omit<AchievementEntry, 'id'>) =>
      persist((prev) => ({
        ...prev,
        achievements: [{ ...entry, id: generateId('ach') }, ...prev.achievements],
      })),
    [persist]
  );

  const updateAchievement = useCallback(
    (id: string, patch: Partial<AchievementEntry>) =>
      persist((prev) => ({
        ...prev,
        achievements: prev.achievements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      })),
    [persist]
  );

  const deleteAchievement = useCallback(
    (id: string) =>
      persist((prev) => ({
        ...prev,
        achievements: prev.achievements.filter((a) => a.id !== id),
      })),
    [persist]
  );

  // Messages
  const submitContactMessage = useCallback(
    (payload: { name: string; email: string; subject: string; message: string }) => {
      const newMsg: ContactMessage = {
        id: generateId('msg'),
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim() || 'Portfolio Inquiry',
        message: payload.message.trim(),
        timestamp: new Date().toISOString(),
        isRead: false,
      };
      let result: SaveResult = { ok: true };
      setData((prev) => {
        const next: PortfolioData = {
          ...prev,
          messages: [newMsg, ...prev.messages],
          lastUpdated: new Date().toISOString(),
        };
        const saved = portfolioStorage.save(next);
        result = saved;
        if (!saved.ok) {
          setStorageError(saved.error ?? 'Storage save failed.');
          return prev;
        }
        lastUpdatedRef.current = next.lastUpdated;
        setStorageError(null);
        setStorageUsageKB(getStorageUsageKB(PORTFOLIO_STORAGE_KEY));
        void portfolioStorage.postMessageToApi(newMsg, prev).then((serverData) => {
          if (serverData) {
            lastUpdatedRef.current = serverData.lastUpdated;
            portfolioStorage.save(serverData);
            setData(serverData);
          }
        }).catch(() => {
          // Local copy preserved if API is offline
        });
        return next;
      });
      return result;
    },
    []
  );

  const toggleMessageRead = useCallback(
    (id: string) =>
      persist((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, isRead: !m.isRead } : m)),
      })),
    [persist]
  );

  const setMessageRead = useCallback(
    (id: string, isRead: boolean) =>
      persist((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, isRead } : m)),
      })),
    [persist]
  );

  const markAllMessagesRead = useCallback(
    () =>
      persist((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => ({ ...m, isRead: true })),
      })),
    [persist]
  );

  const deleteMessage = useCallback(
    (id: string) =>
      persist((prev) => ({
        ...prev,
        messages: prev.messages.filter((m) => m.id !== id),
      })),
    [persist]
  );

  // Backup / Restore
  const exportJson = useCallback(() => portfolioStorage.exportJson(data), [data]);

  const importJson = useCallback(
    (raw: string): SaveResult => {
      try {
        const parsed = portfolioStorage.validateAndParseJson(raw, SEED_PORTFOLIO_DATA);
        const saved = portfolioStorage.save(parsed);
        if (!saved.ok) return saved;
        lastUpdatedRef.current = parsed.lastUpdated;
        setData(parsed);
        setStorageError(null);
        setStorageUsageKB(getStorageUsageKB(PORTFOLIO_STORAGE_KEY));
        syncToApi(parsed);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Invalid JSON backup file.',
        };
      }
    },
    [syncToApi]
  );

  const resetToDefaults = useCallback(() => {
    portfolioStorage.clear();
    const fresh: PortfolioData = {
      ...SEED_PORTFOLIO_DATA,
      lastUpdated: new Date().toISOString(),
    };
    portfolioStorage.save(fresh);
    lastUpdatedRef.current = fresh.lastUpdated;
    setData(fresh);
    setStorageError(null);
    setStorageUsageKB(getStorageUsageKB(PORTFOLIO_STORAGE_KEY));
    syncToApi(fresh);
  }, [syncToApi]);

  const unreadCount = useMemo(
    () => data.messages.filter((m) => !m.isRead).length,
    [data.messages]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      unreadCount,
      storageUsageKB,
      storageError,
      clearStorageError,
      updateSiteContent,
      updateApproachStage,
      addProject,
      updateProject,
      deleteProject,
      moveProject,
      setFeaturedProject,
      addSkillCategory,
      updateSkillCategory,
      deleteSkillCategory,
      addSkillToCategory,
      removeSkillFromCategory,
      addJourneyEntry,
      updateJourneyEntry,
      deleteJourneyEntry,
      addAchievement,
      updateAchievement,
      deleteAchievement,
      submitContactMessage,
      toggleMessageRead,
      setMessageRead,
      markAllMessagesRead,
      deleteMessage,
      exportJson,
      importJson,
      resetToDefaults,
    }),
    [
      data,
      unreadCount,
      storageUsageKB,
      storageError,
      clearStorageError,
      updateSiteContent,
      updateApproachStage,
      addProject,
      updateProject,
      deleteProject,
      moveProject,
      setFeaturedProject,
      addSkillCategory,
      updateSkillCategory,
      deleteSkillCategory,
      addSkillToCategory,
      removeSkillFromCategory,
      addJourneyEntry,
      updateJourneyEntry,
      deleteJourneyEntry,
      addAchievement,
      updateAchievement,
      deleteAchievement,
      submitContactMessage,
      toggleMessageRead,
      setMessageRead,
      markAllMessagesRead,
      deleteMessage,
      exportJson,
      importJson,
      resetToDefaults,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider.');
  }
  return ctx;
}
