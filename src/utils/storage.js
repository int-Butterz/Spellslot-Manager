import { defaultLevels, defaultPact, defaultGlobals } from "../constants";

// ─── localStorage helpers ─────────────────────────────────────────────────────
export const load = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

export const save = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
};

// ─── Character storage helpers ────────────────────────────────────────────────
export const newCharId = () => "c" + Date.now();
export const charKey = (id, k) => "ssm_char_" + id + "_" + k;

export function loadChar(id) {
  return {
    levels: load(charKey(id, "levels"), defaultLevels),
    prepared: load(charKey(id, "prepared"), []),
    pact: load(charKey(id, "pact"), defaultPact),
    globals: load(charKey(id, "globals"), defaultGlobals),
  };
}

export function saveChar(id, data) {
  save(charKey(id, "levels"), data.levels);
  save(charKey(id, "prepared"), data.prepared);
  save(charKey(id, "pact"), data.pact);
  save(charKey(id, "globals"), data.globals);
}

export function dupChar(srcId, destId) {
  const d = loadChar(srcId);
  saveChar(destId, d);
}
