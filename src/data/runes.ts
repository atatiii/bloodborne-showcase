export type RuneId =
  | 'hunter'
  | 'moon'
  | 'eye'
  | 'guidance'
  | 'blood-rapture'
  | 'formless-oedon';

export interface CaryllRune {
  id: RuneId;
  code: string;
  name: string;
  shortName: string;
  category: 'Oath' | 'Great One' | 'Workshop' | 'Corruption';
  transcription: string;
  effect: string;
  insight99Note: string;
}

const STORAGE_KEY = 'yharnam_equipped_rune';

export const CARYLL_RUNES: readonly CaryllRune[] = [
  {
    id: 'hunter',
    code: 'RN-01',
    name: 'Hunter',
    shortName: 'Hunter',
    category: 'Oath',
    transcription:
      'An inverted suspension mark etched inside the Workshop rafters. It records the oath bound to hunters of hunters: steady breath, relentless recovery, and the quiet burden of turning a blade against one’s own kin once blood-drunkenness takes root.',
    effect: 'Stamina recovery rate +10% (Oath slot)',
    insight99Note:
      'Look closely at the hanging mark: it is not a warning against beasts, but the silhouette of a vessel bled dry so the dream may stay upright.',
  },
  {
    id: 'moon',
    code: 'RN-02',
    name: 'Moon',
    shortName: 'Moon',
    category: 'Great One',
    transcription:
      'A crescent utterance transcribed by Provost Willem’s students at Byrgenwerth. The Great Ones that inhabit the nightmare are said to be sympathetic in spirit, answering whenever a hunter gazes too long into pale lunar silence.',
    effect: 'Blood Echoes gained +10% to +30%',
    insight99Note:
      'The echo is not currency left by the slain. It is memory stripped off the living and pooled inside a pale throat waiting beyond the fog.',
  },
  {
    id: 'eye',
    code: 'RN-03',
    name: 'Eye',
    shortName: 'Eye',
    category: 'Great One',
    transcription:
      'A concentric iris scratched onto the inside of scholar spectacles. It honors the wager that true sight cannot be borrowed from the blood, only cultivated inward until the dark begins to blink back.',
    effect: 'Item Discovery +50 to +100',
    insight99Note:
      'To discover more from fallen flesh is simply to notice what was already coiled inside every corpse before the bell ever tolled.',
  },
  {
    id: 'guidance',
    code: 'RN-04',
    name: 'Guidance',
    shortName: 'Guidance',
    category: 'Workshop',
    transcription:
      'When Ludwig closed his eyes amidst the carnage, tiny specks of pale light danced around him. Those embers offered him solace in the dark and lent his greatsword the calm weight of a beacon.',
    effect: 'Rally HP recovery +10% to +30%',
    insight99Note:
      'The specks never led him out of the mire. They only kept him awake long enough to hear the choir beneath the stone.',
  },
  {
    id: 'blood-rapture',
    code: 'RN-05',
    name: 'Blood Rapture',
    shortName: 'Rapture',
    category: 'Corruption',
    transcription:
      'A jagged fang-mark prized by the Cainhurst nobility and whispered of in the lower chalice vaults. It transforms a lethal visceral strike into a warm surge of stolen vitality.',
    effect: 'Visceral attacks restore +200 to +300 HP',
    insight99Note:
      'The euphoria arrives half a heartbeat before the blade leaves the ribcage — proof that the red thread prefers hunters who kneel for it.',
  },
  {
    id: 'formless-oedon',
    code: 'RN-06',
    name: 'Formless Oedon',
    shortName: 'Oedon',
    category: 'Great One',
    transcription:
      'Human or no, the oozing blood is a medium of the highest grade and the essence of the formless Great One. Both Oedon and its inadvertent worshippers surreptitiously seek it out.',
    effect: 'Quicksilver Bullet capacity +1 to +5',
    insight99Note:
      'There is no body to sketch here. Only the resonant gap left inside the ink where a voice without lungs paused between two breaths.',
  },
] as const;

const VALID_RUNE_IDS = new Set<string>(CARYLL_RUNES.map((rune) => rune.id));

export function readStoredRuneId(): RuneId | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || !VALID_RUNE_IDS.has(raw)) return null;
    return raw as RuneId;
  } catch {
    return null;
  }
}

export function writeStoredRuneId(id: RuneId | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (id === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, id);
    }
  } catch {
    // ignore private browsing / storage quota errors
  }
}

export function findRuneById(id: RuneId | null): CaryllRune | null {
  if (!id) return null;
  return CARYLL_RUNES.find((rune) => rune.id === id) ?? null;
}
