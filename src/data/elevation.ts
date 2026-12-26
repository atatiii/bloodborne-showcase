export type AtlasPlaneId =
  | 'waking-world'
  | 'nightmare-planes'
  | 'chalice-labyrinths';

export type AtlasZoneId =
  // Waking World (8 locations)
  | 'central-yharnam'
  | 'cathedral-ward'
  | 'old-yharnam'
  | 'hemwick-charnel-lane'
  | 'forbidden-woods'
  | 'byrgenwerth'
  | 'castle-cainhurst'
  | 'yahargul'
  // Nightmare & Dream Planes (5 locations)
  | 'hunters-dream'
  | 'hunters-nightmare'
  | 'astral-clocktower'
  | 'fishing-hamlet'
  | 'nightmare-of-mensis'
  // Chalice Labyrinths (5 depths)
  | 'pthumeru-upper'
  | 'hintertomb'
  | 'ailing-loran'
  | 'great-isz'
  | 'pthumeru-ihyll';

export type OccupantRole = 'Boss' | 'NPC' | 'Great One' | 'Hunter';

export interface AtlasOccupant {
  name: string;
  role: OccupantRole;
  note: string;
  hunterId?: string;
  minInsight?: 40 | 99;
}

export interface AtlasShortcut {
  targetPlaneId: AtlasPlaneId;
  targetZoneId: AtlasZoneId;
  label: string;
  via: string;
  kind: 'same-plane' | 'cross-plane';
  minInsight?: 40 | 99;
}

export interface AtlasRoute {
  from: AtlasZoneId;
  to: AtlasZoneId;
  curve?: number;
  minInsight?: 40 | 99;
}

export interface AtlasLeyLine {
  from: AtlasZoneId;
  to: AtlasZoneId;
}

export interface AtlasZone {
  id: AtlasZoneId;
  planeId: AtlasPlaneId;
  code: string;
  name: string;
  shortName?: string;
  datum: string;
  shortDatum: string;
  /** Horizontal coordinate as percentage (0–100) on the 16:9 plane map */
  x: number;
  /** Vertical coordinate as percentage (0–100) on the 16:9 plane map */
  y: number;
  /** Marks locations circled by eldritch rings at Insight 99 */
  isGreatOneSite?: boolean;
  subtitle: string;
  accessNote: string;
  surveyNote: string;
  insight40Note: string;
  insight99Note: string;
  occupants: readonly AtlasOccupant[];
  shortcuts: readonly AtlasShortcut[];
}

export interface AtlasPlane {
  id: AtlasPlaneId;
  code: string;
  name: string;
  shortName: string;
  plateCode: string;
  plateSubtitle: string;
  rangeLabel: string;
  mapImage: string;
  mapAlt: string;
  routes: readonly AtlasRoute[];
  leyLines: readonly AtlasLeyLine[];
  zones: readonly AtlasZone[];
}

export const ATLAS_PLANES: readonly AtlasPlane[] = [
  {
    id: 'waking-world',
    code: 'PLN-01',
    name: 'Waking World',
    shortName: 'Waking',
    plateCode: 'PLT-MAP-01',
    plateSubtitle: 'Yharnam Basin & Outer Reaches',
    rangeLabel: '08 LANTERNS',
    mapImage: '/images/map/waking-world-map.webp',
    mapAlt:
      'Illustrated 2D cartographic map of the Waking World of Yharnam featuring Central Yharnam, Cathedral Ward, Old Yharnam, Hemwick Charnel Lane, Forbidden Woods, Byrgenwerth on Moonside Lake, Castle Cainhurst on its island, and Yahar’gul across the eastern viaduct.',
    routes: [
      { from: 'central-yharnam', to: 'cathedral-ward', curve: -16 },
      { from: 'cathedral-ward', to: 'hemwick-charnel-lane', curve: -14 },
      { from: 'cathedral-ward', to: 'old-yharnam', curve: 22 },
      { from: 'cathedral-ward', to: 'yahargul', curve: -18 },
      { from: 'cathedral-ward', to: 'forbidden-woods', curve: -24 },
      { from: 'central-yharnam', to: 'forbidden-woods', curve: 16 },
      { from: 'forbidden-woods', to: 'byrgenwerth', curve: -22 },
      { from: 'hemwick-charnel-lane', to: 'castle-cainhurst', curve: -18 },
      { from: 'old-yharnam', to: 'yahargul', curve: 26 },
    ],
    leyLines: [
      { from: 'byrgenwerth', to: 'cathedral-ward' },
      { from: 'cathedral-ward', to: 'yahargul' },
      { from: 'yahargul', to: 'castle-cainhurst' },
      { from: 'castle-cainhurst', to: 'byrgenwerth' },
    ],
    zones: [
      {
        id: 'central-yharnam',
        planeId: 'waking-world',
        code: 'YHR-01',
        name: 'Central Yharnam',
        shortName: 'Central',
        datum: 'ELV +32m',
        shortDatum: '+32m',
        x: 42.5,
        y: 57.5,
        subtitle: 'Aqueducts & Great Bridge',
        accessNote: "Iosefka's Clinic Road",
        surveyNote:
          'A dense canyon of iron railings, stacked tenements, and rain-slicked cobblestones linked by the soaring arches of the Great Bridge. During each hunt, locked gates divide the bridge from Cathedral Ward while gas lamps illuminate the alleys below.',
        insight40Note:
          'Incense burners along the window frames keep only ordinary beasts at bay. The distant cathedral bell strikes slightly out of sync with the city clocktower above.',
        insight99Note:
          'Every sewer grate and locked shutter mirrors the cathedral bells overhead; the lower aqueduct simply drains what the upper ward refuses to name.',
        occupants: [
          {
            name: 'Father Gascoigne',
            role: 'Hunter',
            note: 'Tomb of Oedon // Beast-Taken',
            hunterId: 'father-gascoigne',
          },
          {
            name: 'Cleric Beast',
            role: 'Boss',
            note: 'Great Bridge // Sealed Gate',
          },
          {
            name: 'Eileen',
            role: 'NPC',
            note: 'Rafters Lookout // Aqueducts',
            hunterId: 'eileen',
          },
          {
            name: 'Gilbert',
            role: 'NPC',
            note: 'Lantern Window // Outsider',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'cathedral-ward',
            label: 'Cathedral Ward',
            via: 'Tomb of Oedon Gate',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'forbidden-woods',
            label: 'Forbidden Woods',
            via: 'Rear Clinic Passage',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-dream',
            label: "Hunter's Dream",
            via: 'First Yharnam Lamp',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'cathedral-ward',
        planeId: 'waking-world',
        code: 'YHR-02',
        name: 'Cathedral Ward',
        shortName: 'Cathedral Ward',
        datum: 'ELV +84m',
        shortDatum: '+84m',
        x: 57.0,
        y: 39.5,
        isGreatOneSite: true,
        subtitle: 'Grand Cathedral & Choir Spires',
        accessNote: 'Oedon Chapel Steps',
        surveyNote:
          'Built upon the highest stone plateau of waking Yharnam, the Grand Cathedral anchors every street processional below. Above its vaulted nave rise the locked spires of Upper Cathedral Ward, where the Choir silently tended the Lumenflower Gardens.',
        insight40Note:
          'Lesser Amygdala cling silently to the limestone cornice outside Oedon Chapel and the cathedral plaza—invisible to the dull-eyed, unblinking to anyone holding forty Insight.',
        insight99Note:
          'Every spire around the plaza functions as a listening needle. Beneath the floorboards lies the abandoned Old Workshop, mirroring a hill suspended elsewhere in the moon.',
        occupants: [
          {
            name: 'Vicar Amelia',
            role: 'Boss',
            note: 'Altar Keeper // Gold Pendant',
            hunterId: 'vicar-amelia',
          },
          {
            name: 'Eileen',
            role: 'Hunter',
            note: 'Crow-Garbed Vigil // Plaza Steps',
            hunterId: 'eileen',
          },
          {
            name: 'Plain Doll',
            role: 'NPC',
            note: 'Dormant Shell // Old Workshop',
            hunterId: 'plain-doll',
          },
          {
            name: 'Ebrietas, Daughter of the Cosmos',
            role: 'Great One',
            note: 'Upper Ward // Altar of Despair',
            minInsight: 40,
          },
          {
            name: 'Lesser Amygdala',
            role: 'Great One',
            note: 'Clinging Sentinel // Unseen Cornice',
            minInsight: 40,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'central-yharnam',
            label: 'Central Yharnam',
            via: 'Oedon Chapel Steps',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'old-yharnam',
            label: 'Old Yharnam',
            via: 'Quarantined Valley Descent',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'hemwick-charnel-lane',
            label: 'Hemwick Charnel Lane',
            via: 'Western Graveyard Gate',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'yahargul',
            label: "Yahar'gul, Unseen Village",
            via: 'Eastern Viaduct Arch',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-nightmare',
            label: "Hunter's Nightmare",
            via: 'Amygdala Grasp',
            kind: 'cross-plane',
            minInsight: 40,
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'great-isz',
            label: 'Great Isz Chalice',
            via: 'Choir Isz Relic',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'old-yharnam',
        planeId: 'waking-world',
        code: 'YHR-03',
        name: 'Old Yharnam',
        shortName: 'Old Yharnam',
        datum: 'ELV -18m',
        shortDatum: '-18m',
        x: 76.5,
        y: 77.5,
        subtitle: 'Sealed Valley / Ashen Ruins',
        accessNote: 'Quarantined Below Ward',
        surveyNote:
          'Sunk in a steep hollow beneath the eastern cliffs, the original settlement was sealed off and consumed by pale ash after the scourge tore through its timber roofs. Warnings nailed to the outer door beg wandering hunters to turn back from the dark.',
        insight40Note:
          'Djura watches from the charred belltower because he still hears mercy in the snarls below. Once burned by the Powder Kegs, the city never truly emptied.',
        insight99Note:
          'Down in the charred basin where the first workshop once drew breath, the smoke never truly rose—it settled downward to preserve the shape of the old hunt.',
        occupants: [
          {
            name: 'Blood-starved Beast',
            role: 'Boss',
            note: 'Church of the Good Chalice',
          },
          {
            name: 'Retired Hunter Djura',
            role: 'NPC',
            note: 'Belltower Watch // Powder Keg',
          },
          {
            name: 'Gehrman',
            role: 'Hunter',
            note: 'Old Workshop Ash Legacy',
            hunterId: 'gehrman',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'cathedral-ward',
            label: 'Cathedral Ward',
            via: 'Cathedral Ward Lift',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'yahargul',
            label: "Yahar'gul, Unseen Village",
            via: 'Darkbeast Gorge Cavern',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-upper',
            label: 'Pthumerian Labyrinth',
            via: 'Pthumeru Chalice Ritual',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'hemwick-charnel-lane',
        planeId: 'waking-world',
        code: 'YHR-04',
        name: 'Hemwick Charnel Lane',
        shortName: 'Hemwick Lane',
        datum: 'ELV +62m',
        shortDatum: '+62m',
        x: 51.0,
        y: 20.5,
        subtitle: 'Northern Cemetery & Rune Abode',
        accessNote: 'Left of Grand Cathedral',
        surveyNote:
          'A wind-scoured ridge of tilted headstones, mausoleums, and iron fences rising north of the Grand Cathedral. Bodies from the waking wards are carted here under moonlight while silent attendants tend the charnel fires.',
        insight40Note:
          'At higher Insight, spectral Mad Ones materialize directly along the graveyard bends before the Witch ever rings her first lantern bell.',
        insight99Note:
          'The Rune Workshop Tool sleeps in a basement directly beneath the witches’ altar, proving Caryll’s deepest scripts were etched from eye-steeped bone.',
        occupants: [
          {
            name: 'Witch of Hemwick',
            role: 'Boss',
            note: 'Charnel Abode // Eye Collector',
          },
          {
            name: "Caryll's Rune Altar",
            role: 'NPC',
            note: 'Workshop Tool // Mausoleum',
          },
          {
            name: 'Mad Ones',
            role: 'Boss',
            note: 'Spectral Sickles // Graveyard Mist',
            minInsight: 40,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'cathedral-ward',
            label: 'Cathedral Ward',
            via: 'Northern Ridge Road',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'castle-cainhurst',
            label: 'Castle Cainhurst',
            via: 'Phantom Coach Crossroads',
            kind: 'same-plane',
          },
        ],
      },
      {
        id: 'forbidden-woods',
        planeId: 'waking-world',
        code: 'YHR-05',
        name: 'Forbidden Woods',
        shortName: 'Forbidden Woods',
        datum: 'ELV +10m',
        shortDatum: '+10m',
        x: 34.5,
        y: 80.5,
        subtitle: 'Ancient Timber & Windmill',
        accessNote: "Laurence's Skull Password",
        surveyNote:
          'Sealed off by the Healing Church behind a guarded door, these tangled ravines hide ruined cottages, snake-choked hollows, and a creaking stone windmill. Every lantern trail twists toward the silent college waiting past the trees.',
        insight40Note:
          'Serpent clusters coiled beneath the roots carry distant echoes of Byrgenwerth’s discarded experiments—left outside the gates once the scholars barred the road.',
        insight99Note:
          'Beneath the windmill floor, the whispering parasites trace exact geometric arcs toward the edge of Moonside Lake.',
        occupants: [
          {
            name: 'Shadow of Yharnam',
            role: 'Boss',
            note: 'Forbidden Grave // Three Sentinels',
          },
          {
            name: 'Valtr, Master of the League',
            role: 'NPC',
            note: 'Windmill Gate // Iron Helm',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'central-yharnam',
            label: 'Central Yharnam',
            via: 'Hidden Clinic Ladder',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'byrgenwerth',
            label: 'Byrgenwerth',
            via: 'Forbidden Grave Path',
            kind: 'same-plane',
          },
        ],
      },
      {
        id: 'byrgenwerth',
        planeId: 'waking-world',
        code: 'YHR-06',
        name: 'Byrgenwerth',
        shortName: 'Byrgenwerth',
        datum: 'ELV -64m',
        shortDatum: '-64m',
        x: 13.5,
        y: 36.5,
        isGreatOneSite: true,
        subtitle: 'Moonside Lake & Lunarium',
        accessNote: 'Password Gate // Lake Pier',
        surveyNote:
          'Hidden beyond dense timber ravines, the silent college overlooks a mirror-still basin suspended between stone and fog. From the edge of its cantilevered pier, Provost Willem gazed endlessly across the water toward a veiled, luminous horizon.',
        insight40Note:
          'Rom holds back the Blood Moon like a living lens. Each crack in the veil reveals distant rituals echoing from the School of Mensis across the night.',
        insight99Note:
          'The lake surface holds no true depth below it—only an inverted mirror where the sky sinks under stone and Paleblood silence begins to breathe.',
        occupants: [
          {
            name: 'Rom, the Vacuous Spider',
            role: 'Boss',
            note: 'Moonside Lake // Veil Keeper',
          },
          {
            name: 'Provost Willem',
            role: 'NPC',
            note: 'Lunarium Balcony // Old Scholar',
          },
          {
            name: 'Moon Presence',
            role: 'Great One',
            note: 'Paleblood Veil // Red Moon',
            hunterId: 'moon-presence',
            minInsight: 40,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'forbidden-woods',
            label: 'Forbidden Woods',
            via: 'College Gate',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'nightmare-of-mensis',
            label: 'Nightmare of Mensis',
            via: 'Blood Moon Veil Shattered',
            kind: 'cross-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-dream',
            label: "Hunter's Dream",
            via: 'Paleblood Convergence',
            kind: 'cross-plane',
            minInsight: 99,
          },
        ],
      },
      {
        id: 'castle-cainhurst',
        planeId: 'waking-world',
        code: 'YHR-07',
        name: 'Castle Cainhurst',
        shortName: 'Cainhurst',
        datum: 'ELV +48m',
        shortDatum: '+48m',
        x: 22.0,
        y: 18.5,
        subtitle: 'Forsaken Vileblood Keep',
        accessNote: 'Cainhurst Summons // Bridge',
        surveyNote:
          'Isolated atop a craggy island rising from the northern fog-bound lake, its shattered stone causeway can only be crossed by the phantom carriage summoned from Hemwick. Beneath the frost-choked spires rests the fallen court of the Vilebloods.',
        insight40Note:
          'Behind the throne room illusory seat, Logarius keeps silent watch over a queen who cannot die—her flesh preserved inside cursed silver armor.',
        insight99Note:
          'The lineage of Cainhurst runs through both the Vileblood throne and the clocktower dial far above the waking mist.',
        occupants: [
          {
            name: 'Martyr Logarius',
            role: 'Boss',
            note: 'Rooftop Throne // Executioner',
          },
          {
            name: 'Annalise, Queen of the Vilebloods',
            role: 'NPC',
            note: 'Throne Chamber // Crown of Illusions',
          },
          {
            name: 'Lady Maria',
            role: 'Hunter',
            note: 'Distant Cainhurst Lineage',
            hunterId: 'lady-maria',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'hemwick-charnel-lane',
            label: 'Hemwick Charnel Lane',
            via: 'Broken Lake Causeway',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'astral-clocktower',
            label: 'Astral Clocktower',
            via: 'Cainhurst Bloodline Echo',
            kind: 'cross-plane',
            minInsight: 40,
          },
        ],
      },
      {
        id: 'yahargul',
        planeId: 'waking-world',
        code: 'YHR-08',
        name: "Yahar'gul, Unseen Village",
        shortName: "Yahar'gul",
        datum: 'ELV +96m',
        shortDatum: '+96m',
        x: 81.5,
        y: 27.5,
        isGreatOneSite: true,
        subtitle: 'Eastern Viaduct & Mensis Hold',
        accessNote: 'Cathedral Viaduct // Blood Moon',
        surveyNote:
          'Perched on sheer cliffs east of Cathedral Ward across a towering stone viaduct, the Unseen Village was secretly governed by the School of Mensis. Its black-stone walls hide hypogean ritual halls lined with petrified citizens.',
        insight40Note:
          'Once the Blood Moon hangs low, Lesser Amygdala sprout across every archway and plaza tower, watching the street ritual with clustered pale eyes.',
        insight99Note:
          'The Advent Plaza does not summon a beast—it stitches a vessel out of countless waking bodies to draw down an infant voice from the Nightmare.',
        occupants: [
          {
            name: 'The One Reborn',
            role: 'Boss',
            note: 'Advent Plaza // Ritual Amalgam',
          },
          {
            name: 'Darkbeast Paarl',
            role: 'Boss',
            note: 'Lower Gorge // Bolt Skeleton',
          },
          {
            name: 'Lesser Amygdala',
            role: 'Great One',
            note: 'Archway Sentinel // Blood Moon',
            minInsight: 40,
          },
          {
            name: 'Ludwig',
            role: 'Hunter',
            note: 'Church Purge Oversight',
            hunterId: 'ludwig',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'cathedral-ward',
            label: 'Cathedral Ward',
            via: 'Eastern Viaduct Arch',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'old-yharnam',
            label: 'Old Yharnam',
            via: 'Darkbeast Gorge Gate',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'nightmare-of-mensis',
            label: 'Nightmare of Mensis',
            via: 'Micolash Mummy Ritual',
            kind: 'cross-plane',
          },
        ],
      },
    ],
  },
  {
    id: 'nightmare-planes',
    code: 'PLN-02',
    name: 'Nightmare & Dream Planes',
    shortName: 'Nightmare & Dream',
    plateCode: 'PLT-MAP-02',
    plateSubtitle: 'Astral Sea & Fractured Sanctums',
    rangeLabel: '05 LANTERNS',
    mapImage: '/images/map/nightmare-planes-map.webp',
    mapAlt:
      "Illustrated 2D cartographic map of the Nightmare and Dream Planes showing the Hunter's Dream floating cottage, the twisted Hunter's Nightmare city, the central Astral Clocktower, the coastal Fishing Hamlet, and the Nightmare of Mensis citadel atop jagged crags.",
    routes: [
      { from: 'hunters-dream', to: 'hunters-nightmare', curve: 26 },
      { from: 'hunters-nightmare', to: 'astral-clocktower', curve: -18 },
      { from: 'astral-clocktower', to: 'fishing-hamlet', curve: -20 },
      { from: 'hunters-dream', to: 'nightmare-of-mensis', curve: 24 },
    ],
    leyLines: [
      { from: 'fishing-hamlet', to: 'astral-clocktower' },
      { from: 'astral-clocktower', to: 'nightmare-of-mensis' },
      { from: 'nightmare-of-mensis', to: 'hunters-dream' },
      { from: 'hunters-dream', to: 'fishing-hamlet' },
    ],
    zones: [
      {
        id: 'hunters-dream',
        planeId: 'nightmare-planes',
        code: 'DRM-01',
        name: "Hunter's Dream",
        shortName: "Hunter's Dream",
        datum: 'ANCHOR // DREAM',
        shortDatum: 'ANCHOR',
        x: 60.5,
        y: 76.0,
        isGreatOneSite: true,
        subtitle: 'Floating Workshop Hill',
        accessNote: 'Yharnam Headstones // Lanterns',
        surveyNote:
          'Anchored behind a ring of towering pale pillars in endless fog, the Dream mirrors the abandoned workshop of waking Yharnam. Rows of ritual headstones link every waking lantern and buried chalice altar back to this quiet hill of white flowers.',
        insight40Note:
          'Beyond the iron gate, the great pale moon watches patiently above the dead tree. The Doll hums quietly by the graves whenever no hunter stands near.',
        insight99Note:
          'Those who count the pillars in the mist realize the Dream is not solitary—countless identical hills repeat endlessly into the grey void below.',
        occupants: [
          {
            name: 'Gehrman',
            role: 'Hunter',
            note: 'First Hunter // Great Tree',
            hunterId: 'gehrman',
          },
          {
            name: 'Plain Doll',
            role: 'NPC',
            note: 'Echo Channeler // Caretaker',
            hunterId: 'plain-doll',
          },
          {
            name: 'Moon Presence',
            role: 'Great One',
            note: 'Paleblood Architect // Sovereign',
            hunterId: 'moon-presence',
            minInsight: 40,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'central-yharnam',
            label: 'Central Yharnam',
            via: 'Yharnam Headstone',
            kind: 'cross-plane',
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-upper',
            label: 'Pthumerian Labyrinth',
            via: 'Ritual Tombstones',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'hunters-nightmare',
        planeId: 'nightmare-planes',
        code: 'DRM-02',
        name: "Hunter's Nightmare",
        shortName: 'Nightmare Ward',
        datum: 'LAYER I // RIVER',
        shortDatum: 'LYR I',
        x: 18.5,
        y: 66.5,
        subtitle: 'Blood-Drunk Purgatory',
        accessNote: 'Eye of a Blood-Drunk Hunter',
        surveyNote:
          'A twisted reflection of Cathedral Ward folded over itself in endless twilight, where hunters maddened by blood endlessly repeat the first night of the purge. Rivers of crimson drain downward into corpse-choked aqueducts beneath a fractured sun.',
        insight40Note:
          'Look closely at the towering cliffs framing the river: they are built from layered bridges, railings, and tombstones washed out of Yharnam’s memory.',
        insight99Note:
          'Every bell struck in the waking ward tolls twice down here—once for the beasts that fell, and once for the Church heroes who never woke.',
        occupants: [
          {
            name: 'Ludwig',
            role: 'Boss',
            note: 'Underground Corpse Pile',
            hunterId: 'ludwig',
          },
          {
            name: 'Laurence, the First Vicar',
            role: 'Boss',
            note: 'Nightmare Grand Cathedral',
          },
          {
            name: 'Simon the Harrowed',
            role: 'NPC',
            note: 'Bowblade // Secret Seeker',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'astral-clocktower',
            label: 'Astral Clocktower',
            via: 'Eye Pendant Lift',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'cathedral-ward',
            label: 'Cathedral Ward',
            via: 'Eye of a Blood-Drunk Hunter',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'astral-clocktower',
        planeId: 'nightmare-planes',
        code: 'DRM-03',
        name: 'Astral Clocktower',
        shortName: 'Clocktower',
        datum: 'LAYER III // DIAL',
        shortDatum: 'LYR III',
        x: 49.5,
        y: 45.5,
        subtitle: 'Research Hall Spire',
        accessNote: 'Surgical Altar Lift',
        surveyNote:
          'Rising above the flooded beds of the Research Hall, the shattered glass face of the Astral Clocktower conceals the threshold between scholarly ward and coastal nightmare. Its iron gears measure only the quiet vigilance kept behind the dial.',
        insight40Note:
          'The great luminous clockface radiates pale starlight directly into the Lumenwood Garden, muting the dripping murmurs of patients bound to iron iv-stands below.',
        insight99Note:
          'The clockface is not a timepiece but a brass iris aimed sideways across the dream, pinning a drowned hamlet to the sky above the research beds.',
        occupants: [
          {
            name: 'Lady Maria',
            role: 'Boss',
            note: 'Clocktower Keeper // Rakuyo',
            hunterId: 'lady-maria',
          },
          {
            name: 'Living Failures',
            role: 'Boss',
            note: 'Lumenwood Garden // Choir Trial',
          },
          {
            name: 'Saint Adeline',
            role: 'NPC',
            note: 'Research Hall // Brain Fluid',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'fishing-hamlet',
            label: 'Fishing Hamlet',
            via: 'Celestial Dial',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-nightmare',
            label: "Hunter's Nightmare",
            via: 'Surgical Altar Lift',
            kind: 'same-plane',
          },
        ],
      },
      {
        id: 'fishing-hamlet',
        planeId: 'nightmare-planes',
        code: 'DRM-04',
        name: 'Fishing Hamlet',
        shortName: 'Fishing Hamlet',
        datum: 'LAYER IV // COAST',
        shortDatum: 'LYR IV',
        x: 19.5,
        y: 26.0,
        isGreatOneSite: true,
        subtitle: 'Drowned Coastal Nightmare',
        accessNote: 'Astral Dial Threshold',
        surveyNote:
          'Suspended above the broken glass of the clocktower, rain never stops striking the pale barnacled roofs of the Fishing Hamlet. Beneath its sodden jetties rest the drowned remains of a village plundered in the earliest days of the hunt.',
        insight40Note:
          'Staring upward through the grey mist reveals the tops of sunken ship masts and the distant skyline of the Nightmare below—an impossible sea resting atop another sky.',
        insight99Note:
          'Byrgenwerth never truly departed these shores. The curse whispered by the old priest clings to every hunter’s skull until the orphaned cry is hushed.',
        occupants: [
          {
            name: 'Orphan of Kos',
            role: 'Great One',
            note: 'Coastal Shore // Newborn Echo',
          },
          {
            name: 'Baneful Priest',
            role: 'NPC',
            note: 'Hamlet Entrance // Curse Bearer',
          },
          {
            name: 'Lady Maria',
            role: 'Hunter',
            note: 'Relic Well Vigil',
            hunterId: 'lady-maria',
          },
          {
            name: 'Gehrman',
            role: 'Hunter',
            note: 'Old Expedition Memory',
            hunterId: 'gehrman',
            minInsight: 40,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'astral-clocktower',
            label: 'Astral Clocktower',
            via: 'Astral Dial Threshold',
            kind: 'same-plane',
          },
        ],
      },
      {
        id: 'nightmare-of-mensis',
        planeId: 'nightmare-planes',
        code: 'DRM-05',
        name: 'Nightmare of Mensis',
        shortName: 'Mensis Loft',
        datum: 'LAYER II // LOFT',
        shortDatum: 'LYR II',
        x: 84.0,
        y: 33.0,
        isGreatOneSite: true,
        subtitle: "Mergo's Loft & Crags",
        accessNote: 'Lecture Building // Stillbirth',
        surveyNote:
          'A warped citadel hovering over blackened crags and silver mist, still echoing the frantic ritual staged by the School of Mensis. Its upper tower watches a swollen pale moon while chains suspend an unseen eye inside the abyssal pit.',
        insight40Note:
          'Dropped down the shattered shaft beneath the castle bridge, the Brain of Mensis blinks slowly through the dark—its gaze burning mortal nerves with Frenzy.',
        insight99Note:
          'Mergo’s cry does not come from the cradle. The wet nurse stands before an empty swaddle to shelter a consciousness threaded straight into the red moon.',
        occupants: [
          {
            name: 'Micolash, Host of the Nightmare',
            role: 'Boss',
            note: 'Iron Cage // Mensis Ritualist',
          },
          {
            name: "Mergo's Wet Nurse",
            role: 'Great One',
            note: 'Lunarium Loft // Silent Cradle',
          },
          {
            name: 'Brain of Mensis',
            role: 'Great One',
            note: 'Abyssal Pit // Frenzy Gaze',
            minInsight: 40,
          },
          {
            name: 'Moon Presence',
            role: 'Great One',
            note: 'Paleblood Convergence',
            hunterId: 'moon-presence',
            minInsight: 99,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-dream',
            label: "Hunter's Dream",
            via: 'Loft Lamp',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'byrgenwerth',
            label: 'Byrgenwerth',
            via: 'Lecture Building / Blood Moon',
            kind: 'cross-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'yahargul',
            label: "Yahar'gul, Unseen Village",
            via: 'Advent Ritual Echo',
            kind: 'cross-plane',
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-ihyll',
            label: 'Great Pthumeru Ihyll',
            via: "Queen Yharnam's Vigil",
            kind: 'cross-plane',
            minInsight: 40,
          },
        ],
      },
    ],
  },
  {
    id: 'chalice-labyrinths',
    code: 'PLN-03',
    name: 'Chalice Labyrinths',
    shortName: 'Chalice Depths',
    plateCode: 'PLT-MAP-03',
    plateSubtitle: 'Subterranean Tomb Survey',
    rangeLabel: '05 DEPTHS',
    mapImage: '/images/map/chalice-labyrinths-map.webp',
    mapAlt:
      'Illustrated 2D architectural floorplan map of the Chalice Labyrinths featuring the Pthumerian Labyrinth pillared tombs, flooded Hintertomb crypts, Ailing Loran desert chasms, Great Isz circular vaults, and the octagonal Great Pthumeru Ihyll royal sanctum.',
    routes: [
      { from: 'pthumeru-upper', to: 'hintertomb', curve: -18 },
      { from: 'pthumeru-upper', to: 'ailing-loran', curve: -20 },
      { from: 'hintertomb', to: 'pthumeru-ihyll', curve: 18 },
      { from: 'ailing-loran', to: 'pthumeru-ihyll', curve: -16 },
      { from: 'ailing-loran', to: 'great-isz', curve: 22 },
      { from: 'pthumeru-ihyll', to: 'great-isz', curve: 16 },
    ],
    leyLines: [
      { from: 'pthumeru-upper', to: 'pthumeru-ihyll' },
      { from: 'pthumeru-ihyll', to: 'great-isz' },
      { from: 'great-isz', to: 'ailing-loran' },
      { from: 'ailing-loran', to: 'pthumeru-upper' },
    ],
    zones: [
      {
        id: 'pthumeru-upper',
        planeId: 'chalice-labyrinths',
        code: 'DPT-01',
        name: 'Pthumerian Labyrinth',
        shortName: 'Pthumeru',
        datum: 'DEPTH 1 // -220m',
        shortDatum: 'D-01',
        x: 25.5,
        y: 28.5,
        subtitle: 'Upper Tomb of the Old Lords',
        accessNote: 'Pthumeru Chalice // Altar',
        surveyNote:
          'The uppermost sealed galleries carved by the Pthumerians lie directly beneath Old Yharnam’s ash. Torch-lit stone arches, bell-ringing sentinels, and iron levers guard the earliest chambers opened by the Healing Church’s prospectors.',
        insight40Note:
          'Scribed onto the pillar bases are proto-runic grooves predating Caryll’s transcriptions—evidence that the Church borrowed both blood and script from below.',
        insight99Note:
          'The air drawn upward through the ventilation shafts does not smell of rot, but of cold ozone and ancient incense still burning after centuries.',
        occupants: [
          {
            name: 'Watchdog of the Old Lords',
            role: 'Boss',
            note: 'Ash Hound // Layer Guardian',
          },
          {
            name: 'Merciless Watchers',
            role: 'Boss',
            note: 'Lever Sanctum // Tomb Keepers',
          },
          {
            name: 'Ludwig',
            role: 'Hunter',
            note: 'Church Prospector Archive',
            hunterId: 'ludwig',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'hintertomb',
            label: 'Hintertomb',
            via: 'Flooded Stairwell',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'ailing-loran',
            label: 'Ailing Loran',
            via: 'Eastern Rift Tunnel',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'old-yharnam',
            label: 'Old Yharnam',
            via: "Blood-starved Beast's Chalice",
            kind: 'cross-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-dream',
            label: "Hunter's Dream",
            via: 'Ritual Altar Return',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'hintertomb',
        planeId: 'chalice-labyrinths',
        code: 'DPT-02',
        name: 'Hintertomb',
        shortName: 'Hintertomb',
        datum: 'DEPTH 2–3 // -340m',
        shortDatum: 'D-02/3',
        x: 20.0,
        y: 73.5,
        subtitle: 'Flooded Catacombs & Crypts',
        accessNote: 'Hintertomb Chalice',
        surveyNote:
          'Past the upper seals, the catacombs fracture into damp Hintertomb swamps and flooded ossuaries. Scholars from the Healing Church carved chalk trails through the mist, many never emerging from the oil-slicked pits.',
        insight40Note:
          'Scattered along the flooded ledges sit coffins sealed from within—marking prospectors who preferred quiet darkness to returning with the scourge.',
        insight99Note:
          'The echoing drips in these corridors strike in threes. Counting them long enough reveals the rhythm of a lullaby older than central Yharnam.',
        occupants: [
          {
            name: 'Undead Giant',
            role: 'Boss',
            note: 'Chained Ball // Flooded Vault',
          },
          {
            name: 'Forgotten Madman',
            role: 'Boss',
            note: 'Hintertomb Prospector',
          },
          {
            name: 'Father Gascoigne',
            role: 'Hunter',
            note: 'Tomb Prospector Relic',
            hunterId: 'father-gascoigne',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-upper',
            label: 'Pthumerian Labyrinth',
            via: 'Upper Aqueduct Seal',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-ihyll',
            label: 'Great Pthumeru Ihyll',
            via: 'Lower Sluice Gate',
            kind: 'same-plane',
          },
        ],
      },
      {
        id: 'ailing-loran',
        planeId: 'chalice-labyrinths',
        code: 'DPT-03',
        name: 'Ailing Loran',
        shortName: 'Ailing Loran',
        datum: 'DEPTH 4 // -480m',
        shortDatum: 'D-04',
        x: 73.0,
        y: 31.0,
        subtitle: 'Ashen Chasms & Rope Bridges',
        accessNote: 'Amygdala // Nightmare Frontier',
        surveyNote:
          'Swallowed by dry ash and subterranean winds, the tragic land of Loran fell to the beast scourge long before Yharnam lifted its first stone. Rope bridges span bottomless gorges while silverbeasts wander through drifting sparks of bolt.',
        insight40Note:
          'Medical records pulled from Loran’s ruins echo Yharnam’s plague word for word—suggesting the scourge is neither new nor unique to one city.',
        insight99Note:
          'Beneath the drifting sand, lightning gathers without clouds. Loran waits as a stark rehearsal for what Yharnam’s dawn will leave behind.',
        occupants: [
          {
            name: 'Abhorrent Beast',
            role: 'Boss',
            note: 'Tempest-Wreathed Scourge',
          },
          {
            name: 'Loran Darkbeast',
            role: 'Boss',
            note: 'Skeletal Bolt Sovereign',
          },
          {
            name: 'Vicar Amelia',
            role: 'Hunter',
            note: 'Scourge Precedent Study',
            hunterId: 'vicar-amelia',
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'great-isz',
            label: 'Great Isz',
            via: 'Southern Chasm Shaft',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-ihyll',
            label: 'Great Pthumeru Ihyll',
            via: 'Rope Bridge Descent',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'nightmare-of-mensis',
            label: 'Nightmare of Mensis',
            via: "Amygdala's Loran Chalice",
            kind: 'cross-plane',
            minInsight: 40,
          },
        ],
      },
      {
        id: 'great-isz',
        planeId: 'chalice-labyrinths',
        code: 'DPT-04',
        name: 'Great Isz',
        shortName: 'Great Isz',
        datum: 'DEPTH 5 // -610m',
        shortDatum: 'D-05A',
        x: 83.5,
        y: 73.0,
        isGreatOneSite: true,
        subtitle: 'Circular & Spiral Cosmic Vaults',
        accessNote: 'Ebrietas // Upper Ward Relic',
        surveyNote:
          'First of the great chalices recovered by the Healing Church since Byrgenwerth, Isz drifts in faint blue spores and floating dust motes. Unlike the dry stones of Pthumeru, its concentric vaulted ceilings hum with quiet cosmic resonance.',
        insight40Note:
          'The luminous haze hanging beneath Isz’s arches mirrors the exact mist of Upper Cathedral Ward—proving the Choir brought a piece of the labyrinth upstairs.',
        insight99Note:
          'At this depth the bedrock loses gravity. Stars wink inside the damp mortar where ancient Isz bent space toward the waking sky.',
        occupants: [
          {
            name: 'Ebrietas, Daughter of the Cosmos',
            role: 'Great One',
            note: 'Starry Vault // First Contact',
          },
          {
            name: 'Celestial Emissary',
            role: 'Boss',
            note: 'Choir Specimen // Kin',
          },
          {
            name: 'Eileen',
            role: 'Hunter',
            note: 'Choir Field Ledger',
            hunterId: 'eileen',
          },
          {
            name: 'Moon Presence',
            role: 'Great One',
            note: 'Deep Cosmic Echo',
            hunterId: 'moon-presence',
            minInsight: 99,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'pthumeru-ihyll',
            label: 'Great Pthumeru Ihyll',
            via: 'Royal Sanctum Corridor',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'waking-world',
            targetZoneId: 'cathedral-ward',
            label: 'Cathedral Ward',
            via: 'Choir Isz Relic',
            kind: 'cross-plane',
          },
        ],
      },
      {
        id: 'pthumeru-ihyll',
        planeId: 'chalice-labyrinths',
        code: 'DPT-05',
        name: 'Great Pthumeru Ihyll',
        shortName: 'Pthumeru Ihyll',
        datum: 'DEPTH 5 // -780m',
        shortDatum: 'D-05B',
        x: 50.0,
        y: 71.0,
        isGreatOneSite: true,
        subtitle: 'Royal Sanctum of the Queen',
        accessNote: 'Defiled Chalice // Blood Queen',
        surveyNote:
          'At the deepest known floor of the labyrinth sits the octagonal capital named for the Pthumerian monarch. Pillared halls of pale marble lead to an arena steeped in centuries of red stillness where the Yharnam Stone waits beside its weeping sovereign.',
        insight40Note:
          'Queen Yharnam’s bound hands bear the crimson stain that links every Third Cord together—answering both the silence of the Dream and the cry atop Mensis.',
        insight99Note:
          'Below seven hundred and eighty meters, the tomb loops upward to the Moon Presence’s cradle. All four bloodlines terminate at a single royal stone.',
        occupants: [
          {
            name: 'Yharnam, Pthumerian Queen',
            role: 'Boss',
            note: 'Capital Sanctum // Yharnam Stone',
          },
          {
            name: 'Pthumerian Descendant',
            role: 'Boss',
            note: 'Royal Guard // Twin Sickles',
          },
          {
            name: 'Gehrman',
            role: 'Hunter',
            note: 'Ancient Bloodline Seal',
            hunterId: 'gehrman',
          },
          {
            name: 'Moon Presence',
            role: 'Great One',
            note: 'Sub-Strata Convergence',
            hunterId: 'moon-presence',
            minInsight: 99,
          },
        ],
        shortcuts: [
          {
            targetPlaneId: 'chalice-labyrinths',
            targetZoneId: 'great-isz',
            label: 'Great Isz',
            via: 'Depth 5 Vault',
            kind: 'same-plane',
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'nightmare-of-mensis',
            label: 'Nightmare of Mensis',
            via: "Queen's Lunar Echo",
            kind: 'cross-plane',
            minInsight: 40,
          },
          {
            targetPlaneId: 'nightmare-planes',
            targetZoneId: 'hunters-dream',
            label: "Hunter's Dream",
            via: 'Ritual Altar Return',
            kind: 'cross-plane',
          },
        ],
      },
    ],
  },
] as const;

export function getPlaneById(id: AtlasPlaneId): AtlasPlane {
  return ATLAS_PLANES.find((plane) => plane.id === id) ?? ATLAS_PLANES[0];
}

export function getZoneById(planeId: AtlasPlaneId, zoneId: AtlasZoneId): AtlasZone {
  const plane = getPlaneById(planeId);
  return plane.zones.find((zone) => zone.id === zoneId) ?? plane.zones[0];
}
