import { useState } from "react";
import Modal from "../ui/Modal";

// ─── Add Level Modal ──────────────────────────────────────────────────────────
export default function AddLevelModal({
  maxLevel,
  existingIds,
  onAdd,
  onClose,
  showFlash,
}) {
  const [id, setId] = useState("1");
  const [count, setCount] = useState(4);

  const options = [
    "cantrip",
    ...Array.from({ length: maxLevel }, (_, i) => String(i + 1)),
  ];

  return (
    <Modal title="Add Spell Level" onClose={onClose}>
      <div className="mb-3.5">
        <SectionLabel>Spell Level</SectionLabel>
        <FormSelect value={id} onChange={(e) => setId(e.target.value)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o === "cantrip" ? "Cantrip" : "Level " + o}
            </option>
          ))}
        </FormSelect>
      </div>

      {id !== "cantrip" && (
        <div className="mb-3.5">
          <SectionLabel>Number of Slots</SectionLabel>
          <FormInput
            type="number"
            value={count}
            min={1}
            max={20}
            onChange={(e) => setCount(parseInt(e.target.value) || 1)}
          />
        </div>
      )}

      <ModalFooter>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <AccentBtn
          onClick={() => {
            if (existingIds.includes(id)) {
              showFlash("Level already exists!", "var(--danger)");
              onClose();
              return;
            }
            onAdd(id, count);
          }}
        >
          Add
        </AccentBtn>
      </ModalFooter>
    </Modal>
  );
}

// ─── Shared form primitives (used across modals in this folder) ───────────────
export function SectionLabel({ children, style }) {
  return (
    <div
      className="font-['Cinzel',serif] text-[0.68rem] tracking-[0.12em] uppercase mt-4 mb-2.5 pb-1.5"
      style={{
        color: "var(--text-dim)",
        borderBottom: "1px solid var(--border)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function FormInput({ style, ...props }) {
  return (
    <input
      className="w-full rounded px-3 py-2 font-['Crimson_Pro',serif] text-[0.95rem] transition-colors duration-200"
      style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        color: "var(--text)",
        ...style,
      }}
      onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
      onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
      {...props}
    />
  );
}

export function FormSelect({ children, style, ...props }) {
  return (
    <select
      className="w-full rounded px-3 py-2 font-['Crimson_Pro',serif] text-[0.95rem] cursor-pointer transition-colors duration-200"
      style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        color: "var(--text)",
        ...style,
      }}
      onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
      onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
      {...props}
    >
      {children}
    </select>
  );
}

export function ModalFooter({ children }) {
  return <div className="flex gap-2.5 justify-end mt-6">{children}</div>;
}

export function GhostBtn({ children, onClick, style }) {
  return (
    <button
      onClick={onClick}
      className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
      style={{
        border: "1px solid var(--border)",
        background: "var(--surface)",
        color: "var(--text-dim)",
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

export function AccentBtn({ children, onClick, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        border: "1px solid var(--accent)",
        color: "var(--accent)",
        background: "var(--accent-dim)",
        ...style,
      }}
      onMouseEnter={(e) =>
        !disabled &&
        ((e.currentTarget.style.background = "var(--accent)"),
        (e.currentTarget.style.color = "white"),
        (e.currentTarget.style.boxShadow = "0 0 16px var(--accent-glow)"))
      }
      onMouseLeave={(e) => (
        (e.currentTarget.style.background = "var(--accent-dim)"),
        (e.currentTarget.style.color = "var(--accent)"),
        (e.currentTarget.style.boxShadow = "none")
      )}
    >
      {children}
    </button>
  );
}
