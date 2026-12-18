<script setup lang="ts">
import { computed, ref, watch, nextTick } from "vue";

interface Token {
  text: string;
  cls: string;
}

interface CodeAnnotation {
  line: number;
  text: string;
  type: "info" | "key-concept" | "warning";
}

const props = withDefaults(
  defineProps<{
    code: string;
    title?: string;
    filename?: string;
    activeLine?: number;
    compact?: boolean;
    hint?: string;
    showCopy?: boolean;
    annotations?: CodeAnnotation[];
    editable?: boolean;
    editableLines?: number[];
  }>(),
  {
    title: "programa.py",
    filename: "python",
    activeLine: 0,
    compact: false,
    hint: "",
    showCopy: true,
    annotations: () => [] as CodeAnnotation[],
    editable: false,
    editableLines: () => [] as number[],
  },
);

const emit = defineEmits<{
  (e: "lineSelect", line: number): void;
  (e: "codeChange", code: string): void;
}>();

const KEYWORDS = new Set([
  "and",
  "as",
  "assert",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "False",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "None",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "True",
  "try",
  "while",
  "with",
  "yield",
]);

const BUILTINS = new Set([
  "abs",
  "bool",
  "dict",
  "float",
  "int",
  "len",
  "list",
  "max",
  "min",
  "print",
  "range",
  "round",
  "set",
  "str",
  "sum",
  "tuple",
  "type",
]);

const OPERATORS = new Set([
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "!",
  ":",
  ".",
  ",",
  "|",
  "&",
  "^",
  "~",
  "(",
  ")",
  "[",
  "]",
  "{",
  "}",
]);

function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  let previousWord = "";

  const push = (text: string, cls: string) => {
    if (text.length > 0) tokens.push({ text, cls });
  };

  while (index < line.length) {
    const char = line[index] ?? "";

    if (char === "#") {
      push(line.slice(index), "hl-comment");
      break;
    }

    if (char === '"' || char === "'") {
      const quote = char;
      let end = index + 1;
      let escaped = false;
      while (end < line.length) {
        const current = line[end];
        if (escaped) {
          escaped = false;
        } else if (current === "\\") {
          escaped = true;
        } else if (current === quote) {
          end += 1;
          break;
        }
        end += 1;
      }
      push(line.slice(index, end), "hl-string");
      index = end;
      continue;
    }

    if (/\s/.test(char)) {
      let end = index;
      while (end < line.length && /\s/.test(line[end] ?? "")) end += 1;
      push(line.slice(index, end), "hl-plain");
      index = end;
      continue;
    }

    if (/[0-9]/.test(char)) {
      let end = index;
      while (end < line.length && /[0-9._]/.test(line[end] ?? "")) end += 1;
      push(line.slice(index, end), "hl-number");
      index = end;
      continue;
    }

    if (/[A-Za-z_áéíóúüñÁÉÍÓÚÜÑ]/.test(char)) {
      let end = index;
      while (end < line.length && /[A-Za-z0-9_áéíóúüñÁÉÍÓÚÜÑ]/.test(line[end] ?? "")) end += 1;
      const word = line.slice(index, end);
      let cls = "hl-variable";
      if (previousWord === "def" || previousWord === "class") cls = "hl-def";
      else if (KEYWORDS.has(word)) cls = "hl-keyword";
      else if (BUILTINS.has(word)) cls = "hl-builtin";
      else {
        let lookahead = end;
        while (lookahead < line.length && line[lookahead] === " ") lookahead += 1;
        if (line[lookahead] === "(") cls = "hl-function";
      }
      push(word, cls);
      previousWord = word;
      index = end;
      continue;
    }

    if (OPERATORS.has(char)) {
      let end = index + 1;
      const pair = line.slice(index, index + 2);
      if (["==", "!=", ">=", "<=", "+=", "-=", "*=", "/=", "**", "//", "->"].includes(pair)) {
        end = index + 2;
      }
      push(line.slice(index, end), "hl-operator");
      index = end;
      continue;
    }

    push(char, "hl-plain");
    index += 1;
  }

  return tokens;
}

const selectedLine = ref(props.activeLine > 0 ? props.activeLine : 0);
const copied = ref(false);
const localCode = ref(props.code);
const isEditing = ref(false);
const editLineIndex = ref(-1);
let copyTimer: number | null = null;

watch(
  () => props.code,
  (code) => {
    if (!isEditing.value) {
      localCode.value = code;
    }
  },
);

watch(
  () => props.activeLine,
  (line) => {
    selectedLine.value = line > 0 ? line : 0;
  },
);

const lines = computed(() => localCode.value.split("\n").map((line) => tokenize(line)));

const annotationMap = computed(() => {
  const map: Record<number, CodeAnnotation> = {};
  for (const ann of props.annotations) {
    map[ann.line] = ann;
  }
  return map;
});

function isLineEditable(lineNumber: number): boolean {
  if (!props.editable) return false;
  if (props.editableLines.length === 0) return true;
  return props.editableLines.includes(lineNumber);
}

function selectLine(lineNumber: number): void {
  if (isEditing.value) return;
  selectedLine.value = lineNumber;
  emit("lineSelect", lineNumber);
}

function startEdit(lineIndex: number): void {
  if (!isLineEditable(lineIndex + 1)) return;
  isEditing.value = true;
  editLineIndex.value = lineIndex;
  nextTick(() => {
    const textarea = document.querySelector(".code-edit-textarea") as HTMLTextAreaElement;
    textarea?.focus();
    textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
  });
}

function finishEdit(): void {
  if (!isEditing.value) return;
  isEditing.value = false;
  editLineIndex.value = -1;
  emit("codeChange", localCode.value);
}

function handleEditInput(lineIndex: number, event: Event): void {
  const target = event.target as HTMLTextAreaElement;
  const lines = localCode.value.split("\n");
  lines[lineIndex] = target.value;
  localCode.value = lines.join("\n");
}

function handleEditKeydown(lineIndex: number, event: KeyboardEvent): void {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    finishEdit();
  } else if (event.key === "Escape") {
    event.preventDefault();
    // Esc descarta el cambio local y recupera el texto de la prop.
    const originalLines = props.code.split("\n");
    const lines = localCode.value.split("\n");
    lines[lineIndex] = originalLines[lineIndex] ?? "";
    localCode.value = lines.join("\n");
    finishEdit();
  }
}

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard?.writeText(localCode.value);
    copied.value = true;
    if (copyTimer !== null) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copied.value = false;
    }, 1600);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <section class="code-window" :class="{ 'is-compact': compact, 'is-editable': editable }" aria-label="Código Python de referencia">
    <header class="code-topbar">
      <span class="code-dots" aria-hidden="true">
        <i></i><i></i><i></i>
      </span>
      <span class="code-file">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span class="code-file-name">{{ title }}</span>
      </span>
      <span class="code-lang">{{ filename }}</span>
      <button
        v-if="showCopy"
        type="button"
        class="code-copy"
        :class="{ 'is-copied': copied }"
        :aria-label="copied ? 'Código copiado' : 'Copiar código'"
        @click="copyCode"
      >
        <svg v-if="!copied" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        <svg v-else width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        {{ copied ? "Copiado" : "Copiar" }}
      </button>
    </header>

    <div class="code-scroll">
      <div class="code-body" role="group" :aria-label="`Código del archivo ${title}`">
        <div
          v-for="(tokens, lineIndex) in lines"
          :key="lineIndex"
          class="code-line-wrapper"
        >
          <div 
            v-if="isEditing && editLineIndex === lineIndex"
            class="code-edit-line"
          >
            <span class="line-number" aria-hidden="true">{{ lineIndex + 1 }}</span>
            <textarea
              class="code-edit-textarea"
              :value="tokens.map(t => t.text).join('')"
              @input="handleEditInput(lineIndex, $event)"
              @keydown="handleEditKeydown(lineIndex, $event)"
              @blur="finishEdit"
              :aria-label="`Editando línea ${lineIndex + 1}`"
            ></textarea>
          </div>
          <button
            v-else
            type="button"
            class="code-line"
            :class="{ 
              active: selectedLine === lineIndex + 1,
              'has-annotation': annotationMap[lineIndex + 1],
              editable: isLineEditable(lineIndex + 1),
            }"
            :aria-pressed="selectedLine === lineIndex + 1"
            @click="selectLine(lineIndex + 1)"
            @dblclick="startEdit(lineIndex)"
          >
            <span class="sr-only">Línea {{ lineIndex + 1 }}: </span>
            <span class="line-number" aria-hidden="true">{{ lineIndex + 1 }}</span>
            <code class="line-code">
              <span v-for="(token, tokenIndex) in tokens" :key="tokenIndex" :class="token.cls">{{ token.text }}</span>
              <span v-if="tokens.length === 0" class="line-empty">&nbsp;</span>
            </code>
<span 
              v-if="annotationMap[lineIndex + 1]" 
              class="annotation-indicator"
              :class="`annotation-${annotationMap[lineIndex + 1]?.type ?? ''}`"
              :title="annotationMap[lineIndex + 1]?.text ?? ''"
              :aria-label="`Nota: ${annotationMap[lineIndex + 1]?.text ?? ''}`"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </span>
          </button>
          <div 
            v-if="!compact && annotationMap[lineIndex + 1] && (selectedLine === lineIndex + 1 || isEditing)" 
            class="annotation-tooltip"
            :class="`annotation-${annotationMap[lineIndex + 1]?.type ?? ''}`"
          >
            <p>{{ annotationMap[lineIndex + 1]?.text ?? '' }}</p>
          </div>
        </div>
      </div>
    </div>

    <footer v-if="hint" class="code-hint">
      <span class="hint-mark" aria-hidden="true">↳</span>
      {{ hint }}
    </footer>
  </section>
</template>

<style scoped>
.code-window {
  /* El panel de código es oscuro en ambos temas. Sus acentos se definen
     aquí para no heredar la tinta del tema claro (que sería ilegible). */
  --code-accent: #9db5ff;
  --code-accent-soft: rgb(157 181 255 / 0.16);
  --code-accent-bar: #7f9cff;
  --code-panel-line: rgb(240 237 230 / 0.11);
  --code-panel-muted: #8e94a5;

  position: relative;
  overflow: hidden;
  border: 1px solid var(--code-panel-line);
  border-radius: var(--radius-md);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.028), transparent 26%),
    #08090d;
  box-shadow:
    0 24px 60px -34px rgba(0, 0, 0, 0.9),
    0 1px 0 rgba(255, 255, 255, 0.04) inset;
  min-width: 0;
}

.code-window.is-editable .code-line.editable:hover {
  background: rgba(91, 124, 255, 0.05);
}

.code-window.is-editable .code-line.editable::after {
  content: "✎";
  position: absolute;
  right: 0.5rem;
  font-size: 0.7rem;
  color: var(--code-accent);
  opacity: 0.6;
  pointer-events: none;
}

.code-topbar {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.62rem 0.8rem;
  border-bottom: 1px solid rgba(240, 237, 230, 0.08);
  background: rgba(255, 255, 255, 0.018);
}

.code-dots {
  display: inline-flex;
  gap: 5px;
  margin-right: 0.2rem;
}
.code-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(240, 237, 230, 0.18);
}
.code-dots i:nth-child(1) {
  background: rgba(237, 61, 74, 0.8);
}
.code-dots i:nth-child(2) {
  background: rgba(255, 181, 71, 0.8);
}
.code-dots i:nth-child(3) {
  background: rgba(61, 220, 151, 0.75);
}

.code-file {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  min-width: 0;
  flex: 0 1 auto;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--code-panel-muted);
  letter-spacing: 0.03em;
}

.code-file-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.code-lang {
  flex: 0 0 auto;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--code-panel-muted);
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--code-panel-line);
  border-radius: 3px;
}

@media (max-width: 420px) {
  /* En pantallas muy estrechas el distintivo de lenguaje es redundante:
     el nombre del archivo ya lo indica y necesita el ancho. */
  .code-lang {
    display: none;
  }
}

.code-copy {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid transparent;
  background: transparent;
  color: var(--code-panel-muted);
  padding: 0.3rem 0.5rem;
  min-height: 28px;
  border-radius: 3px;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  transition: color var(--transition-fast), background-color var(--transition-fast), border-color var(--transition-fast), opacity var(--transition-fast), transform var(--transition-fast);
}
.code-copy:hover {
  color: var(--code-text);
  border-color: var(--code-panel-line);
  background: rgba(240, 237, 230, 0.04);
}
.code-copy:active {
  transform: scale(0.96);
}
.code-copy.is-copied {
  color: #7ee2b8;
}

.code-scroll {
  overflow-x: auto;
  max-width: 100%;
}

.code-body {
  padding: 0.55rem 0;
  min-width: max-content;
}

.code-line-wrapper {
  position: relative;
}

.code-line {
  display: flex;
  align-items: baseline;
  width: 100%;
  min-width: 100%;
  padding: 0.2rem 1rem 0.2rem 0;
  min-height: 26px;
  border: 0;
  background: transparent;
  color: var(--code-text);
  text-align: left;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.62;
  transition: background-color var(--transition-fast), color var(--transition-fast);
  position: relative;
}

/* Línea resaltada activa */
.code-line.pre-highlight {
  animation: line-highlight var(--transition-fast) var(--ease-out) both;
}

@keyframes line-highlight {
  from { background: rgba(240, 237, 230, 0.01); }
  to { background: var(--code-panel-line); }
}

/* Efecto de transición al cambiar de línea activa */
.code-line.transition-out {
  animation: line-exit var(--transition-fast) var(--ease-out) both;
}

.code-line.transition-in {
  animation: line-enter var(--transition-fast) var(--ease-enter) both;
}

@keyframes line-exit {
  from { background: transparent; }
  to { background: rgba(240, 237, 230, 0.028); }
}

@keyframes line-enter {
  from { background: rgba(240, 237, 230, 0.028); transform: translateX(4px); }
  to { background: transparent; transform: translateX(0); }
}
.code-line::before {
  content: "";
  position: absolute;
  inset: 0;
  border-left: 3px solid var(--code-accent-bar);
  background: linear-gradient(90deg, var(--code-accent-soft), rgb(157 181 255 / 0.04) 70%, transparent);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-standard);
}
.code-line > * {
  position: relative;
  z-index: 1;
}
.code-line:hover {
  background: rgba(240, 237, 230, 0.028);
}
.code-line.active {
  background: transparent;
}
.code-line.active::before {
  opacity: 1;
}
.code-line.has-annotation {
  border-left: 2px solid var(--code-accent-bar);
  margin-left: -1px;
  padding-left: calc(1rem - 1px);
}

.line-number {
  flex: 0 0 2.55rem;
  padding-right: 0.9rem;
  text-align: right;
  color: var(--code-panel-muted);
  font-size: 0.75rem;
  user-select: none;
  transition: color var(--dur-fast) var(--ease-standard), opacity var(--dur-fast) var(--ease-standard);
}
.code-line.active .line-number {
  color: var(--code-accent);
  font-weight: 600;
}

.line-code {
  white-space: pre;
  min-width: 14rem;
}
.line-empty {
  display: inline-block;
}

.annotation-indicator {
  position: absolute;
  right: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--code-accent);
  color: #0a0c12;
  cursor: help;
  flex-shrink: 0;
  opacity: 0.8;
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}
.annotation-indicator:hover {
  opacity: 1;
  transform: scale(1.15);
}
.annotation-indicator.annotation-info {
  background: var(--code-accent);
}
.annotation-indicator.annotation-key-concept {
  background: #ff9aa2;
}
.annotation-indicator.annotation-warning {
  background: #f5c15c;
}

.annotation-tooltip {
  position: absolute;
  left: calc(2.55rem + 0.9rem);
  top: 100%;
  margin-top: 0.3rem;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
  white-space: nowrap;
  max-width: 300px;
  z-index: 10;
  box-shadow: var(--shadow-lg);
  animation: tooltip-fade var(--transition-fast) var(--ease-out) both;
}

@keyframes tooltip-fade {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .annotation-tooltip {
    animation: none;
    opacity: 1;
  }
}
.annotation-tooltip::before {
  content: "";
  position: absolute;
  bottom: 100%;
  left: 1rem;
  border: 6px solid transparent;
  border-bottom-color: inherit;
}
.annotation-tooltip.annotation-info {
  background: rgba(91, 124, 255, 0.95);
  color: var(--color-bg);
  border: 1px solid var(--color-brand);
}
.annotation-tooltip.annotation-key-concept {
  background: rgba(237, 61, 74, 0.95);
  color: #fff;
  border: 1px solid var(--color-signal);
}
.annotation-tooltip.annotation-warning {
  background: rgba(255, 181, 71, 0.95);
  color: #1a1200;
  border: 1px solid var(--color-warning);
}

.code-edit-line {
  display: flex;
  align-items: baseline;
  width: 100%;
  min-width: 100%;
  padding: 0.15rem 1rem 0.15rem 0;
  min-height: 28px;
  background: rgb(157 181 255 / 0.08);
  border-left: 2px solid var(--code-accent-bar);
  margin-left: -1px;
  padding-left: calc(1rem - 1px);
}

.code-edit-textarea {
  flex: 1;
  min-width: 14rem;
  border: none;
  background: transparent;
  color: var(--code-text);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.62;
  resize: none;
  outline: none;
  padding: 0;
}
.code-edit-textarea::placeholder {
  color: var(--code-panel-muted);
}

.code-hint {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  padding: 0.65rem 0.9rem;
  border-top: 1px solid var(--code-panel-line);
  font-size: var(--text-xs);
  color: var(--code-panel-muted);
  line-height: var(--leading-normal);
  background: rgba(0, 0, 0, 0.18);
}
.hint-mark {
  color: #ff9aa2;
  font-family: var(--font-mono);
  flex-shrink: 0;
}

.is-compact .code-line {
  font-size: 0.8rem;
  line-height: 1.55;
  min-height: 24px;
}
.is-compact .line-number {
  flex-basis: 2.1rem;
}
.is-compact .code-edit-textarea {
  font-size: 0.8rem;
}
</style>
