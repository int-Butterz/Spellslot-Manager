import { useState } from "react";
import Modal from "../ui/Modal";
import {
  SectionLabel,
  FormSelect,
  FormInput,
  ModalFooter,
  GhostBtn,
  AccentBtn,
} from "./AddLevelModal";
import {
  DIE_TYPES,
  SCHOOLS,
  ABILITIES,
  CAST_TIMES,
  RANGES,
  DURATIONS,
  DAMAGE_TYPES,
  UTILITY_TYPES,
  DEFAULT_CANTRIP_SCALING,
} from "../../constants";

// ─── Spell Form Modal ─────────────────────────────────────────────────────────
export default function SpellFormModal({
  spell,
  maxLevel,
  globals,
  onSave,
  onClose,
}) {
  const [name, setName] = useState(spell?.name || "");
  const [level, setLevel] = useState(spell?.level || "1");
  const [school, setSchool] = useState(spell?.school || "");

  // Casting details
  const [castTime, setCastTime] = useState(spell?.castTime || "1 action");
  const [castTimeCustom, setCastTimeCustom] = useState(
    !CAST_TIMES.includes(spell?.castTime || "1 action")
      ? spell?.castTime || ""
      : "",
  );
  const [range, setRange] = useState(
    RANGES.includes(spell?.range)
      ? spell.range
      : spell?.range
        ? "custom"
        : "Self",
  );
  const [rangeCustom, setRangeCustom] = useState(
    !RANGES.includes(spell?.range || "Self") ? spell?.range || "" : "",
  );
  const [duration, setDuration] = useState(
    DURATIONS.includes(spell?.duration)
      ? spell.duration
      : spell?.duration
        ? "custom"
        : "Instantaneous",
  );
  const [durationCustom, setDurationCustom] = useState(
    !DURATIONS.includes(spell?.duration || "Instantaneous")
      ? spell?.duration || ""
      : "",
  );

  // Components
  const parseComponents = (raw) => {
    const v = /\bV\b/.test(raw || "");
    const s = /\bS\b/.test(raw || "");
    const m = /\bM\b/.test(raw || "");
    const mat = raw ? raw.match(/M\s*\(([^)]+)\)/)?.[1] || "" : "";
    return { v, s, m, mat };
  };
  const initComp = parseComponents(spell?.components);
  const [compV, setCompV] = useState(initComp.v);
  const [compS, setCompS] = useState(initComp.s);
  const [compM, setCompM] = useState(initComp.m);
  const [compMat, setCompMat] = useState(initComp.mat);

  const buildComponents = () => {
    const parts = [];
    if (compV) parts.push("V");
    if (compS) parts.push("S");
    if (compM) parts.push(compMat ? "M (" + compMat + ")" : "M");
    return parts.join(", ");
  };

  const [attackType, setAttackType] = useState(spell?.attackType || "none");
  const [saveAbility, setSaveAbility] = useState(
    spell?.saveAbility || "Dexterity",
  );
  const [dcOverride, setDcOverride] = useState(spell?.dcOverride || "");
  const [atkType, setAtkType] = useState(
    spell?.atkType || "Ranged Spell Attack",
  );
  const [dmgDice, setDmgDice] = useState(spell?.dmgDice || []);
  const [upcastDice, setUpcastDice] = useState(spell?.upcastDice || []);
  const [multiProj, setMultiProj] = useState(spell?.multiProj || false);
  const [projBase, setProjBase] = useState(spell?.projBase || 1);
  const [projUpcast, setProjUpcast] = useState(spell?.projUpcast || false);
  const [projUpcastAbove, setProjUpcastAbove] = useState(
    spell?.projUpcastAbove || parseInt(spell?.level) || 1,
  );
  const [projUpcastEveryN, setProjUpcastEveryN] = useState(
    spell?.projUpcastEveryN || 1,
  );
  const [cantripDie, setCantripDie] = useState(spell?.cantripDie || "d10");
  const [cantripType, setCantripType] = useState(spell?.cantripType || "Fire");
  const [cantripAddMod, setCantripAddMod] = useState(
    spell?.cantripAddMod || false,
  );
  const [cantripScaling, setCantripScaling] = useState(
    spell?.cantripScaling || DEFAULT_CANTRIP_SCALING.map((t) => ({ ...t })),
  );
  const [concentration, setConc] = useState(spell?.concentration || false);
  const [ritual, setRitual] = useState(spell?.ritual || false);
  const [notes, setNotes] = useState(spell?.notes || "");

  const handleAttackTypeChange = (val) => {
    setAttackType(val);
    if (val === "none") {
      setDmgDice((d) => d.map((row) => ({ ...row, type: "None" })));
      setUpcastDice((d) => d.map((row) => ({ ...row, type: "None" })));
    }
  };

  const isUtility = attackType === "none";
  const dmgTypeOptions = isUtility ? UTILITY_TYPES : DAMAGE_TYPES;
  const dmgSectionLabel = isUtility ? "Healing Dice" : "Damage / Effect";
  const levelOptions = [
    "cantrip",
    ...Array.from({ length: maxLevel }, (_, i) => String(i + 1)),
  ];

  const addDmgRow = () =>
    setDmgDice((d) => [
      ...d,
      { count: 1, die: "d6", bonus: 0, type: isUtility ? "None" : "Fire" },
    ]);
  const addUpcastRow = () =>
    setUpcastDice((d) => [
      ...d,
      {
        count: 1,
        die: "d6",
        aboveLevel: parseInt(level) || 1,
        everyN: 1,
        type: isUtility ? "None" : "Fire",
      },
    ]);

  const resolvedCastTime = castTime === "custom" ? castTimeCustom : castTime;
  const resolvedRange = range === "custom" ? rangeCustom : range;
  const resolvedDuration = duration === "custom" ? durationCustom : duration;

  const handleSave = () => {
    if (!name.trim()) return;
    const isCant = level === "cantrip";
    onSave({
      id: spell?.id || null,
      name: name.trim(),
      level,
      school,
      castTime: resolvedCastTime,
      range: resolvedRange,
      duration: resolvedDuration,
      components: buildComponents(),
      attackType,
      saveAbility,
      dcOverride: dcOverride ? parseInt(dcOverride) : null,
      atkType,
      atkOverride: "",
      cantripDie: isCant ? cantripDie : null,
      cantripType: isCant ? cantripType : null,
      cantripAddMod: isCant ? cantripAddMod : false,
      cantripScaling: isCant ? cantripScaling : null,
      dmgDice: isCant ? [] : dmgDice,
      upcastDice: isCant ? [] : upcastDice,
      multiProj,
      projBase: isCant ? 1 : projBase,
      projUpcast: isCant ? false : projUpcast,
      projUpcastAbove: isCant ? 1 : projUpcastAbove,
      projUpcastEveryN: isCant ? 1 : projUpcastEveryN,
      concentration,
      ritual,
      prepared: true,
      notes,
    });
  };

  return (
    <Modal title={spell ? "Edit Spell" : "Add Spell"} onClose={onClose}>
      {/* Basic Info */}
      <SectionLabel style={{ marginTop: 0 }}>Basic Info</SectionLabel>
      <div className="mb-3.5">
        <label
          className="block text-[0.8rem] mb-1.5"
          style={{ color: "var(--text-dim)" }}
        >
          Spell Name *
        </label>
        <FormInput
          placeholder="e.g. Fireball"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3.5">
        <div>
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            Spell Level
          </label>
          <FormSelect value={level} onChange={(e) => setLevel(e.target.value)}>
            {levelOptions.map((o) => (
              <option key={o} value={o}>
                {o === "cantrip" ? "Cantrip" : "Level " + o}
              </option>
            ))}
          </FormSelect>
        </div>
        <div>
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            School of Magic
          </label>
          <FormSelect
            value={school}
            onChange={(e) => setSchool(e.target.value)}
          >
            <option value="">— None —</option>
            {SCHOOLS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </FormSelect>
        </div>
      </div>

      {/* Casting Details */}
      <SectionLabel>Casting Details</SectionLabel>
      <div className="grid grid-cols-2 gap-3 mb-3.5">
        <CastingField label="Casting Time">
          <FormSelect
            value={castTime}
            onChange={(e) => setCastTime(e.target.value)}
          >
            {CAST_TIMES.map((o) => (
              <option key={o}>{o}</option>
            ))}
            <option value="custom">Custom…</option>
          </FormSelect>
          {castTime === "custom" && (
            <FormInput
              style={{ marginTop: "0.4rem" }}
              placeholder="e.g. 1 reaction, which…"
              value={castTimeCustom}
              onChange={(e) => setCastTimeCustom(e.target.value)}
            />
          )}
        </CastingField>

        <CastingField label="Range">
          <FormSelect value={range} onChange={(e) => setRange(e.target.value)}>
            {RANGES.map((o) => (
              <option key={o}>{o}</option>
            ))}
            <option value="custom">Custom…</option>
          </FormSelect>
          {range === "custom" && (
            <FormInput
              style={{ marginTop: "0.4rem" }}
              placeholder="e.g. 60 ft cone"
              value={rangeCustom}
              onChange={(e) => setRangeCustom(e.target.value)}
            />
          )}
        </CastingField>

        <CastingField label="Duration">
          <FormSelect
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            {DURATIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
            <option value="custom">Custom…</option>
          </FormSelect>
          {duration === "custom" && (
            <FormInput
              style={{ marginTop: "0.4rem" }}
              placeholder="e.g. 7 days"
              value={durationCustom}
              onChange={(e) => setDurationCustom(e.target.value)}
            />
          )}
        </CastingField>

        <CastingField label="Components">
          <div
            className="flex gap-3 flex-wrap"
            style={{ marginBottom: compM ? "0.4rem" : 0 }}
          >
            {[
              ["V", compV, setCompV],
              ["S", compS, setCompS],
              ["M", compM, setCompM],
            ].map(([lbl, val, setter]) => (
              <label
                key={lbl}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={val}
                  onChange={(e) => setter(e.target.checked)}
                  style={{
                    width: 14,
                    height: 14,
                    accentColor: "var(--accent)",
                  }}
                />
                <span
                  className="text-[0.92rem] font-semibold"
                  style={{ color: "var(--text)" }}
                >
                  {lbl}
                </span>
              </label>
            ))}
          </div>
          {compM && (
            <FormInput
              placeholder="Material component (e.g. bat guano)"
              value={compMat}
              onChange={(e) => setCompMat(e.target.value)}
            />
          )}
        </CastingField>
      </div>

      {/* Attack / Save */}
      <SectionLabel>Attack / Save</SectionLabel>
      <div className="mb-3.5">
        <label
          className="block text-[0.8rem] mb-1.5"
          style={{ color: "var(--text-dim)" }}
        >
          Type
        </label>
        <FormSelect
          value={attackType}
          onChange={(e) => handleAttackTypeChange(e.target.value)}
        >
          <option value="none">None (Utility / Healing)</option>
          <option value="save">Saving Throw</option>
          <option value="attack">Attack Roll</option>
        </FormSelect>
      </div>

      {attackType === "save" && (
        <div className="grid grid-cols-2 gap-3 mb-3.5">
          <div>
            <label
              className="block text-[0.8rem] mb-1.5"
              style={{ color: "var(--text-dim)" }}
            >
              Save Ability
            </label>
            <FormSelect
              value={saveAbility}
              onChange={(e) => setSaveAbility(e.target.value)}
            >
              {ABILITIES.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </FormSelect>
          </div>
          <div>
            <label
              className="block text-[0.8rem] mb-1.5"
              style={{ color: "var(--text-dim)" }}
            >
              DC Override{" "}
              <span className="text-[0.72rem] opacity-60">(blank = auto)</span>
            </label>
            <FormInput
              type="number"
              placeholder="e.g. 16"
              value={dcOverride}
              onChange={(e) => setDcOverride(e.target.value)}
              min={1}
              max={30}
            />
          </div>
        </div>
      )}

      {attackType === "attack" && (
        <div className="mb-3.5">
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            Attack Type
          </label>
          <FormSelect
            value={atkType}
            onChange={(e) => setAtkType(e.target.value)}
          >
            <option>Melee Spell Attack</option>
            <option>Ranged Spell Attack</option>
          </FormSelect>
        </div>
      )}

      {/* Damage & Scaling */}
      <SectionLabel>Damage &amp; Scaling</SectionLabel>

      {level === "cantrip" ? (
        <CantripSection
          cantripDie={cantripDie}
          setCantripDie={setCantripDie}
          cantripType={cantripType}
          setCantripType={setCantripType}
          cantripAddMod={cantripAddMod}
          setCantripAddMod={setCantripAddMod}
          cantripScaling={cantripScaling}
          setCantripScaling={setCantripScaling}
          multiProj={multiProj}
          setMultiProj={setMultiProj}
          isUtility={isUtility}
          dmgTypeOptions={dmgTypeOptions}
        />
      ) : (
        <LeveledSection
          dmgDice={dmgDice}
          setDmgDice={setDmgDice}
          upcastDice={upcastDice}
          setUpcastDice={setUpcastDice}
          multiProj={multiProj}
          setMultiProj={setMultiProj}
          projBase={projBase}
          setProjBase={setProjBase}
          projUpcast={projUpcast}
          setProjUpcast={setProjUpcast}
          projUpcastAbove={projUpcastAbove}
          setProjUpcastAbove={setProjUpcastAbove}
          projUpcastEveryN={projUpcastEveryN}
          setProjUpcastEveryN={setProjUpcastEveryN}
          isUtility={isUtility}
          dmgTypeOptions={dmgTypeOptions}
          dmgSectionLabel={dmgSectionLabel}
          addDmgRow={addDmgRow}
          addUpcastRow={addUpcastRow}
          level={level}
        />
      )}

      {/* Flags */}
      <SectionLabel>Flags &amp; Notes</SectionLabel>
      <div className="flex flex-wrap gap-4 mb-3.5">
        {[
          ["sConc", "Concentration", concentration, setConc],
          ["sRitual", "Ritual", ritual, setRitual],
        ].map(([id, label, val, setter]) => (
          <label key={id} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={val}
              onChange={(e) => setter(e.target.checked)}
              style={{ width: 15, height: 15, accentColor: "var(--accent)" }}
            />
            <span className="text-[0.88rem]" style={{ color: "var(--text)" }}>
              {label}
            </span>
          </label>
        ))}
      </div>
      <div>
        <label
          className="block text-[0.8rem] mb-1.5"
          style={{ color: "var(--text-dim)" }}
        >
          Notes / Description
        </label>
        <textarea
          className="w-full rounded px-3 py-2 font-['Crimson_Pro',serif] text-[0.95rem] transition-colors duration-200"
          style={{
            minHeight: 72,
            resize: "vertical",
            background: "var(--bg2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          placeholder="Full effect, special rules, roleplay notes…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />
      </div>

      <ModalFooter>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <AccentBtn onClick={handleSave} disabled={!name.trim()}>
          Save Spell
        </AccentBtn>
      </ModalFooter>
    </Modal>
  );
}

// ─── Sub-sections ─────────────────────────────────────────────────────────────
function CantripSection({
  cantripDie,
  setCantripDie,
  cantripType,
  setCantripType,
  cantripAddMod,
  setCantripAddMod,
  cantripScaling,
  setCantripScaling,
  multiProj,
  setMultiProj,
  isUtility,
  dmgTypeOptions,
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            Die Type
          </label>
          <FormSelect
            value={cantripDie}
            onChange={(e) => setCantripDie(e.target.value)}
          >
            {DIE_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </FormSelect>
        </div>
        <div>
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            Damage Type
          </label>
          <FormSelect
            value={cantripType}
            onChange={(e) => setCantripType(e.target.value)}
          >
            {dmgTypeOptions.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </FormSelect>
        </div>
      </div>
      <div className="flex gap-6 flex-wrap mb-3.5">
        <CheckLabel
          label="Add spellcasting modifier"
          checked={cantripAddMod}
          onChange={(e) => setCantripAddMod(e.target.checked)}
        />
        <CheckLabel
          label="Multiple projectiles (e.g. Eldritch Blast)"
          checked={multiProj}
          onChange={(e) => setMultiProj(e.target.checked)}
        />
      </div>
      <div
        className="text-[0.78rem] mb-1.5"
        style={{ color: "var(--text-dim)" }}
      >
        {multiProj
          ? "Projectile count at each character level tier:"
          : "Dice count at each character level tier:"}
      </div>
      <div className="grid grid-cols-4 gap-2 mb-1.5">
        {cantripScaling.map((tier, i) => (
          <div
            key={i}
            className="rounded-md px-2.5 py-2"
            style={{
              background: "var(--bg2)",
              border: "1px solid var(--border)",
            }}
          >
            <div
              className="font-['Cinzel',serif] text-[0.68rem] tracking-widest mb-1.5"
              style={{ color: "var(--text-faint)" }}
            >
              Lv {tier.threshold}+
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                className="w-full rounded text-center px-1 py-1 font-['Crimson_Pro',serif]"
                style={{
                  background: "var(--bg3)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                }}
                min={1}
                max={20}
                value={tier.count}
                onChange={(e) =>
                  setCantripScaling((arr) =>
                    arr.map((t, j) =>
                      j === i
                        ? { ...t, count: parseInt(e.target.value) || 1 }
                        : t,
                    ),
                  )
                }
              />
              <span
                className="text-[0.78rem] shrink-0"
                style={{ color: "var(--text-dim)" }}
              >
                {multiProj ? "×" : cantripDie}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div
        className="text-[0.75rem] italic mb-3.5"
        style={{ color: "var(--text-faint)" }}
      >
        Standard D&amp;D: 1 at Lv 1, 2 at Lv 5, 3 at Lv 11, 4 at Lv 17.
      </div>
    </>
  );
}

function LeveledSection({
  dmgDice,
  setDmgDice,
  upcastDice,
  setUpcastDice,
  multiProj,
  setMultiProj,
  projBase,
  setProjBase,
  projUpcast,
  setProjUpcast,
  projUpcastAbove,
  setProjUpcastAbove,
  projUpcastEveryN,
  setProjUpcastEveryN,
  isUtility,
  dmgTypeOptions,
  dmgSectionLabel,
  addDmgRow,
  addUpcastRow,
}) {
  return (
    <>
      <CheckLabel
        label="Multiple projectiles (Scorching Ray, Magic Missile…)"
        checked={multiProj}
        onChange={(e) => setMultiProj(e.target.checked)}
        style={{ marginBottom: "0.65rem" }}
      />

      {multiProj && (
        <div
          className="rounded-md px-3.5 py-2.5 mb-3"
          style={{
            background: "var(--bg2)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <label
              className="text-[0.8rem]"
              style={{ color: "var(--text-dim)", whiteSpace: "nowrap" }}
            >
              Base projectiles:
            </label>
            <DiceInput
              value={projBase}
              onChange={(e) => setProjBase(parseInt(e.target.value) || 1)}
              min={1}
              max={20}
            />
            <span
              className="text-[0.78rem] italic"
              style={{ color: "var(--text-faint)" }}
            >
              each rolls damage independently
            </span>
          </div>
          <CheckLabel
            label="Gain extra projectiles when upcast"
            checked={projUpcast}
            onChange={(e) => setProjUpcast(e.target.checked)}
            style={{ marginBottom: "0.4rem" }}
          />
          {projUpcast && (
            <div className="flex items-center gap-2 flex-wrap pl-5">
              <span
                className="dice-label"
                style={{ color: "var(--text-dim)", fontSize: "0.85rem" }}
              >
                +1 every
              </span>
              <DiceInput
                value={projUpcastEveryN}
                onChange={(e) =>
                  setProjUpcastEveryN(parseInt(e.target.value) || 1)
                }
                min={1}
                max={9}
                style={{ width: 48 }}
              />
              <span
                className="text-[0.85rem] whitespace-nowrap"
                style={{ color: "var(--text-dim)" }}
              >
                lvl(s) above
              </span>
              <DiceInput
                value={projUpcastAbove}
                onChange={(e) =>
                  setProjUpcastAbove(parseInt(e.target.value) || 1)
                }
                min={1}
                max={9}
                style={{ width: 48 }}
              />
            </div>
          )}
        </div>
      )}

      <div
        className="text-[0.78rem] mb-1.5"
        style={{ color: "var(--text-dim)" }}
      >
        {multiProj ? "Damage per projectile:" : dmgSectionLabel + ":"}
      </div>
      {dmgDice.map((d, i) => (
        <DiceRow key={i}>
          <DiceInput
            value={d.count}
            min={1}
            max={99}
            onChange={(e) =>
              setDmgDice((arr) =>
                arr.map((x, j) =>
                  j === i ? { ...x, count: parseInt(e.target.value) || 1 } : x,
                ),
              )
            }
          />
          <span className="text-[0.85rem]" style={{ color: "var(--text-dim)" }}>
            ×
          </span>
          <DiceSelect
            value={d.die}
            onChange={(e) =>
              setDmgDice((arr) =>
                arr.map((x, j) =>
                  j === i ? { ...x, die: e.target.value } : x,
                ),
              )
            }
          >
            {DIE_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </DiceSelect>
          <CheckLabel
            label="+mod"
            checked={!!d.addMod}
            onChange={(e) =>
              setDmgDice((arr) =>
                arr.map((x, j) =>
                  j === i ? { ...x, addMod: e.target.checked } : x,
                ),
              )
            }
            small
          />
          <DiceSelect
            style={{ flex: 1, minWidth: 80 }}
            value={d.type || dmgTypeOptions[0]}
            onChange={(e) =>
              setDmgDice((arr) =>
                arr.map((x, j) =>
                  j === i ? { ...x, type: e.target.value } : x,
                ),
              )
            }
          >
            {dmgTypeOptions.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </DiceSelect>
          <DelBtn
            onClick={() => setDmgDice((arr) => arr.filter((_, j) => j !== i))}
          />
        </DiceRow>
      ))}
      <SmallBtn onClick={addDmgRow} style={{ marginBottom: "0.75rem" }}>
        + Add {isUtility ? "Healing" : "Damage"}
      </SmallBtn>

      {(!multiProj || !projUpcast) && (
        <>
          <div
            className="text-[0.78rem] mb-1.5 mt-1"
            style={{ color: "var(--text-dim)" }}
          >
            {multiProj
              ? "Extra dice per projectile when upcast:"
              : "Extra dice when upcast:"}
            <span
              className="text-[0.72rem] ml-1.5"
              style={{ color: "var(--text-faint)" }}
            >
              (set "every N" to 1 for normal, 2 for every two levels, etc.)
            </span>
          </div>
          {upcastDice.map((u, i) => (
            <DiceRow key={i}>
              <span
                className="text-[0.85rem]"
                style={{ color: "var(--text-dim)" }}
              >
                +
              </span>
              <DiceInput
                value={u.count}
                min={1}
                max={99}
                onChange={(e) =>
                  setUpcastDice((arr) =>
                    arr.map((x, j) =>
                      j === i
                        ? { ...x, count: parseInt(e.target.value) || 1 }
                        : x,
                    ),
                  )
                }
              />
              <span
                className="text-[0.85rem]"
                style={{ color: "var(--text-dim)" }}
              >
                ×
              </span>
              <DiceSelect
                value={u.die}
                onChange={(e) =>
                  setUpcastDice((arr) =>
                    arr.map((x, j) =>
                      j === i ? { ...x, die: e.target.value } : x,
                    ),
                  )
                }
              >
                {DIE_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </DiceSelect>
              <span
                className="text-[0.85rem] whitespace-nowrap"
                style={{ color: "var(--text-dim)" }}
              >
                every
              </span>
              <DiceInput
                value={u.everyN || 1}
                min={1}
                max={9}
                style={{ width: 44 }}
                onChange={(e) =>
                  setUpcastDice((arr) =>
                    arr.map((x, j) =>
                      j === i
                        ? { ...x, everyN: parseInt(e.target.value) || 1 }
                        : x,
                    ),
                  )
                }
              />
              <span
                className="text-[0.85rem] whitespace-nowrap"
                style={{ color: "var(--text-dim)" }}
              >
                lvl(s) above
              </span>
              <DiceInput
                value={u.aboveLevel}
                min={0}
                max={9}
                style={{ width: 44 }}
                onChange={(e) =>
                  setUpcastDice((arr) =>
                    arr.map((x, j) =>
                      j === i
                        ? { ...x, aboveLevel: parseInt(e.target.value) || 1 }
                        : x,
                    ),
                  )
                }
              />
              <DiceSelect
                style={{ flex: 1, minWidth: 80 }}
                value={u.type || dmgTypeOptions[0]}
                onChange={(e) =>
                  setUpcastDice((arr) =>
                    arr.map((x, j) =>
                      j === i ? { ...x, type: e.target.value } : x,
                    ),
                  )
                }
              >
                {dmgTypeOptions.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </DiceSelect>
              <DelBtn
                onClick={() =>
                  setUpcastDice((arr) => arr.filter((_, j) => j !== i))
                }
              />
            </DiceRow>
          ))}
          <SmallBtn onClick={addUpcastRow} style={{ marginBottom: "0.85rem" }}>
            + Add Upcast Bonus
          </SmallBtn>
        </>
      )}
    </>
  );
}

// ─── Tiny primitives ──────────────────────────────────────────────────────────
function CastingField({ label, children }) {
  return (
    <div>
      <label
        className="block text-[0.8rem] mb-1.5"
        style={{ color: "var(--text-dim)" }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function CheckLabel({ label, checked, onChange, small, style }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer" style={style}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        style={{
          width: small ? 13 : 13,
          height: small ? 13 : 13,
          accentColor: "var(--accent)",
        }}
      />
      <span
        className={small ? "text-[0.75rem]" : "text-[0.85rem]"}
        style={{ color: "var(--text)", whiteSpace: "nowrap" }}
      >
        {label}
      </span>
    </label>
  );
}

function DiceRow({ children }) {
  return (
    <div className="flex items-center gap-1.5 mb-2 flex-wrap">{children}</div>
  );
}

function DiceInput({ style, ...props }) {
  return (
    <input
      type="number"
      className="rounded text-center px-1.5 py-2 font-['Crimson_Pro',serif] text-[0.95rem]"
      style={{
        width: 58,
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        color: "var(--text)",
        ...style,
      }}
      {...props}
    />
  );
}

function DiceSelect({ children, style, ...props }) {
  return (
    <select
      className="rounded px-1.5 py-2 font-['Crimson_Pro',serif] text-[0.9rem] cursor-pointer"
      style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        color: "var(--text)",
        ...style,
      }}
      {...props}
    >
      {children}
    </select>
  );
}

function DelBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center w-7 h-7 rounded cursor-pointer transition-all duration-150 text-base shrink-0"
      style={{
        background: "none",
        border: "1px solid var(--border)",
        color: "var(--text-dim)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--danger)";
        e.currentTarget.style.color = "var(--danger)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color = "var(--text-dim)";
      }}
    >
      ✕
    </button>
  );
}

function SmallBtn({ children, onClick, style }) {
  return (
    <button
      onClick={onClick}
      className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
      style={{
        border: "1px solid var(--border)",
        background: "var(--surface)",
        color: "var(--text-dim)",
        fontSize: "0.68rem",
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--accent)";
        e.currentTarget.style.color = "var(--accent)";
        e.currentTarget.style.background = "var(--accent-dim)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color = "var(--text-dim)";
        e.currentTarget.style.background = "var(--surface)";
      }}
    >
      {children}
    </button>
  );
}
