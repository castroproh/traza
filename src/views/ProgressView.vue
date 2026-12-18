<script setup lang="ts">
import { computed } from "vue";
import { usePact } from "../composables/usePact";
import { PACT_STAGE_PRESENTATION } from "../components/patterns/patternMeta";
import { PATTERNS } from "../domain/diagnosis/hypotheses";
import { getAllLessons, registerLesson } from "../content/lessons";
import { lesson01 } from "../content/lessons/0.1";
import { plural } from "../content/interface/copy.es";

// La vista de progreso también lista el catálogo publicado, así que necesita
// el mismo registro que Aprender (el registro vive en memoria).
registerLesson(lesson01);

const emit = defineEmits<{
  (event: "open-learn"): void;
  (event: "open-experiment"): void;
  (event: "open-session"): void;
}>();

const pact = usePact();

const session = pact.session;
const stage = pact.stage;
const allLessons = getAllLessons();
const hasAnyProgress = computed(() => session.value !== null);
const hasPactSession = computed(() => session.value !== null);

const patternName = computed(() => {
  if (!session.value) return "Sin práctica";
  return PATTERNS.find((item) => item.id === session.value?.patternId)?.name ?? session.value.patternId;
});

const isCompleted = computed(() => stage.value === "completed");
const currentStageIndex = computed(() => {
  if (!session.value) return -1;
  if (stage.value === "completed") return PACT_STAGE_PRESENTATION.length;
  return PACT_STAGE_PRESENTATION.findIndex((item) => item.id === stage.value);
});
const currentStageLabel = computed(() => {
  if (isCompleted.value) return "Completada";
  return PACT_STAGE_PRESENTATION[currentStageIndex.value]?.label ?? "Predicción";
});
const progressText = computed(() => {
  if (!session.value) return "Sin datos";
  if (isCompleted.value) return "4 de 4 etapas";
  return `Etapa ${Math.max(currentStageIndex.value + 1, 1)} de ${PACT_STAGE_PRESENTATION.length}`;
});

const lessonsByLevel = computed(() => {
  const grouped: Record<number, typeof allLessons> = {};
  for (const lesson of allLessons) {
    if (!grouped[lesson.level]) grouped[lesson.level] = [];
    (grouped[lesson.level] as typeof allLessons).push(lesson);
  }
  return grouped;
});

const levelOrder = computed(() =>
  Object.keys(lessonsByLevel.value ?? {})
    .map(Number)
    .sort((a, b) => a - b),
);

const levelLabels: Record<number, string> = {
  0: "Primer contacto",
  1: "Variables y datos",
  2: "Operaciones",
  3: "Interacción",
  4: "Decisiones",
  5: "Repeticiones",
  6: "Acumuladores y listas",
  7: "Funciones",
  8: "Integración",
};

function exportProgress(): void {
  const data = {
    pactSession: session.value
      ? {
          patternId: session.value.patternId,
          stage: session.value.stage,
          sessionId: session.value.sessionId,
        }
      : null,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `traza-progreso-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="progress-view">
    <header class="registry-head">
      <div class="registry-head-copy">
        <p class="eyebrow">Mi Progreso</p>
        <h1 id="progress-title">Tu avance en TRAZA</h1>
        <p class="registry-lead">
          Solo datos reales guardados en este navegador. Sin cuentas, sin comparaciones
          y sin métricas que la aplicación no pueda comprobar.
        </p>
      </div>
      <button type="button" class="btn btn-secondary" @click="exportProgress">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
        Exportar progreso
      </button>
    </header>

    <section class="registry-section" aria-labelledby="progress-summary-title">
      <header class="registry-section-head">
        <h2 id="progress-summary-title">Registro actual</h2>
        <span class="registry-section-meta">{{ hasPactSession ? progressText : "Sin sesión PACT" }}</span>
      </header>

      <div v-if="!hasAnyProgress" class="registry-empty">
        <p>
          <strong>Aún no hay progreso guardado.</strong>
          Empieza una lección o abre una práctica guiada; cuando registres una predicción,
          aparecerá aquí el estado real de tu recorrido.
        </p>
        <div class="registry-empty-actions">
          <button type="button" class="btn btn-primary" @click="emit('open-learn')">Empezar una lección</button>
          <button type="button" class="btn btn-secondary" @click="emit('open-experiment')">Abrir una práctica</button>
        </div>
      </div>

      <div v-else class="session-register">
        <dl class="register-facts">
          <div>
            <dt>Práctica</dt>
            <dd>{{ patternName }}</dd>
          </div>
          <div>
            <dt>Etapa</dt>
            <dd>{{ currentStageLabel }}</dd>
          </div>
          <div>
            <dt>Avance</dt>
            <dd>{{ progressText }}</dd>
          </div>
          <div class="register-action">
            <button type="button" class="btn btn-primary btn-sm" @click="emit('open-session')">
              {{ isCompleted ? "Ver resumen" : "Continuar sesión" }}
            </button>
          </div>
        </dl>

        <ol class="stage-register" aria-label="Etapas de la sesión PACT">
          <li
            v-for="(item, index) in PACT_STAGE_PRESENTATION"
            :key="item.id"
            :data-state="
              isCompleted || index < currentStageIndex
                ? 'done'
                : index === currentStageIndex
                  ? 'current'
                  : 'pending'
            "
          >
            <span class="stage-register-index">{{ String(index + 1).padStart(2, "0") }}</span>
            <span class="stage-register-dot" aria-hidden="true"></span>
            <span class="stage-register-label">{{ item.label }}</span>
            <span class="stage-register-state">
              {{
                isCompleted || index < currentStageIndex
                  ? "Registrada"
                  : index === currentStageIndex
                    ? "En curso"
                    : "Pendiente"
              }}
            </span>
          </li>
        </ol>
      </div>
    </section>

    <section class="registry-section" aria-labelledby="lessons-title">
      <header class="registry-section-head">
        <h2 id="lessons-title">Lecciones disponibles</h2>
        <span class="registry-section-meta">
          {{ plural(allLessons.length, "lección publicada", "lecciones publicadas") }}
        </span>
      </header>

      <div v-for="level in levelOrder" :key="level" class="level-register">
        <header class="level-register-head">
          <span class="level-register-number">Nivel {{ level }}</span>
          <h3>{{ levelLabels[level] || `Nivel ${level}` }}</h3>
          <span class="level-register-count">{{ lessonsByLevel[level]?.length || 0 }}</span>
        </header>
        <ul class="lesson-register">
          <li v-for="lesson in lessonsByLevel[level]" :key="lesson.id">
            <span class="lesson-register-id">{{ lesson.id }}</span>
            <span class="lesson-register-title">{{ lesson.title }}</span>
            <span class="lesson-register-concept">{{ lesson.concept }}</span>
            <span class="lesson-register-status">Disponible</span>
          </li>
        </ul>
      </div>

      <p class="registry-note">
        El avance dentro de cada lección todavía no se guarda. Esta lista muestra
        únicamente las lecciones publicadas, no un porcentaje estimado.
      </p>
    </section>

    <aside class="progress-note" aria-label="Privacidad y límites">
      <p class="eyebrow">Privacidad</p>
      <p>
        La sesión se guarda solo en el almacenamiento local de este dispositivo.
        Puedes exportarla cuando quieras y no se envía a ningún servidor.
      </p>
    </aside>
  </div>
</template>

<style scoped>
.progress-view {
  display: grid;
  width: 100%;
  gap: clamp(2rem, 4vw, 3rem);
  max-width: 76rem;
  margin: 0 auto;
  padding-top: var(--space-4);
  min-width: 0;
}

.registry-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-5);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 2px solid var(--ink);
}

.registry-head-copy {
  max-width: 58ch;
}

.registry-head h1 {
  margin: 0.45rem 0 0;
  font-size: clamp(2rem, 4vw, 3.4rem);
  letter-spacing: -0.04em;
}

.registry-lead {
  margin: var(--space-3) 0 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.registry-section {
  display: grid;
  gap: var(--space-4);
}

.registry-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-line);
}

.registry-section-head h2 {
  margin: 0;
  font-size: var(--text-lg);
  letter-spacing: -0.02em;
}

.registry-section-meta {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.registry-empty {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5) 0;
  border-bottom: 1px dashed var(--rule-strong);
}

.registry-empty p {
  max-width: 60ch;
  margin: 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.registry-empty strong {
  color: var(--color-ink);
}

.registry-empty-actions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.register-facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--color-line);
}

.register-facts div {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
}

.register-facts dt {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.register-facts dd {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--text-xl);
  letter-spacing: -0.02em;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.register-action {
  align-content: end;
  justify-items: end;
}

.stage-register {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.stage-register li {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr);
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-3) var(--space-3) 0;
  border-right: 1px dotted var(--rule);
  transition: border-color var(--transition-fast), background-color var(--transition-fast), color var(--transition-fast);
}

.stage-register li:last-child {
  border-right: 0;
}

.stage-register-index {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  color: var(--ink-3);
  transition: color var(--transition-fast);
}

.stage-register-dot {
  width: 8px;
  height: 8px;
  border: 1px solid var(--rule-strong);
  border-radius: 50%;
  background: transparent;
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}

.stage-register-label {
  font-size: var(--fs-14);
  color: var(--color-ink-soft);
  transition: color var(--transition-fast);
}

.stage-register-state {
  grid-column: 2 / -1;
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.stage-register li[data-state="done"] .stage-register-dot {
  background: var(--color-success);
  border-color: var(--color-success);
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}

.stage-register li[data-state="done"] .stage-register-label {
  color: var(--color-success);
  transition: color var(--transition-fast);
}

.stage-register li[data-state="current"] .stage-register-dot {
  background: var(--color-brand);
  border-color: var(--color-brand);
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}

.stage-register li[data-state="current"] .stage-register-label {
  color: var(--color-ink);
  font-weight: var(--font-weight-semibold);
  transition: color var(--transition-fast), font-weight var(--transition-fast);
}

.stage-register li[data-state="current"] .stage-register-state {
  color: var(--color-brand);
  transition: color var(--transition-fast);
}

.stage-register li[data-state="pending"] .stage-register-dot {
  background: transparent;
  border-color: var(--color-line-strong);
  transition: border-color var(--transition-fast);
}

.stage-register li[data-state="pending"] .stage-register-label {
  color: var(--color-muted);
  transition: color var(--transition-fast);
}

.level-register {
  display: grid;
  gap: var(--space-2);
}

.level-register-head {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  padding-top: var(--space-3);
}

.level-register-number {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--divergencia);
}

.level-register-head h3 {
  margin: 0;
  font-size: var(--text-base);
}

.level-register-count {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lesson-register {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.lesson-register li {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr) minmax(0, 0.9fr) auto;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-line);
}

.lesson-register-id {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lesson-register-title {
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.lesson-register-concept {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.lesson-register-status {
  padding: 0.18rem 0.4rem;
  border: 1px solid var(--realidad);
  border-radius: var(--r-1);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--realidad);
}

.registry-note {
  margin: 0;
  max-width: 68ch;
  color: var(--ink-3);
  font-size: var(--fs-14);
  line-height: var(--leading-relaxed);
}

.progress-note {
  max-width: 72ch;
  padding: var(--space-3) var(--space-4);
  border-left: 3px solid var(--prediccion);
  background: var(--prediccion-wash);
}

.progress-note p:not(.eyebrow) {
  margin: 0.3rem 0 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

@media (max-width: 900px) {
  .register-facts {
    grid-template-columns: 1fr 1fr;
  }
  .register-action {
    justify-items: start;
  }
  .stage-register {
    grid-template-columns: 1fr 1fr;
  }
  .stage-register li:nth-child(2) {
    border-right: 0;
  }
  .stage-register li:nth-child(-n + 2) {
    border-bottom: 1px dotted var(--rule);
  }
}

@media (max-width: 640px) {
  .registry-head {
    align-items: flex-start;
    flex-direction: column;
  }
  .register-facts {
    grid-template-columns: 1fr;
  }
  .stage-register {
    grid-template-columns: 1fr;
  }
  .stage-register li {
    border-right: 0;
    border-bottom: 1px dotted var(--rule);
  }
  .stage-register li:last-child {
    border-bottom: 0;
  }
  .lesson-register li {
    grid-template-columns: 2.8rem minmax(0, 1fr) auto;
  }
  .lesson-register-concept {
    display: none;
  }
}
</style>
