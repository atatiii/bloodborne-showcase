import type { PlateVariant } from '../components/PlateArtwork';

export type HunterClassification =
  | 'Old Hunter'
  | 'Church Hunter'
  | 'Kin / Great One'
  | 'Dream Keeper';

export type PlateTone = 'void' | 'blood' | 'ash';

export interface HunterDossier {
  id: string;
  index: string;
  name: string;
  epithet: string;
  status: string;
  classification: HunterClassification;
  arena: string;
  quote: string;
  summary: string;
  dossierLore: string[];
  signatureArmament: string;
  weaknesses: string[];
  insightNote: string;
  eldritchWhisper: string;
  plateId: string;
  plateVariant: PlateVariant;
  imageSrc: string;
  tone: PlateTone;
}

export const HUNTERS: readonly HunterDossier[] = [
  {
    id: 'gehrman',
    index: '01',
    name: 'Gehrman',
    epithet: 'The First Hunter',
    status: 'Dream Bound',
    classification: 'Old Hunter',
    arena: "Hunter's Dream",
    quote: 'Tonight, Gehrman joins the hunt.',
    summary:
      'Founder of the earliest hunter workshop, bound as reluctant steward to the Dream until another takes his chair.',
    dossierLore: [
      'Before the Healing Church organized its black-garbed executioners, Gehrman forged the first trick weapons in an overgrown workshop nestled in Cathedral Ward. Speed, silvered steel, and sudden transformation replaced the shields of older ages.',
      'When the Moon Presence anchored the Hunter’s Dream to beckon new Paleblood seekers, Gehrman remained tethered beneath the great tree—guiding novices through the night and offering mercy at dawn so they might wake from the nightmare.',
      'His refusal to surrender that burden transforms the final duel beneath a field of pale flowers into an act of mutual release: two hunters contesting who will bear the quiet vigil alone.',
    ],
    signatureArmament: 'Burial Blade & Hunter Blunderbuss',
    weaknesses: ['Parry & Visceral', 'Arcane', 'Bolt'],
    insightNote:
      'Siderite forged in ancient skies; his quickstep carries the faint echo of the Old Hunter Bone.',
    eldritchWhisper:
      'The chair remembers every hunter who begged to forget the morning.',
    plateId: 'PLT-H01',
    plateVariant: 'gehrman',
    imageSrc: '/media/gehrman.webp',
    tone: 'ash',
  },
  {
    id: 'lady-maria',
    index: '02',
    name: 'Lady Maria',
    epithet: 'Keeper of the Astral Clocktower',
    status: 'Clocktower Vigil',
    classification: 'Old Hunter',
    arena: 'Astral Clocktower',
    quote: 'A corpse should be left well alone.',
    summary:
      'Disciple of Gehrman and distant Cainhurst noble who cast her blade into a well to guard a buried sin.',
    dossierLore: [
      'A prodigy of the first workshop, Maria rejected the blood-tainted artistry of her Cainhurst lineage and instead honed the pure dexterity of the Rakuyo. She stood beside Gehrman during the early raids that later haunted her conscience.',
      'In despair over the research conducted inside the Healing Church’s Fishing Hamlet expedition, Maria threw her cherished weapon down a village well and took vigil before the clockface concealing the nightmare’s deepest shore.',
      'When forced to defend the secret, she finally resorts to the forbidden blood art she swore never to touch—setting steel aflame across the shattered glass of the Astral Clocktower.',
    ],
    signatureArmament: 'Rakuyo & Evelyn',
    weaknesses: ['Parry & Visceral', 'Bolt', 'Rapid Poison'],
    insightNote:
      'Her final phase ignites crimson blood trails with pale fire, echoing the Vileblood court she abandoned.',
    eldritchWhisper:
      'Behind the cracked dial, the tide still calls out for the orphan washed ashore.',
    plateId: 'PLT-H02',
    plateVariant: 'lady-maria',
    imageSrc: '/media/lady-maria.webp',
    tone: 'blood',
  },
  {
    id: 'father-gascoigne',
    index: '03',
    name: 'Father Gascoigne',
    epithet: 'Cleric of the Fallen Ward',
    status: 'Beast-Taken',
    classification: 'Church Hunter',
    arena: 'Tomb of Oedon',
    quote: 'Beasts all over the shop... You’ll be one of them, sooner or later.',
    summary:
      'Foreign priest turned relentless hunter whose lingering humanity unravels in the scent of graveyards and spilled blood.',
    dossierLore: [
      'Gascoigne brought the title of Father from a distant land unfamiliar to the Healing Church, partnering with the hunter Henryk across Yharnam’s blood-soaked streets. His family kept a tiny music box to draw him back when the frenzy closed in.',
      'Years of midnight culls eroded the boundary between hunter and quarry. When his wife Viola ventured out searching for him without the melody to steady his mind, the graveyard claimed everything he remained tethered to.',
      'In the Tomb of Oedon he serves as the first stark warning of the hunt: steel and faith cannot insulate a mortal soul indefinitely from the blood it drinks to survive.',
    ],
    signatureArmament: 'Hunter Axe & Modified Blunderbuss',
    weaknesses: ['Fire', 'Tiny Music Box', 'Parry & Visceral'],
    insightNote:
      'The lullaby forces a brief tremor of memory—twice as a man, once more after the beast takes hold.',
    eldritchWhisper:
      'Even after the brass stops turning, the yard echoes with a lullaby no one sings.',
    plateId: 'PLT-H03',
    plateVariant: 'father-gascoigne',
    imageSrc: '/media/father-gascoigne.webp',
    tone: 'void',
  },
  {
    id: 'ludwig',
    index: '04',
    name: 'Ludwig',
    epithet: 'The Accursed & The Holy Blade',
    status: 'Nightmare Bound',
    classification: 'Church Hunter',
    arena: 'Underground Corpse Pile',
    quote: 'Ah, you were at my side all along. My true mentor. My guiding moonlight.',
    summary:
      'First commander of the Healing Church hunters, twisted by the scourge until starlight briefly restores his knightly vow.',
    dossierLore: [
      'Ludwig abandoned the stealth of Gehrman’s workshop and raised ordinary citizens of Yharnam into a disciplined legion of Church Hunters—arming them with heavy silvered greatswords and marching beneath the banner of faith.',
      'Consumed deeper than any other by the scourge he swore to purge, Ludwig collapsed inside the Nightmare’s corpse-choked aqueducts, reduced to a monstrous silhouette clinging to the memory of honor.',
      'Midway through the bout, the spectral glow of the Holy Moonlight Sword cuts through the mire. Straightening his ruined posture, Ludwig fights the second half not as a beast, but as a knight answering one last trumpet.',
    ],
    signatureArmament: 'Holy Moonlight Sword',
    weaknesses: ['Serrated (Phase 1)', 'Fire', 'Arcane Resistance Shift'],
    insightNote:
      'Radiant pale cyan energy splits the stone arena once his composure returns in the second movement.',
    eldritchWhisper:
      'The blade never spoke words—only the silver silence of a sky older than Yharnam.',
    plateId: 'PLT-H04',
    plateVariant: 'ludwig',
    imageSrc: '/media/ludwig.webp',
    tone: 'ash',
  },
  {
    id: 'eileen',
    index: '05',
    name: 'Eileen',
    epithet: 'Hunter of Hunters',
    status: 'Retired // Wounded',
    classification: 'Old Hunter',
    arena: 'Grand Cathedral',
    quote: 'A hoonter must hoont.',
    summary:
      'Aged crow-garbed sentinel tasked with granting final rest to fellow hunters who succumb to blood-drunkenness.',
    dossierLore: [
      'Clad in a beak-masked cloak stitched with feathers, Eileen carries the lonely office passed down from the earliest outsider hunters. Where others hunt beasts, she tracks those whose minds have already broken beneath the red moon.',
      'Because Yharnam denies proper sky burials to those who turn, the feather mantle symbolizes communion with the open air—allowing fallen hunters to be delivered gently rather than left in the nightmare.',
      'Though her strength fades as the long night wears on, her twin Blades of Mercy remain an instrument of quiet discipline: swift, clinical, and utterly unsentimental.',
    ],
    signatureArmament: 'Blade of Mercy',
    weaknesses: ['Poise Break', 'Parry & Visceral', 'Mid-Range Spacing'],
    insightNote:
      'Refers to the pale moon and dreams long past—hinting she once walked the Dream herself.',
    eldritchWhisper:
      'To those who listen past the feathers, the crow keeps count of every bell tolled.',
    plateId: 'PLT-H05',
    plateVariant: 'eileen',
    imageSrc: '/media/eileen.webp',
    tone: 'void',
  },
  {
    id: 'plain-doll',
    index: '06',
    name: 'Plain Doll',
    epithet: 'Attendant of the Dream',
    status: 'Dream Attendant',
    classification: 'Dream Keeper',
    arena: "Hunter's Dream",
    quote: 'May you find your worth in the waking world.',
    summary:
      'Porcelain caretaker fashioned in the image of Lady Maria, channeling Blood Echoes into resolve for every passing hunter.',
    dossierLore: [
      'Lifeless inside the abandoned Old Workshop of waking Yharnam, the Doll awakens solely inside the Hunter’s Dream once a visitor possesses even a spark of Insight. Her voice remains gentle regardless of how stark the night becomes.',
      'By weaving collected Blood Echoes into mortal strength, she acts as the quiet hinge between bloodlust and endurance—tending unmarked graves of hunters who came and vanished before dawn.',
      'Her pale blood and quiet reverence for the flora around the workshop hint at a kinship closer to the dream-makers than ordinary clockwork or porcelain.',
    ],
    signatureArmament: 'Blood Echo Channeling',
    weaknesses: ['Non-Combatant', 'Dream Anchor', 'Insight Bound'],
    insightNote:
      'At zero Insight she slumbers motionless; the dream only grants her voice once one perceives beyond the veil.',
    eldritchWhisper:
      'Her hands bleed pale mercury; when you close your eyes, she watches the red horizon.',
    plateId: 'PLT-H06',
    plateVariant: 'plain-doll',
    imageSrc: '/media/plain-doll.webp',
    tone: 'ash',
  },
  {
    id: 'vicar-amelia',
    index: '07',
    name: 'Vicar Amelia',
    epithet: 'Heir of the Grand Cathedral',
    status: 'Transformed // Altar',
    classification: 'Church Hunter',
    arena: 'Grand Cathedral',
    quote: 'Our thirst for blood satiates us, soothes our fears. Seek the old blood.',
    summary:
      'Keeper of the Healing Church’s gold pendant whose fervent prayer accelerates her terrible transformation upon the altar.',
    dossierLore: [
      'Kneeling beneath the vaulted spires of the Grand Cathedral, Amelia recites the Church’s foundational adage as the bell tolls over Yharnam. Like every vicar before her, she clutches a golden locket handed down through Laurence’s lineage.',
      'Faith proves no barrier against the scourge; in the exact moment a hunter crosses the nave, her whispered prayer bursts into towering white fur, antlers, and ragged liturgical bandages.',
      'Yet even transformed, she grips the locket tightly inside one clawed hand—pausing mid-battle to murmur the old litany and mend her shattered wounds.',
    ],
    signatureArmament: 'Liturgical Clutch & Healing Prayer',
    weaknesses: ['Fire', 'Serrated', 'Numbing Mist'],
    insightNote:
      'Touching the skull left upon the altar behind her unlocks the forbidden password into Byrgenwerth.',
    eldritchWhisper:
      'The pendant carries no healing grace—only a vow whispered beneath unblinking spires.',
    plateId: 'PLT-H07',
    plateVariant: 'vicar-amelia',
    imageSrc: '/media/vicar-amelia.webp',
    tone: 'blood',
  },
  {
    id: 'moon-presence',
    index: '08',
    name: 'Moon Presence',
    epithet: 'Paleblood Architect',
    status: 'Active // Paleblood',
    classification: 'Kin / Great One',
    arena: "Hunter's Dream",
    quote: 'When the red moon hangs low, the line between man and beast is blurred.',
    summary:
      'Nameless Great One descending behind the blood moon, orchestrating the endless cycle of hunters and the Dream.',
    dossierLore: [
      'Referred to in half-erased notes as Paleblood, the Moon Presence hovers unseen over Yharnam until the veil woven by Rom collapses. Unlike its kin who sleep in submerged labyrinths, it bargains directly through surrogates.',
      'From the skeletal ribs and descending crimson halo, it commands the Dream’s workshop and binds Gehrman to wait eternally for a challenger capable of silencing rival Great Ones.',
      'Only a hunter who consumes three Third Umbilical Cords gains the eldritch resistance to withstand its embrace—and force the Dream’s invisible sovereign into the open.',
    ],
    signatureArmament: 'Crimson Pulse & Eldritch Gaze',
    weaknesses: ['Bolt', 'Arcane', 'Rally Recovery'],
    insightNote:
      'Its signature gaze strips health to a single thread; aggressive Rally counters turn despair into survival.',
    eldritchWhisper:
      'You did not enter the dream to end the hunt. You were summoned to keep its cradle warm.',
    plateId: 'PLT-H08',
    plateVariant: 'moon-presence',
    imageSrc: '/media/moon-presence.webp',
    tone: 'blood',
  },
] as const;
