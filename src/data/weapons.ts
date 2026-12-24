import type { PlateTone } from './hunters';
import type { PlateVariant } from '../components/PlateArtwork';

export interface WeaponFormSpec {
  label: string;
  attackType: string;
  reach: string;
  notes: string;
}

export interface TrickWeapon {
  id: string;
  code: string;
  name: string;
  category: string;
  tagline: string;
  lore: string;
  foldedForm: WeaponFormSpec;
  transformedForm: WeaponFormSpec;
  scaling: {
    strength: string;
    skill: string;
    arcane: string;
  };
  basePhysical: number;
  rallyPotential: string;
  plateId: string;
  plateVariant: Extract<PlateVariant, 'saw-cleaver' | 'hunter-axe' | 'threaded-cane'>;
  tone: PlateTone;
  foldedImage: string;
  trickedImage: string;
}

export const TRICK_WEAPONS: readonly TrickWeapon[] = [
  {
    id: 'saw-cleaver',
    code: 'WPN-01',
    name: 'Saw Cleaver',
    category: 'WORKSHOP STANDARD',
    tagline: 'A hinged iron tooth built to tear flesh before beasts recover.',
    lore:
      'The emblem of early Yharnam hunts. Folded, its jagged edge carves deep serrated gashes through lunging beasts while preserving effortless speed for transform combos. Extended, the cleaver lengthens into a sweeping halberd-length hook suited to crowd control.',
    foldedForm: {
      label: 'Saw',
      attackType: 'Serrated / Slash',
      reach: 'Close Quarter',
      notes: 'Fast R1 chains with +20% bonus against beast foes and instant transform attacks.',
    },
    transformedForm: {
      label: 'Extended Cleaver',
      attackType: 'Slash / Overhead',
      reach: 'Medium Sweep',
      notes: 'Wider vertical arc for elevated targets and staggered group engagements.',
    },
    scaling: {
      strength: 'C',
      skill: 'D',
      arcane: 'C',
    },
    basePhysical: 90,
    rallyPotential: 'HIGH',
    plateId: 'PLT-W01',
    plateVariant: 'saw-cleaver',
    tone: 'blood',
    foldedImage: '/images/weapons/saw-cleaver-folded.webp',
    trickedImage: '/images/weapons/saw-cleaver-tricked.webp',
  },
  {
    id: 'hunter-axe',
    code: 'WPN-02',
    name: 'Hunter Axe',
    category: 'HEAVY WORKSHOP',
    tagline: 'Balanced iron weight engineered to turn momentum into recovery.',
    lore:
      'Favored by hunters who hold ground rather than retreat. Retaining the brutal virtues of a woodcutter’s axe, its telescoping shaft locks into a two-handed polearm capable of scything through entire alleys in one charged spinning cleave.',
    foldedForm: {
      label: 'One-Handed Axe',
      attackType: 'Blunt / Slash',
      reach: 'Standard',
      notes: 'Keeps the left-hand firearm free for parries while maintaining heavy stagger.',
    },
    transformedForm: {
      label: 'Long Halberd',
      attackType: 'Wide Arc / Spin',
      reach: 'Long Reach',
      notes: 'Signature charged R2 delivers two sweeping revolutions with massive knockback.',
    },
    scaling: {
      strength: 'B',
      skill: 'D',
      arcane: 'C',
    },
    basePhysical: 98,
    rallyPotential: 'MAX',
    plateId: 'PLT-W02',
    plateVariant: 'hunter-axe',
    tone: 'void',
    foldedImage: '/images/weapons/hunter-axe-folded.webp',
    trickedImage: '/images/weapons/hunter-axe-tricked.webp',
  },
  {
    id: 'threaded-cane',
    code: 'WPN-03',
    name: 'Threaded Cane',
    category: 'NOBLE ARMAMENT',
    tagline: 'Concealed iron segments linking parlor composure to crimson whipcraft.',
    lore:
      'By wielding a polished walking cane rather than blood-stained iron, a hunter signals disciplined mastery even amidst slaughter. One release snaps the rigid blade into a serrated chain-whip that lashes across wide cobblestone corridors.',
    foldedForm: {
      label: 'Righteous Cane',
      attackType: 'Thrust / Slash',
      reach: 'Precision',
      notes: 'Crisp thrusting combos deal righteous bonus damage to Vileblood and Church foes.',
    },
    transformedForm: {
      label: 'Chain Whip',
      attackType: 'Serrated / Sweep',
      reach: 'Extended',
      notes: 'Broad sweeping whip strikes shred beasts at safe distance across narrow bridges.',
    },
    scaling: {
      strength: 'E',
      skill: 'B',
      arcane: 'B',
    },
    basePhysical: 78,
    rallyPotential: 'STD',
    plateId: 'PLT-W03',
    plateVariant: 'threaded-cane',
    tone: 'ash',
    foldedImage: '/images/weapons/threaded-cane-folded.webp',
    trickedImage: '/images/weapons/threaded-cane-tricked.webp',
  },
] as const;
