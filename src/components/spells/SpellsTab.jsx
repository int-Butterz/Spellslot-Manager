import { useState } from "react";
import { SCHOOLS } from "../../constants";
import { fmtDie } from "../../utils/dice";

// ─── Spells Tab ───────────────────────────────────────────────────────────────
export default function SpellsTab({
  spells,
  globals,
  maxLevel,
  openAddSpell,
  openEditSpell,
  openSpellDetail,
  deleteSpell,
  togglePrepared,
}) {
  const [search, setSearch] = useState("");
  const [filterLvl, setFilterLvl] = useState("");
  const [filterSchool, setFilterSchool] = useState("");
  const [showUnprepared, setShowUnprepared] = useState(true);

  const autoDC = 8 + globals.prof + globals.mod;
  const autoAtk = globals.prof + globals.mod;

  const filtered = spells.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) &&
      (!filterLvl || s.level === filterLvl) &&
      (!filterSchool || s.school === filterSchool) &&
      (showUnprepared || s.prepared !== false),
  );

  return (
    <div>
      {/* Toolbar */}
      <div className="flex gap-2.5 flex-wrap items-center mb-5">
        <input
          className="flex-1 min-w-40 rounded px-3 py-2 font-['Crimson_Pro',serif] text-base transition-colors duration-200"
          style={{
            background: "var(--bg2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          placeholder="Search spells…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />

        <select
          className="rounded px-3 py-2 font-['Crimson_Pro',serif] text-base cursor-pointer"
          style={{
            background: "var(--bg2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          value={filterLvl}
          onChange={(e) => setFilterLvl(e.target.value)}
        >
          <option value="">All Levels</option>
          <option value="cantrip">Cantrip</option>
          {Array.from({ length: maxLevel }, (_, i) => (
            <option key={i + 1} value={String(i + 1)}>
              Level {i + 1}
            </option>
          ))}
        </select>

        <select
          className="rounded px-3 py-2 font-['Crimson_Pro',serif] text-base cursor-pointer"
          style={{
            background: "var(--bg2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          value={filterSchool}
          onChange={(e) => setFilterSchool(e.target.value)}
        >
          <option value="">All Schools</option>
          {SCHOOLS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        {/* Unprepared toggle */}
        <label
          className="flex items-center gap-2 cursor-pointer text-[0.85rem] whitespace-nowrap"
          style={{ color: "var(--text-dim)" }}
        >
          <div
            className={"toggle-track " + (showUnprepared ? "on" : "")}
            onClick={() => setShowUnprepared((v) => !v)}
            style={{ transform: "scale(0.75)", transformOrigin: "left" }}
          >
            <div className="toggle-thumb" />
          </div>
          Unprepared
        </label>

        <button
          className="font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200"
          style={{
            border: "1px solid var(--accent)",
            color: "var(--accent)",
            background: "var(--accent-dim)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--accent)";
            e.currentTarget.style.color = "white";
            e.currentTarget.style.boxShadow = "0 0 16px var(--accent-glow)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--accent-dim)";
            e.currentTarget.style.color = "var(--accent)";
            e.currentTarget.style.boxShadow = "none";
          }}
          onClick={openAddSpell}
        >
          + Add Spell
        </button>
      </div>

      {filtered.length === 0 ? (
        <div
          className="text-center py-12 px-4 italic"
          style={{ color: "var(--text-faint)" }}
        >
          {spells.length
            ? "No spells match your filters."
            : 'No spells yet — click "+ Add Spell" to begin.'}
        </div>
      ) : (
        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))" }}
        >
          {filtered.map((s) => {
            const isC = s.level === "cantrip";
            const dc = s.dcOverride || autoDC;
            const prepared = s.prepared !== false;

            return (
              <div
                key={s.id}
                className="rounded-xl px-4 py-4 cursor-pointer transition-all duration-200"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  opacity: prepared ? 1 : 0.55,
                }}
                onClick={() => openSpellDetail(s.id)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--slot)";
                  e.currentTarget.style.boxShadow = "0 0 12px var(--slot-dim)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {!isC && (
                      <div
                        className={
                          "prepare-toggle " + (prepared ? "prepared" : "")
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePrepared(s.id);
                        }}
                        title={prepared ? "Unprepare" : "Prepare"}
                        style={{ flexShrink: 0 }}
                      />
                    )}
                    <div
                      className="font-['Cinzel',serif] text-[0.88rem] font-semibold tracking-[0.04em] leading-snug overflow-hidden text-ellipsis whitespace-nowrap"
                      style={{ color: "var(--text)" }}
                    >
                      {s.concentration && (
                        <span
                          className="inline-block align-middle mr-1.5"
                          style={{
                            width: 7,
                            height: 7,
                            background: "var(--warn)",
                            transform: "rotate(45deg)",
                            verticalAlign: "middle",
                          }}
                          title="Concentration"
                        />
                      )}
                      {s.name}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <IconBtn
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditSpell(s.id);
                      }}
                      title="Edit"
                    >
                      ✎
                    </IconBtn>
                    <IconBtn
                      danger
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSpell(s.id);
                      }}
                      title="Delete"
                    >
                      ✕
                    </IconBtn>
                  </div>
                </div>

                <span
                  className={"spell-level-tag " + (isC ? "cantrip" : "leveled")}
                  style={{ marginBottom: "0.45rem", display: "inline-block" }}
                >
                  {isC ? "Cantrip" : "Level " + s.level}
                  {s.school ? " · " + s.school : ""}
                </span>

                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  {s.attackType === "save" && (
                    <span
                      className="spell-badge"
                      style={{
                        borderColor: "var(--warn)",
                        color: "var(--warn)",
                        background: "var(--warn)11",
                      }}
                    >
                      DC {dc} {s.saveAbility} Save
                    </span>
                  )}
                  {s.attackType === "attack" && (
                    <span
                      className="spell-badge"
                      style={{
                        borderColor: "var(--danger)",
                        color: "var(--danger)",
                        background: "var(--danger)11",
                      }}
                    >
                      {autoAtk >= 0 ? "+" : ""}
                      {autoAtk} to hit
                    </span>
                  )}
                  {s.attackType === "none" && (
                    <span
                      className="spell-badge"
                      style={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        background: "var(--accent-dim)",
                      }}
                    >
                      Utility
                    </span>
                  )}
                  {s.concentration && (
                    <span
                      className="spell-badge"
                      style={{
                        borderColor: "var(--warn)",
                        color: "var(--warn)",
                        background: "var(--warn)11",
                      }}
                    >
                      Conc.
                    </span>
                  )}
                  {s.ritual && (
                    <span
                      className="spell-badge"
                      style={{
                        borderColor: "var(--success)",
                        color: "var(--success)",
                        background: "var(--success)11",
                      }}
                    >
                      Ritual
                    </span>
                  )}
                  {!prepared && (
                    <span className="spell-badge" style={{ opacity: 0.6 }}>
                      Unprepared
                    </span>
                  )}
                  {(s.dmgDice || []).length > 0 && (
                    <span className="spell-badge">
                      {s.dmgDice.map((d) => fmtDie(d, globals.mod)).join(" + ")}
                    </span>
                  )}
                </div>

                {s.notes && (
                  <div
                    className="text-[0.82rem] italic leading-snug"
                    style={{
                      color: "var(--text-dim)",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {s.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// spell-badge needs to be in globals.css or a separate file; define inline styles here for simplicity
// All .spell-badge references use inline tailwind-compatible classes plus inline style
function SpellBadge({ children, style }) {
  return (
    <span
      className="text-[0.72rem] px-2 py-0.5 rounded border whitespace-nowrap"
      style={{
        borderColor: "var(--border)",
        color: "var(--text-dim)",
        background: "var(--bg2)",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

function IconBtn({ children, onClick, title, danger }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex items-center justify-center shrink-0 w-7 h-7 rounded cursor-pointer transition-all duration-150 text-base"
      style={{
        background: "none",
        border: "1px solid var(--border)",
        color: "var(--text-dim)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = danger
          ? "var(--danger)"
          : "var(--accent)";
        e.currentTarget.style.color = danger
          ? "var(--danger)"
          : "var(--accent)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color = "var(--text-dim)";
      }}
    >
      {children}
    </button>
  );
}
