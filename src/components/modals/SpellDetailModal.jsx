import { useState } from "react";
import Modal from "../ui/Modal";
import { fmtDie, rollDamage, dieSides } from "../../utils/dice";
import { GhostBtn, ModalFooter } from "./AddLevelModal";

// ─── Spell Detail Modal ───────────────────────────────────────────────────────
export default function SpellDetailModal({
  spell: s,
  globals,
  levels,
  pact,
  castSpell,
  onEdit,
  onDelete,
  onClose,
}) {
  const isCantrip = s?.level === "cantrip";
  const baseLevel = isCantrip ? 0 : parseInt(s?.level) || 1;

  const slotOptions = isCantrip
    ? []
    : [
        ...levels
          .filter(
            (l) =>
              l.id !== "cantrip" && parseInt(l.id) >= baseLevel && l.total > 0,
          )
          .map((l) => ({
            id: l.id,
            total: l.total,
            used: l.used,
            avail: l.total - l.used,
            isPact: false,
          })),
        ...(pact.enabled && pact.slotLevel >= baseLevel
          ? [
              {
                id: String(pact.slotLevel),
                total: pact.slots,
                used: pact.used,
                avail: pact.slots - pact.used,
                isPact: true,
              },
            ]
          : []),
      ].sort((a, b) => parseInt(a.id) - parseInt(b.id));

  const [castLevel, setCastLevel] = useState(() => {
    const first = slotOptions.find((sl) => sl.avail > 0);
    return first ? parseInt(first.id) : baseLevel;
  });
  const [rollResult, setRollResult] = useState(null);

  if (!s) return null;

  const autoDC = 8 + globals.prof + globals.mod;
  const autoAtk = globals.prof + globals.mod;
  const dc = s.dcOverride || autoDC;
  const atk = autoAtk;

  const doRoll = () => {
    const slotsAbove = Math.max(0, castLevel - baseLevel);
    const results = rollDamage(
      s.dmgDice || [],
      s.upcastDice || [],
      slotsAbove,
      globals.mod,
      false,
    );
    const total = results.reduce(
      (sum, r) => sum + r.rolls.reduce((a, b) => a + b, 0) + (r.bonus || 0),
      0,
    );
    setRollResult({ results, total, castLevel });
  };

  const handleCast = () => {
    const castSlot = slotOptions.find((sl) => parseInt(sl.id) === castLevel);
    castSpell(s, castLevel, castSlot?.isPact ?? false);
    onClose();
  };

  const hasDmg = (s.dmgDice || []).length > 0;
  const infoRows = [
    ["Casting Time", s.castTime],
    ["Range", s.range],
    ["Duration", s.duration],
    ["Components", s.components],
  ].filter(([, v]) => v);
  const tags = [
    s.concentration && (
      <Badge key="c" warn>
        Concentration
      </Badge>
    ),
    s.ritual && (
      <Badge key="r" success>
        Ritual
      </Badge>
    ),
    s.prepared === false && (
      <Badge key="u" faint>
        Unprepared
      </Badge>
    ),
  ].filter(Boolean);

  const castSlot = slotOptions.find((sl) => parseInt(sl.id) === castLevel);
  const canCast = isCantrip || (castSlot && castSlot.avail > 0);

  return (
    <Modal title="" onClose={onClose} accentColor="var(--accent)">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex flex-col gap-1.5">
          <div
            className="font-['Cinzel',serif] text-[1.25rem] font-bold tracking-[0.04em]"
            style={{ color: "var(--text)" }}
          >
            {s.name}
          </div>
          <div className="flex flex-wrap gap-1.5 items-center">
            <span
              className={
                "spell-level-tag " + (isCantrip ? "cantrip" : "leveled")
              }
            >
              {isCantrip ? "Cantrip" : "Level " + s.level}
              {s.school ? " · " + s.school : ""}
            </span>
            {tags}
          </div>
        </div>
        <button
          className="flex items-center justify-center shrink-0 w-7 h-7 rounded cursor-pointer transition-all duration-150 text-base"
          style={{
            background: "none",
            border: "1px solid var(--border)",
            color: "var(--text-dim)",
          }}
          onClick={onClose}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--accent)";
            e.currentTarget.style.color = "var(--accent)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.color = "var(--text-dim)";
          }}
        >
          ✕
        </button>
      </div>

      {/* Cast controls */}
      <div
        className="rounded-lg px-3.5 py-3 mb-3 flex items-center gap-3 flex-wrap"
        style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}
      >
        {isCantrip ? (
          <>
            <span
              className="text-[0.85rem] italic flex-1"
              style={{ color: "var(--text-dim)" }}
            >
              Cantrip — cast freely, no slot required
            </span>
            <button
              className="cast-btn cantrip"
              style={{ width: "auto", padding: "0.4rem 1.2rem" }}
              onClick={handleCast}
            >
              ⚡ Cast
            </button>
          </>
        ) : slotOptions.length === 0 ? (
          <span
            className="text-[0.85rem] italic"
            style={{ color: "var(--text-faint)" }}
          >
            No spell slots available at this level.
          </span>
        ) : (
          <>
            <span
              className="text-[0.82rem] whitespace-nowrap"
              style={{ color: "var(--text-dim)" }}
            >
              Cast at
            </span>
            <select
              className="rounded px-2 py-1 font-['Crimson_Pro',serif] text-[0.85rem] cursor-pointer"
              style={{
                background: "var(--bg2)",
                border: "1px solid var(--border)",
                color: "var(--text-dim)",
              }}
              value={castLevel}
              onChange={(e) => {
                setCastLevel(parseInt(e.target.value));
                setRollResult(null);
              }}
            >
              {slotOptions.map((sl) => (
                <option
                  key={sl.id + (sl.isPact ? "p" : "")}
                  value={sl.id}
                  disabled={sl.avail === 0}
                >
                  Level {sl.id}
                  {sl.isPact ? " (Pact)" : ""} — {sl.avail}/{sl.total} left
                  {castLevel > baseLevel
                    ? " (+" + (castLevel - baseLevel) + " upcast)"
                    : ""}
                </option>
              ))}
            </select>
            <button
              className={"cast-btn " + (!canCast ? "no-slots" : "")}
              style={{ width: "auto", padding: "0.4rem 1.2rem" }}
              onClick={handleCast}
              disabled={!canCast}
            >
              {canCast ? "⚡ Cast" : "No Slots"}
            </button>
          </>
        )}
      </div>

      {/* Info rows */}
      {infoRows.length > 0 && (
        <div className="sd-section">
          {infoRows.map(([label, val]) => (
            <div key={label} className="sd-row">
              <span className="sd-label">{label}</span>
              <span className="sd-val">{val}</span>
            </div>
          ))}
        </div>
      )}

      {/* Save / Attack */}
      {s.attackType === "save" && (
        <div className="sd-roll-box">
          <div className="sd-roll-type">Saving Throw</div>
          <div className="sd-roll-inner">
            <div className="sd-roll-num">DC {dc}</div>
            <div>
              <div
                className="text-base mb-0.5"
                style={{ color: "var(--text)" }}
              >
                {s.saveAbility} Save
              </div>
              <div className="sd-roll-sub">
                8 + {globals.prof} (prof) + {globals.mod} (mod)
                {s.dcOverride ? " · override" : ""}
              </div>
            </div>
          </div>
        </div>
      )}
      {s.attackType === "attack" && (
        <div className="sd-roll-box">
          <div className="sd-roll-type">Attack Roll</div>
          <div className="sd-roll-inner">
            <div className="sd-roll-num">
              {atk >= 0 ? "+" : ""}
              {atk}
            </div>
            <div>
              <div
                className="text-base mb-0.5"
                style={{ color: "var(--text)" }}
              >
                {s.atkType}
              </div>
              <div className="sd-roll-sub">
                {globals.prof} (prof) + {globals.mod} (mod)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dice Roller */}
      {hasDmg && (
        <div className="roll-result-box">
          <div className="roll-result-header">
            <span className="roll-result-title">
              🎲{" "}
              {(s.dmgDice || []).map((d) => fmtDie(d, globals.mod)).join(" + ")}
              {castLevel > baseLevel
                ? " +" + (castLevel - baseLevel) + " levels upcast"
                : ""}
            </span>
            <button
              className="font-['Cinzel',serif] text-[0.65rem] tracking-widest uppercase px-3 py-1.5 rounded cursor-pointer transition-all duration-200"
              style={{
                border: "1px solid var(--slot)",
                background: "var(--slot-dim)",
                color: "var(--slot)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--slot)";
                e.currentTarget.style.color = "white";
                e.currentTarget.style.boxShadow = "0 0 12px var(--slot-glow)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--slot-dim)";
                e.currentTarget.style.color = "var(--slot)";
                e.currentTarget.style.boxShadow = "none";
              }}
              onClick={doRoll}
            >
              Roll
            </button>
          </div>
          <div className="roll-result-body">
            {rollResult ? (
              <div className="roll-pop">
                <div className="roll-result-total">{rollResult.total}</div>
                <div className="roll-breakdown">
                  {rollResult.results.map((r, i) => {
                    const sides = dieSides(r.die);
                    const rollStr = r.rolls
                      .map(
                        (n) =>
                          `<span style="color:${n === sides ? "var(--success)" : n === 1 ? "var(--danger)" : "var(--text)"}">${n}</span>`,
                      )
                      .join(", ");
                    const label = r.extra
                      ? `<span style="color:var(--pact)">+${r.rolls.length}${r.die}</span>`
                      : `<span>${r.rolls.length}${r.die}</span>`;
                    const typeStr = r.type
                      ? ` <span style="color:var(--text-faint)">${r.type}</span>`
                      : "";
                    const bonusStr = r.bonus
                      ? ` <span style="color:var(--text-dim)">+ ${r.bonus}</span>`
                      : "";
                    return (
                      <div
                        key={i}
                        style={{ marginBottom: "0.2rem" }}
                        dangerouslySetInnerHTML={{
                          __html:
                            label + typeStr + ": [" + rollStr + "]" + bonusStr,
                        }}
                      />
                    );
                  })}
                  {rollResult.castLevel > baseLevel && (
                    <div style={{ marginTop: "0.2rem", color: "var(--pact)" }}>
                      Cast at Level {rollResult.castLevel}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div
                className="text-[0.85rem] italic"
                style={{ color: "var(--text-faint)" }}
              >
                Click Roll to roll damage
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      {s.notes && (
        <div
          className="text-[0.9rem] italic leading-relaxed whitespace-pre-wrap rounded-lg px-3.5 py-2.5 mb-3"
          style={{
            color: "var(--text-dim)",
            background: "var(--surface)",
            border: "1px solid var(--border)",
          }}
        >
          {s.notes}
        </div>
      )}

      <ModalFooter>
        <GhostBtn onClick={onEdit}>✎ Edit</GhostBtn>
        <button
          className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
          style={{
            border: "1px solid var(--danger)",
            color: "var(--danger)",
            background: "transparent",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "var(--danger)22")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
          onClick={onDelete}
        >
          Delete
        </button>
      </ModalFooter>
    </Modal>
  );
}

function Badge({ children, warn, success, faint }) {
  const color = warn
    ? "var(--warn)"
    : success
      ? "var(--success)"
      : "var(--text-dim)";
  const bg = warn
    ? "var(--warn)11"
    : success
      ? "var(--success)11"
      : "var(--bg2)";
  return (
    <span
      className="text-[0.72rem] px-2 py-0.5 rounded border whitespace-nowrap"
      style={{
        borderColor: color,
        color,
        background: bg,
        opacity: faint ? 0.5 : 1,
      }}
    >
      {children}
    </span>
  );
}
