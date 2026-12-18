import pluginVue from "eslint-plugin-vue";
import tseslint from "typescript-eslint";

/**
 * Lint gradual de TRAZA (G8).
 *
 * Se empieza por las reglas esenciales de Vue y TypeScript, no por una
 * configuración estricta que produzca cientos de avisos históricos. El
 * objetivo es que `npm run lint` falle solo ante errores reales y que el
 * conjunto de reglas pueda crecer sin romper el árbol de golpe.
 */
export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "public/pyodide/**",
      "node_modules/**",
      "docs/**",
      "coverage/**",
      "*.config.js",
      // Hook interno del entorno, no forma parte del producto.
      ".github/**",
      // Spec legado fuera de la suite activa; se conserva como evidencia.
      "e2e/app/mobile-test.spec.ts",
    ],
  },
  ...tseslint.configs.recommended,
  ...pluginVue.configs["flat/essential"],
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".vue"],
      },
    },
  },
  {
    files: ["src/**/*.{ts,vue}", "tests/**/*.ts", "e2e/**/*.ts", "scripts/**/*.mjs"],
    rules: {
      // La app usa console en scripts de evidencia y algunas pruebas.
      "no-console": "off",
      "no-debugger": "error",
      "no-duplicate-imports": "error",
      "no-unreachable": "error",
      // Los tipos de Pyodide y de los mensajes usan `any` en bordes acotados.
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "vue/multi-word-component-names": "off",
      "vue/require-default-prop": "off",
    },
  },
);
