export type ElevationTierId =
  | 'astral-clocktower'
  | 'grand-cathedral'
  | 'central-yharnam'
  | 'old-yharnam'
  | 'byrgenwerth'
  | 'chalice-labyrinths';

export interface ElevationTier {
  id: ElevationTierId;
  code: string;
  name: string;
  shortName?: string;
  elevation: string;
  meters: number;
  subtitle: string;
  accessNote: string;
  surveyNote: string;
  insight99Note: string;
  linkedHunterIds: readonly string[];
  image: string;
  imagePosition?: string;
}

export const ELEVATION_TIERS: readonly ElevationTier[] = [
  {
    id: 'astral-clocktower',
    code: 'STR-01',
    name: 'Astral Clocktower',
    elevation: 'ELV +142m',
    meters: 142,
    subtitle: 'Upper Research Spire',
    accessNote: 'Research Hall Ascent',
    surveyNote:
      'Rising far above the Healing Church’s tallest bells, the shattered glass face of the Astral Clocktower conceals the threshold between scholarly ward and coastal nightmare. Its iron gears no longer measure mortal hours—only the quiet vigilance kept behind the dial.',
    insight99Note:
      'The clockface is not a timepiece but a brass iris aimed sideways across the dream, pinning a drowned hamlet to the sky above the research beds.',
    linkedHunterIds: ['lady-maria'],
    image: '/images/elevation/str-01-clocktower.webp',
    imagePosition: '50% 48%',
  },
  {
    id: 'grand-cathedral',
    code: 'STR-02',
    name: 'Grand Cathedral',
    elevation: 'ELV +84m',
    meters: 84,
    subtitle: 'Healing Church Axis',
    accessNote: 'Cathedral Ward Steps',
    surveyNote:
      'Built upon the highest stone plateau of waking Yharnam, the Grand Cathedral anchors every street processional below. Behind its massive timber doors rests the altar where successive vicars murmured the adage while clutching the gold pendant of Laurence.',
    insight99Note:
      'Beneath the vaulted ribs and candle smoke, lesser unseen sentinels cling effortlessly to the buttresses—patiently watching pilgrims climb toward the skull.',
    linkedHunterIds: ['vicar-amelia', 'eileen'],
    image: '/images/elevation/str-02-cathedral.webp',
    imagePosition: '50% 50%',
  },
  {
    id: 'central-yharnam',
    code: 'STR-03',
    name: 'Central Yharnam',
    elevation: 'ELV +32m',
    meters: 32,
    subtitle: 'Aqueducts & Great Bridge',
    accessNote: 'Iosefka’s Clinic Road',
    surveyNote:
      'A dense canyon of iron railings, stacked tenements, and rain-slicked cobblestones linked by the soaring arches of the Great Bridge. During each hunt, locked gates divide the bridge from Cathedral Ward while gas lamps illuminate the alleys below.',
    insight99Note:
      'Every sewer grate and locked shutter mirrors the cathedral bells overhead; the lower aqueduct simply drains what the upper ward refuses to name.',
    linkedHunterIds: ['father-gascoigne'],
    image: '/images/elevation/str-03-bridge.webp',
    imagePosition: '50% 64%',
  },
  {
    id: 'old-yharnam',
    code: 'STR-04',
    name: 'Old Yharnam',
    elevation: 'ELV -18m',
    meters: -18,
    subtitle: 'Sealed Valley / Ashen Ruins',
    accessNote: 'Quarantined Below Ward',
    surveyNote:
      'Sunk in a steep hollow beneath the western cliffs, the original settlement was sealed off and consumed by pale ash after the scourge tore through its timber roofs. Warnings nailed to the outer door beg wandering hunters to turn back from the dark.',
    insight99Note:
      'Down in the charred basin where the first workshop once drew breath, the smoke never truly rose—it settled downward to preserve the shape of the old hunt.',
    linkedHunterIds: ['gehrman'],
    image: '/images/elevation/str-04-old-yharnam.webp',
    imagePosition: '50% 58%',
  },
  {
    id: 'byrgenwerth',
    code: 'STR-05',
    name: 'Byrgenwerth & Moonside Lake',
    shortName: 'Byrgenwerth / Lake',
    elevation: 'ELV -64m',
    meters: -64,
    subtitle: 'Forbidden Woods Basin',
    accessNote: 'Password Gate // Lake Balcony',
    surveyNote:
      'Hidden beyond dense timber ravines, the silent college overlooks a mirror-still basin suspended between stone and fog. From the edge of its cantilevered balcony, Provost Willem gazed endlessly across the water toward a veiled, luminous horizon.',
    insight99Note:
      'The lake surface holds no true depth below it—only an inverted mirror where the sky sinks under stone and Paleblood silence begins to breathe.',
    linkedHunterIds: ['moon-presence', 'plain-doll'],
    image: '/images/elevation/str-05-byrgenwerth.webp',
    imagePosition: '50% 56%',
  },
  {
    id: 'chalice-labyrinths',
    code: 'STR-06',
    name: 'Chalice Labyrinths',
    elevation: 'ELV -190m',
    meters: -190,
    subtitle: 'Pthumerian Sub-Strata',
    accessNote: 'Ritual Altar // Tomb Depths',
    surveyNote:
      'Deep beneath Yharnam’s foundations lie sprawling subterranean vaults carved by the ancient Pthumerians. Every vial drawn by the Healing Church traces back to the sacred medium pulled from these damp, lantern-less corridors of stone.',
    insight99Note:
      'Depth does not measure distance downward here. Below one hundred and ninety meters, the ceiling vaults curve into older skies that never knew the sun.',
    linkedHunterIds: ['ludwig', 'moon-presence'],
    image: '/images/elevation/str-06-chalice.webp',
    imagePosition: '50% 72%',
  },
] as const;
