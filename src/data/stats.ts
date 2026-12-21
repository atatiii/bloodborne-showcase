export interface OdometerStat {
  id: string;
  value: string;
  digits: readonly string[];
  label: string;
  sublabel: string;
  description: string;
}

export const ODOMETER_STATS: readonly OdometerStat[] = [
  {
    id: 'release-year',
    value: '2015',
    digits: ['2', '0', '1', '5'],
    label: 'Year of the Hunt',
    sublabel: 'ORIGINAL RELEASE',
    description:
      'First unveiled in March 2015—redefining gothic horror pacing through aggressive rally combat and layered environmental myth.',
  },
  {
    id: 'boss-encounters',
    value: '26',
    digits: ['2', '6'],
    label: 'Boss Encounters',
    sublabel: 'BASE + OLD HUNTERS',
    description:
      'Twenty-six curated nightmares spanning Yharnam’s cathedrals, nightmare frontiers, and the Astral Clocktower expansion.',
  },
  {
    id: 'trick-weapons',
    value: '22',
    digits: ['2', '2'],
    label: 'Trick Weapons',
    sublabel: 'RIGHT-HAND ARSENAL',
    description:
      'Two-form mechanical arms forged across the Workshop, Healing Church, and Cainhurst—each doubling as two distinct fighting styles.',
  },
  {
    id: 'max-insight',
    value: '99',
    digits: ['9', '9'],
    label: 'Maximum Insight',
    sublabel: 'ELDRITCH THRESHOLD',
    description:
      'The upper limit of mortal perception. Rising knowledge peels back illusions on the spires while thinning resistance to frenzy.',
  },
] as const;
