export const DARK_THEME = {
  bg: "#0e0e14",
  bg2: "#13131a",
  bg3: "#18181f",
  surface: "#1c1c25",
  border: "#2e2e3f",
  text: "#e8e8f0",
  textDim: "#7a7a96",
  textFaint: "#3f3f55",
  accent: "#8b8bcc",
  slot: "#00f0f0",
  slotGlow: "#00d4d4",
  highmag: "#f59e0b",
  highmagGlow: "#d97706",
  cantrip: "#7F79F7",
  success: "#34d399",
  danger: "#f87171",
  warn: "#fbbf24",
  pact: "#ff00ff",
  pactGlow: "#cc00cc",
};

export const LIGHT_THEME = {
  bg: "#f4f4f8",
  bg2: "#eaeaf0",
  bg3: "#e0e0ea",
  surface: "#ffffff",
  border: "#c8c8dc",
  text: "#1a1a2e",
  textDim: "#5a5a7a",
  textFaint: "#9a9ab8",
  accent: "#5555aa",
  slot: "#00b8b8",
  slotGlow: "#009090",
  highmag: "#b45309",
  highmagGlow: "#92400e",
  cantrip: "#5d58c4",
  success: "#059669",
  danger: "#dc2626",
  warn: "#d97706",
  pact: "#cc00cc",
  pactGlow: "#aa00aa",
};

export function applyTheme(dark) {
  const t = dark ? DARK_THEME : LIGHT_THEME;
  const r = document.documentElement.style;
  r.setProperty("--bg", t.bg);
  r.setProperty("--bg2", t.bg2);
  r.setProperty("--bg3", t.bg3);
  r.setProperty("--surface", t.surface);
  r.setProperty("--border", t.border);
  r.setProperty("--text", t.text);
  r.setProperty("--text-dim", t.textDim);
  r.setProperty("--text-faint", t.textFaint);
  r.setProperty("--accent", t.accent);
  r.setProperty("--accent-glow", t.accent);
  r.setProperty("--accent-dim", t.accent + "22");
  r.setProperty("--slot", t.slot);
  r.setProperty("--slot-glow", t.slotGlow);
  r.setProperty("--slot-dim", t.slot + "22");
  r.setProperty("--highmag", t.highmag);
  r.setProperty("--highmag-glow", t.highmagGlow);
  r.setProperty("--highmag-dim", t.highmag + "22");
  r.setProperty("--cantrip", t.cantrip);
  r.setProperty("--success", t.success);
  r.setProperty("--danger", t.danger);
  r.setProperty("--warn", t.warn);
  r.setProperty("--pact", t.pact);
  r.setProperty("--pact-glow", t.pactGlow);
  r.setProperty("--pact-dim", t.pact + "22");
  r.setProperty("--arcanum", t.pact);
  r.setProperty("--arcanum-dim", t.pact + "22");
}
