/**
 * Auditoría de contraste WCAG (JS puro, sin dependencias).
 * Calcula los ratios de los pares texto/fondo de los tokens en tema claro,
 * tema oscuro y modo proyección. Objetivo AA: texto normal ≥ 4.5:1,
 * texto grande y componentes de interfaz ≥ 3:1.
 *
 * Incluye la paleta DOBLE TRAZO (predicción, realidad, divergencia, funde)
 * además de la paleta «Cinta de registro».
 *
 * Uso: node scripts/audit-contrast.mjs
 */
const hex = (h) => {
  const s = h.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(s.substr(i, 2), 16) / 255);
};
const lum = (h) => {
  const c = hex(h).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
};

const themes = {
  claro: {
    paper: "#f4f1ea",
    "paper-2": "#ece8de",
    surface: "#fbfaf6",
    action: "#145cff",
    "action-strong": "#0b47d1",
    "action-on": "#ffffff",
    "action-wash": "#e4e9ff",
    ink: "#14161b",
    "ink-soft": "#4b505c",
    muted: "#4b505c",
    "muted-light": "#5f6473",
    brand: "#14161b",
    "brand-ink": "#f4f1ea",
    success: "#0b6e5b",
    "success-bg": "#d7ebe4",
    warning: "#8a5a0f",
    "warning-bg": "#f3ead6",
    danger: "#b4361a",
    "danger-bg": "#f6ddd4",
    "signal-ink": "#ffffff",
    "line-strong": "#8a8375",
    code: "#0f1424",
    "code-text": "#e6ebf5",
    prediccion: "#3a3fc4",
    "prediccion-wash": "#e8e9fb",
    realidad: "#0b6b5c",
    "realidad-wash": "#ddf1ec",
    divergencia: "#a64b00",
    "divergencia-wash": "#f7e0d1",
    funde: "#e4ecf2",
    cabezal: "#14171f",
    "cabezal-ink": "#f4f1ea",
  },
  oscuro: {
    paper: "#0e1013",
    "paper-2": "#15181d",
    surface: "#1a1d23",
    action: "#9db5ff",
    "action-strong": "#b8c8ff",
    "action-on": "#0e1013",
    "action-wash": "#1b2650",
    ink: "#ece9e1",
    "ink-soft": "#b5b9c4",
    muted: "#b5b9c4",
    "muted-light": "#9aa0ad",
    brand: "#ece9e1",
    "brand-ink": "#0e1013",
    success: "#4fd1b2",
    "success-bg": "#12302a",
    warning: "#f5c15c",
    "warning-bg": "#2a2410",
    danger: "#ff8a68",
    "danger-bg": "#34180f",
    "signal-ink": "#14161b",
    "line-strong": "#7a8290",
    code: "#05070b",
    "code-text": "#dbe2ef",
    prediccion: "#b3a7ff",
    "prediccion-wash": "#201c3a",
    realidad: "#4fd1b2",
    "realidad-wash": "#12302a",
    divergencia: "#ff8a68",
    "divergencia-wash": "#34180f",
    funde: "#1a2430",
    cabezal: "#ece9e1",
    "cabezal-ink": "#0e1013",
  },
};

// proyección = tema claro con tokens de presentación (mismos valores base)
themes.proyeccion = themes.claro;

const pairs = [
  ["ink / paper", "ink", "paper", 4.5],
  ["ink-soft / surface", "ink-soft", "surface", 4.5],
  ["muted / surface", "muted", "surface", 4.5],
  ["muted-light / surface", "muted-light", "surface", 4.5],
  ["brand / surface (enlaces)", "brand", "surface", 4.5],
  ["brand-ink / brand (botones)", "brand-ink", "brand", 4.5],
  ["success / success-bg", "success", "success-bg", 4.5],
  ["warning / warning-bg", "warning", "warning-bg", 4.5],
  ["danger / danger-bg", "danger", "danger-bg", 4.5],
  ["signal-ink / signal (botón de confirmación)", "signal-ink", "danger", 4.5],
  ["line-strong / surface (UI 3:1)", "line-strong", "surface", 3.0],
  ["code-text / code", "code-text", "code", 4.5],
  ["predicción / paper", "prediccion", "paper", 4.5],
  ["realidad / paper", "realidad", "paper", 4.5],
  ["divergencia / paper", "divergencia", "paper", 4.5],
  ["predicción / predicción-wash", "prediccion", "prediccion-wash", 4.5],
  ["realidad / realidad-wash", "realidad", "realidad-wash", 4.5],
  ["divergencia / divergencia-wash", "divergencia", "divergencia-wash", 4.5],
  ["ink / funde (texto sobre funde)", "ink", "funde", 4.5],
  ["cabezal / paper", "cabezal", "paper", 4.5],
  ["cabezal-ink / cabezal", "cabezal-ink", "cabezal", 4.5],
  ["action / surface (UI 3:1)", "action", "surface", 3.0],
  ["action / paper (UI 3:1)", "action", "paper", 3.0],
  ["action / paper-2 (UI 3:1)", "action", "paper-2", 3.0],
  ["action-on / action (texto)", "action-on", "action", 4.5],
  ["action-strong / paper-2 (texto)", "action-strong", "paper-2", 4.5],
  ["ink / console-bg (salida)", "ink", "surface", 4.5],
  ["ink / console-header (título)", "ink", "paper-2", 4.5],
];

let failures = 0;
for (const [name, t] of Object.entries(themes)) {
  console.log(`\n== Tema ${name} ==`);
  for (const [label, fg, bg, min] of pairs) {
    const r = ratio(t[fg], t[bg]);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(`${ok ? "OK " : "XX "} ${r.toFixed(2).padStart(6)} (≥${min})  ${label}`);
  }
}
console.log(`\n${failures === 0 ? "TODO AA" : failures + " pares por debajo de AA"}`);
process.exit(failures === 0 ? 0 : 1);
