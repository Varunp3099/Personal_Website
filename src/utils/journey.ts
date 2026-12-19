import { JourneyEntry } from '../types/portfolio';

export type JourneySortOrder = 'desc' | 'asc';

export function isEducationOrExperience(category: string): boolean {
  return category === 'Education' || category === 'Experience';
}

/**
 * Parses a journey entry's effective date into epoch milliseconds for sorting.
 * Ongoing entries sort as current time, otherwise endDate (if set) or start date (dateTime).
 */
export function getJourneyTimestamp(
  entry: Pick<JourneyEntry, 'dateTime' | 'endDate' | 'isOngoing' | 'date'>
): number | null {
  if (entry.isOngoing) {
    return Date.now();
  }

  if (entry.endDate) {
    const parsedEnd = Date.parse(entry.endDate);
    if (!Number.isNaN(parsedEnd)) {
      return parsedEnd;
    }
  }

  if (entry.dateTime) {
    const parsed = Date.parse(entry.dateTime);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  if (entry.date) {
    const trimmed = entry.date.trim();
    if (/^\d{4}$/.test(trimmed)) {
      return Date.parse(`${trimmed}-01-01`);
    }
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      return parsedDate;
    }
  }

  return null;
}

/**
 * Returns a new array of journey entries sorted by date.
 * Entries without a parseable date are placed at the end.
 */
export function sortJourneyEntries(
  entries: JourneyEntry[],
  order: JourneySortOrder = 'desc'
): JourneyEntry[] {
  return [...entries].sort((a, b) => {
    const timeA = getJourneyTimestamp(a);
    const timeB = getJourneyTimestamp(b);

    if (timeA === null && timeB === null) return 0;
    if (timeA === null) return 1;
    if (timeB === null) return -1;

    return order === 'desc' ? timeB - timeA : timeA - timeB;
  });
}

/**
 * Formats an ISO/date string into a human-readable date (without time).
 */
export function formatJourneyDate(dateValue?: string): string {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

/**
 * Formats a start–end date range (or Start – Present when ongoing).
 */
export function formatJourneyDateRange(
  entry: Pick<JourneyEntry, 'dateTime' | 'endDate' | 'isOngoing'>
): string {
  const start = formatJourneyDate(entry.dateTime);

  if (entry.isOngoing) {
    return start ? `${start} – Present` : 'Present';
  }

  const end = formatJourneyDate(entry.endDate);
  if (start && end) {
    return `${start} – ${end}`;
  }

  return start || end;
}

/**
 * Formats a Date (default: now) or date string for <input type="date">.
 */
export function toDateInputValue(value?: Date | string): string {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value.trim())) {
    return value.trim().slice(0, 10);
  }
  const date = value instanceof Date ? value : value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';

  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  return `${year}-${month}-${day}`;
}
