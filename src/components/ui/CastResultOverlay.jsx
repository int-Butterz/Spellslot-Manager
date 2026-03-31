import { dieSides } from "../../utils/dice";

// ─── Cast Result Overlay ──────────────────────────────────────────────────────
export default function CastResultOverlay({ result, onDismiss }) {
  const { spell, slotLevel, slotsAbove, isPact, rollData, saveInfo, atkInfo } =
    result;
  const isCantrip = spell.level === "cantrip";
  const accentColor = isPact ? "var(--pact)" : "var(--slot)";
  const isAttack = !!atkInfo;

  const slotLabel = isCantrip
    ? "Cantrip"
    : isPact
      ? "Pact Slot · Level " + slotLevel
      : "Level " +
        slotLevel +
        " Slot" +
        (slotsAbove > 0 ? " · +" + slotsAbove + " upcast" : "");

  return (
    <div
      className="cast-result-overlay"
      style={{
        borderColor: accentColor,
        boxShadow: "0 0 30px " + accentColor + "44",
      }}
    >
      {/* Header */}
      <div className="cast-result-header">
        <div className="flex items-center gap-2.5">
          <span
            className="font-['Cinzel',serif] text-[0.88rem] font-bold"
            style={{ color: "var(--text)" }}
          >
            {spell.name}
          </span>
          <span
            className="font-['Cinzel',serif] text-[0.6rem] tracking-widest uppercase"
            style={{
              color: isPact ? "var(--pact)" : "var(--slot)",
              opacity: 0.85,
            }}
          >
            {slotLabel}
          </span>
        </div>
        <button
          onClick={onDismiss}
          className="cursor-pointer text-[0.9rem] leading-none"
          style={{
            background: "none",
            border: "none",
            color: "var(--text-faint)",
          }}
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="cast-result-body">
        {saveInfo && (
          <div className="cast-result-stat mb-2">
            <span
              className="text-[0.75rem] font-['Cinzel',serif] tracking-widest uppercase"
              style={{ color: "var(--text-dim)" }}
            >
              {saveInfo.ability} Save
            </span>
            <span
              className="cast-result-stat-val"
              style={{ color: "var(--warn)" }}
            >
              DC {saveInfo.dc}
            </span>
          </div>
        )}

        {rollData && (
          <div>
            {rollData.isMultiProj ? (
              <MultiProjResult
                rollData={rollData}
                accentColor={accentColor}
                isAttack={isAttack}
                atkInfo={atkInfo}
              />
            ) : (
              <SingleResult
                rollData={rollData}
                accentColor={accentColor}
                isAttack={isAttack}
                atkInfo={atkInfo}
              />
            )}
          </div>
        )}

        {!rollData && !saveInfo && !atkInfo && (
          <div
            className="text-[0.88rem] italic"
            style={{ color: "var(--text-dim)" }}
          >
            Cast successfully.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function D20Badge({ d20, atkTotal, atkBonus, isCrit, miss }) {
  const cls = isCrit ? "crit" : miss ? "miss" : "hit";
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className={"d20-badge " + cls}>{d20}</span>
      <span
        className="text-[0.72rem] font-['Cinzel',serif] tracking-widest"
        style={{
          color: isCrit
            ? "var(--success)"
            : miss
              ? "var(--danger)"
              : "var(--slot)",
        }}
      >
        {isCrit
          ? "Critical Hit!"
          : miss
            ? "Miss"
            : "+ " + atkBonus + " = " + atkTotal + " to hit"}
      </span>
      {isCrit && (
        <span
          className="text-[0.68rem] italic"
          style={{ color: "var(--success)" }}
        >
          2× dice
        </span>
      )}
    </div>
  );
}

function DmgBreakdown({ results, miss }) {
  if (miss || !results?.length) return null;
  return (
    <div className="cast-result-breakdown mt-0.5">
      {results.map((r, i) => {
        const sides = dieSides(r.die);
        const rollStr = r.rolls
          .map(
            (n) =>
              `<span style="color:${n === sides ? "var(--success)" : n === 1 ? "var(--danger)" : "var(--text)"}">` +
              n +
              "</span>",
          )
          .join(", ");
        const dieColor = r.extra
          ? "var(--pact)"
          : r.isCrit
            ? "var(--success)"
            : "var(--text-dim)";
        const label = `<span style="color:${dieColor}">${r.rolls.length}${r.die}${r.isCrit ? " (crit)" : ""}</span>`;
        const typeStr =
          r.type && r.type !== "None"
            ? ` <span style="color:var(--text-faint)">${r.type}</span>`
            : "";
        const bonusStr = r.bonus
          ? ` <span style="color:var(--text-dim)">+${r.bonus}</span>`
          : "";
        return (
          <div
            key={i}
            dangerouslySetInnerHTML={{
              __html: label + typeStr + ": [" + rollStr + "]" + bonusStr,
            }}
          />
        );
      })}
    </div>
  );
}

function MultiProjResult({ rollData, accentColor, isAttack, atkInfo }) {
  return (
    <>
      <div className="flex items-baseline gap-2 mb-2">
        <div
          className="cast-result-total"
          style={{ color: accentColor, animation: "roll-pop 0.3s ease-out" }}
        >
          {rollData.total}
        </div>
        <span
          className="text-[0.75rem] italic"
          style={{ color: "var(--text-faint)" }}
        >
          total · {rollData.projResults.length} projectile
          {rollData.projResults.length > 1 ? "s" : ""}
          {rollData.projResults.some((p) => p.isCrit) && (
            <span style={{ color: "var(--success)", marginLeft: "0.4rem" }}>
              💥 crit!
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {rollData.projResults.map((p, pi) => (
          <div
            key={pi}
            className="rounded-md px-2.5 py-2"
            style={{
              background: "var(--bg3)",
              border:
                "1px solid " +
                (p.isCrit
                  ? "var(--success)"
                  : p.miss
                    ? "var(--danger)"
                    : "var(--border)"),
            }}
          >
            <div
              className="flex items-center justify-between gap-2 mb-1"
              style={{
                marginBottom: p.results?.length && !p.miss ? "0.3rem" : 0,
              }}
            >
              <span
                className="font-['Cinzel',serif] text-[0.62rem] tracking-widest"
                style={{
                  color: p.isCrit
                    ? "var(--success)"
                    : p.miss
                      ? "var(--danger)"
                      : accentColor,
                }}
              >
                #{pi + 1}
              </span>
              {isAttack && (
                <D20Badge
                  d20={p.d20}
                  atkTotal={p.atkTotal}
                  atkBonus={atkInfo?.bonus}
                  isCrit={p.isCrit}
                  miss={p.miss}
                />
              )}
            </div>
            {p.miss ? (
              <span
                className="text-[0.78rem] italic"
                style={{ color: "var(--danger)" }}
              >
                No damage
              </span>
            ) : (
              <>
                <span
                  className="font-['Cinzel',serif] text-[0.9rem] font-bold"
                  style={{ color: p.isCrit ? "var(--success)" : accentColor }}
                >
                  {p.total}
                </span>
                <DmgBreakdown
                  results={p.results}
                  isCrit={p.isCrit}
                  miss={p.miss}
                />
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function SingleResult({ rollData, accentColor, isAttack, atkInfo }) {
  return (
    <>
      {isAttack && rollData.d20 !== undefined && (
        <div className="mb-2">
          <D20Badge
            d20={rollData.d20}
            atkTotal={rollData.atkTotal}
            atkBonus={atkInfo?.bonus}
            isCrit={rollData.isCrit}
            miss={rollData.miss}
          />
        </div>
      )}
      {rollData.miss ? (
        <div
          className="text-[0.88rem] italic"
          style={{ color: "var(--danger)" }}
        >
          Miss — no damage.
        </div>
      ) : (
        <>
          <div
            className="cast-result-total"
            style={{
              color: rollData.isCrit ? "var(--success)" : accentColor,
              animation: "roll-pop 0.3s ease-out",
            }}
          >
            {rollData.total}
          </div>
          <DmgBreakdown
            results={rollData.results}
            isCrit={rollData.isCrit}
            miss={false}
          />
        </>
      )}
    </>
  );
}
