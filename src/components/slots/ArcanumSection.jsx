import { fmtDie } from "../../utils/dice";

// ─── Arcanum Section (standalone / orphaned arcana) ───────────────────────────
export default function ArcanumSection({
  arcana,
  spells,
  globals,
  toggleArcanum,
  linkArcanum,
  openSpellDetail,
}) {
  const sorted = [...arcana].sort((a, b) => a.level - b.level);
  const ordinal = (n) =>
    ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"][n] ||
    n + "th";

  return (
    <div className="mt-3">
      {/* Section header */}
      <div
        className="flex items-center gap-2.5 mb-3 pb-1.5"
        style={{ borderBottom: "1px solid var(--pact-dim)" }}
      >
        <span
          className="font-['Cinzel',serif] text-[0.68rem] tracking-widest uppercase px-2.5 py-1 rounded border"
          style={{
            borderColor: "var(--arcanum)",
            color: "var(--arcanum)",
            background: "var(--arcanum-dim)",
          }}
        >
          Mystic Arcanum
        </span>
        <span
          className="text-[0.75rem] italic"
          style={{ color: "var(--text-faint)" }}
        >
          One use per long rest · no slot required
        </span>
      </div>

      {/* Cards grid */}
      <div
        className="grid gap-2.5"
        style={{ gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))" }}
      >
        {sorted.map((arc) => (
          <div
            key={arc.id}
            className="rounded-xl overflow-hidden"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--arcanum-dim)",
            }}
          >
            {/* Level header */}
            <div
              className="flex items-center px-3 py-2"
              style={{
                background: "var(--bg3)",
                borderBottom: "1px solid var(--arcanum-dim)",
              }}
            >
              <span
                className="font-['Cinzel',serif] text-[0.65rem] font-bold tracking-widest uppercase px-2 py-0.5 rounded border"
                style={{
                  borderColor: "var(--arcanum)",
                  color: "var(--arcanum)",
                  background: "var(--arcanum-dim)",
                }}
              >
                {ordinal(arc.level)}-Level
              </span>
              <span className="flex-1" />
              {arc.used && (
                <span
                  className="text-[0.65rem] italic font-['Cinzel',serif]"
                  style={{ color: "var(--pact)" }}
                >
                  Expended
                </span>
              )}
            </div>

            {/* Card body */}
            <div className="px-3 py-2.5">
              <ArcanumCard
                arc={arc}
                spells={spells}
                globals={globals}
                onLinkSpell={linkArcanum}
                onToggle={() => toggleArcanum(arc.id)}
                onOpenDetail={openSpellDetail}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Individual Arcanum Card ──────────────────────────────────────────────────
export function ArcanumCard({
  arc,
  spells,
  globals,
  onLinkSpell,
  onToggle,
  onOpenDetail,
}) {
  const linked = spells.find((s) => s.id === arc.spellId);
  const autoDC = 8 + globals.prof + globals.mod;
  const autoAtk = globals.prof + globals.mod;
  const eligible = spells.filter((s) => s.level === String(arc.level));

  return (
    <div style={{ opacity: arc.used ? 0.6 : 1, transition: "all 0.2s" }}>
      {/* School label if linked */}
      {linked?.school && (
        <div
          className="text-[0.7rem] italic mb-1.5"
          style={{ color: "var(--text-faint)" }}
        >
          {linked.school}
        </div>
      )}

      {linked ? (
        <div>
          {/* Spell name */}
          <div
            onClick={() => !arc.used && onOpenDetail(linked.id)}
            className="font-['Cinzel',serif] text-[0.85rem] font-semibold mb-1"
            style={{
              color: arc.used ? "var(--text-faint)" : "var(--text)",
              textDecoration: arc.used ? "line-through" : "none",
              cursor: arc.used ? "default" : "pointer",
            }}
            title={arc.used ? "" : "View spell details"}
          >
            {linked.name}
          </div>

          {/* Attack/save info */}
          {linked.attackType === "save" && (
            <div
              className="text-[0.72rem] mb-1"
              style={{ color: "var(--warn)" }}
            >
              DC {linked.dcOverride || autoDC} · {linked.saveAbility} Save
            </div>
          )}
          {linked.attackType === "attack" && (
            <div
              className="text-[0.72rem] mb-1"
              style={{ color: "var(--danger)" }}
            >
              {(autoAtk >= 0 ? "+" : "") + autoAtk} to hit ·{" "}
              {linked.atkType || "Spell Attack"}
            </div>
          )}

          {/* Damage */}
          {(linked.dmgDice || []).length > 0 && (
            <div
              className="text-[0.75rem] mb-1"
              style={{ color: "var(--text-dim)" }}
            >
              {linked.dmgDice.map((d) => fmtDie(d, globals.mod)).join(" + ")}
            </div>
          )}

          {/* Unlink */}
          <button
            onClick={() => onLinkSpell(arc.id, "")}
            className="text-[0.65rem] font-['Cinzel',serif] tracking-widest uppercase cursor-pointer mb-1.5"
            style={{
              color: "var(--text-faint)",
              background: "none",
              border: "none",
              padding: 0,
            }}
          >
            ✕ Unlink
          </button>
        </div>
      ) : (
        <div>
          <div
            className="text-[0.82rem] italic mb-1.5"
            style={{ color: "var(--text-faint)" }}
          >
            {eligible.length > 0
              ? "Link a spell from your spellbook:"
              : "Add a spell at this level to link it here."}
          </div>
          {eligible.length > 0 && (
            <select
              className="w-full rounded px-3 py-2 mb-1.5 text-[0.88rem] font-['Crimson_Pro',serif]"
              style={{
                background: "var(--bg2)",
                border: "1px solid var(--border)",
                color: "var(--text)",
              }}
              value=""
              onChange={(e) =>
                e.target.value && onLinkSpell(arc.id, e.target.value)
              }
            >
              <option value="">— Choose spell —</option>
              {eligible.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Cast / restore toggle */}
      <button
        className={"cast-btn " + (arc.used ? "no-slots" : "arcanum")}
        onClick={onToggle}
        style={{ width: "100%", marginTop: "0.35rem" }}
      >
        {arc.used ? "↺ Restore (Long Rest)" : "⚡ Cast"}
      </button>
    </div>
  );
}
