import { useState } from "react";
import LevelCard from "./LevelCard";
import PactCard from "./PactCard";
import ArcanumSection from "./ArcanumSection";

// ─── Slots Tab ────────────────────────────────────────────────────────────────
export default function SlotsTab({
  levels,
  setLevels,
  pact,
  setPact,
  spells,
  globals,
  toggleSlot,
  togglePactSlot,
  toggleArcanum,
  linkArcanum,
  shortRest,
  longRest,
  restoreAll,
  expendAll,
  openAddLevel,
  openTemplate,
  openPactSettings,
  openSpellDetail,
  castSpell,
  togglePrepared,
  showFlash,
}) {
  const lvlOrder = (id) => (id === "cantrip" ? -1 : parseInt(id));
  const sorted = [...levels].sort((a, b) => lvlOrder(a.id) - lvlOrder(b.id));

  const pactLevelId = pact.enabled ? String(pact.slotLevel) : null;
  const pactMerged = pact.enabled && levels.some((l) => l.id === pactLevelId);

  // Unified sorted list: level cards + optional standalone pact card
  const items = sorted.map((l) => ({
    type: "level",
    data: l,
    order: lvlOrder(l.id),
  }));
  if (pact.enabled && !pactMerged) {
    items.push({ type: "pact", order: pact.slotLevel });
    items.sort((a, b) => a.order - b.order);
  }

  const availableSlotLevels = [
    ...levels
      .filter((l) => l.id !== "cantrip" && l.total > 0)
      .map((l) => ({ id: l.id, total: l.total, used: l.used, isPact: false })),
    ...(pact.enabled
      ? [
          {
            id: String(pact.slotLevel),
            total: pact.slots,
            used: pact.used,
            isPact: true,
          },
        ]
      : []),
  ];

  const [castModal, setCastModal] = useState(null);

  const getValidSlots = (spellLevel) => {
    if (spellLevel === "cantrip") return [];
    return availableSlotLevels.filter(
      (sl) => parseInt(sl.id) >= parseInt(spellLevel) && sl.used < sl.total,
    );
  };

  const handleCast = (s) => {
    if (s.level === "cantrip") {
      castSpell(s, 0, false);
      return;
    }
    const valid = getValidSlots(s.level);
    if (!valid.length) {
      castSpell(s, parseInt(s.level), false);
      return;
    }
    if (valid.length === 1) {
      castSpell(s, parseInt(valid[0].id), valid[0].isPact);
      return;
    }
    setCastModal({ spell: s, slots: valid });
  };

  // Prepared spells grouped by level for the cast list
  const preparedSpells = spells.filter((s) => s.prepared !== false);
  const spellGroupOrder = (id) => (id === "cantrip" ? -1 : parseInt(id));
  const spellGroups = {};
  preparedSpells.forEach((s) => {
    if (!spellGroups[s.level]) spellGroups[s.level] = [];
    spellGroups[s.level].push(s);
  });

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 mb-6 items-center justify-between">
        <div className="flex gap-2.5 flex-wrap">
          <Btn accent onClick={openAddLevel}>
            + Add Level
          </Btn>
          <Btn
            style={{ borderColor: "var(--warn)", color: "var(--warn)" }}
            onClick={openTemplate}
          >
            📋 Load Template
          </Btn>
          <button
            className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
            style={{
              border: "1px solid var(--pact)",
              color: "var(--pact)",
              background: pact.enabled ? "var(--pact-dim)" : "transparent",
            }}
            onClick={() => setPact((p) => ({ ...p, enabled: !p.enabled }))}
          >
            🔮 {pact.enabled ? "Hide Pact Magic" : "Enable Pact Magic"}
          </button>
        </div>
        <div className="flex gap-2.5 flex-wrap">
          <Btn onClick={restoreAll}>↺ Restore All</Btn>
          <Btn danger onClick={expendAll}>
            ⚡ Expend All
          </Btn>
        </div>
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div
          className="text-center py-12 px-4 italic"
          style={{ color: "var(--text-faint)" }}
        >
          No spell levels added yet. Click &quot;+ Add Level&quot; to begin.
        </div>
      )}

      {/* Level + pact cards */}
      {items.map((item) =>
        item.type === "pact" ? (
          <PactCard
            key="pact-standalone"
            pact={pact}
            setPact={setPact}
            togglePactSlot={togglePactSlot}
            toggleArcanum={toggleArcanum}
            linkArcanum={linkArcanum}
            openPactSettings={openPactSettings}
            openSpellDetail={openSpellDetail}
            spells={spells}
            globals={globals}
          />
        ) : (
          <LevelCard
            key={item.data.id}
            level={item.data}
            pact={pact.enabled && item.data.id === pactLevelId ? pact : null}
            arcanum={
              pact.enabled
                ? pact.arcana.find((a) => String(a.level) === item.data.id)
                : null
            }
            spells={spells.filter((s) => s.level === item.data.id)}
            preparedSpells={spells.filter(
              (s) => s.level === item.data.id && s.prepared !== false,
            )}
            allSpells={spells}
            globals={globals}
            availableSlotLevels={availableSlotLevels}
            toggleSlot={toggleSlot}
            togglePactSlot={togglePactSlot}
            toggleArcanum={toggleArcanum}
            linkArcanum={linkArcanum}
            onAddSlot={() =>
              setLevels((ls) =>
                ls.map((l) =>
                  l.id === item.data.id ? { ...l, total: l.total + 1 } : l,
                ),
              )
            }
            onRemoveSlot={() =>
              setLevels((ls) =>
                ls.map((l) =>
                  l.id === item.data.id && l.total > 0
                    ? {
                        ...l,
                        total: l.total - 1,
                        used: Math.min(l.used, l.total - 1),
                      }
                    : l,
                ),
              )
            }
            onRemove={() =>
              setLevels((ls) => ls.filter((l) => l.id !== item.data.id))
            }
            openSpellDetail={openSpellDetail}
            openPactSettings={openPactSettings}
            handleCast={handleCast}
          />
        ),
      )}

      {/* Orphaned arcana (their level card was removed) */}
      {pact.enabled &&
        (() => {
          const orphaned = pact.arcana.filter(
            (a) => !levels.some((l) => String(l.id) === String(a.level)),
          );
          if (!orphaned.length) return null;
          return (
            <ArcanumSection
              arcana={orphaned}
              spells={spells}
              globals={globals}
              toggleArcanum={toggleArcanum}
              linkArcanum={linkArcanum}
              openSpellDetail={openSpellDetail}
            />
          );
        })()}

      {/* Cast slot picker modal */}
      {castModal && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center p-4"
          style={{ background: "#00000099", backdropFilter: "blur(4px)" }}
          onClick={(e) => e.target === e.currentTarget && setCastModal(null)}
        >
          <div
            className="rounded-xl px-8 py-7 w-full max-h-[92vh] overflow-y-auto"
            style={{
              maxWidth: 340,
              background: "var(--surface)",
              border: "1px solid var(--accent)",
            }}
          >
            <h2
              className="font-['Cinzel',serif] text-base tracking-widest uppercase mb-2"
              style={{ color: "var(--accent)" }}
            >
              Cast {castModal.spell.name}
            </h2>
            <p
              className="text-[0.88rem] italic mb-4"
              style={{ color: "var(--text-dim)" }}
            >
              Choose a slot level to expend:
            </p>
            {castModal.slots.map((sl) => (
              <button
                key={sl.id + (sl.isPact ? "p" : "")}
                className="w-full flex justify-between items-center font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200 mb-2"
                style={{
                  border: `1px solid ${sl.isPact ? "var(--pact)" : "var(--slot)"}`,
                  color: sl.isPact ? "var(--pact)" : "var(--slot)",
                  background: "var(--surface)",
                }}
                onClick={() => {
                  castSpell(castModal.spell, parseInt(sl.id), sl.isPact);
                  setCastModal(null);
                }}
              >
                <span>
                  Level {sl.id}
                  {sl.isPact ? " (Pact)" : ""}
                </span>
                <span className="text-[0.72rem] opacity-70">
                  {sl.total - sl.used} remaining
                </span>
              </button>
            ))}
            <div className="flex justify-end mt-2">
              <Btn onClick={() => setCastModal(null)}>Cancel</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Rest bar */}
      <div
        className="flex gap-3 justify-center mt-8 pt-6"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        {pact.enabled && (
          <RestBtn color="pact" onClick={shortRest}>
            ☽ Short Rest
          </RestBtn>
        )}
        <RestBtn color="slot" onClick={longRest}>
          ☀ Long Rest
        </RestBtn>
      </div>
    </div>
  );
}

// ─── Local shared helpers ─────────────────────────────────────────────────────
function Btn({ children, onClick, accent, danger, style }) {
  const base = {
    border: "1px solid var(--border)",
    color: "var(--text-dim)",
    background: "var(--surface)",
  };
  const accentStyle = accent
    ? {
        borderColor: "var(--accent)",
        color: "var(--accent)",
        background: "var(--accent-dim)",
      }
    : danger
      ? {
          borderColor: "var(--danger)",
          color: "var(--danger)",
          background: "transparent",
        }
      : {};
  return (
    <button
      onClick={onClick}
      className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
      style={{ ...base, ...accentStyle, ...style }}
    >
      {children}
    </button>
  );
}

function RestBtn({ children, onClick, color }) {
  const c = color === "pact" ? "var(--pact)" : "var(--slot)";
  const g = color === "pact" ? "var(--pact-glow)" : "var(--slot-glow)";
  const d = color === "pact" ? "var(--pact-dim)" : "transparent";
  return (
    <button
      onClick={onClick}
      className="font-['Cinzel',serif] text-[0.8rem] tracking-widest uppercase px-8 py-3 rounded-md cursor-pointer transition-all duration-200"
      style={{ border: `1px solid ${c}`, color: c, background: "transparent" }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = d;
        e.currentTarget.style.boxShadow = `0 0 16px ${g}`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {children}
    </button>
  );
}
