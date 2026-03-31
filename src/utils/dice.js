import { DEFAULT_CANTRIP_SCALING } from "../constants";

// ─── Dice helpers ─────────────────────────────────────────────────────────────
export const rollDie = (sides) => Math.floor(Math.random() * sides) + 1;
export const dieSides = (d) => parseInt(d.replace("d", "")) || 6;

export const fmtDie = (d, mod) => {
  const bonus = (d.addMod && mod !== undefined ? mod : 0) + (d.bonus || 0);
  const bonusPart =
    bonus > 0 ? " + " + bonus : bonus < 0 ? " - " + Math.abs(bonus) : "";
  return d.count + d.die + bonusPart + (d.type ? " " + d.type : "");
};

// Roll damage dice, doubling count on crit
export function rollDamage(
  dmgDice,
  upcastDice,
  slotsAbove,
  spellMod,
  isCrit = false,
) {
  const results = [];

  dmgDice.forEach((d) => {
    const count = isCrit ? d.count * 2 : d.count;
    const rolls = Array.from({ length: count }, () => rollDie(dieSides(d.die)));
    const bonus = (d.addMod ? spellMod : 0) + (d.bonus || 0);
    results.push({
      rolls,
      die: d.die,
      bonus,
      type: d.type,
      extra: false,
      isCrit,
    });
  });

  if (slotsAbove > 0) {
    (upcastDice || []).forEach((u) => {
      const everyN = Math.max(1, u.everyN || 1);
      const times = Math.floor(slotsAbove / everyN);
      if (times <= 0) return;
      const baseCount = u.count * times;
      const count = isCrit ? baseCount * 2 : baseCount;
      const rolls = Array.from({ length: count }, () =>
        rollDie(dieSides(u.die)),
      );
      results.push({
        rolls,
        die: u.die,
        bonus: 0,
        type: u.type || dmgDice[0]?.type || "",
        extra: true,
        isCrit,
      });
    });
  }

  return results;
}

// ─── Cantrip scaling ──────────────────────────────────────────────────────────
export function getCantripDiceCount(scaling, charLevel) {
  const tiers = [...(scaling || DEFAULT_CANTRIP_SCALING)].sort(
    (a, b) => b.threshold - a.threshold,
  );
  const tier = tiers.find((t) => charLevel >= t.threshold);
  return tier ? tier.count : 1;
}
