<script setup lang="ts">
import { computed } from "vue";
import type { EngineStatus } from "../domain/types";

const props = withDefaults(
  defineProps<{
    output?: string;
    error?: string | null;
    status?: EngineStatus | "idle";
    title?: string;
    hint?: string;
    label?: string;
    compact?: boolean;
  }>(),
  {
    output: "",
    error: null,
    status: "idle",
    title: "consola",
    hint: "",
    label: "stdout",
    compact: false,
  },
);

const running = computed(() => props.status === "running" || props.status === "loading");
const hasContent = computed(() => props.output.trim().length > 0 || Boolean(props.error));

const statusLabel = computed(() => {
  switch (props.status) {
    case "loading":
      return "cargando Python";
    case "running":
      return "ejecutando";
    case "success":
      return "terminado";
    case "error":
      return "con error";
    case "ready":
      return "listo";
    default:
      return "en espera";
  }
});

const statusTone = computed(() => {
  if (props.status === "error") return "danger";
  if (props.status === "success") return "ok";
  if (running.value) return "live";
  if (props.status === "ready") return "warn";
  return "idle";
});

const outputLines = computed(() => props.output.replace(/\r\n/g, "\n").split("\n"));
</script>

<template>
  <section class="python-console" :class="{ compact }" aria-label="Consola de Python">
    <header class="console-topbar">
      <span class="console-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="console-title">{{ title }}</span>
      <span class="console-label">{{ label }}</span>
      <span class="console-status" :data-tone="statusTone">
        <span class="status-dot" :data-tone="statusTone === 'idle' ? undefined : statusTone"></span>
        {{ statusLabel }}
      </span>
    </header>

    <div class="console-body" role="log" aria-live="polite">
      <div class="console-prompt" aria-hidden="true">
        <span class="prompt-symbol">›</span>
        <span class="prompt-path">traza / python 3.12</span>
        <span v-if="running" class="prompt-run">procesando…</span>
      </div>

      <div v-if="output.trim()" class="console-output">
        <span v-for="(line, index) in outputLines" :key="index" class="output-line">
          <span class="output-index" aria-hidden="true">{{ String(index + 1).padStart(2, "0") }}</span>
          <span class="output-text">{{ line || " " }}</span>
        </span>
      </div>

      <div v-if="error" class="console-error">
        <span class="error-mark" aria-hidden="true">!</span>
        <span class="error-text">{{ error }}</span>
      </div>

      <div v-if="!hasContent && !running" class="console-empty">
        <span class="empty-caret" aria-hidden="true">▌</span>
        {{ hint || "El programa todavía no se ha ejecutado." }}
      </div>

      <div v-if="running" class="console-loading" aria-label="Ejecutando">
        <span class="loading-bar"></span>
        <span class="loading-bar short"></span>
        <span class="loading-bar"></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.python-console {
  overflow: hidden;
  border: 1px solid rgba(240, 237, 230, 0.1);
  border-radius: var(--radius-md);
  background: #050608;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03);
  min-width: 0;
}
.console-topbar {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.55rem 0.75rem;
  border-bottom: 1px solid rgba(240, 237, 230, 0.08);
  background: rgba(255, 255, 255, 0.02);
}
.console-dots {
  display: inline-flex;
  gap: 5px;
}
.console-dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(240, 237, 230, 0.18);
}
.console-dots i:first-child {
  background: rgba(237, 61, 74, 0.8);
}
.console-title {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-ink-soft);
}
.console-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  color: var(--color-muted-light);
  border: 1px solid var(--color-line);
  border-radius: 2px;
  padding: 0.12rem 0.28rem;
}
.console-status {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.console-status[data-tone="ok"] {
  color: var(--color-success);
}
.console-status[data-tone="danger"] {
  color: var(--color-danger);
}
.console-status[data-tone="live"] {
  color: var(--color-signal-light);
}
.console-body {
  padding: 0.7rem 0.8rem 0.85rem;
  min-height: 110px;
}
.console-prompt {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted-light);
  margin-bottom: 0.5rem;
}
.prompt-symbol {
  color: var(--color-success);
  font-size: 0.8rem;
}
.prompt-run {
  margin-left: auto;
  color: var(--color-signal-light);
  animation: pulse 1.4s ease-in-out infinite;
}
.console-output {
  display: grid;
  gap: 0.05rem;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  line-height: 1.65;
  color: var(--code-text);
}
.output-line {
  display: flex;
  gap: 0.65rem;
  min-width: 0;
}
.output-index {
  flex: 0 0 1.6rem;
  text-align: right;
  color: #3f4350;
  font-size: var(--text-xs);
  user-select: none;
  padding-top: 0.08rem;
}
.output-text {
  white-space: pre-wrap;
  word-break: break-word;
  min-width: 0;
}
.console-error {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-top: 0.6rem;
  padding: 0.55rem 0.6rem;
  border-left: 2px solid var(--color-signal);
  background: rgba(237, 61, 74, 0.07);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  line-height: 1.55;
  color: #ffb1b6;
}
.error-mark {
  flex-shrink: 0;
  color: var(--color-signal-light);
}
.console-empty {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--color-muted);
  padding: 1.1rem 0 0.5rem;
}
.empty-caret {
  color: var(--color-signal);
  animation: pulse 1.8s ease-in-out infinite;
}
.console-loading {
  display: grid;
  gap: 0.35rem;
  margin-top: 0.8rem;
}
.loading-bar {
  height: 6px;
  width: 78%;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, rgba(240, 237, 230, 0.12), transparent);
  background-size: 200% 100%;
  animation: shimmer 1.5s linear infinite;
}
.loading-bar.short {
  width: 46%;
}
.compact .console-body {
  min-height: 80px;
  padding: 0.55rem 0.7rem;
}
</style>
