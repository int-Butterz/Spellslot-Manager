import { useState, useEffect, useCallback, useRef } from "react";

import {
  defaultLevels,
  defaultPact,
  defaultGlobals,
  FULL_CASTER,
  HALF_CASTER,
  WARLOCK_TPL,
} from "./constants";
import { applyTheme } from "./constants/themes";
import {
  load,
  save,
  charKey,
  newCharId,
  loadChar,
  dupChar,
} from "./utils/storage";
import {
  rollDie,
  dieSides,
  rollDamage,
  getCantripDiceCount,
} from "./utils/dice";
import { getArcanumLevelsForWarlockLevel } from "./utils/warlock";

import CharacterSelect from "./components/layout/CharacterSelect";
import Header from "./components/layout/Header";
import Tabs from "./components/layout/Tabs";
import CastResultOverlay from "./components/ui/CastResultOverlay";
import SlotsTab from "./components/slots/SlotsTab";
import SpellsTab from "./components/spells/SpellsTab";
import SettingsTab from "./components/spells/SettingsTab";
import AddLevelModal from "./components/modals/AddLevelModal";
import TemplateModal from "./components/modals/TemplateModal";
import PactSettingsModal from "./components/modals/PactSettingsModal";
import SpellFormModal from "./components/modals/SpellFormModal";
import SpellDetailModal from "./components/modals/SpellDetailModal";

import "./styles/globals.css";

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  // Character list
  const [charList, setCharList] = useState(() => load("ssm_chars", []));
  const [activeId, setActiveId] = useState(() => load("ssm_active_char", null));

  // Shared spells (global across all characters)
  const [spells, setSpells] = useState(() => load("ssm_shared_spells", []));

  // Active character data
  const [tab, setTab] = useState("slots");
  const [levels, setLevels] = useState(defaultLevels);
  const [prepared, setPrepared] = useState([]);
  const [pact, setPact] = useState(defaultPact);
  const [globals, setGlobals] = useState(defaultGlobals);

  // Load character data when activeId changes
  useEffect(() => {
    if (!activeId) return;
    const d = loadChar(activeId);
    setLevels(d.levels);
    setPrepared(d.prepared || []);
    setPact(d.pact);
    setGlobals(d.globals);
    setTab("slots");
  }, [activeId]);

  // Persist
  useEffect(() => {
    save("ssm_chars", charList);
  }, [charList]);
  useEffect(() => {
    save("ssm_active_char", activeId);
  }, [activeId]);
  useEffect(() => {
    save("ssm_shared_spells", spells);
  }, [spells]);
  useEffect(() => {
    if (activeId) save(charKey(activeId, "levels"), levels);
  }, [levels]);
  useEffect(() => {
    if (activeId) save(charKey(activeId, "prepared"), prepared);
  }, [prepared]);
  useEffect(() => {
    if (activeId) save(charKey(activeId, "pact"), pact);
  }, [pact]);
  useEffect(() => {
    if (activeId) {
      save(charKey(activeId, "globals"), globals);
      applyTheme(globals.darkMode !== false);
    }
  }, [globals]);
  useEffect(() => {
    const g = activeId
      ? load(charKey(activeId, "globals"), defaultGlobals)
      : defaultGlobals;
    applyTheme(g.darkMode !== false);
  }, []);

  // ── Character management ─────────────────────────────────────────────────
  const createChar = (name) => {
    const id = newCharId();
    setCharList((list) => [...list, { id, name }]);
    setActiveId(id);
  };

  const deleteChar = (id) => {
    setCharList((list) => list.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
    ["levels", "prepared", "pact", "globals"].forEach((k) => {
      try {
        localStorage.removeItem(charKey(id, k));
      } catch {}
    });
  };

  const duplicateChar = (id) => {
    const src = charList.find((c) => c.id === id);
    if (!src) return;
    const newId = newCharId();
    dupChar(id, newId);
    setCharList((list) => [...list, { id: newId, name: src.name + " (copy)" }]);
  };

  const renameChar = (id, name) => {
    setCharList((list) => list.map((c) => (c.id === id ? { ...c, name } : c)));
  };

  // Modals
  const [modal, setModal] = useState(null);
  const [editSpellId, setEditSpellId] = useState(null);
  const [detailSpellId, setDetailSpellId] = useState(null);

  // Flash messages
  const [flash, setFlashMsg] = useState(null);
  const flashTimer = useRef(null);

  // Cast result overlay
  const [castResult, setCastResult] = useState(null);

  const showCastResult = useCallback((result) => setCastResult(result), []);

  const showFlash = useCallback((msg, color) => {
    setFlashMsg({ msg, color });
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashMsg(null), 2400);
  }, []);

  // ── Level helpers ────────────────────────────────────────────────────────
  const toggleSlot = (levelId, idx) => {
    setLevels((ls) =>
      ls.map((l) => {
        if (l.id !== levelId) return l;
        const avail = l.total - l.used;
        return {
          ...l,
          used:
            idx < avail
              ? Math.min(l.total, l.used + 1)
              : Math.max(0, l.used - 1),
        };
      }),
    );
  };

  const togglePactSlot = (idx) => {
    setPact((p) => {
      const avail = p.slots - p.used;
      return {
        ...p,
        used:
          idx < avail ? Math.min(p.slots, p.used + 1) : Math.max(0, p.used - 1),
      };
    });
  };

  const toggleArcanum = (id) =>
    setPact((p) => ({
      ...p,
      arcana: p.arcana.map((a) => (a.id === id ? { ...a, used: !a.used } : a)),
    }));

  // ── Rests ────────────────────────────────────────────────────────────────
  const shortRest = () => {
    if (pact.enabled) {
      setPact((p) => ({ ...p, used: 0 }));
      showFlash("Short rest — Pact Slots restored!", "var(--pact)");
    } else {
      showFlash("Short rest taken.", "var(--text-dim)");
    }
  };

  const longRest = () => {
    setLevels((ls) => ls.map((l) => ({ ...l, used: 0 })));
    if (pact.enabled)
      setPact((p) => ({
        ...p,
        used: 0,
        arcana: p.arcana.map((a) => ({ ...a, used: false })),
      }));
    showFlash("Long rest — all slots restored!", "var(--accent)");
  };

  const restoreAll = () =>
    setLevels((ls) => ls.map((l) => ({ ...l, used: 0 })));
  const expendAll = () =>
    setLevels((ls) => ls.map((l) => ({ ...l, used: l.total })));

  // ── Spell helpers ────────────────────────────────────────────────────────
  const saveSpell = (spell) => {
    const newSpell = { ...spell };
    delete newSpell.prepared;
    setSpells((ss) =>
      newSpell.id && ss.find((s) => s.id === newSpell.id)
        ? ss.map((s) => (s.id === newSpell.id ? newSpell : s))
        : [...ss, { ...newSpell, id: "sp_" + Date.now() }],
    );
    showFlash(
      editSpellId ? "Spell updated!" : '"' + spell.name + '" added.',
      "var(--accent)",
    );
    setModal(null);
    setEditSpellId(null);
  };

  const deleteSpell = (id) => {
    setSpells((ss) => ss.filter((s) => s.id !== id));
    setModal(null);
    setDetailSpellId(null);
  };

  // ── Template apply ───────────────────────────────────────────────────────
  const applyTemplate = (type, classLevel) => {
    const idx = classLevel - 1;
    if (type === "warlock") {
      const [slots, slotLevel] = WARLOCK_TPL[idx];
      const unlockedLevels = getArcanumLevelsForWarlockLevel(classLevel);
      const existingArcana = pact.arcana || [];
      const newArcana = unlockedLevels.map((spellLevel) => {
        const existing = existingArcana.find((a) => a.level === spellLevel);
        return (
          existing || {
            id: "arc_" + spellLevel + "_" + Date.now(),
            level: spellLevel,
            name: "",
            school: "",
            attackType: "none",
            saveAbility: "Dexterity",
            dcOverride: null,
            dmgDice: [],
            notes: "",
            used: false,
          }
        );
      });
      setPact((p) => ({
        ...p,
        enabled: true,
        slots,
        slotLevel,
        used: 0,
        arcana: newArcana,
      }));
      const arcanumMsg =
        newArcana.length > 0
          ? newArcana.length +
            " Arcanum slot" +
            (newArcana.length > 1 ? "s" : "") +
            " unlocked."
          : "";
      showFlash(
        "Warlock Lv " + classLevel + " applied! " + arcanumMsg,
        "var(--pact)",
      );
    } else {
      const arr = type === "full" ? FULL_CASTER[idx] : HALF_CASTER[idx];
      const newLevels = arr
        .map((count, i) =>
          count > 0
            ? {
                id: String(i + 1),
                label: "Level " + (i + 1),
                total: count,
                used: 0,
              }
            : null,
        )
        .filter(Boolean);
      if (!newLevels.length) {
        showFlash("No slots at this level yet.", "var(--text-dim)");
        return;
      }
      const cantrip = levels.find((l) => l.id === "cantrip");
      setLevels(cantrip ? [cantrip, ...newLevels] : newLevels);
      showFlash(
        (type === "half" ? "Half" : "Full") +
          " Caster Lv " +
          classLevel +
          " applied!",
        "var(--warn)",
      );
    }
    setModal(null);
  };

  // ── High magic ───────────────────────────────────────────────────────────
  const toggleHighMagic = (enabled) => {
    if (!enabled) {
      const hasHigh = levels.some((l) => parseInt(l.id) >= 10);
      if (hasHigh)
        setLevels((ls) =>
          ls.filter((l) => parseInt(l.id) < 10 || isNaN(parseInt(l.id))),
        );
    }
    setGlobals((g) => ({ ...g, highMagic: enabled }));
    showFlash(
      enabled ? "✨ High Magic enabled!" : "High Magic disabled.",
      enabled ? "var(--accent)" : "var(--text-dim)",
    );
  };

  // ── Render helpers ───────────────────────────────────────────────────────
  const maxLevel = globals.highMagic ? 12 : 9;

  const openSpellDetail = (id) => {
    setDetailSpellId(id);
    setModal("spellDetail");
  };
  const openEditSpell = (id) => {
    setEditSpellId(id);
    setModal("spell");
  };
  const openAddSpell = () => {
    setEditSpellId(null);
    setModal("spell");
  };

  const linkArcanum = (arcId, spellId) =>
    setPact((p) => ({
      ...p,
      arcana: p.arcana.map((a) =>
        a.id === arcId ? { ...a, spellId: spellId || null } : a,
      ),
    }));

  const togglePrepared = (id) =>
    setPrepared((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
    );

  const isPrepared = (id) => prepared.includes(id);

  const spellsWithPrepared = spells.map((s) => ({
    ...s,
    prepared: isPrepared(s.id),
  }));

  // ── Cast a spell ─────────────────────────────────────────────────────────
  const castSpell = (spell, slotLevel, isPactSlot = false) => {
    const isCantrip = spell.level === "cantrip";
    const baseLevel = isCantrip ? 0 : parseInt(spell.level) || 1;
    const slotsAbove = Math.max(0, slotLevel - baseLevel);
    const autoDC = 8 + globals.prof + globals.mod;
    const autoAtk = globals.prof + globals.mod;

    // Expend slot
    if (!isCantrip) {
      if (isPactSlot) {
        if (
          pact.enabled &&
          pact.slotLevel === slotLevel &&
          pact.used < pact.slots
        ) {
          setPact((p) => ({ ...p, used: p.used + 1 }));
        } else {
          showFlash("No Pact Slots remaining!", "var(--danger)");
          return;
        }
      } else {
        const lvl = levels.find((l) => l.id === String(slotLevel));
        if (lvl && lvl.used < lvl.total) {
          setLevels((ls) =>
            ls.map((l) =>
              l.id === String(slotLevel) ? { ...l, used: l.used + 1 } : l,
            ),
          );
        } else {
          showFlash(
            "No Level " + slotLevel + " slots remaining!",
            "var(--danger)",
          );
          return;
        }
      }
    }

    // Roll dice
    let rollData = null;
    const isAttack = spell.attackType === "attack";
    const atkBonus = isAttack ? autoAtk : 0;

    if (isCantrip && spell.cantripDie) {
      const count = getCantripDiceCount(
        spell.cantripScaling,
        globals.charLevel || 1,
      );
      const dmgBonus = spell.cantripAddMod ? globals.mod : 0;

      if (spell.multiProj) {
        const projResults = Array.from({ length: count }, (_, pi) => {
          const d20 = isAttack ? rollDie(20) : null;
          const isCrit = d20 === 20;
          const miss = isAttack && d20 === 1;
          const atkTotal = d20 !== null ? d20 + atkBonus : null;
          const dmgRolls = !miss ? [rollDie(dieSides(spell.cantripDie))] : [];
          const finalRolls =
            isCrit && dmgRolls.length
              ? [...dmgRolls, rollDie(dieSides(spell.cantripDie))]
              : dmgRolls;
          const dmgTotal =
            finalRolls.reduce((a, b) => a + b, 0) + (miss ? 0 : dmgBonus);
          return {
            projectile: pi + 1,
            d20,
            isCrit,
            miss,
            atkTotal,
            results: [
              {
                rolls: finalRolls,
                die: spell.cantripDie,
                bonus: miss ? 0 : dmgBonus,
                type: spell.cantripType || "",
                isCrit,
              },
            ],
            total: miss ? 0 : dmgTotal,
          };
        });
        rollData = {
          projResults,
          total: projResults.reduce((s, p) => s + p.total, 0),
          isMultiProj: true,
        };
      } else {
        const d20 = isAttack ? rollDie(20) : null;
        const isCrit = d20 === 20;
        const miss = isAttack && d20 === 1;
        const atkTotal = d20 !== null ? d20 + atkBonus : null;
        const diceCount = isCrit ? count * 2 : count;
        const rolls = miss
          ? []
          : Array.from({ length: diceCount }, () =>
              rollDie(dieSides(spell.cantripDie)),
            );
        const total = rolls.reduce((a, b) => a + b, 0) + (miss ? 0 : dmgBonus);
        rollData = {
          d20,
          isCrit,
          miss,
          atkTotal,
          results: [
            {
              rolls,
              die: spell.cantripDie,
              bonus: miss ? 0 : dmgBonus,
              type: spell.cantripType || "",
              isCrit,
            },
          ],
          total,
        };
      }
    } else if (!isCantrip && (spell.dmgDice || []).length > 0) {
      if (spell.multiProj) {
        let projCount = spell.projBase || 1;
        if (spell.projUpcast && slotsAbove > 0) {
          const everyN = Math.max(1, spell.projUpcastEveryN || 1);
          const base = Math.max(
            0,
            (spell.projUpcastAbove || baseLevel) - baseLevel,
          );
          projCount += Math.floor(Math.max(0, slotsAbove - base) / everyN);
        }
        const projResults = Array.from({ length: projCount }, (_, pi) => {
          const d20 = isAttack ? rollDie(20) : null;
          const isCrit = d20 === 20;
          const miss = isAttack && d20 === 1;
          const atkTotal = d20 !== null ? d20 + atkBonus : null;
          const r = miss
            ? []
            : rollDamage(spell.dmgDice, [], 0, globals.mod, isCrit);
          const total = r.reduce(
            (s, x) => s + x.rolls.reduce((a, b) => a + b, 0) + (x.bonus || 0),
            0,
          );
          return {
            projectile: pi + 1,
            d20,
            isCrit,
            miss,
            atkTotal,
            results: r,
            total,
          };
        });
        rollData = {
          projResults,
          total: projResults.reduce((s, p) => s + p.total, 0),
          isMultiProj: true,
        };
      } else {
        const d20 = isAttack ? rollDie(20) : null;
        const isCrit = d20 === 20;
        const miss = isAttack && d20 === 1;
        const atkTotal = d20 !== null ? d20 + atkBonus : null;
        const results = miss
          ? []
          : rollDamage(
              spell.dmgDice,
              spell.upcastDice || [],
              slotsAbove,
              globals.mod,
              isCrit,
            );
        const total = results.reduce(
          (sum, r) => sum + r.rolls.reduce((a, b) => a + b, 0) + (r.bonus || 0),
          0,
        );
        rollData = { d20, isCrit, miss, atkTotal, results, total };
      }
    } else if (isAttack) {
      const d20 = rollDie(20);
      rollData = {
        d20,
        isCrit: d20 === 20,
        miss: d20 === 1,
        atkTotal: d20 + atkBonus,
        results: [],
        total: 0,
      };
    }

    let saveInfo = null,
      atkInfo = null;
    if (spell.attackType === "save") {
      saveInfo = { ability: spell.saveAbility, dc: spell.dcOverride || autoDC };
    } else if (spell.attackType === "attack") {
      atkInfo = { bonus: atkBonus, type: spell.atkType };
    }

    showCastResult({
      spell,
      slotLevel: isCantrip ? null : slotLevel,
      slotsAbove,
      isPact: isPactSlot,
      rollData,
      saveInfo,
      atkInfo,
    });
  };

  // ── JSX ──────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen relative"
      style={{
        fontFamily: "'Crimson Pro', serif",
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* Subtle starfield texture */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-40"
        style={{
          backgroundImage: [
            "radial-gradient(1px 1px at 20% 30%,#ffffff18 0%,transparent 100%)",
            "radial-gradient(1px 1px at 80% 10%,#ffffff12 0%,transparent 100%)",
            "radial-gradient(2px 2px at 35% 75%,#ffffff10 0%,transparent 100%)",
            "radial-gradient(2px 2px at 65% 15%,#ffffff10 0%,transparent 100%)",
          ].join(","),
        }}
      />

      {!activeId ? (
        <CharacterSelect
          charList={charList}
          onCreate={createChar}
          onSelect={setActiveId}
          onDelete={deleteChar}
          onDuplicate={duplicateChar}
          onRename={renameChar}
        />
      ) : (
        <div className="relative z-10 max-w-240 mx-auto px-6 pt-8 pb-16">
          <Header
            charName={
              charList.find((c) => c.id === activeId)?.name || "Character"
            }
            onBack={() => setActiveId(null)}
          />
          <Tabs tab={tab} setTab={setTab} />

          {tab === "slots" && (
            <SlotsTab
              levels={levels}
              setLevels={setLevels}
              pact={pact}
              setPact={setPact}
              spells={spellsWithPrepared}
              globals={globals}
              toggleSlot={toggleSlot}
              togglePactSlot={togglePactSlot}
              toggleArcanum={toggleArcanum}
              linkArcanum={linkArcanum}
              shortRest={shortRest}
              longRest={longRest}
              restoreAll={restoreAll}
              expendAll={expendAll}
              openAddLevel={() => setModal("addLevel")}
              openTemplate={() => setModal("template")}
              openPactSettings={() => setModal("pactSettings")}
              openSpellDetail={openSpellDetail}
              castSpell={castSpell}
              togglePrepared={togglePrepared}
              showFlash={showFlash}
            />
          )}

          {tab === "spells" && (
            <SpellsTab
              spells={spellsWithPrepared}
              globals={globals}
              maxLevel={maxLevel}
              openAddSpell={openAddSpell}
              openEditSpell={openEditSpell}
              openSpellDetail={openSpellDetail}
              deleteSpell={deleteSpell}
              togglePrepared={togglePrepared}
            />
          )}

          {tab === "settings" && (
            <SettingsTab
              globals={globals}
              setGlobals={setGlobals}
              toggleHighMagic={toggleHighMagic}
              clearAll={() => {
                setLevels([]);
                setPrepared([]);
                setPact(defaultPact);
                showFlash("Character data cleared.", "var(--danger)");
              }}
              clearSpells={() => {
                setSpells([]);
                showFlash("Shared spellbook cleared.", "var(--danger)");
              }}
              showFlash={showFlash}
            />
          )}
        </div>
      )}

      {/* Modals */}
      {modal === "addLevel" && (
        <AddLevelModal
          maxLevel={maxLevel}
          existingIds={levels.map((l) => l.id)}
          onAdd={(id, count) => {
            setLevels((ls) => [
              ...ls,
              {
                id,
                label: id === "cantrip" ? "Cantrip" : "Level " + id,
                total: id === "cantrip" ? 0 : count,
                used: 0,
              },
            ]);
            setModal(null);
          }}
          onClose={() => setModal(null)}
          showFlash={showFlash}
        />
      )}
      {modal === "template" && (
        <TemplateModal onApply={applyTemplate} onClose={() => setModal(null)} />
      )}
      {modal === "pactSettings" && (
        <PactSettingsModal
          pact={pact}
          setPact={setPact}
          onClose={() => setModal(null)}
          showFlash={showFlash}
        />
      )}
      {modal === "spell" && (
        <SpellFormModal
          spell={editSpellId ? spells.find((s) => s.id === editSpellId) : null}
          maxLevel={maxLevel}
          globals={globals}
          onSave={saveSpell}
          onClose={() => {
            setModal(null);
            setEditSpellId(null);
          }}
        />
      )}
      {modal === "spellDetail" && detailSpellId && (
        <SpellDetailModal
          spell={spells.find((s) => s.id === detailSpellId)}
          globals={globals}
          levels={levels}
          pact={pact}
          castSpell={castSpell}
          onEdit={() => openEditSpell(detailSpellId)}
          onDelete={() => deleteSpell(detailSpellId)}
          onClose={() => {
            setModal(null);
            setDetailSpellId(null);
          }}
        />
      )}

      {/* Flash toast */}
      {flash && (
        <div
          className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-2.5 rounded font-['Cinzel',serif] text-[0.78rem] tracking-widest z-300 whitespace-nowrap"
          style={{
            background: "var(--surface)",
            border: "1px solid " + flash.color,
            color: flash.color,
            boxShadow: "0 0 20px " + flash.color + "44",
            animation: "flash-in 0.2s ease-out",
          }}
        >
          {flash.msg}
        </div>
      )}

      {/* Cast result overlay */}
      {castResult && (
        <CastResultOverlay
          result={castResult}
          onDismiss={() => setCastResult(null)}
        />
      )}
    </div>
  );
}
