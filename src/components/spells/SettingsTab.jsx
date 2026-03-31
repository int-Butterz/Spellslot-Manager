// ─── Settings Tab ─────────────────────────────────────────────────────────────
export default function SettingsTab({
  globals,
  setGlobals,
  toggleHighMagic,
  clearAll,
  clearSpells,
}) {
  const darkMode = globals.darkMode !== false;

  return (
    <div>
      {/* Danger zone */}
      <div className="flex justify-end gap-2.5 mb-6 flex-wrap">
        <DangerBtn onClick={clearAll}>🗑 Clear Character Data</DangerBtn>
        <DangerBtn onClick={clearSpells}>🗑 Clear Shared Spellbook</DangerBtn>
      </div>

      {/* Appearance */}
      <Section title="Appearance">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div
              className="text-[0.95rem] mb-0.5"
              style={{ color: "var(--text)" }}
            >
              {darkMode ? "🌙 Dark Mode" : "☀️ Light Mode"}
            </div>
            <div
              className="text-[0.8rem] italic"
              style={{ color: "var(--text-faint)" }}
            >
              Toggle between dark and light theme
            </div>
          </div>
          <div
            className={"toggle-track " + (darkMode ? "on" : "")}
            onClick={() => setGlobals((g) => ({ ...g, darkMode: !darkMode }))}
          >
            <div className="toggle-thumb" />
          </div>
        </div>
      </Section>

      {/* Stats */}
      <Section title="Global Spellcasting Stats">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Character Level">
            <NumInput
              value={globals.charLevel || 1}
              min={1}
              max={20}
              onChange={(v) =>
                setGlobals((g) => ({
                  ...g,
                  charLevel: Math.min(20, Math.max(1, v)),
                }))
              }
            />
          </Field>
          <Field label="Spellcasting Modifier">
            <NumInput
              value={globals.mod}
              min={-5}
              max={10}
              onChange={(v) => setGlobals((g) => ({ ...g, mod: v }))}
            />
          </Field>
          <Field label="Proficiency Bonus">
            <NumInput
              value={globals.prof}
              min={2}
              max={9}
              onChange={(v) => setGlobals((g) => ({ ...g, prof: v }))}
            />
          </Field>
        </div>
        <p
          className="text-[0.82rem] italic mt-2.5"
          style={{ color: "var(--text-faint)" }}
        >
          Cantrip scaling uses Character Level · Spell Save DC = 8 + Proficiency
          + Modifier · Attack Bonus = Proficiency + Modifier
        </p>
      </Section>

      {/* Campaign rules */}
      <Section title="Campaign Rules">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div
              className="text-[0.95rem] mb-0.5"
              style={{ color: "var(--text)" }}
            >
              ✨ High Magic{" "}
              <span
                className="text-[0.72rem] italic font-['Crimson_Pro',serif]"
                style={{ color: "var(--text-faint)" }}
              >
                (Custom)
              </span>
            </div>
            <div
              className="text-[0.8rem] italic"
              style={{ color: "var(--text-faint)" }}
            >
              Enables spell levels 10, 11, and 12 throughout the app
            </div>
          </div>
          <div
            className={"toggle-track " + (globals.highMagic ? "on" : "")}
            onClick={() => toggleHighMagic(!globals.highMagic)}
          >
            <div className="toggle-thumb" />
          </div>
        </div>
      </Section>
    </div>
  );
}

// ─── Local helpers ────────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div
      className="rounded-lg px-6 py-5 mb-4"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <div
        className="font-['Cinzel',serif] text-[0.8rem] tracking-widest uppercase mb-4"
        style={{ color: "var(--text)" }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }) {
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

function NumInput({ value, min, max, onChange }) {
  return (
    <input
      type="number"
      className="w-full rounded px-3 py-2 font-['Crimson_Pro',serif] text-[0.95rem] transition-colors duration-200"
      style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        color: "var(--text)",
      }}
      value={value}
      min={min}
      max={max}
      onChange={(e) => onChange(parseInt(e.target.value) || min)}
      onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
      onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
    />
  );
}

function DangerBtn({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
      style={{
        border: "1px solid var(--danger)",
        color: "var(--danger)",
        background: "transparent",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = "var(--danger)22")
      }
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {children}
    </button>
  );
}
