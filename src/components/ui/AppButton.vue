<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "solid" | "outline" | "quiet";
    size?: "sm" | "md";
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    block?: boolean;
  }>(),
  { variant: "solid", size: "md", type: "button", disabled: false, block: false },
);
</script>

<template>
  <button
    :type="type"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  border-radius: var(--r-2);
  border: 1px solid transparent;
  font-family: var(--font-ui);
  font-weight: 500;
  cursor: pointer;
  /* Solo transform/opacity: el cambio de color es inmediato, sin animar
     propiedades que disparen repintados costosos. */
  transition:
    transform var(--dur-fast) var(--ease-standard),
    opacity var(--dur-fast) var(--ease-standard);
}
.btn--md {
  font-size: var(--fs-16);
  padding: var(--sp-2) var(--sp-4);
  min-height: 44px;
}
.btn--sm {
  font-size: var(--fs-14);
  padding: var(--sp-1) var(--sp-3);
  min-height: 44px;
}
.btn--block {
  width: 100%;
}
.btn--solid {
  background: var(--color-realidad);
  color: var(--paper);
  border-color: var(--color-realidad);
}
.btn--solid:hover:not(:disabled) {
  opacity: 0.88;
}
.btn--outline {
  background: transparent;
  color: var(--color-prediccion);
  border-color: var(--color-line);
}
.btn--outline:hover:not(:disabled) {
  background: var(--paper);
}
.btn--quiet {
  background: transparent;
  color: var(--color-divergencia);
}
.btn--quiet:hover:not(:disabled) {
  background: var(--paper);
  color: var(--color-prediccion);
}
.btn:active:not(:disabled) {
  transform: translateY(1px);
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.btn:focus-visible {
  outline: 2px solid var(--color-prediccion);
  outline-offset: var(--sp-1);
}
</style>