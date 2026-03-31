// ─── Spell / Game Constants ───────────────────────────────────────────────────
export const DIE_TYPES = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"];

export const SCHOOLS = [
  "Abjuration",
  "Conjuration",
  "Divination",
  "Enchantment",
  "Evocation",
  "Illusion",
  "Necromancy",
  "Transmutation",
];

export const ABILITIES = [
  "Strength",
  "Dexterity",
  "Constitution",
  "Intelligence",
  "Wisdom",
  "Charisma",
];

export const HIGH_MAGIC_LEVELS = [10, 11, 12];

export const CAST_TIMES = [
  "1 action",
  "1 bonus action",
  "1 reaction",
  "1 minute",
  "10 minutes",
  "1 hour",
  "8 hours",
  "24 hours",
];

export const RANGES = [
  "Self",
  "Touch",
  "5 ft",
  "10 ft",
  "15 ft",
  "30 ft",
  "60 ft",
  "90 ft",
  "100 ft",
  "120 ft",
  "150 ft",
  "300 ft",
  "500 ft",
  "1 mile",
  "Unlimited",
  "Sight",
];

export const DURATIONS = [
  "Instantaneous",
  "1 round",
  "Up to 1 minute",
  "Up to 10 minutes",
  "Up to 1 hour",
  "8 hours",
  "24 hours",
  "Until dispelled",
  "Until dispelled or triggered",
  "Special",
];

export const DAMAGE_TYPES = [
  "Acid",
  "Bludgeoning",
  "Cold",
  "Fire",
  "Force",
  "Lightning",
  "Necrotic",
  "Piercing",
  "Poison",
  "Psychic",
  "Radiant",
  "Slashing",
  "Thunder",
];

export const UTILITY_TYPES = ["None", "Healing"];

// ─── Caster Progression Tables ────────────────────────────────────────────────

// Warlock level → which arcanum spell levels become available
// Key: warlock level, Value: spell level of the new arcanum gained
export const ARCANUM_BY_WARLOCK_LEVEL = { 11: 6, 13: 7, 15: 8, 17: 9 };

export const FULL_CASTER = [
  [2, 0, 0, 0, 0, 0, 0, 0, 0],
  [3, 0, 0, 0, 0, 0, 0, 0, 0],
  [4, 2, 0, 0, 0, 0, 0, 0, 0],
  [4, 3, 0, 0, 0, 0, 0, 0, 0],
  [4, 3, 2, 0, 0, 0, 0, 0, 0],
  [4, 3, 3, 0, 0, 0, 0, 0, 0],
  [4, 3, 3, 1, 0, 0, 0, 0, 0],
  [4, 3, 3, 2, 0, 0, 0, 0, 0],
  [4, 3, 3, 3, 1, 0, 0, 0, 0],
  [4, 3, 3, 3, 2, 0, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

export const HALF_CASTER = [
  [0, 0, 0, 0, 0],
  [2, 0, 0, 0, 0],
  [3, 0, 0, 0, 0],
  [3, 0, 0, 0, 0],
  [4, 2, 0, 0, 0],
  [4, 2, 0, 0, 0],
  [4, 3, 0, 0, 0],
  [4, 3, 0, 0, 0],
  [4, 3, 2, 0, 0],
  [4, 3, 2, 0, 0],
  [4, 3, 3, 0, 0],
  [4, 3, 3, 0, 0],
  [4, 3, 3, 1, 0],
  [4, 3, 3, 1, 0],
  [4, 3, 3, 2, 0],
  [4, 3, 3, 2, 0],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2],
];

export const WARLOCK_TPL = [
  [1, 1],
  [2, 1],
  [2, 2],
  [2, 2],
  [2, 3],
  [2, 3],
  [2, 4],
  [2, 4],
  [2, 5],
  [2, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [4, 5],
  [4, 5],
  [4, 5],
  [4, 5],
];

// ─── Default State ────────────────────────────────────────────────────────────
export const defaultLevels = [
  { id: "cantrip", label: "Cantrip", total: 0, used: 0 },
  { id: "1", label: "Level 1", total: 4, used: 0 },
  { id: "2", label: "Level 2", total: 3, used: 0 },
  { id: "3", label: "Level 3", total: 3, used: 0 },
];

export const defaultPact = {
  enabled: false,
  slots: 2,
  slotLevel: 5,
  used: 0,
  arcana: [],
};

export const defaultGlobals = {
  mod: 3,
  prof: 2,
  charLevel: 1,
  highMagic: false,
  darkMode: true,
};

// ─── Cantrip Scaling ──────────────────────────────────────────────────────────
// Standard D&D thresholds: 1 die at Lv1, +1 at Lv5, 11, 17
export const DEFAULT_CANTRIP_SCALING = [
  { threshold: 1, count: 1 },
  { threshold: 5, count: 2 },
  { threshold: 11, count: 3 },
  { threshold: 17, count: 4 },
];
