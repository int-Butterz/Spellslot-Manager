// ─── Level Card ───────────────────────────────────────────────────────────────
export default function LevelCard({
  level,
  pact,
  arcanum,
  spells,
  preparedSpells,
  allSpells,
  globals,
  availableSlotLevels,
  toggleSlot,
  togglePactSlot,
  toggleArcanum,
  linkArcanum,
  onAddSlot,
  onRemoveSlot,
  onRemove,
  openSpellDetail,
  openPactSettings,
  handleCast,
}) {
  const isCantrip = level.id === "cantrip";
  const isHighMag = !isCantrip && parseInt(level.id) >= 10;
  const avail = level.total - level.used;
  const hasPact = !!pact;
  const pAvail = hasPact ? pact.slots - pact.used : 0;
  const hasPrepared = (preparedSpells || []).length > 0;

  const autoDC = 8 + globals.prof + globals.mod;
  const autoAtk = globals.prof + globals.mod;

  const fmtHitDC = (s) => {
    if (s.attackType === "save") {
      const dc = s.dcOverride || autoDC;
      return {
        val: "DC " + dc,
        sub: s.saveAbility?.slice(0, 3).toUpperCase() || "SAV",
        cls: "dc",
      };
    }
    if (s.attackType === "attack") {
      return {
        val: (autoAtk >= 0 ? "+" : "") + autoAtk,
        sub: "HIT",
        cls: "hit",
      };
    }
    return { val: "—", sub: "", cls: "" };
  };

  const fmtEffect = (s) => {
    if ((s.dmgDice || []).length > 0)
      return (
        s.dmgDice
          .map((d) => d.count + d.die + (d.bonus ? "+" + d.bonus : ""))
          .join("+") + (s.dmgDice[0]?.type ? " " + s.dmgDice[0].type : "")
      );
    if (s.attackType === "none" && s.notes)
      return s.notes.slice(0, 18) + (s.notes.length > 18 ? "…" : "");
    return "—";
  };

  const getValidSlots = (s) => {
    if (!availableSlotLevels) return [];
    return availableSlotLevels.filter(
      (sl) => parseInt(sl.id) >= parseInt(s.level) && sl.used < sl.total,
    );
  };

  const cardBorder = hasPact
    ? "var(--pact-dim)"
    : isHighMag
      ? "var(--highmag-dim)"
      : "var(--border)";

  const badgeStyle = isCantrip
    ? {
        background: "transparent",
        borderColor: "var(--cantrip)",
        color: "var(--cantrip)",
      }
    : hasPact
      ? {
          background: "var(--slot-dim)",
          borderColor: "var(--slot)",
          color: "var(--slot)",
        }
      : isHighMag
        ? {
            background: "var(--highmag-dim)",
            borderColor: "var(--highmag)",
            color: "var(--highmag)",
          }
        : {};

  return (
    <div
      className="rounded-xl mb-3.5 overflow-hidden transition-colors duration-200"
      style={{
        background: "var(--surface)",
        border: `1px solid ${cardBorder}`,
      }}
      onMouseEnter={(e) => {
        if (!hasPact && !isHighMag)
          e.currentTarget.style.borderColor = "var(--slot-glow)";
      }}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = cardBorder)}
    >
      {/* Header */}
      <div
        className="flex items-center px-5 py-3 gap-4"
        style={{
          background: "var(--bg3)",
          borderBottom: hasPact ? "1px solid var(--pact-dim)" : "none",
        }}
      >
        <span
          className="font-['Cinzel',serif] text-[0.65rem] font-bold tracking-[0.15em] uppercase px-3 py-1 rounded border whitespace-nowrap text-center"
          style={{ minWidth: 80, ...badgeStyle }}
        >
          {isCantrip ? "Cantrip" : "Level " + level.id}
        </span>

        <span className="flex-1" />

        {isCantrip ? (
          <span
            className="text-[0.85rem] italic"
            style={{ color: "var(--text-dim)" }}
          >
            Unlimited
          </span>
        ) : hasPact ? (
          <span
            className="text-[0.82rem]"
            style={{ color: "var(--pact)", opacity: 0.85 }}
          >
            {avail}/{level.total} &nbsp;·&nbsp; Pact: {pAvail}/{pact.slots} Lv
            {pact.slotLevel} ☽
          </span>
        ) : (
          <span
            className="text-[0.85rem] italic"
            style={{
              color: isHighMag ? "var(--highmag)" : "var(--text-dim)",
              opacity: isHighMag ? 0.85 : 1,
            }}
          >
            {avail} / {level.total} remaining
          </span>
        )}

        <div className="flex gap-1.5">
          {!isCantrip && (
            <IconBtn onClick={onAddSlot} title="Add slot">
              +
            </IconBtn>
          )}
          {!isCantrip && (
            <IconBtn onClick={onRemoveSlot} title="Remove slot">
              −
            </IconBtn>
          )}
          {hasPact && (
            <IconBtn
              onClick={openPactSettings}
              title="Configure pact"
              style={{ borderColor: "var(--pact-dim)", color: "var(--pact)" }}
            >
              ⚙
            </IconBtn>
          )}
          <IconBtn danger onClick={onRemove} title="Remove level">
            ✕
          </IconBtn>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pt-3 pb-4">
        {isCantrip ? (
          <div
            className="text-[0.82rem] italic"
            style={{ color: "var(--text-dim)" }}
          >
            At-will — no slots required.
          </div>
        ) : (
          <div
            className="flex flex-wrap gap-2 items-center"
            style={{ marginBottom: hasPact ? "0.35rem" : 0 }}
          >
            {Array.from({ length: level.total }, (_, i) => (
              <div
                key={i}
                className={
                  "slot-circle" +
                  (isHighMag ? " highmag" : "") +
                  " " +
                  (i < avail ? "filled" : "")
                }
                onClick={() => toggleSlot(level.id, i)}
                title={i < avail ? "Expend" : "Restore"}
              />
            ))}
            {level.total === 0 && !hasPact && (
              <span
                className="italic text-[0.85rem]"
                style={{ color: "var(--text-faint)" }}
              >
                No slots — use + to add
              </span>
            )}

            {/* Pact slots inline */}
            {hasPact && (
              <>
                <div
                  className="self-center shrink-0 mx-1"
                  style={{
                    width: 1,
                    height: 28,
                    background: "var(--pact-dim)",
                  }}
                />
                {Array.from({ length: pact.slots }, (_, i) => (
                  <div
                    key={"p" + i}
                    className={"slot-square " + (i < pAvail ? "filled" : "")}
                    onClick={() => togglePactSlot(i)}
                    title={
                      i < pAvail ? "Expend pact slot" : "Restore pact slot"
                    }
                  />
                ))}
                <span
                  className="self-center font-['Cinzel',serif] text-[0.58rem] tracking-widest uppercase"
                  style={{ color: "var(--pact)", opacity: 0.7 }}
                >
                  Pact
                </span>
              </>
            )}
          </div>
        )}

        {hasPact && (
          <div
            className="text-[0.78rem] italic mt-1"
            style={{ color: "var(--text-faint)" }}
          >
            Pact slots are Level{" "}
            <span style={{ color: "var(--pact)", fontStyle: "normal" }}>
              {pact.slotLevel}
            </span>{" "}
            · Recovers on{" "}
            <span style={{ color: "var(--pact)", fontStyle: "normal" }}>
              Short Rest
            </span>
          </div>
        )}

        {/* Prepared spells inline table */}
        {hasPrepared && (
          <div
            className="mt-2.5 pt-2.5"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <div
              className="spell-group-col-headers"
              style={{ background: "transparent", padding: "0.2rem 0" }}
            >
              <div className="spell-col-label">Cast</div>
              <div className="spell-col-label" style={{ textAlign: "left" }}>
                Spell
              </div>
              <div className="spell-col-label">Time</div>
              <div className="spell-col-label">Range</div>
              <div className="spell-col-label">Hit/DC</div>
              <div className="spell-col-label" style={{ textAlign: "right" }}>
                Effect
              </div>
            </div>

            {(preparedSpells || [])
              .filter((s) => !arcanum || s.id !== arcanum.spellId)
              .map((s) => {
                const hitDC = fmtHitDC(s);
                const effect = fmtEffect(s);
                const validSlots = getValidSlots(s);
                const hasSlots = isCantrip || validSlots.length > 0;
                return (
                  <div
                    key={s.id}
                    className="spell-row"
                    style={{ padding: "0.4rem 0" }}
                  >
                    <div>
                      {isCantrip ? (
                        <button
                          className="cast-btn cantrip"
                          onClick={() => handleCast(s)}
                        >
                          Cast
                        </button>
                      ) : (
                        <button
                          className={
                            "cast-btn " + (!hasSlots ? "no-slots" : "")
                          }
                          onClick={() => handleCast(s)}
                          disabled={!hasSlots}
                        >
                          {hasSlots ? "Cast" : "No Slots"}
                        </button>
                      )}
                    </div>
                    <div
                      className="spell-name-cell"
                      onClick={() => openSpellDetail(s.id)}
                    >
                      <div className="flex items-center gap-1 overflow-hidden">
                        {s.concentration && (
                          <div className="conc-diamond" title="Concentration" />
                        )}
                        <span className="spell-row-name overflow-hidden text-ellipsis whitespace-nowrap">
                          {s.name}
                        </span>
                      </div>
                      {s.school && (
                        <div className="spell-row-sub">{s.school}</div>
                      )}
                    </div>
                    <div className="spell-row-val">{s.castTime || "—"}</div>
                    <div className="spell-row-val">{s.range || "—"}</div>
                    <div className={"spell-row-val " + hitDC.cls}>
                      {hitDC.sub && (
                        <div className="font-['Cinzel',serif] text-[0.6rem] tracking-widest opacity-70">
                          {hitDC.sub}
                        </div>
                      )}
                      {hitDC.val}
                    </div>
                    <div className="spell-row-val effect">{effect}</div>
                  </div>
                );
              })}
          </div>
        )}

        {/* Mystic Arcanum inline */}
        {arcanum && (
          <ArcanumInline
            arcanum={arcanum}
            allSpells={allSpells}
            globals={globals}
            toggleArcanum={toggleArcanum}
            linkArcanum={linkArcanum}
            openSpellDetail={openSpellDetail}
            autoDC={autoDC}
            autoAtk={autoAtk}
          />
        )}
      </div>
    </div>
  );
}

import { fmtDie } from "../../utils/dice";

// ─── Arcanum inline section (inside a LevelCard) ──────────────────────────────
function ArcanumInline({
  arcanum,
  allSpells,
  globals,
  toggleArcanum,
  linkArcanum,
  openSpellDetail,
  autoDC,
  autoAtk,
}) {
  const linked = allSpells.find((s) => s.id === arcanum.spellId);
  const eligible = allSpells.filter((s) => s.level === String(arcanum.level));

  return (
    <div
      className="mt-3 pt-3"
      style={{ borderTop: "1px solid var(--arcanum-dim)" }}
    >
      {/* Arcanum header */}
      <div className="flex items-center gap-2 mb-2.5">
        <span
          className="font-['Cinzel',serif] text-[0.58rem] tracking-widest uppercase px-2 py-0.5 rounded border"
          style={{
            borderColor: "var(--arcanum)",
            color: "var(--arcanum)",
            background: "var(--arcanum-dim)",
          }}
        >
          ✦ Mystic Arcanum
        </span>
        <span
          className="text-[0.7rem] italic"
          style={{ color: "var(--text-faint)" }}
        >
          1 use per long rest · no slot required
        </span>
        {arcanum.used && (
          <span
            className="ml-auto text-[0.68rem] italic"
            style={{ color: "var(--arcanum)", opacity: 0.6 }}
          >
            Expended
          </span>
        )}
      </div>

      {/* Arcanum body */}
      <div
        className="rounded-lg overflow-hidden transition-all duration-200"
        style={{
          border:
            "1px solid " + (arcanum.used ? "var(--border)" : "var(--arcanum)"),
          background: arcanum.used ? "var(--bg2)" : "var(--bg3)",
          opacity: arcanum.used ? 0.6 : 1,
        }}
      >
        {linked ? (
          <div className="px-3.5 py-2.5">
            <div className="flex items-center gap-2 mb-1">
              <span
                onClick={() => !arcanum.used && openSpellDetail(linked.id)}
                className="font-['Cinzel',serif] text-[0.9rem] font-bold flex-1"
                style={{
                  color: arcanum.used ? "var(--text-faint)" : "var(--text)",
                  textDecoration: arcanum.used ? "line-through" : "none",
                  cursor: arcanum.used ? "default" : "pointer",
                }}
              >
                {linked.name}
              </span>
              <button
                onClick={() => linkArcanum(arcanum.id, "")}
                className="text-[0.62rem] font-['Cinzel',serif] tracking-widest uppercase cursor-pointer shrink-0"
                style={{
                  fontSize: "0.62rem",
                  color: "var(--text-faint)",
                  background: "none",
                  border: "none",
                }}
              >
                ✕ Unlink
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {linked.school && (
                <span
                  className="text-[0.72rem] italic"
                  style={{ color: "var(--text-faint)" }}
                >
                  {linked.school}
                </span>
              )}
              {linked.castTime && (
                <span
                  className="text-[0.72rem]"
                  style={{ color: "var(--text-dim)" }}
                >
                  · {linked.castTime}
                </span>
              )}
              {linked.range && (
                <span
                  className="text-[0.72rem]"
                  style={{ color: "var(--text-dim)" }}
                >
                  · {linked.range}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              {linked.attackType === "save" && (
                <span
                  className="text-[0.75rem] font-semibold"
                  style={{ color: "var(--warn)" }}
                >
                  DC {linked.dcOverride || autoDC} {linked.saveAbility} Save
                </span>
              )}
              {linked.attackType === "attack" && (
                <span
                  className="text-[0.75rem] font-semibold"
                  style={{ color: "var(--danger)" }}
                >
                  {autoAtk >= 0 ? "+" : ""}
                  {autoAtk} to hit
                </span>
              )}
              {(linked.dmgDice || []).length > 0 && (
                <span
                  className="text-[0.75rem]"
                  style={{ color: "var(--text-dim)" }}
                >
                  {linked.dmgDice
                    .map((d) => fmtDie(d, globals.mod))
                    .join(" + ")}
                </span>
              )}
            </div>
            <button
              className={"cast-btn " + (arcanum.used ? "no-slots" : "arcanum")}
              onClick={() => toggleArcanum(arcanum.id)}
              style={{ width: "100%" }}
            >
              {arcanum.used ? "↺ Restore (Long Rest)" : "⚡ Cast"}
            </button>
          </div>
        ) : (
          <div className="px-3.5 py-2.5">
            <div
              className="text-[0.82rem] italic mb-2"
              style={{ color: "var(--text-faint)" }}
            >
              {eligible.length > 0
                ? "Link a spell from your spellbook:"
                : "Add a " + arcanum.level + "th-level spell to link it here."}
            </div>
            {eligible.length > 0 && (
              <select
                className="w-full rounded px-3 py-2 mb-2 text-[0.88rem] font-['Crimson_Pro',serif]"
                style={{
                  background: "var(--bg2)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                }}
                value=""
                onChange={(e) =>
                  e.target.value && linkArcanum(arcanum.id, e.target.value)
                }
              >
                <option value="">— Choose spell —</option>
                {eligible.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Icon button ──────────────────────────────────────────────────────────────
function IconBtn({ children, onClick, title, danger, style }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex items-center justify-center shrink-0 w-7 h-7 rounded cursor-pointer transition-all duration-150 text-base"
      style={{
        background: "none",
        border: "1px solid var(--border)",
        color: "var(--text-dim)",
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
        e.currentTarget.style.borderColor =
          style?.borderColor || "var(--border)";
        e.currentTarget.style.color = style?.color || "var(--text-dim)";
      }}
    >
      {children}
    </button>
  );
}
