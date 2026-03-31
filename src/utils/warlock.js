import { ARCANUM_BY_WARLOCK_LEVEL } from "../constants";

// Returns array of arcanum slot levels unlocked at a given warlock level
export function getArcanumLevelsForWarlockLevel(warlockLevel) {
  return Object.entries(ARCANUM_BY_WARLOCK_LEVEL)
    .filter(([wl]) => parseInt(wl) <= warlockLevel)
    .map(([, sl]) => sl)
    .sort((a, b) => a - b);
}
