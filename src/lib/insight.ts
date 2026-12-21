export type InsightLevel = 0 | 40 | 99;

export const INSIGHT_LEVELS: readonly InsightLevel[] = [0, 40, 99];

const STORAGE_KEY = 'yharnam_insight_level';

export function readStoredInsight(): InsightLevel {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === '40') return 40;
    if (raw === '99') return 99;
    return 0;
  } catch {
    return 0;
  }
}

export function writeStoredInsight(level: InsightLevel): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(level));
  } catch {
    // ignore storage errors (private browsing / quota)
  }
}

export function nextInsightLevel(level: InsightLevel): InsightLevel {
  if (level === 0) return 40;
  if (level === 40) return 99;
  return 0;
}

export function formatInsightCode(level: InsightLevel): string {
  return String(level).padStart(2, '0');
}

export function getInsightAnnouncement(level: InsightLevel): string {
  if (level === 0) return 'Insight level 00. Standard archival view.';
  if (level === 40) return 'Insight level 40. The veil thins; marginalia annotations revealed.';
  return 'Insight level 99. Eldritch threshold reached; hidden whispers revealed.';
}
