// ─── Standalone Pact Card ─────────────────────────────────────────────────────
export default function PactCard({
  pact,
  setPact,
  togglePactSlot,
  toggleArcanum,
  linkArcanum,
  openPactSettings,
  openSpellDetail,
  spells,
  globals,
}) {
  const pAvail = pact.slots - pact.used;

  return (
    <div
      className="rounded-xl mb-3.5 overflow-hidden"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--pact-dim)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center px-5 py-3 gap-4"
        style={{
          background: "var(--bg3)",
          borderBottom: "1px solid var(--pact-dim)",
        }}
      >
        <span
          className="font-['Cinzel',serif] text-[0.65rem] font-bold tracking-[0.15em] uppercase px-3 py-1 rounded border whitespace-nowrap text-center"
          style={{
            minWidth: 80,
            border: "1px solid var(--pact)",
            background: "var(--pact-dim)",
            color: "var(--pact)",
          }}
        >
          Pact Slot
        </span>
        <span
          className="font-['Cinzel',serif] text-[0.9rem] font-semibold flex-1"
          style={{ color: "var(--text)" }}
        >
          Pact Magic
        </span>
        <span
          className="text-[0.82rem]"
          style={{ color: "var(--pact)", opacity: 0.85 }}
        >
          {pAvail}/{pact.slots} · Lv {pact.slotLevel} · ☽ Short Rest
        </span>
        <div className="flex gap-1.5">
          <IconBtn
            pact
            onClick={() =>
              setPact((p) => ({
                ...p,
                slots: Math.max(1, Math.min(10, p.slots + 1)),
                used: Math.min(p.used, p.slots + 1),
              }))
            }
            title="Add pact slot"
          >
            +
          </IconBtn>
          <IconBtn
            pact
            onClick={() =>
              setPact((p) => ({
                ...p,
                slots: Math.max(1, p.slots - 1),
                used: Math.min(p.used, p.slots - 1),
              }))
            }
            title="Remove pact slot"
          >
            −
          </IconBtn>
          <IconBtn pact onClick={openPactSettings} title="Configure pact">
            ⚙
          </IconBtn>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pt-3 pb-4">
        <div className="flex flex-wrap gap-2 mb-1.5">
          {Array.from({ length: pact.slots }, (_, i) => (
            <div
              key={i}
              className={"slot-square " + (i < pAvail ? "filled" : "")}
              onClick={() => togglePactSlot(i)}
              title={i < pAvail ? "Expend" : "Restore"}
            />
          ))}
        </div>
        <div
          className="text-[0.78rem] italic"
          style={{ color: "var(--text-faint)" }}
        >
          All slots are Level{" "}
          <span style={{ color: "var(--pact)", fontStyle: "normal" }}>
            {pact.slotLevel}
          </span>{" "}
          · Recovers on{" "}
          <span style={{ color: "var(--pact)", fontStyle: "normal" }}>
            Short Rest
          </span>{" "}
          or Long Rest
        </div>
      </div>
    </div>
  );
}

function IconBtn({ children, onClick, title, pact: isPact }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex items-center justify-center shrink-0 w-7 h-7 rounded cursor-pointer transition-all duration-150 text-base"
      style={{
        background: "none",
        border: "1px solid " + (isPact ? "var(--pact-dim)" : "var(--border)"),
        color: isPact ? "var(--pact)" : "var(--text-dim)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = isPact
          ? "var(--pact)"
          : "var(--accent)";
        e.currentTarget.style.color = isPact ? "var(--pact)" : "var(--accent)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = isPact
          ? "var(--pact-dim)"
          : "var(--border)";
        e.currentTarget.style.color = isPact
          ? "var(--pact)"
          : "var(--text-dim)";
      }}
    >
      {children}
    </button>
  );
}
