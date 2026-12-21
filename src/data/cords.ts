export type CordId = 'cord-1' | 'cord-2' | 'cord-3';

export interface ArchivalCord {
  id: CordId;
  code: string;
  name: string;
  location: string;
  fragmentNote: string;
}

const STORAGE_KEY = 'yharnam_cords_found';

export const ARCHIVAL_CORDS: readonly ArchivalCord[] = [
  {
    id: 'cord-1',
    code: 'SEAL-01',
    name: 'Abandoned Workshop',
    location: "Hunter's Dream // PLT-02",
    fragmentNote:
      'A desiccated third kept beneath forgotten rafters where the silent doll once rested—remnant of the first bargain struck with the pale moon.',
  },
  {
    id: 'cord-2',
    code: 'SEAL-02',
    name: 'Byrgenwerth Memory',
    location: 'Caryll Runes Codex',
    fragmentNote:
      'Recovered from marginalia scratched beside Willem’s notes: every Great One loses its child, and yearns for a surrogate to cradle the dark.',
  },
  {
    id: 'cord-3',
    code: 'SEAL-03',
    name: 'Paleblood Vigil',
    location: 'Dossier // Moon Presence & Plain Doll',
    fragmentNote:
      'Three thirds drawn into one vessel grant sight beyond the veil—enough to withstand the embrace of the Dream’s unseen architect.',
  },
] as const;

export const TOTAL_CORDS = ARCHIVAL_CORDS.length;

const VALID_CORD_ORDER: readonly CordId[] = ARCHIVAL_CORDS.map((cord) => cord.id);
const VALID_CORD_SET = new Set<string>(VALID_CORD_ORDER);

export function readStoredCords(): CordId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const found = new Set<string>(
      parsed.filter((item): item is string => typeof item === 'string' && VALID_CORD_SET.has(item))
    );
    return VALID_CORD_ORDER.filter((id) => found.has(id));
  } catch {
    return [];
  }
}

export function writeStoredCords(ids: readonly CordId[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (ids.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const found = new Set<string>(ids.filter((id) => VALID_CORD_SET.has(id)));
    const canonical = VALID_CORD_ORDER.filter((id) => found.has(id));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(canonical));
  } catch {
    // ignore private browsing / storage quota errors
  }
}
