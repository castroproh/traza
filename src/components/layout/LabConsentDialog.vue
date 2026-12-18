<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{
  (event: "accept"): void;
  (event: "cancel"): void;
}>();

const dialog = ref<HTMLDialogElement | null>(null);
const acceptButton = ref<HTMLButtonElement | null>(null);

watch(
  () => props.open,
  async (open) => {
    await nextTick();
    const element = dialog.value;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      acceptButton.value?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  },
);

function cancel(): void {
  emit("cancel");
}

function accept(): void {
  emit("accept");
}

onBeforeUnmount(() => {
  if (dialog.value?.open) dialog.value.close();
});
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="consent-dialog"
      aria-labelledby="lab-consent-title"
      aria-describedby="lab-consent-description"
      @cancel.prevent="cancel"
    >
      <div class="consent-body">
        <p class="consent-kicker">Antes de ejecutar</p>
        <h2 id="lab-consent-title">Código libre en tu navegador</h2>
        <div id="lab-consent-description" class="consent-copy">
          <p>
            El Laboratorio ejecuta Python con Pyodide dentro de esta pestaña. Los controles
            reducen riesgos conocidos, pero <strong>no son un sandbox</strong>: no aíslan código
            malicioso.
          </p>
          <p>
            Ejecuta solo código propio o de una fuente en la que confíes. No pegues código de
            sitios desconocidos. Tus programas no se envían a un servidor.
          </p>
        </div>
        <div class="consent-actions">
          <button type="button" class="btn btn-secondary" @click="cancel">Cancelar</button>
          <button ref="acceptButton" type="button" class="btn btn-primary" @click="accept">
            Aceptar y ejecutar
          </button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.consent-dialog {
  width: min(560px, calc(100vw - 2rem));
  max-width: 560px;
  padding: 0;
  border: 1px solid var(--ink);
  border-radius: var(--r-2);
  background: var(--surface);
  color: var(--ink);
}

.consent-dialog::backdrop {
  background: rgb(12 13 17 / 58%);
}

.consent-body {
  display: grid;
  gap: var(--sp-4);
  padding: clamp(1.25rem, 4vw, 2rem);
}

.consent-kicker {
  margin: 0;
  color: var(--ink-3);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.consent-body h2 {
  margin: 0;
  font-size: var(--fs-22);
  line-height: 1.2;
}

.consent-copy {
  display: grid;
  gap: var(--sp-3);
  color: var(--ink-2);
  font-size: var(--fs-15);
  line-height: 1.55;
}

.consent-copy p {
  margin: 0;
}

.consent-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--sp-2);
  padding-top: var(--sp-2);
}

@media (prefers-reduced-motion: no-preference) {
  .consent-dialog[open] {
    animation: consent-in var(--dur-fast) var(--ease-enter) both;
  }
}

@keyframes consent-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (forced-colors: active) {
  .consent-dialog {
    border: 2px solid CanvasText;
  }
}
</style>
