// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  ["slots", "Spell Slots"],
  ["spells", "Spellbook"],
  ["settings", "Settings"],
];

export default function Tabs({ tab, setTab }) {
  return (
    <div
      className="flex mb-6"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      {TABS.map(([id, label]) => (
        <button
          key={id}
          onClick={() => setTab(id)}
          className="font-['Cinzel',serif] text-[0.75rem] tracking-widest uppercase px-5 py-2.5 border-none cursor-pointer transition-all duration-200"
          style={{
            background: "none",
            color: tab === id ? "var(--accent)" : "var(--text-dim)",
            borderBottom:
              tab === id ? "2px solid var(--accent)" : "2px solid transparent",
            marginBottom: -1,
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
