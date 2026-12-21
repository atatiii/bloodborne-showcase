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
    value: '22',
    digits: ['2', '2'],
    label: 'Boss Encounters',
    sublabel: '17 BASE + 5 OLD HUNTERS',
    description:
      'Seventeen base encounters across Yharnam’s cathedrals and nightmares, plus five harrowing trials inside The Old Hunters expansion.',
  },
  {
    id: 'trick-weapons',
    value: '26',
    digits: ['2', '6'],
    label: 'Trick Weapons',
    sublabel: '15 BASE + 11 OLD HUNTERS',
    description:
      'Fifteen base mechanical arms supplemented by eleven Old Hunters additions—each transforming between two distinct fighting styles.',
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
