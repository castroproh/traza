import vue from "@vitejs/plugin-vue";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/**
 * CSP de producción. Se inyecta en el HTML compilado y también se envía desde
 * `vite preview`; el servidor real debe repetir estas cabeceras (incluyendo
 * `frame-ancestors 'none'`, que no aplica en etiquetas `<meta>`).
 *
 * `wasm-unsafe-eval` es necesario para Pyodide. No se usa `unsafe-eval` de JS.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const HTTP_CONTENT_SECURITY_POLICY = `${CONTENT_SECURITY_POLICY}; frame-ancestors 'none'`;

function cspPlugin(): Plugin {
  return {
    name: "traza-csp",
    apply: "build",
    transformIndexHtml(html) {
      const meta = `    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />\n`;
      return html.replace("</head>", `${meta}  </head>`);
    },
  };
}

const SECURITY_HEADERS = {
  "Content-Security-Policy": HTTP_CONTENT_SECURITY_POLICY,
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-Frame-Options": "DENY",
};

export default defineConfig({
  plugins: [vue(), cspPlugin()],
  preview: { headers: SECURITY_HEADERS },
  // Pyodide requiere un Worker de tipo módulo: el bundle del Worker debe ser ESM.
  worker: { format: "es" },
  // El paquete `pyodide` carga su propio WASM; no debe pre-empaquetarse con esbuild.
  optimizeDeps: { exclude: ["pyodide"] },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
