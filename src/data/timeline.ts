export interface TimelineEntry {
  id: string;
  index: string;
  eraCode: string;
  title: string;
  location: string;
  summary: string;
  artifactTag: string;
  eldritchNote: string;
}

export const TIMELINE_ENTRIES: readonly TimelineEntry[] = [
  {
    id: 'pthumeru',
    index: '01',
    eraCode: 'ERA // I',
    title: 'The Tomb Below',
    location: 'Chalice Labyrinths',
    summary:
      'Deep beneath the hills that would become Yharnam, scholars unearthed catacombs carved by the ancient Pthumerians. Within the silent chambers lay traces of eldritch blood and sleeping emissaries left behind by a vanished civilization.',
    artifactTag: 'PTU-CHALICE // 01',
    eldritchNote: 'Marginalia: The bells struck down here still ring upward through the mortar.',
  },
  {
    id: 'byrgenwerth',
    index: '02',
    eraCode: 'ERA // II',
    title: 'Byrgenwerth Schism',
    location: 'Moonside Lake',
    summary:
      'Master Willem warned his academy to line the mind with eyes rather than drink the medium of the gods. His most ambitious pupil, Laurence, broke from the college and left to found a church built on blood ministration.',
    artifactTag: 'BYR-ADAGE // 02',
    eldritchNote: 'Marginalia: A spider woven from silver silk veils what the lake reflects.',
  },
  {
    id: 'healing-church',
    index: '03',
    eraCode: 'ERA // III',
    title: 'Ascendancy of Blood',
    location: 'Cathedral Ward',
    summary:
      'Under Laurence’s doctrine, miraculous blood infusions cured plagues and raised Yharnam into a gothic pilgrimage capital. Beneath the choir’s hymns, however, early patients began exhibiting feverish limbs, sharpened teeth, and lunar madness.',
    artifactTag: 'HLC-DECREE // 03',
    eldritchNote: 'Marginalia: Above the Grand Cathedral portico, unseen hands rest upon the stone.',
  },
  {
    id: 'old-yharnam',
    index: '04',
    eraCode: 'ERA // IV',
    title: 'Ashes of Old Yharnam',
    location: 'Lower Valley',
    summary:
      'When ashen blood swept the lower district and overwhelmed containment, the Powder Kegs sealed the gates and set the timber rooftops ablaze. Smoke hung across the valley for years, leaving only hushed beasts and a solitary warning tower.',
    artifactTag: 'OYH-SEAL // 04',
    eldritchNote: 'Marginalia: Ash hides the soot-marks left by eyes opened too late.',
  },
  {
    id: 'paleblood-night',
    index: '05',
    eraCode: 'ERA // V',
    title: 'Night of the Hunt',
    location: 'Central Yharnam',
    summary:
      'As the blood moon descends over spire and bridge, lamps dim and residents barricade their shutters. One foreign traveler signs a scribbled contract, steps out of Iosefka’s clinic, and enters a dream that refuses to grant morning.',
    artifactTag: 'YRN-FINAL // 05',
    eldritchNote: 'Marginalia: The night repeats until one refuses to kneel at the threshold.',
  },
] as const;
