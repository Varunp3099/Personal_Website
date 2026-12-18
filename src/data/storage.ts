import { PortfolioData } from '../types/portfolio';

export const PORTFOLIO_STORAGE_KEY = 'varun_portfolio_cms_v1';

/**
 * Clean repository abstraction backed by localStorage.
 * Swap these async/sync functions with Supabase, Firebase, or FastAPI
 * API calls later with zero UI component rewrites.
 */
export const portfolioStorage = {
  load(fallback: PortfolioData): PortfolioData {
    try {
      const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<PortfolioData>;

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
        journeyEntries: Array.isArray(parsed.journeyEntries)
          ? parsed.journeyEntries
          : fallback.journeyEntries,
        messages: Array.isArray(parsed.messages) ? parsed.messages : fallback.messages,
        lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
      };
    } catch {
      return fallback;
    }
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
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      lastUpdated: new Date().toISOString(),
    };
  },
};
