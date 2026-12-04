<script setup lang="ts">
interface Props {
  modelValue: string;
  label: string;
  disabled?: boolean;
  rows?: number;
}

withDefaults(defineProps<Props>(), {
  disabled: false,
  rows: 6,
});

const emit = defineEmits<{
  (event: "update:modelValue", value: string): void;
  (event: "run"): void;
}>();
</script>

<template>
  <label class="python-editor">
    <span class="editor-label">{{ label }}</span>
    <textarea
      class="editor-input"
      :value="modelValue"
      :disabled="disabled"
      :rows="rows"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      autocorrect="off"
      :aria-label="label"
      data-testid="python-editor"
      @keydown.ctrl.enter.prevent="emit('run')"
      @keydown.meta.enter.prevent="emit('run')"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    ></textarea>
    <button
      type="button"
      class="btn btn--quiet editor-run-btn"
      @click="emit('run')"
      :disabled="disabled"
      title="Ejecutar (Ctrl+Enter)"
      aria-label="Ejecutar"
    >
      Ejecutar
    </button>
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

.editor-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 9rem;
  resize: vertical;
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--code-bg, #08090d);
  color: var(--code-text, #f0ede6);
  font: 500 0.9rem/1.65 var(--font-mono, monospace);
  tab-size: 4;
}

.editor-input:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
}

.editor-input:disabled {
  opacity: 0.65;
}
</style>
