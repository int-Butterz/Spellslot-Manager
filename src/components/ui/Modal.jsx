// ─── Modal ────────────────────────────────────────────────────────────────────
export default function Modal({
  title,
  children,
  onClose,
  accentColor = "var(--accent)",
}) {
  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      style={{ background: "#00000099", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="rounded-xl p-7 w-full max-h-[92vh] overflow-y-auto"
        style={{
          maxWidth: "560px",
          background: "var(--surface)",
          border: `1px solid ${accentColor}`,
          boxShadow: `0 0 50px ${accentColor}33`,
        }}
      >
        {title && (
          <h2
            className="font-['Cinzel',serif] text-base tracking-widest uppercase mb-5"
            style={{ color: accentColor }}
          >
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
