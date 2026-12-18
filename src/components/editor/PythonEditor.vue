<script setup lang="ts">
import { computed, ref, useId } from "vue";

interface Props {
  modelValue: string;
  label: string;
  disabled?: boolean;
  rows?: number;
  activeLine?: number;
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  rows: 6,
  activeLine: 0,
});

const emit = defineEmits<{
  (event: "update:modelValue", value: string): void;
  (event: "run"): void;
}>();

const activeLineId = useId();
const gutterScroll = ref(0);

const lineNumbers = computed<number[]>(() => {
  const lines = Math.max(props.modelValue.split("\n").length, props.rows);
  return Array.from({ length: lines }, (_, index) => index + 1);
});

const showActiveLine = computed<boolean>(() => props.activeLine > 0);

function syncGutter(event: Event): void {
  gutterScroll.value = (event.target as HTMLTextAreaElement).scrollTop;
}
</script>

<template>
  <label class="python-editor">
    <span class="editor-label">{{ label }}</span>
    <span class="editor-frame">
      <span class="editor-gutter" aria-hidden="true">
        <span
          class="editor-gutter-lines"
          :style="{ transform: `translateY(-${gutterScroll}px)` }"
        >
          <span
            v-for="line in lineNumbers"
            :key="line"
            class="editor-line-number"
            :class="{ 'is-active': line === activeLine }"
          >
            {{ line }}
          </span>
        </span>
      </span>
      <textarea
        class="editor-input"
        :value="modelValue"
        :disabled="disabled"
        :rows="rows"
        wrap="off"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        autocorrect="off"
        :aria-label="label"
        :aria-describedby="showActiveLine ? activeLineId : undefined"
        data-testid="python-editor"
        @keydown.ctrl.enter.prevent="emit('run')"
        @keydown.meta.enter.prevent="emit('run')"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        @scroll="syncGutter"
      ></textarea>
    </span>
    <span
      v-if="showActiveLine"
      :id="activeLineId"
      class="editor-active-line"
      data-testid="editor-active-line"
    >
      Línea activa del recorrido: {{ activeLine }}
    </span>
    <span class="editor-shortcut">Ctrl+Enter ejecuta · el botón principal está en la Hoja</span>
  </label>
</template>

<style scoped>
.python-editor {
  display: grid;
  gap: var(--space-2);
  min-width: 0;
}

.editor-label {
  color: var(--color-ink-soft);
  font-size: var(--text-sm);
}

.editor-frame {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  min-width: 0;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--code-bg, #08090d);
  overflow: hidden;
}

.editor-gutter {
  max-height: 100%;
  padding: var(--space-4) var(--sp-2) var(--space-4) var(--sp-3);
  border-right: 1px solid rgb(255 255 255 / 0.12);
  overflow: hidden;
  color: var(--code-comment);
  font: 500 0.9rem/1.65 var(--font-mono, monospace);
  text-align: right;
  user-select: none;
}

.editor-gutter-lines {
  display: block;
  will-change: transform;
}

.editor-line-number {
  display: block;
  height: calc(0.9rem * 1.65);
  padding: 0 var(--sp-1);
  border-radius: var(--r-1);
  opacity: 0.75;
}

.editor-line-number.is-active {
  background: var(--action);
  color: var(--action-on);
  font-weight: var(--font-weight-semibold);
  opacity: 1;
}

.editor-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 9rem;
  resize: vertical;
  padding: var(--space-4);
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--code-text, #f0ede6);
  font: 500 0.9rem/1.65 var(--font-mono, monospace);
  white-space: pre;
  overflow-wrap: normal;
  tab-size: 4;
  outline: none;
}

.editor-input:focus-visible {
  outline: 2px solid var(--action);
  outline-offset: -2px;
  border-radius: var(--r-2);
}

.editor-input:disabled {
  opacity: 0.65;
}

.editor-active-line {
  color: var(--ink-2);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: var(--text-xs, 0.75rem);
}

.editor-shortcut {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: var(--text-xs, 0.75rem);
  color: var(--color-muted);
}

@media (prefers-reduced-motion: reduce) {
  .editor-gutter-lines {
    will-change: auto;
  }
}
</style>
