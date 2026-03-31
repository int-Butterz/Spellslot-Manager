// ─── Header ───────────────────────────────────────────────────────────────────
export default function Header({ charName, onBack }) {
  return (
    <div
      className="relative flex items-center gap-4 mb-8 pb-6"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <button
        onClick={onBack}
        className="font-['Cinzel',serif] text-[0.65rem] tracking-widest uppercase shrink-0 rounded px-3 py-1.5 transition-all duration-200 cursor-pointer"
        style={{
          background: "none",
          border: "1px solid var(--border)",
          color: "var(--text-dim)",
        }}
        onMouseEnter={(e) => {
          e.target.style.borderColor = "var(--slot)";
          e.target.style.color = "var(--slot)";
        }}
        onMouseLeave={(e) => {
          e.target.style.borderColor = "var(--border)";
          e.target.style.color = "var(--text-dim)";
        }}
      >
        ← Characters
      </button>

      <div className="flex-1 text-center">
        <div
          className="absolute -bottom-px left-1/2 -translate-x-1/2 h-0.5"
          style={{
            width: 120,
            background:
              "linear-gradient(90deg,transparent,var(--accent),transparent)",
          }}
        />
        <h1
          className="font-['Cinzel',serif] font-black tracking-widest uppercase text-[clamp(1.2rem,3vw,1.8rem)]"
          style={{
            background:
              "linear-gradient(135deg,var(--text),var(--accent),var(--slot))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          {charName}
        </h1>
      </div>

      {/* spacer to balance the back button */}
      <div className="shrink-0" style={{ width: 90 }} />
    </div>
  );
}
