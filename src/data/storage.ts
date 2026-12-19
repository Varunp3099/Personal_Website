import { ContactMessage, PortfolioData } from '../types/portfolio';
import { isEducationOrExperience } from '../utils/journey';

export const PORTFOLIO_STORAGE_KEY = 'varun_portfolio_cms_v1';
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(
  /\/+$/,
  ''
);
export const PUBLIC_SITE_URL =
  import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:5173';

function mergeWithFallback(parsed: Partial<PortfolioData>, fallback: PortfolioData): PortfolioData {
  const fallbackJourneyById = new Map(fallback.journeyEntries.map((entry) => [entry.id, entry]));
  const journeyEntries = Array.isArray(parsed.journeyEntries)
    ? parsed.journeyEntries
        .filter((entry) => isEducationOrExperience(entry.category))
        .map((entry) => {
          const seedMatch = fallbackJourneyById.get(entry.id);
          return {
            ...entry,
            dateTime: entry.dateTime || seedMatch?.dateTime || '',
            endDate: entry.endDate ?? seedMatch?.endDate ?? '',
            isOngoing: entry.isOngoing ?? seedMatch?.isOngoing ?? false,
          };
        })
    : fallback.journeyEntries;

  return {
    siteContent: {
      ...fallback.siteContent,
      ...(parsed.siteContent ?? {}),
    },
    projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
    skillCategories: Array.isArray(parsed.skillCategories)
      ? parsed.skillCategories
      : fallback.skillCategories,
    approachStages: Array.isArray(parsed.approachStages)
      ? parsed.approachStages
      : fallback.approachStages,
    journeyEntries,
    achievements: Array.isArray(parsed.achievements)
      ? parsed.achievements
      : fallback.achievements,
    messages: Array.isArray(parsed.messages) ? parsed.messages : fallback.messages,
    lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
  };
}

/**
 * Repository abstraction backed by the shared Portfolio API server
 * with localStorage as a fast local cache/offline fallback.
 */
export const portfolioStorage = {
  load(fallback: PortfolioData): PortfolioData {
    try {
      const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<PortfolioData>;
      return mergeWithFallback(parsed, fallback);
    } catch {
      return fallback;
    }
  },

  async loadFromApi(
    fallback: PortfolioData
  ): Promise<{ exists: boolean; data: PortfolioData | null }> {
    const res = await fetch(`${API_BASE_URL}/api/portfolio`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`API load failed with status ${res.status}`);
    }
    const json = (await res.json()) as { exists?: boolean; data?: Partial<PortfolioData> | null };
    if (!json.exists || !json.data) {
      return { exists: false, data: null };
    }
    return { exists: true, data: mergeWithFallback(json.data, fallback) };
  },

  async saveToApi(data: PortfolioData): Promise<PortfolioData | null> {
    const res = await fetch(`${API_BASE_URL}/api/portfolio`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(`API save failed with status ${res.status}`);
    }
    const json = (await res.json()) as { ok?: boolean; data?: PortfolioData };
    return json.data ?? null;
  },

  async postMessageToApi(
    message: ContactMessage,
    fallbackData: PortfolioData
  ): Promise<PortfolioData | null> {
    const res = await fetch(`${API_BASE_URL}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, fallbackData }),
    });
    if (!res.ok) {
      throw new Error(`API message post failed with status ${res.status}`);
    }
    const json = (await res.json()) as { ok?: boolean; data?: PortfolioData };
    return json.data ?? null;
  },

  save(data: PortfolioData): { ok: boolean; error?: string } {
    try {
      const payload: PortfolioData = {
        ...data,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(payload));
      return { ok: true };
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === 'QuotaExceededError'
          ? 'Browser storage quota exceeded. Compress or remove large uploaded images, or export a JSON backup.'
          : 'Failed to save changes to browser storage.';
      return { ok: false, error: message };
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  },

  exportJson(data: PortfolioData): string {
    return JSON.stringify(data, null, 2);
  },

  validateAndParseJson(raw: string, fallback: PortfolioData): PortfolioData {
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON structure: expected a portfolio backup object.');
    }
    if (!parsed.siteContent || !Array.isArray(parsed.projects)) {
      throw new Error('Backup file is missing required portfolio sections (siteContent, projects).');
    }
    return {
      siteContent: {
        ...fallback.siteContent,
        ...parsed.siteContent,
      },
      projects: parsed.projects,
      skillCategories: Array.isArray(parsed.skillCategories)
        ? parsed.skillCategories
        : fallback.skillCategories,
      approachStages: Array.isArray(parsed.approachStages)
        ? parsed.approachStages
        : fallback.approachStages,
      journeyEntries: Array.isArray(parsed.journeyEntries)
        ? parsed.journeyEntries
        : fallback.journeyEntries,
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements
        : fallback.achievements,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      lastUpdated: new Date().toISOString(),
    };
  },
};
