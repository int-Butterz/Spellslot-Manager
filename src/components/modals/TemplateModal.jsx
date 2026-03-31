import { useState } from "react";
import Modal from "../ui/Modal";
import { GhostBtn, ModalFooter } from "./AddLevelModal";
import { FULL_CASTER, HALF_CASTER, WARLOCK_TPL } from "../../constants";

const TYPES = [
  {
    id: "full",
    label: "Full Caster",
    sub: "Wizard, Cleric, Druid, Bard, Sorcerer",
  },
  { id: "half", label: "Half Caster", sub: "Paladin, Ranger" },
  { id: "warlock", label: "Warlock", sub: "Pact Magic slots" },
];

// ─── Template Modal ───────────────────────────────────────────────────────────
export default function TemplateModal({ onApply, onClose }) {
  const [type, setType] = useState("full");
  const [classLvl, setClassLvl] = useState(5);

  const getSlots = () => {
    const idx = classLvl - 1;
    if (type === "full") return { type: "full", slots: FULL_CASTER[idx] };
    if (type === "half") return { type: "half", slots: HALF_CASTER[idx] };
    if (type === "warlock")
      return {
        type: "warlock",
        slots: WARLOCK_TPL[idx][0],
        slotLevel: WARLOCK_TPL[idx][1],
      };
  };

  const data = getSlots();

  return (
    <Modal
      title="📋 Load Class Template"
      onClose={onClose}
      accentColor="var(--warn)"
    >
      <p
        className="text-[0.88rem] italic mb-5"
        style={{ color: "var(--text-dim)" }}
      >
        Auto-fills spell slots based on class and level. Replaces current slot
        rows.
      </p>

      <FSect>Spellcaster Type</FSect>
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        {TYPES.map((t) => (
          <div
            key={t.id}
            className="flex items-start gap-2 rounded-md px-3 py-2.5 cursor-pointer transition-all duration-200"
            style={{
              background: "var(--bg2)",
              border:
                type === t.id
                  ? "1px solid var(--warn)"
                  : "1px solid var(--border)",
              backgroundColor: type === t.id ? "var(--warn)11" : "var(--bg2)",
            }}
            onClick={() => setType(t.id)}
          >
            <div>
              <div
                className="font-['Cinzel',serif] text-[0.78rem] tracking-widest"
                style={{ color: "var(--text)" }}
              >
                {t.label}
              </div>
              <div
                className="text-[0.72rem] mt-0.5"
                style={{ color: "var(--text-faint)" }}
              >
                {t.sub}
              </div>
            </div>
          </div>
        ))}
      </div>

      <FSect>Class Level</FSect>
      <div className="grid grid-cols-10 gap-1.5 mb-3">
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            className="font-['Cinzel',serif] text-[0.72rem] py-1.5 rounded border cursor-pointer text-center transition-all duration-150"
            style={{
              border:
                classLvl === n
                  ? "1px solid var(--warn)"
                  : "1px solid var(--border)",
              background: classLvl === n ? "var(--warn)22" : "var(--bg2)",
              color: classLvl === n ? "var(--warn)" : "var(--text-dim)",
              fontWeight: classLvl === n ? 700 : 400,
              opacity: type === "half" && n === 1 ? 0.35 : 1,
            }}
            onClick={() => setClassLvl(n)}
          >
            {n}
          </button>
        ))}
      </div>

      <FSect>Preview</FSect>
      <div className="flex flex-wrap gap-1.5 min-h-8 mb-2 items-center">
        {data.type === "warlock" ? (
          <>
            <PreviewBadge>
              {data.slots} Pact Slot{data.slots > 1 ? "s" : ""}
            </PreviewBadge>
            <PreviewBadge>Level {data.slotLevel}</PreviewBadge>
          </>
        ) : data.slots.some((s) => s > 0) ? (
          data.slots.map((c, i) =>
            c > 0 ? (
              <span
                key={i}
                className="text-[0.75rem] px-2 py-0.5 rounded border"
                style={{
                  border: "1px solid var(--border)",
                  color: "var(--text-dim)",
                  background: "var(--bg2)",
                }}
              >
                <strong style={{ color: "var(--text)" }}>L{i + 1}</strong> ×{c}
              </span>
            ) : null,
          )
        ) : (
          <span
            className="italic text-[0.85rem]"
            style={{ color: "var(--text-faint)" }}
          >
            No slots at this level.
          </span>
        )}
      </div>

      <ModalFooter>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <button
          className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
          style={{
            border: "1px solid var(--warn)",
            color: "var(--warn)",
            background: "var(--warn)11",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "var(--warn)22")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "var(--warn)11")
          }
          onClick={() => onApply(type, classLvl)}
        >
          Apply Template
        </button>
      </ModalFooter>
    </Modal>
  );
}

function FSect({ children }) {
  return (
    <div
      className="font-['Cinzel',serif] text-[0.68rem] tracking-[0.12em] uppercase mt-4 mb-2.5 pb-1.5"
      style={{
        color: "var(--text-dim)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      {children}
    </div>
  );
}

function PreviewBadge({ children }) {
  return (
    <span
      className="text-[0.75rem] px-2 py-0.5 rounded border"
      style={{
        border: "1px solid var(--pact)",
        color: "var(--pact)",
        background: "var(--pact-dim)",
      }}
    >
      {children}
    </span>
  );
}
