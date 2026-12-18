<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { parseIterations, validatePrediction } from "../../domain/pact/analysis";
import type { PactExerciseDefinition } from "../../domain/pact/exercises";
import type { PactPrediction, PredictionInput } from "../../domain/pact/types";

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
const attemptedSubmit = ref(false);
const touched = reactive({
  output: false,
  explanation: false,
  iterations: false,
});

function reset(): void {
  expectedOutput.value = "";
  explanation.value = "";
  confidence.value = 50;
  iterationsText.value = "";
  localError.value = null;
  showReview.value = false;
  attemptedSubmit.value = false;
  touched.output = false;
  touched.explanation = false;
  touched.iterations = false;
  for (const key of Object.keys(variableInputs)) delete variableInputs[key];
  for (const name of props.exercise.variablesToPredict) variableInputs[name] = "";
}

watch(
  () => props.exercise.exerciseId,
  () => reset(),
  { immediate: true },
);

const variableState = computed<{
  values: Record<string, number>;
  errors: Record<string, string>;
}>(() => {
  const values: Record<string, number> = {};
  const varErrors: Record<string, string> = {};
  for (const name of props.exercise.variablesToPredict) {
    const raw = variableInputs[name]?.trim() ?? "";
    if (raw.length === 0) continue;
    const value = Number(raw);
    if (Number.isFinite(value)) {
      values[name] = value;
    } else {
      varErrors[name] = `El valor de ${name} debe ser un número.`;
    }
  }
  return { values, errors: varErrors };
});

const parsedVariables = computed<Record<string, number>>(() => variableState.value.values);
const variableErrors = computed<Record<string, string>>(() => variableState.value.errors);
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
  for (const message of Object.values(variableErrors.value)) {
    found.push(message);
  }
  if (parsedIterations.value === null) {
    found.push("Las vueltas deben ser números enteros positivos separados por comas.");
  }
  return found;
});

const showOutputError = computed(
  () => (touched.output || attemptedSubmit.value) && errors.value.includes("Escribe el resultado que esperas."),
);
const showExplanationError = computed(
  () =>
    (touched.explanation || attemptedSubmit.value) &&
    errors.value.includes("Explica brevemente tu razonamiento."),
);

const canSubmit = computed(() => errors.value.length === 0 && props.prediction === null);

function variableId(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function fieldId(suffix: string): string {
  return `${props.testIdPrefix}-${suffix}`;
}

function onSubmit(): void {
  attemptedSubmit.value = true;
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
    <!-- Estado bloqueado: predicción registrada e inmutable -->
    <section
      v-if="prediction"
      class="prediction-locked animate-lock"
      :data-testid="`${testIdPrefix}-locked`"
      :aria-labelledby="fieldId('locked-title')"
    >
      <header class="locked-header">
        <div class="locked-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            <circle cx="12" cy="16" r="1.5" fill="currentColor" />
          </svg>
        </div>
        <div class="locked-meta">
          <div class="locked-badge">
            <span class="locked-dot" aria-hidden="true"></span>
            Trazo de predicción · inmutable
          </div>
          <h3 :id="fieldId('locked-title')">Predicción registrada</h3>
          <p>Se conserva tal como la enviaste antes de ejecutar y no puede modificarse.</p>
        </div>
      </header>

      <dl class="prediction-readout">
        <div>
          <dt>Lo que esperabas ver</dt>
          <dd><code :data-testid="`${testIdPrefix}-saved-output`">{{ prediction.expectedOutput }}</code></dd>
        </div>
        <div v-if="exercise.expectedIterations.length > 0">
          <dt>Vueltas que esperabas</dt>
          <dd>
            <code v-if="prediction.expectedIterations.length">{{ prediction.expectedIterations.join(", ") }}</code>
            <span v-else class="muted-value">Sin registrar</span>
          </dd>
        </div>
        <div v-if="exercise.variablesToPredict.length > 0 || Object.keys(prediction.expectedVariables).length > 0">
          <dt>Valores de los datos</dt>
          <dd>
            <code v-if="Object.keys(prediction.expectedVariables).length">
              {{ Object.entries(prediction.expectedVariables).map(([name, value]) => `${name} = ${value}`).join(", ") }}
            </code>
            <span v-else class="muted-value">Sin registrar</span>
          </dd>
        </div>
        <div>
          <dt>Confianza declarada</dt>
          <dd>
            <span class="confidence-chip">{{ prediction.confidence }}/100</span>
            <span class="muted-note">(no es una calificación)</span>
          </dd>
        </div>
        <div class="wide">
          <dt>Por qué lo pensabas</dt>
          <dd class="explanation-quote">“{{ prediction.explanation }}”</dd>
        </div>
      </dl>
    </section>

    <!-- Formulario activo de predicción -->
    <form v-else class="prediction-form" @submit.prevent="onSubmit" novalidate>
      <div class="exercise-context">
        <p class="prediction-question" :data-testid="`${testIdPrefix}-question`">{{ exercise.predictionQuestion }}</p>
        <details class="code-reference" v-if="code">
          <summary>Ver código del ejercicio</summary>
          <pre><code>{{ code }}</code></pre>
        </details>
      </div>

      <div class="field" :data-testid="`${testIdPrefix}-output-field`">
        <label class="field-label" :for="fieldId('expected-output')">
          <span>¿Qué crees que aparecerá?</span>
          <span class="field-required">(obligatorio)</span>
        </label>
        <textarea
          :id="fieldId('expected-output')"
          v-model="expectedOutput"
          rows="3"
          :data-testid="`${testIdPrefix}-output`"
          :aria-invalid="showOutputError || undefined"
          :aria-describedby="showOutputError ? fieldId('output-error') : undefined"
          placeholder="Escribe la salida exacta que esperas ver en consola"
          @blur="touched.output = true"
          @input="localError = null"
        ></textarea>
        <p v-if="showOutputError" :id="fieldId('output-error')" class="field-error" role="alert">
          Escribe el resultado que esperas.
        </p>
      </div>

      <fieldset v-if="exercise.variablesToPredict.length" class="field-group" :data-testid="`${testIdPrefix}-variables-fieldset`">
        <legend class="field-label">¿Qué valor tendrá cada dato al final? <span class="field-optional">(opcional)</span></legend>
        <div class="variable-grid">
          <label v-for="name in exercise.variablesToPredict" :key="name" class="variable-field">
            <span class="variable-name"><code>{{ name }}</code></span>
            <input
              v-model="variableInputs[name]"
              type="text"
              inputmode="numeric"
              :data-testid="`${testIdPrefix}-variable-${variableId(name)}`"
              :id="`${testIdPrefix}-variable-${variableId(name)}`"
              :aria-invalid="Boolean(variableErrors[name]) || undefined"
              placeholder="—"
              @input="localError = null"
            />
            <span v-if="variableErrors[name]" class="field-error" role="alert">
              {{ variableErrors[name] }}
            </span>
          </label>
        </div>
      </fieldset>

      <div v-if="exercise.expectedIterations.length > 0" class="field" :data-testid="`${testIdPrefix}-iterations-field`">
        <label class="field-label" :for="fieldId('iterations')">
          <span>¿Cuántas vueltas hará el programa?</span>
          <span class="field-optional">(opcional)</span>
        </label>
        <p :id="fieldId('iterations-help')" class="field-hint">
          Si el programa repite instrucciones, escribe el número de cada vuelta (por ejemplo: <code>1, 2, 3</code>).
        </p>
        <input
          :id="fieldId('iterations')"
          v-model="iterationsText"
          type="text"
          :data-testid="`${testIdPrefix}-iterations`"
          :aria-invalid="parsedIterations === null || undefined"
          :aria-describedby="`${fieldId('iterations-help')}${parsedIterations === null ? ' ' + fieldId('iterations-error') : ''}`"
          placeholder="Ej: 1, 2, 3"
          @blur="touched.iterations = true"
          @input="localError = null"
        />
        <p v-if="parsedIterations === null" :id="fieldId('iterations-error')" class="field-error" role="alert">
          Las vueltas deben ser números enteros positivos separados por comas.
        </p>
        <p v-else-if="parsedIterations.length" class="field-hint iterations-preview" role="status">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
          {{ parsedIterations.length }} vuelta{{ parsedIterations.length !== 1 ? "s" : "" }}: {{ parsedIterations.join(", ") }}
        </p>
      </div>

      <div class="field" :data-testid="`${testIdPrefix}-explanation-field`">
        <label class="field-label" :for="fieldId('explanation')">
          <span>¿Por qué crees que ocurrirá eso?</span>
          <span class="field-required">(obligatorio)</span>
        </label>
        <textarea
          :id="fieldId('explanation')"
          v-model="explanation"
          rows="4"
          :data-testid="`${testIdPrefix}-explanation`"
          :aria-invalid="showExplanationError || undefined"
          :aria-describedby="showExplanationError ? fieldId('explanation-error') : undefined"
          :placeholder="exercise.explanationPrompt"
          @blur="touched.explanation = true"
          @input="localError = null"
        ></textarea>
        <p v-if="showExplanationError" :id="fieldId('explanation-error')" class="field-error" role="alert">
          Explica brevemente tu razonamiento.
        </p>
      </div>

      <div class="field field-confidence" :data-testid="`${testIdPrefix}-confidence-field`">
        <div class="confidence-header">
          <label class="field-label" :for="fieldId('confidence')">Confianza en tu predicción</label>
          <span class="confidence-value" aria-live="polite">
            <span class="conf-num">{{ confidence }}%</span>
            <span class="conf-badge" :data-level="confidence < 30 ? 'low' : confidence < 60 ? 'mid' : confidence < 85 ? 'high' : 'max'">
              {{ getConfidenceLabel(confidence) }}
            </span>
          </span>
        </div>
        <div class="confidence-slider-wrap">
          <input
            :id="fieldId('confidence')"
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

      <button
        type="button"
        class="review-toggle"
        @click="toggleReview"
        :aria-expanded="showReview"
        :aria-controls="fieldId('review')"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
        <span>{{ showReview ? "Ocultar" : "Mostrar" }} revisión previa</span>
      </button>

      <section
        :id="fieldId('review')"
        v-show="showReview"
        class="prediction-review animate-slide-down"
        :data-testid="`${testIdPrefix}-review`"
        aria-label="Revisión de tu predicción"
      >
        <header class="review-header">
          <strong>Revisa antes de enviar</strong>
          <span class="review-status" :class="{ valid: canSubmit, invalid: !canSubmit && (expectedOutput || explanation) }">
            {{ canSubmit ? "✓ Lista para enviar" : "Completa los campos obligatorios" }}
          </span>
        </header>
        <dl class="review-grid">
          <div>
            <dt>Resultado esperado</dt>
            <dd>
              <code v-if="expectedOutput.trim()">{{ expectedOutput.trim() }}</code>
              <span v-else class="muted-value">Sin escribir</span>
            </dd>
          </div>
          <div v-if="exercise.variablesToPredict.length > 0">
            <dt>Variables</dt>
            <dd>
              <span v-if="Object.keys(variableErrors).length" class="field-error">
                {{ Object.values(variableErrors).join(" ") }}
              </span>
              <code v-else-if="Object.keys(parsedVariables).length">
                {{ Object.entries(parsedVariables).map(([n, v]) => `${n} = ${v}`).join(", ") }}
              </code>
              <span v-else class="muted-value">Sin registrar</span>
            </dd>
          </div>
          <div v-if="exercise.expectedIterations.length > 0">
            <dt>Iteraciones</dt>
            <dd>
              <span v-if="parsedIterations === null" class="field-error">Valor no válido</span>
              <code v-else-if="parsedIterations.length">{{ parsedIterations.join(", ") }}</code>
              <span v-else class="muted-value">Sin registrar</span>
            </dd>
          </div>
          <div>
            <dt>Explicación</dt>
            <dd>
              <span v-if="explanation.trim()">{{ explanation.trim() }}</span>
              <span v-else class="muted-value">Sin escribir</span>
            </dd>
          </div>
          <div>
            <dt>Confianza</dt>
            <dd>{{ confidence }}/100 — {{ getConfidenceLabel(confidence) }}</dd>
          </div>
        </dl>
      </section>

      <div v-if="localError" class="alert alert-danger" role="alert">
        <svg class="alert-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span class="alert-content">{{ localError }}</span>
      </div>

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
.prediction-form-wrapper {
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

/* ── Estado bloqueado (Identidad Doble Trazo: Predicción índigo + trazo discontinuo) ── */
.prediction-locked {
  border: 1.5px dashed var(--color-prediccion);
  background: var(--surface);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  min-width: 0;
}

.animate-lock {
  animation: lockEntry var(--dur-base, 240ms) var(--ease-out) both;
}

@keyframes lockEntry {
  from {
    opacity: 0.75;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.locked-header {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  margin-bottom: var(--sp-4);
  padding-bottom: var(--sp-3);
  border-bottom: 1px solid var(--rule);
}

.locked-icon {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-prediccion-wash);
  color: var(--color-prediccion);
  border: 1.5px dashed var(--color-prediccion);
  border-radius: var(--r-2);
}

.locked-meta {
  flex: 1;
  min-width: 0;
}

.locked-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-prediccion);
  background: var(--color-prediccion-wash);
  border: 1px dashed var(--color-prediccion);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  margin-bottom: var(--sp-1);
}

.locked-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 2px solid var(--color-prediccion);
  background: var(--surface);
}

.locked-header h3 {
  margin: 0 0 var(--sp-1);
  font-size: var(--fs-18);
  font-family: var(--font-ui);
  color: var(--ink);
}

.locked-header p {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink-2);
}

.prediction-readout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: var(--sp-4);
  margin: 0;
}

.prediction-readout dt {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-3);
  margin-bottom: var(--sp-1);
}

.prediction-readout dd {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink);
  overflow-wrap: anywhere;
}

.prediction-readout code {
  display: inline-block;
  font-family: var(--font-code);
  font-size: var(--fs-14);
  font-weight: 600;
  word-break: break-word;
  padding: var(--sp-1) var(--sp-2);
  background: var(--color-prediccion-wash);
  border: 1px dashed var(--color-prediccion);
  border-radius: var(--r-1);
  color: var(--ink);
}

.muted-value {
  color: var(--ink-2);
  font-style: italic;
}

.muted-note {
  color: var(--ink-3);
  font-size: var(--fs-12);
}

.confidence-chip {
  font-family: var(--font-code);
  font-size: var(--fs-14);
  font-weight: 700;
  color: var(--color-prediccion);
  margin-right: var(--sp-1);
}

.explanation-quote {
  font-family: var(--font-serif);
  font-size: var(--fs-16);
  line-height: 1.6;
  color: var(--ink);
  background: var(--paper-2);
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-2);
  border-left: 3px dashed var(--color-prediccion);
}

.prediction-readout .wide {
  grid-column: 1 / -1;
}

/* ── Formulario activo ──────────────────────────────────────────── */
.prediction-form {
  display: grid;
  gap: var(--sp-4);
  min-width: 0;
}

.exercise-context {
  display: grid;
  gap: var(--sp-3);
  padding-bottom: var(--sp-3);
  border-bottom: 1px solid var(--rule);
}

.prediction-question {
  font-family: var(--font-ui);
  font-size: var(--fs-18);
  font-weight: 600;
  color: var(--ink);
  margin: 0;
  line-height: 1.4;
}

.code-reference {
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
  overflow: hidden;
  background: var(--surface);
}

.code-reference summary {
  padding: var(--sp-2) var(--sp-3);
  background: var(--paper-2);
  cursor: pointer;
  font-weight: 500;
  font-size: var(--fs-14);
  color: var(--ink-2);
  list-style: none;
  display: flex;
  align-items: center;
}

.code-reference summary::-webkit-details-marker {
  display: none;
}

.code-reference summary::before {
  content: "›";
  display: inline-block;
  font-size: 1.15rem;
  margin-right: var(--sp-2);
  transition: transform var(--dur-base) var(--ease-standard);
}

.code-reference[open] summary::before {
  transform: rotate(90deg);
}

.code-reference pre {
  margin: 0;
  padding: var(--sp-3);
  border-top: 1px solid var(--rule);
  max-height: 280px;
  overflow: auto;
  background: var(--code-bg, #0f1424);
  color: var(--code-text, #e6ebf5);
}

/* ── Campos del formulario ──────────────────────────────────────── */
.field {
  display: grid;
  gap: var(--sp-2);
  min-width: 0;
}

.field-label {
  font-size: var(--fs-14);
  font-weight: 600;
  color: var(--ink);
  display: flex;
  align-items: baseline;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.field-required {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  font-weight: 500;
  color: var(--color-prediccion);
}

.field-optional {
  font-weight: 400;
  font-size: var(--fs-12);
  color: var(--ink-3);
}

.field-hint {
  font-size: var(--fs-12);
  color: var(--ink-2);
  margin: 0;
  line-height: 1.5;
}

.field-error {
  margin: 0;
  font-size: var(--fs-12);
  font-weight: 500;
  color: var(--color-divergencia);
}

.field input,
.field textarea,
.variable-field input {
  width: 100%;
  font-family: inherit;
  font-size: var(--fs-16);
  padding: var(--sp-3);
  background: var(--surface);
  border: 1.5px solid var(--rule-strong);
  border-radius: var(--r-2);
  color: var(--ink);
  transition: border-color var(--dur-fast) var(--ease-standard);
}

.field textarea {
  line-height: 1.5;
  resize: vertical;
}

.field input:focus,
.field textarea:focus,
.variable-field input:focus {
  border-color: var(--color-prediccion);
  outline: 2px solid var(--color-prediccion);
  outline-offset: 1px;
}

.field [aria-invalid="true"],
.variable-field input[aria-invalid="true"] {
  border-color: var(--color-divergencia);
}

.field-group {
  border: 1px dashed var(--rule-strong);
  border-radius: var(--r-2);
  padding: var(--sp-4);
  background: var(--paper-2);
  margin: 0;
}

.variable-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
  margin-top: var(--sp-2);
}

.variable-field {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  min-width: 130px;
  flex: 1 1 140px;
}

.variable-name {
  font-size: var(--fs-14);
  font-family: var(--font-code);
  color: var(--ink);
}

.iterations-preview {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  margin: 0;
  color: var(--color-prediccion);
  font-size: var(--fs-14);
  font-weight: 500;
}

/* ── Control deslizante de confianza ────────────────────────────── */
.field-confidence {
  padding: var(--sp-3) var(--sp-4);
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: var(--r-2);
}

.confidence-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  flex-wrap: wrap;
}

.confidence-value {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
}

.conf-num {
  font-family: var(--font-code);
  font-size: var(--fs-16);
  font-weight: 700;
  color: var(--ink);
}

.conf-badge {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
  font-weight: 600;
  text-transform: uppercase;
  border: 1px solid transparent;
}

.conf-badge[data-level="low"] {
  background: var(--paper-2);
  border-color: var(--rule-strong);
  color: var(--ink-2);
}

.conf-badge[data-level="mid"] {
  background: var(--color-divergencia-wash);
  border-color: var(--color-divergencia);
  color: var(--color-divergencia);
}

.conf-badge[data-level="high"] {
  background: var(--color-prediccion-wash);
  border-color: var(--color-prediccion);
  color: var(--color-prediccion);
}

.conf-badge[data-level="max"] {
  background: var(--color-realidad-wash);
  border-color: var(--color-realidad);
  color: var(--color-realidad);
}

.confidence-slider-wrap {
  position: relative;
  margin: var(--sp-2) 0;
}

.confidence-slider-wrap input[type="range"] {
  width: 100%;
  -webkit-appearance: none;
  appearance: none;
  height: 24px;
  border: 0;
  border-radius: var(--radius-full, 999px);
  background: linear-gradient(
    to right,
    var(--color-prediccion) 0%,
    var(--color-prediccion) var(--fill-percent, 50%),
    var(--rule) var(--fill-percent, 50%),
    var(--rule) 100%
  );
  background-size: 100% 8px;
  background-repeat: no-repeat;
  background-position: center;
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
  background: var(--surface);
  border: 2.5px solid var(--color-prediccion);
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-standard);
}

.confidence-slider-wrap input[type="range"]::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--surface);
  border: 2.5px solid var(--color-prediccion);
  cursor: pointer;
}

.confidence-ticks {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-code);
  font-size: var(--fs-12);
  color: var(--ink-3);
  padding: 0 4px;
}

/* ── Panel de revisión previa ───────────────────────────────────── */
.review-toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  min-height: 40px;
  background: var(--surface);
  border: 1px solid var(--rule-strong);
  border-radius: var(--r-2);
  font-family: inherit;
  font-size: var(--fs-14);
  color: var(--ink-2);
  cursor: pointer;
  justify-self: start;
}

.review-toggle:hover {
  background: var(--paper-2);
  color: var(--ink);
}

.review-toggle svg {
  transition: transform var(--dur-base) var(--ease-standard);
}

.review-toggle[aria-expanded="true"] svg {
  transform: rotate(180deg);
}

.prediction-review {
  background: var(--surface);
  border: 1.5px dashed var(--color-prediccion);
  border-radius: var(--r-2);
  padding: var(--sp-4);
}

.review-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  flex-wrap: wrap;
  margin-bottom: var(--sp-3);
  padding-bottom: var(--sp-2);
  border-bottom: 1px solid var(--rule);
}

.review-status {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  padding: 2px var(--sp-2);
  border-radius: var(--r-1);
}

.review-status.valid {
  background: var(--color-realidad-wash);
  color: var(--color-realidad);
  border: 1px solid var(--color-realidad);
}

.review-status.invalid {
  background: var(--color-divergencia-wash);
  color: var(--color-divergencia);
  border: 1px solid var(--color-divergencia);
}

.review-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: var(--sp-3);
  margin: 0;
}

.review-grid dt {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-3);
  margin-bottom: var(--sp-1);
}

.review-grid dd {
  margin: 0;
  font-size: var(--fs-14);
  color: var(--ink);
  overflow-wrap: anywhere;
}

.form-actions {
  display: flex;
  gap: var(--sp-3);
  margin-top: var(--sp-2);
}

.btn-lock-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
}

@media (max-width: 768px) {
  .prediction-readout,
  .review-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .animate-lock,
  .confidence-slider-wrap input[type="range"]::-webkit-slider-thumb {
    transition: none !important;
    animation: none !important;
    transform: none !important;
  }
}
</style>
