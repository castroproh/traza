/**
 * Auditoría de contraste WCAG (JS puro, sin dependencias).
 * Calcula los ratios de los pares texto/fondo de los tokens en tema claro,
 * tema oscuro y modo proyección. Objetivo AA: texto normal ≥ 4.5:1,
 * texto grande y componentes de interfaz ≥ 3:1.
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
  const l1 = lum(a), l2 = lum(b);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
};

const themes = {
  claro: {
    paper: "#f5f6fb", elevated: "#ffffff", ink: "#141824", "ink-soft": "#3c4356",
    muted: "#5a6377", "muted-light": "#6a7286", brand: "#3b5bdb", "brand-ink": "#ffffff",
    success: "#157a4e", "success-bg": "#e6f2ec", warning: "#8a5a0f", "warning-bg": "#f7efe0",
    danger: "#c62f3e", "danger-bg": "#f8e7e9", "line-strong": "#8b93a6", code: "#0f1424", "code-text": "#e6ebf5",
  },
  oscuro: {
    paper: "#080a0f", elevated: "#0e1118", ink: "#edf0f6", "ink-soft": "#c6cdda",
    muted: "#98a3b7", "muted-light": "#7d889c", brand: "#6f8dff", "brand-ink": "#071022",
    success: "#4ade9f", "success-bg": "#0e2a22", warning: "#f5c15c", "warning-bg": "#2a2410",
    danger: "#ff7b85", "danger-bg": "#2a1216", "line-strong": "#5a6782", code: "#05070b", "code-text": "#dbe2ef",
  },
};

// proyección = tema claro con tokens de presentación (mismos valores base, se documenta)
themes.proyeccion = themes.claro;

const pairs = [
  ["ink / paper", "ink", "paper", 4.5],
  ["ink-soft / elevated", "ink-soft", "elevated", 4.5],
  ["muted / elevated", "muted", "elevated", 4.5],
  ["muted-light / elevated", "muted-light", "elevated", 4.5],
  ["brand / elevated (enlaces)", "brand", "elevated", 4.5],
  ["brand-ink / brand (botones)", "brand-ink", "brand", 4.5],
  ["success / success-bg", "success", "success-bg", 4.5],
  ["warning / warning-bg", "warning", "warning-bg", 4.5],
  ["danger / danger-bg", "danger", "danger-bg", 4.5],
  ["line-strong / elevated (UI 3:1)", "line-strong", "elevated", 3.0],
  ["code-text / code", "code-text", "code", 4.5],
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