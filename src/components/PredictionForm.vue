<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { parseIterations, validatePrediction } from "../domain/pact/analysis";
import type { PactExerciseDefinition } from "../domain/pact/exercises";
import type { PactPrediction, PredictionInput } from "../domain/pact/types";

const props = withDefaults(
  defineProps<{
    exercise: PactExerciseDefinition;
    code?: string;
    prediction?: PactPrediction | null;
    submitLabel?: string;
    testIdPrefix?: string;
  }>(),
  {
    prediction: null,
    submitLabel: "Guardar predicción",
    testIdPrefix: "prediction",
    code: "",
  },
);

const emit = defineEmits<{ submit: [input: PredictionInput] }>();

const expectedOutput = ref("");
const explanation = ref("");
const confidence = ref(50);
const iterationsText = ref("");
const variableInputs = reactive<Record<string, string>>({});
const localError = ref<string | null>(null);
const showReview = ref(false);

function reset(): void {
  expectedOutput.value = "";
  explanation.value = "";
  confidence.value = 50;
  iterationsText.value = "";
  localError.value = null;
  showReview.value = false;
  for (const key of Object.keys(variableInputs)) delete variableInputs[key];
  for (const name of props.exercise.variablesToPredict) variableInputs[name] = "";
}

watch(
  () => props.exercise.exerciseId,
  () => reset(),
  { immediate: true },
);

const parsedVariables = computed<Record<string, number>>(() => {
  const values: Record<string, number> = {};
  for (const name of props.exercise.variablesToPredict) {
    const raw = variableInputs[name]?.trim() ?? "";
    if (raw.length === 0) continue;
    const value = Number(raw);
    if (Number.isFinite(value)) values[name] = value;
  }
  return values;
});

const parsedIterations = computed<number[] | null>(() => parseIterations(iterationsText.value));

const input = computed<PredictionInput>(() => ({
  expectedOutput: expectedOutput.value,
  expectedVariables: parsedVariables.value,
  expectedIterations: parsedIterations.value ?? [],
  explanation: explanation.value,
  confidence: Number(confidence.value),
}));

const errors = computed(() => {
  const found = validatePrediction(input.value);
  if (parsedIterations.value === null) found.push("Las vueltas deben ser números enteros positivos separados por comas.");
  return found;
});

const canSubmit = computed(() => errors.value.length === 0 && props.prediction === null);

function variableId(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function onSubmit(): void {
  localError.value = null;
  if (errors.value.length > 0) {
    localError.value = errors.value.join(" ");
    return;
  }
  emit("submit", input.value);
}

function toggleReview(): void {
  showReview.value = !showReview.value;
}

function getConfidenceLabel(value: number): string {
  if (value < 30) return "Baja";
  if (value < 60) return "Media";
  if (value < 85) return "Alta";
  return "Muy alta";
}
</script>

<template>
  <div class="prediction-form-wrapper" :data-testid="testIdPrefix">
    <!-- Locked State - Prediction Already Submitted -->
    <section v-if="prediction" class="card prediction-locked animate-lock" :data-testid="`${testIdPrefix}-locked`" aria-labelledby="locked-title">
      <header class="locked-header">
        <div class="locked-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            <circle cx="12" cy="16" r="1.5" fill="currentColor" />
          </svg>
        </div>
        <div class="locked-meta">
          <div class="locked-badge">
            <span class="locked-dot" aria-hidden="true"></span>
            Respuesta bloqueada para el análisis
          </div>
          <h3 id="locked-title">Predicción registrada</h3>
          <p class="muted">Se conserva tal como la enviaste antes de ejecutar y no puede modificarse.</p>
        </div>
      </header>

      <dl class="prediction-readout">
        <div>
          <dt>Lo que esperabas ver</dt>
          <dd><code :data-testid="`${testIdPrefix}-saved-output`">{{ prediction.expectedOutput }}</code></dd>
        </div>
        <div v-if="exercise.expectedIterations.length > 0">
          <dt>Vueltas que esperabas</dt>
          <dd>{{ prediction.expectedIterations.length ? prediction.expectedIterations.join(", ") : "No registradas" }}</dd>
        </div>
        <div>
          <dt>Valores de los datos</dt>
          <dd>
            <template v-if="Object.keys(prediction.expectedVariables).length">
              {{ Object.entries(prediction.expectedVariables).map(([name, value]) => `${name} = ${value}`).join(", ") }}
            </template>
            <template v-else class="muted">No registrados</template>
          </dd>
        </div>
        <div>
          <dt>Confianza</dt>
          <dd>
            <span class="confidence-chip">{{ prediction.confidence }}/100</span>
            <span class="muted">(no es una calificación)</span>
          </dd>
        </div>
        <div class="wide">
          <dt>Por qué lo pensabas</dt>
          <dd class="explanation-quote">“{{ prediction.explanation }}”</dd>
        </div>
      </dl>
    </section>

    <!-- Active Prediction Form -->
    <form v-else class="prediction-form" @submit.prevent="onSubmit" novalidate>
      <!-- Exercise Context -->
      <div class="exercise-context">
        <p class="prediction-question" :data-testid="`${testIdPrefix}-question`">{{ exercise.predictionQuestion }}</p>
        <details class="code-reference" v-if="code">
          <summary>Ver código del ejercicio</summary>
          <pre><code>{{ code }}</code></pre>
        </details>
      </div>

      <!-- Expected Output -->
      <div class="field" :data-testid="`${testIdPrefix}-output-field`">
        <label class="field-label" for="expected-output">
          <span>¿Qué crees que aparecerá?</span>
          <span class="field-required">*</span>
        </label>
        <textarea
          id="expected-output"
          v-model="expectedOutput"
          rows="3"
          :data-testid="`${testIdPrefix}-output`"
          placeholder="Escribe la salida exacta que esperas ver en consola"
          @input="localError = null"
        ></textarea>
        <p v-if="errors.includes('El resultado esperado es obligatorio.')" class="field-error" role="alert">
          El resultado esperado es obligatorio.
        </p>
      </div>

      <!-- Variable Predictions -->
      <fieldset v-if="exercise.variablesToPredict.length" class="field-group" :data-testid="`${testIdPrefix}-variables-fieldset`">
        <legend class="field-label">¿Qué valor tendrá cada dato al final? <span class="muted">(opcional)</span></legend>
        <div class="variable-grid">
          <label v-for="name in exercise.variablesToPredict" :key="name" class="variable-field">
            <span class="variable-name"><code>{{ name }}</code></span>
            <input
              v-model="variableInputs[name]"
              type="text"
              inputmode="numeric"
              :data-testid="`${testIdPrefix}-variable-${variableId(name)}`"
              :id="`${testIdPrefix}-variable-${variableId(name)}`"
              placeholder="—"
              @input="localError = null"
            />
          </label>
        </div>
      </fieldset>

      <!-- Iterations -->
      <div v-if="exercise.expectedIterations.length > 0" class="field" :data-testid="`${testIdPrefix}-iterations-field`">
        <label class="field-label" for="iterations">
          <span>¿Cuántas vueltas hará el programa?</span>
          <span class="muted">(opcional)</span>
        </label>
        <p id="iterations-help" class="field-hint">
          Si el programa repite instrucciones, escribe el número de cada vuelta (por ejemplo: <code>1, 2, 3</code>).
        </p>
        <input
          id="iterations"
          v-model="iterationsText"
          type="text"
          :data-testid="`${testIdPrefix}-iterations`"
          placeholder="Ej: 1, 2, 3"
          aria-describedby="iterations-help"
          @input="localError = null"
        />
        <p v-if="parsedIterations === null" class="field-error" role="alert">
          Las vueltas deben ser números enteros positivos separados por comas.
        </p>
        <p v-else-if="parsedIterations.length" class="field-hint iterations-preview" role="status">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
          {{ parsedIterations.length }} vuelta{{ parsedIterations.length !== 1 ? 's' : '' }}: {{ parsedIterations.join(", ") }}
        </p>
      </div>

      <!-- Explanation -->
      <div class="field" :data-testid="`${testIdPrefix}-explanation-field`">
        <label class="field-label" for="explanation">
          <span>¿Por qué crees que ocurrirá eso?</span>
          <span class="field-required">*</span>
        </label>
        <textarea
          id="explanation"
          v-model="explanation"
          rows="4"
          :data-testid="`${testIdPrefix}-explanation`"
          :placeholder="exercise.explanationPrompt"
          @input="localError = null"
        ></textarea>
        <p v-if="errors.includes('La explicación es obligatoria.')" class="field-error" role="alert">
          La explicación es obligatoria.
        </p>
      </div>

      <!-- Confidence Slider -->
      <div class="field field-confidence" :data-testid="`${testIdPrefix}-confidence-field`">
        <div class="confidence-header">
          <label class="field-label" for="confidence">Confianza en tu predicción</label>
          <span class="confidence-value" aria-live="polite">
            <span class="conf-num">{{ confidence }}%</span>
            <span class="conf-badge" :data-level="confidence < 30 ? 'low' : confidence < 60 ? 'mid' : confidence < 85 ? 'high' : 'max'">
              {{ getConfidenceLabel(confidence) }}
            </span>
          </span>
        </div>
        <div class="confidence-slider-wrap">
          <input
            id="confidence"
            v-model.number="confidence"
            type="range"
            min="0"
            max="100"
            step="1"
            :data-testid="`${testIdPrefix}-confidence`"
            :aria-valuenow="confidence"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Nivel de confianza"
            :style="{ '--fill-percent': confidence + '%' }"
          />
          <div class="confidence-ticks" aria-hidden="true">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        </div>
        <p class="field-hint">La confianza no se convierte en calificación; solo registra tu certeza para comparar con la evidencia.</p>
      </div>

      <!-- Review Panel -->
      <button
        type="button"
        class="review-toggle"
        @click="toggleReview"
        :aria-expanded="showReview"
        aria-controls="prediction-review"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
        <span>{{ showReview ? 'Ocultar' : 'Mostrar' }} revisión previa</span>
      </button>

      <section
        id="prediction-review"
        v-show="showReview"
        class="prediction-review animate-slide-down"
        :data-testid="`${testIdPrefix}-review`"
        aria-label="Revisión de tu predicción"
      >
        <header class="review-header">
          <strong>Revisa antes de enviar</strong>
          <span class="review-status" :class="{ valid: canSubmit, invalid: !canSubmit && (expectedOutput || explanation) }">
            {{ canSubmit ? '✓ Lista para enviar' : 'Completa los campos obligatorios' }}
          </span>
        </header>
        <dl class="review-grid">
          <div>
            <dt>Resultado esperado</dt>
            <dd><code>{{ expectedOutput.trim() || "(sin escribir)" }}</code></dd>
          </div>
          <div>
            <dt>Variables</dt>
            <dd>
              {{ Object.keys(parsedVariables).length
                ? Object.entries(parsedVariables).map(([n, v]) => `${n} = ${v}`).join(", ")
                : '<span class="muted">no registradas</span>' }}
            </dd>
          </div>
          <div>
            <dt>Iteraciones</dt>
            <dd>
              {{ parsedIterations === null
                ? '<span class="field-error">valor no válido</span>'
                : parsedIterations.length
                  ? parsedIterations.join(", ")
                  : '<span class="muted">no registradas</span>' }}
            </dd>
          </div>
          <div>
            <dt>Explicación</dt>
            <dd>{{ explanation.trim() || '<span class="muted">sin escribir</span>' }}</dd>
          </div>
          <div>
            <dt>Confianza</dt>
            <dd>{{ confidence }}/100 — {{ getConfidenceLabel(confidence) }}</dd>
          </div>
        </dl>
      </section>

      <!-- Global Error -->
      <div v-if="localError" class="alert alert-danger" role="alert">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span class="alert-content">{{ localError }}</span>
      </div>

      <!-- Submit Button -->
      <div class="form-actions">
        <button
          type="submit"
          class="btn btn-primary btn-lg btn-block btn-lock-submit"
          :disabled="!canSubmit"
          :data-testid="`${testIdPrefix}-submit`"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          {{ submitLabel }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
/* ── Wrapper ────────────────────────────────────────────────────── */
.prediction-form-wrapper { display: grid; gap: var(--space-5); }

/* ── Locked State ───────────────────────────────────────────────── */
.prediction-locked {
  border: 1px solid rgba(61, 220, 151, 0.28);
  background:
    radial-gradient(ellipse at 90% 10%, rgba(61, 220, 151, 0.07), transparent 60%),
    rgba(10, 13, 18, 0.95);
  box-shadow: 0 12px 32px -10px rgba(0, 0, 0, 0.6), 0 0 20px -8px rgba(61, 220, 151, 0.15);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  position: relative;
  overflow: hidden;
}

.prediction-locked::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #3ddc97, #5b7cff);
}

.animate-lock {
  animation: lockEntry 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes lockEntry {
  from {
    opacity: 0.8;
    transform: translateY(4px) scale(0.995);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.locked-header {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}

.locked-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(61, 220, 151, 0.12);
  color: var(--color-success);
  border: 1px solid rgba(61, 220, 151, 0.3);
  border-radius: var(--radius-md);
  box-shadow: 0 0 16px -4px rgba(61, 220, 151, 0.25);
}

.locked-meta {
  flex: 1;
  min-width: 0;
}

.locked-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-success);
  background: rgba(61, 220, 151, 0.1);
  border: 1px solid rgba(61, 220, 151, 0.25);
  padding: 3px 9px;
  border-radius: var(--radius-full);
  margin-bottom: var(--space-1);
}

.locked-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3ddc97;
  box-shadow: 0 0 6px #3ddc97;
}

.locked-header h3 {
  margin: 0 0 0.25rem;
  font-size: var(--text-xl);
  font-family: var(--font-display);
  color: var(--color-ink);
}

.locked-header p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.prediction-readout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-4);
  margin: 0;
}

.prediction-readout dt {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-muted);
  margin-bottom: var(--space-1);
}

.prediction-readout dd {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink);
}

.prediction-readout code {
  font-family: var(--font-mono);
  font-size: var(--text-base);
  word-break: break-all;
  padding: 3px 8px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  color: var(--color-brand-light);
}

.confidence-chip {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-brand-light);
  margin-right: 0.35rem;
}

.explanation-quote {
  font-family: var(--font-serif);
  font-size: 1.05rem;
  line-height: var(--leading-relaxed);
  color: var(--color-paper);
  background: rgba(0, 0, 0, 0.25);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border-left: 2px solid var(--color-line-strong);
}

.prediction-readout .wide {
  grid-column: 1 / -1;
}

/* ── Active Form ────────────────────────────────────────────────── */
.prediction-form {
  display: grid;
  gap: var(--space-4);
}

.exercise-context {
  display: grid;
  gap: var(--space-3);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-line);
}

.prediction-question {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
  margin: 0;
  line-height: var(--leading-snug);
}

.code-reference {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.code-reference summary {
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg-subtle);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  list-style: none;
  display: flex;
  align-items: center;
}

.code-reference summary::-webkit-details-marker { display: none; }
.code-reference summary::before {
  content: "›";
  display: inline-block;
  font-size: 1.2rem;
  margin-right: var(--space-2);
  transition: transform 0.2s ease;
}
.code-reference[open] summary::before { transform: rotate(90deg); }
.code-reference pre {
  margin: 0;
  border-radius: 0;
  border-top: 1px solid var(--color-line);
  max-height: 280px;
  background: var(--color-bg-deep);
}

/* ── Form Fields ────────────────────────────────────────────────── */
.field {
  display: grid;
  gap: var(--space-2);
}

.field-label {
  font-size: var(--text-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink-soft);
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
}

.field-required {
  color: var(--color-signal);
  font-weight: bold;
}

.field-hint {
  font-size: var(--text-xs);
  color: var(--color-muted);
  margin: 0;
}

.field input,
.field textarea {
  width: 100%;
  font-family: inherit;
  font-size: var(--text-base);
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-line-strong);
  border-radius: var(--radius-md);
  color: var(--color-ink);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.field textarea {
  line-height: var(--leading-normal);
  resize: vertical;
}

.field input:focus,
.field textarea:focus {
  border-color: var(--color-brand);
  background: var(--color-bg-raised);
  box-shadow: 0 0 0 3px var(--color-brand-lighter), 0 0 16px -4px var(--color-brand-lighter);
  outline: none;
}

.field-group {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  background: var(--color-bg-subtle);
}

.variable-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.variable-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 130px;
  flex: 1;
}

.variable-name {
  font-size: var(--text-sm);
  font-family: var(--font-mono);
  color: var(--color-ink-soft);
}

.iterations-preview {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  margin: 0;
  color: var(--color-success);
  font-size: var(--text-sm);
}

/* ── Confidence Slider Enhancements ─────────────────────────────── */
.field-confidence {
  padding: var(--space-3);
  background: rgba(0, 0, 0, 0.02);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
}

.confidence-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.confidence-value {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.conf-num {
  font-family: var(--font-mono);
  font-size: var(--text-base);
  font-weight: 700;
  color: var(--color-ink);
}

.conf-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  padding: 2px 7px;
  border-radius: var(--radius-full);
  font-weight: 600;
  text-transform: uppercase;
}

.conf-badge[data-level="low"] {
  background: rgba(142, 140, 136, 0.15);
  color: var(--color-muted);
}
.conf-badge[data-level="mid"] {
  background: rgba(244, 193, 83, 0.15);
  color: var(--color-warning);
}
.conf-badge[data-level="high"] {
  background: rgba(91, 124, 255, 0.15);
  color: var(--color-brand-light);
}
.conf-badge[data-level="max"] {
  background: rgba(61, 220, 151, 0.15);
  color: var(--color-success);
}

.confidence-slider-wrap {
  position: relative;
  margin: var(--space-2) 0;
}

.confidence-slider-wrap input[type="range"] {
  width: 100%;
  -webkit-appearance: none;
  appearance: none;
  height: 8px;
  border-radius: var(--radius-full);
  background: linear-gradient(
    to right,
    var(--color-brand) 0%,
    var(--color-brand) var(--fill-percent, 50%),
    rgba(0, 0, 0, 0.08) var(--fill-percent, 50%),
    rgba(0, 0, 0, 0.08) 100%
  );
  outline: none;
  cursor: pointer;
  padding: 0;
}

.confidence-slider-wrap input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #f0ede6;
  border: 2px solid var(--color-brand);
  box-shadow: 0 0 10px rgba(91, 124, 255, 0.5);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.confidence-slider-wrap input[type="range"]::-webkit-slider-thumb:hover {
  transform: scale(1.18);
  box-shadow: 0 0 16px var(--color-brand);
}

.confidence-ticks {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted-light);
  padding: 0 4px;
}

/* ── Review Panel ───────────────────────────────────────────────── */
.review-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: transparent;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  cursor: pointer;
  transition: all 0.2s ease;
}

.review-toggle:hover {
  background: var(--color-bg-subtle);
  border-color: var(--color-line-strong);
  color: var(--color-ink);
}

.review-toggle svg {
  transition: transform 0.2s ease;
}
.review-toggle[aria-expanded="true"] svg {
  transform: rotate(180deg);
}

.prediction-review {
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}

.review-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-3);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-line);
}

.review-status {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}
.review-status.valid {
  background: rgba(61, 220, 151, 0.12);
  color: var(--color-success);
}
.review-status.invalid {
  background: rgba(244, 193, 83, 0.12);
  color: var(--color-warning);
}

.review-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-3);
  margin: 0;
}

.review-grid dt {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
  margin-bottom: 2px;
}
.review-grid dd {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink);
}

/* ── Form Actions ───────────────────────────────────────────────── */
.form-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.btn-lock-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  box-shadow: 0 4px 16px -2px rgb(var(--ink-rgb) / 0.4);
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-lock-submit:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px -4px rgb(var(--ink-rgb) / 0.55);
}

.btn-lock-submit:not(:disabled):active {
  transform: translateY(1px);
}

/* ── Responsive ─────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .prediction-readout {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .animate-lock,
  .btn-lock-submit,
  .confidence-slider-wrap input[type="range"]::-webkit-slider-thumb {
    transition: none !important;
    animation: none !important;
    transform: none !important;
  }
}
</style>
