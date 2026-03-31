import { useState } from "react";

// ─── Character Select Screen ──────────────────────────────────────────────────
export default function CharacterSelect({
  charList,
  onCreate,
  onSelect,
  onDelete,
  onDuplicate,
  onRename,
}) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    const name = newName.trim() || "Unnamed Character";
    onCreate(name);
    setNewName("");
  };

  const startRename = (c) => {
    setEditingId(c.id);
    setEditName(c.name);
  };

  const commitRename = (id) => {
    onRename(id, editName.trim() || "Unnamed Character");
    setEditingId(null);
  };

  return (
    <div className="relative z-10 max-w-lg mx-auto px-6 py-12">
      {/* Title */}
      <div className="text-center mb-10">
        <h1
          className="font-['Cinzel',serif] font-black tracking-widest uppercase mb-1.5"
          style={{
            fontSize: "clamp(1.6rem,4vw,2.2rem)",
            background:
              "linear-gradient(135deg,var(--text),var(--accent),var(--slot))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          ⚔ Spell Slot Manager
        </h1>
        <p className="italic" style={{ color: "var(--text-dim)" }}>
          Select or create a character
        </p>
      </div>

      {/* New character input */}
      <div className="flex gap-2.5 mb-6">
        <input
          className="flex-1 rounded px-3 py-2 font-['Crimson_Pro',serif] text-base transition-colors duration-200"
          style={{
            background: "var(--bg2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          placeholder="Character name…"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />
        <button
          onClick={handleCreate}
          className="shrink-0 font-['Cinzel',serif] text-[0.72rem] tracking-widest uppercase px-4 py-2 rounded cursor-pointer transition-all duration-200 whitespace-nowrap"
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
        >
          + New
        </button>
      </div>

      {/* Character list */}
      {charList.length === 0 ? (
        <div
          className="text-center py-12 px-4 italic"
          style={{ color: "var(--text-faint)" }}
        >
          No characters yet — create one above to get started.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {charList.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2.5 rounded-lg px-4 py-3 transition-colors duration-200"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = "var(--slot)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = "var(--border)")
              }
            >
              {editingId === c.id ? (
                <input
                  className="flex-1 rounded px-2 py-1 font-['Crimson_Pro',serif] text-base"
                  style={{
                    background: "var(--bg2)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                  value={editName}
                  autoFocus
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename(c.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  onBlur={() => commitRename(c.id)}
                />
              ) : (
                <span
                  className="flex-1 font-['Cinzel',serif] text-[0.95rem] font-semibold cursor-pointer"
                  style={{ color: "var(--text)" }}
                  onClick={() => onSelect(c.id)}
                >
                  {c.name}
                </span>
              )}

              {/* Icon buttons */}
              <IconBtn
                title="Rename"
                onClick={() => startRename(c)}
                style={{ fontSize: "0.85rem" }}
              >
                ✎
              </IconBtn>
              <IconBtn title="Duplicate" onClick={() => onDuplicate(c.id)}>
                ⎘
              </IconBtn>

              <button
                className="font-['Cinzel',serif] text-[0.68rem] tracking-widest uppercase px-3 py-1.5 rounded cursor-pointer transition-all duration-200"
                style={{
                  border: "1px solid var(--accent)",
                  color: "var(--accent)",
                  background: "var(--accent-dim)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--accent)";
                  e.currentTarget.style.color = "white";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--accent-dim)";
                  e.currentTarget.style.color = "var(--accent)";
                }}
                onClick={() => onSelect(c.id)}
              >
                Open
              </button>

              <IconBtn danger title="Delete" onClick={() => onDelete(c.id)}>
                ✕
              </IconBtn>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Shared icon button ───────────────────────────────────────────────────────
function IconBtn({ children, onClick, title, danger, style }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex items-center justify-center shrink-0 rounded cursor-pointer transition-all duration-150"
      style={{
        width: 28,
        height: 28,
        background: "none",
        border: "1px solid var(--border)",
        color: "var(--text-dim)",
        fontSize: "1rem",
        ...style,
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
