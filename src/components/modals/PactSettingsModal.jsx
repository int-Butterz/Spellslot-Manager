import { useState } from "react";
import Modal from "../ui/Modal";
import {
  FormSelect,
  SectionLabel,
  ModalFooter,
  GhostBtn,
} from "./AddLevelModal";

// ─── Pact Settings Modal ──────────────────────────────────────────────────────
export default function PactSettingsModal({
  pact,
  setPact,
  onClose,
  showFlash,
}) {
  const [slots, setSlots] = useState(pact.slots);
  const [slotLevel, setSlotLevel] = useState(pact.slotLevel);

  const handleSave = () => {
    setPact((p) => ({ ...p, slots, slotLevel, used: Math.min(p.used, slots) }));
    showFlash("Pact Magic updated!", "var(--pact)");
    onClose();
  };

  return (
    <Modal
      title="🔮 Configure Pact Magic"
      onClose={onClose}
      accentColor="var(--pact)"
    >
      <SectionLabel style={{ marginTop: 0 }}>Pact Slots</SectionLabel>

      <div className="grid grid-cols-2 gap-3 mb-3.5">
        <div>
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            Number of Pact Slots
          </label>
          <FormSelect
            value={slots}
            onChange={(e) => setSlots(parseInt(e.target.value))}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} slot{n > 1 ? "s" : ""}
              </option>
            ))}
          </FormSelect>
        </div>
        <div>
          <label
            className="block text-[0.8rem] mb-1.5"
            style={{ color: "var(--text-dim)" }}
          >
            Pact Slot Level{" "}
            <span className="text-[0.7rem] opacity-60">(max 5)</span>
          </label>
          <FormSelect
            value={slotLevel}
            onChange={(e) => setSlotLevel(parseInt(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                Level {n}
              </option>
            ))}
          </FormSelect>
        </div>
      </div>

      <SectionLabel>Mystic Arcanum</SectionLabel>
      <div
        className="rounded-md px-3.5 py-3"
        style={{ background: "var(--bg2)", border: "1px solid var(--border)" }}
      >
        {pact.arcana.length === 0 ? (
          <p
            className="text-[0.85rem] italic m-0"
            style={{ color: "var(--text-faint)" }}
          >
            No arcana unlocked yet. Load a Warlock template at level 11+ to
            auto-populate your Mystic Arcanum slots. Each arcanum can then be
            edited individually on the Spell Slots tab.
          </p>
        ) : (
          <>
            <p
              className="text-[0.85rem] mb-2.5"
              style={{ color: "var(--text-dim)" }}
            >
              {pact.arcana.length} arcanum slot
              {pact.arcana.length > 1 ? "s" : ""} unlocked · click ✎ on any card
              to configure
            </p>
            {pact.arcana.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-2 py-1.5"
                style={{ borderBottom: "1px solid var(--border)" }}
              >
                <span
                  className="font-['Cinzel',serif] text-[0.6rem] px-1.5 py-0.5 rounded border"
                  style={{
                    borderColor: "var(--arcanum)",
                    color: "var(--arcanum)",
                    background: "var(--arcanum-dim)",
                  }}
                >
                  {a.level}th
                </span>
                <span
                  className="text-[0.88rem] flex-1"
                  style={{
                    color: a.name ? "var(--text)" : "var(--text-faint)",
                    fontStyle: a.name ? "normal" : "italic",
                  }}
                >
                  {a.name || "Unnamed"}
                </span>
                <span
                  className="text-[0.72rem]"
                  style={{ color: a.used ? "var(--danger)" : "var(--success)" }}
                >
                  {a.used ? "Expended" : "Available"}
                </span>
              </div>
            ))}
          </>
        )}
      </div>

      <ModalFooter>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <button
          className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
          style={{
            border: "1px solid var(--pact)",
            color: "var(--pact)",
            background: "var(--pact-dim)",
          }}
          onMouseEnter={(e) => (
            (e.currentTarget.style.background = "var(--pact)"),
            (e.currentTarget.style.color = "white")
          )}
          onMouseLeave={(e) => (
            (e.currentTarget.style.background = "var(--pact-dim)"),
            (e.currentTarget.style.color = "var(--pact)")
          )}
          onClick={handleSave}
        >
          Save
        </button>
      </ModalFooter>
    </Modal>
  );
}
