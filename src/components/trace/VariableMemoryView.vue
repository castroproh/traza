<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { TraceSnapshot, TraceValue } from "../../domain/types";
import { formatValue } from "../../domain/rows";
import { isUnsupported } from "../../domain/normalize";
import { describeProgramError } from "../../engine/errors";

export type VariableVisualStatus = "CREATED" | "UPDATED" | "IDLE" | "UNBORN";

export interface VariableHistoryEntry {
  sequence: number;
  line: number;
  value: TraceValue | undefined;
  formattedValue: string;
  isCurrent: boolean;
  status: VariableVisualStatus;
}

export interface VariableCardData {
  name: string;
  scope: "local" | "global";
  status: VariableVisualStatus;
  currentValue: TraceValue | undefined;
  currentFormatted: string;
  previousValue: TraceValue | undefined;
  previousFormatted: string | null;
  pythonType: string;
  history: VariableHistoryEntry[];
  isFocus: boolean;
  isSelected: boolean;
}

export interface VariableMemoryViewProps {
  snapshots?: readonly TraceSnapshot[];
  currentStep?: number;
  activeLine?: number;
  focusVariables?: string[];
  mode?: "auto" | "guided";
  showHistory?: boolean;
  compact?: boolean;
  variant?: "cards" | "rows";
  includeUnborn?: boolean;
  title?: string;
  onInit?: (api: {
    selectVariable: (name: string) => void;
    handleStepJump: (sequence: number) => void;
    selectedVariable: { value: string | null };
  }) => void;
}

export interface VariableMemoryViewEmits {
  (e: "variableSelect", name: string): void;
  (e: "stepJump", sequence: number): void;
}

const props = withDefaults(defineProps<VariableMemoryViewProps>(), {
  snapshots: () => [],
  currentStep: 0,
  activeLine: 0,
  focusVariables: () => [],
  mode: "auto",
  showHistory: true,
  compact: false,
  variant: "cards",
  includeUnborn: false,
  title: "Memoria de variables",
});

const emit = defineEmits<VariableMemoryViewEmits>();

const selectedVarName = ref<string | null>(null);

function selectVariable(name: string): void {
  if (selectedVarName.value === name) {
    selectedVarName.value = null;
  } else {
    selectedVarName.value = name;
  }
  emit("variableSelect", name);
}

function handleStepJump(seq: number): void {
  emit("stepJump", seq);
}

if (props.onInit) {
  props.onInit({
    selectVariable,
    handleStepJump,
    selectedVariable: selectedVarName,
  });
}

const safeStep = computed(() => {
  if (!props.snapshots || props.snapshots.length === 0) return 0;
  return Math.max(0, Math.min(props.currentStep, props.snapshots.length - 1));
});

const currentSnapshot = computed<TraceSnapshot | null>(() => {
  if (!props.snapshots || props.snapshots.length === 0) return null;
  return props.snapshots[safeStep.value] ?? null;
});

function areValuesEqual(a: TraceValue | undefined, b: TraceValue | undefined): boolean {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  if (typeof a !== typeof b) return false;
  if (typeof a === "object" || Array.isArray(a)) {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return false;
}

function getPythonType(val: TraceValue | undefined): string {
  if (val === undefined) return "—";
  if (val === null) return "NoneType";
  if (typeof val === "boolean") return "bool";
  if (typeof val === "number") return Number.isInteger(val) ? "int" : "float";
  if (typeof val === "string") return "str";
  if (Array.isArray(val)) return "list";
  if (typeof val === "object") {
    if (isUnsupported(val)) return "unsupported";
    return "dict";
  }
  return typeof val;
}

function buildVariableHistory(
  name: string,
  scope: "local" | "global",
  untilStep: number,
): VariableHistoryEntry[] {
  if (!props.snapshots || props.snapshots.length === 0) return [];
  const entries: VariableHistoryEntry[] = [];
  const limit = Math.min(untilStep, props.snapshots.length - 1);

  for (let sIdx = 0; sIdx <= limit; sIdx++) {
    const s = props.snapshots[sIdx];
    if (!s) continue;

    if (scope === "global") {
      if (s.globals && name in s.globals) {
        const val = s.globals[name];
        const prevS = sIdx > 0 ? props.snapshots[sIdx - 1] : null;
        const prevVal = prevS?.globals ? prevS.globals[name] : undefined;
        const st: VariableVisualStatus =
          prevVal === undefined ? "CREATED" : (!areValuesEqual(prevVal, val) ? "UPDATED" : "IDLE");
        entries.push({
          sequence: s.sequence,
          line: s.line,
          value: val,
          formattedValue: formatValue(val),
          isCurrent: s.sequence === limit,
          status: st,
        });
      }
      continue;
    }

    // Ámbito local
    let val: TraceValue | undefined;
    let st: VariableVisualStatus = "IDLE";
    let hasEntry = false;

    if (s.event === "line") {
      const wasInBefore = name in s.before;
      const isInAfter = s.after !== undefined && name in s.after;
      if (!wasInBefore && isInAfter && s.after) {
        val = s.after[name];
        st = "CREATED";
        hasEntry = true;
      } else if (wasInBefore && isInAfter && s.after) {
        val = s.after[name];
        st = !areValuesEqual(s.before[name], val) ? "UPDATED" : "IDLE";
        hasEntry = true;
      } else if (wasInBefore) {
        val = s.before[name];
        st = "IDLE";
        hasEntry = true;
      }
    } else if (s.event === "call") {
      if (name in s.before) {
        val = s.before[name];
        st = "CREATED";
        hasEntry = true;
      }
    } else if (s.event === "return" || s.event === "exception") {
      if (name in s.before) {
        val = s.before[name];
        st = "IDLE";
        hasEntry = true;
      }
    }

    if (hasEntry) {
      entries.push({
        sequence: s.sequence,
        line: s.line,
        value: val,
        formattedValue: formatValue(val),
        isCurrent: s.sequence === limit,
        status: st,
      });
    }
  }

  return entries;
}

function buildVariableCard(
  name: string,
  scope: "local" | "global",
  snap: TraceSnapshot | null,
  stepIndex: number,
): VariableCardData {
  const isFocus = props.focusVariables.includes(name);
  const isSelected = selectedVarName.value === name;
  const history = buildVariableHistory(name, scope, stepIndex);

  if (!snap) {
    return {
      name,
      scope,
      status: "UNBORN",
      currentValue: undefined,
      currentFormatted: "—",
      previousValue: undefined,
      previousFormatted: null,
      pythonType: "—",
      history: [],
      isFocus,
      isSelected,
    };
  }

  if (scope === "global") {
    const hasGlobal = snap.globals && name in snap.globals;
    if (!hasGlobal) {
      return {
        name,
        scope,
        status: "UNBORN",
        currentValue: undefined,
        currentFormatted: "—",
        previousValue: undefined,
        previousFormatted: null,
        pythonType: "—",
        history,
        isFocus,
        isSelected,
      };
    }
    const currentVal = snap.globals![name];
    const prevSnap = stepIndex > 0 ? props.snapshots[stepIndex - 1] : null;
    const prevVal = prevSnap?.globals && name in prevSnap.globals ? prevSnap.globals[name] : undefined;
    const status: VariableVisualStatus =
      prevVal === undefined ? "CREATED" : (!areValuesEqual(prevVal, currentVal) ? "UPDATED" : "IDLE");

    return {
      name,
      scope,
      status,
      currentValue: currentVal,
      currentFormatted: formatValue(currentVal),
      previousValue: status === "UPDATED" ? prevVal : undefined,
      previousFormatted: status === "UPDATED" ? formatValue(prevVal) : null,
      pythonType: getPythonType(currentVal),
      history,
      isFocus,
      isSelected,
    };
  }

  // Ámbito local
  const hasHistory = history.length > 0;
  if (!hasHistory && !(name in snap.before) && !(snap.after && name in snap.after)) {
    return {
      name,
      scope,
      status: "UNBORN",
      currentValue: undefined,
      currentFormatted: "—",
      previousValue: undefined,
      previousFormatted: null,
      pythonType: "—",
      history: [],
      isFocus,
      isSelected,
    };
  }

  let status: VariableVisualStatus = "IDLE";
  let currentVal: TraceValue | undefined;
  let previousVal: TraceValue | undefined;

  if (snap.event === "line") {
    const wasInBefore = name in snap.before;
    const isInAfter = snap.after !== undefined && name in snap.after;

    if (!wasInBefore && isInAfter && snap.after) {
      status = "CREATED";
      currentVal = snap.after[name];
    } else if (wasInBefore && isInAfter && snap.after) {
      currentVal = snap.after[name];
      const beforeVal = snap.before[name];
      if (!areValuesEqual(beforeVal, currentVal)) {
        status = "UPDATED";
        previousVal = beforeVal;
      } else {
        status = "IDLE";
      }
    } else if (wasInBefore) {
      status = "IDLE";
      currentVal = snap.before[name];
    } else {
      status = "UNBORN";
    }
  } else if (snap.event === "call") {
    if (name in snap.before) {
      status = "CREATED";
      currentVal = snap.before[name];
    } else {
      status = "UNBORN";
    }
  } else if (snap.event === "return" || snap.event === "exception") {
    if (name in snap.before) {
      status = "IDLE";
      currentVal = snap.before[name];
    } else {
      status = "UNBORN";
    }
  }

  return {
    name,
    scope,
    status,
    currentValue: currentVal,
    currentFormatted: formatValue(currentVal),
    previousValue: previousVal,
    previousFormatted: previousVal !== undefined ? formatValue(previousVal) : null,
    pythonType: getPythonType(currentVal),
    history,
    isFocus,
    isSelected,
  };
}

const isInsideFunction = computed(() => {
  const s = currentSnapshot.value;
  if (!s) return false;
  return s.scope === "function" || (s.depth !== undefined && s.depth > 0) || (s.function !== undefined && s.function !== "<module>");
});

const frameLabel = computed(() => {
  const s = currentSnapshot.value;
  if (!s) return "<module>";
  return s.function ? (s.function === "<module>" ? "módulo principal" : `${s.function}()`) : "<module>";
});

const localCards = computed<VariableCardData[]>(() => {
  const s = currentSnapshot.value;
  const step = safeStep.value;

  if (props.mode === "guided" && props.focusVariables.length > 0) {
    return props.focusVariables.map((name) => buildVariableCard(name, "local", s, step));
  }

  // Modo auto: recopilar las variables locales. En el laboratorio se incluye
  // la traza completa para que la lista no crezca ni se reordene por pasos.
  const seen = new Set<string>();
  const ordered: string[] = [];

  const limit = props.includeUnborn
    ? props.snapshots.length - 1
    : Math.min(step, props.snapshots.length - 1);
  for (let i = 0; i <= limit; i++) {
    const snap = props.snapshots[i];
    if (!snap) continue;
    for (const name of Object.keys(snap.before)) {
      if (!seen.has(name)) {
        seen.add(name);
        ordered.push(name);
      }
    }
    if (snap.after) {
      for (const name of Object.keys(snap.after)) {
        if (!seen.has(name)) {
          seen.add(name);
          ordered.push(name);
        }
      }
    }
  }

  // En modo auto, si se pasaron focusVariables adicionales que aún no han nacido, incluirlas
  for (const focusName of props.focusVariables) {
    if (!seen.has(focusName)) {
      seen.add(focusName);
      ordered.push(focusName);
    }
  }

  return ordered.map((name) => buildVariableCard(name, "local", s, step));
});

const globalCards = computed<VariableCardData[]>(() => {
  const s = currentSnapshot.value;
  const step = safeStep.value;

  if (!isInsideFunction.value || !s || !s.globals) return [];

  const seen = new Set<string>();
  const ordered: string[] = [];

  const limit = props.includeUnborn
    ? props.snapshots.length - 1
    : Math.min(step, props.snapshots.length - 1);
  for (let i = 0; i <= limit; i++) {
    const snap = props.snapshots[i];
    if (snap?.globals) {
      for (const name of Object.keys(snap.globals)) {
        if (!seen.has(name)) {
          seen.add(name);
          ordered.push(name);
        }
      }
    }
  }

  return ordered.map((name) => buildVariableCard(name, "global", s, step));
});

const allCards = computed<VariableCardData[]>(() => [...localCards.value, ...globalCards.value]);

function statusText(status: VariableVisualStatus): string {
  switch (status) {
    case "CREATED":
      return "Nace";
    case "UPDATED":
      return "Cambia";
    case "UNBORN":
      return "Aún no creada";
    default:
      return "Conserva";
  }
}

function rowAriaLabel(card: VariableCardData): string {
  const value =
    card.status === "UNBORN"
      ? "sin valor"
      : card.status === "UPDATED"
        ? `${card.previousFormatted} a ${card.currentFormatted}`
        : card.currentFormatted;
  return `Variable ${card.name}, tipo ${card.pythonType}, valor ${value}, estado ${statusText(card.status)}`;
}

const explanation = computed<string>(() => {
  const s = currentSnapshot.value;
  if (!s || props.snapshots.length === 0) {
    return "No hay datos de ejecución disponibles.";
  }

  if (s.event === "call") {
    if (allCards.value.length === 0 || allCards.value.every((c) => c.status === "UNBORN")) {
      return "El programa está iniciando. La memoria está vacía.";
    }
    return `Inicio del marco ${frameLabel.value}.`;
  }

  if (s.event === "return") {
    if (s.returnValue !== undefined) {
      return `Fin de ${frameLabel.value}. Devolvió el valor ${formatValue(s.returnValue)}. La memoria conserva su estado final.`;
    }
    return "Fin de la ejecución. La memoria conserva el último estado observado.";
  }

  if (s.event === "exception") {
    return `Ocurrió un error en la ejecución: ${describeProgramError(s.detail ?? "", "runtime")}`;
  }

  // Evento "line"
  if (selectedVarName.value) {
    const targeted = allCards.value.find((c) => c.name === selectedVarName.value);
    if (targeted) {
      if (targeted.status === "CREATED") {
        return `Python creó la variable ${targeted.name} con el valor ${targeted.currentFormatted}.`;
      }
      if (targeted.status === "UPDATED") {
        return `Python sustituyó el valor anterior de ${targeted.name} por ${targeted.currentFormatted}.`;
      }
      if (targeted.status === "IDLE") {
        return `El valor de ${targeted.name} sigue siendo ${targeted.currentFormatted}.`;
      }
      if (targeted.status === "UNBORN") {
        return `La variable ${targeted.name} todavía no ha sido creada.`;
      }
    }
  }

  const created = allCards.value.filter((c) => c.status === "CREATED");
  const updated = allCards.value.filter((c) => c.status === "UPDATED");

  const firstCreated = created[0];
  if (firstCreated && created.length === 1 && updated.length === 0) {
    return `Python creó la variable ${firstCreated.name} con el valor ${firstCreated.currentFormatted}.`;
  }

  const firstUpdated = updated[0];
  if (firstUpdated && updated.length === 1 && created.length === 0) {
    return `Python sustituyó el valor anterior de ${firstUpdated.name} por ${firstUpdated.currentFormatted}.`;
  }

  if (created.length > 0 || updated.length > 0) {
    const parts: string[] = [];
    if (created.length > 0) {
      parts.push(`creó ${created.map((c) => `${c.name} (${c.currentFormatted})`).join(", ")}`);
    }
    if (updated.length > 0) {
      parts.push(`actualizó ${updated.map((c) => `${c.name} (${c.currentFormatted})`).join(", ")}`);
    }
    return `Python ${parts.join(" y ")}.`;
  }

  // Sin cambios de asignación en este paso
  const singleCard = allCards.value[0];
  if (allCards.value.length === 1 && singleCard && singleCard.status !== "UNBORN") {
    return `El valor de ${singleCard.name} sigue siendo ${singleCard.currentFormatted}.`;
  }

  const bornCount = allCards.value.filter((c) => c.status !== "UNBORN").length;
  if (bornCount > 1) {
    return "Los valores de las variables se conservan sin cambios en este paso.";
  }

  return "La memoria continúa vacía en este paso.";
});

// La explicación se anuncia solo cuando el estudiante selecciona una variable;
// los cambios automáticos de paso no saturan la región viva.
const selectionAnnouncement = ref("");
watch(selectedVarName, (name) => {
  selectionAnnouncement.value = name ? explanation.value : "";
});

defineExpose({
  selectedVariable: selectedVarName,
  selectVariable,
  handleStepJump,
  cards: allCards,
  localCards,
  globalCards,
  explanation,
  currentSnapshot,
});
</script>

<template>
  <section
    class="variable-memory-view"
    :class="{ compact, 'is-empty': allCards.length === 0, 'is-rows': variant === 'rows' }"
    role="region"
    :aria-label="variant === 'rows' ? title : 'Memoria de variables y estado de ejecución'"
    data-testid="variable-memory-view"
  >
    <header class="memory-header">
      <div class="header-main">
        <div class="header-led" aria-hidden="true"></div>
        <div>
          <h3 class="memory-title">{{ title }}</h3>
          <p class="memory-subtitle">
            Estado observado por Python en el
            <span class="mono-badge">paso {{ safeStep + 1 }}</span>
            <span v-if="currentSnapshot && currentSnapshot.line > 0" class="line-badge">
              línea {{ currentSnapshot.line }}
            </span>
            <span v-if="isInsideFunction" class="scope-pill">
              {{ frameLabel }}
            </span>
          </p>
        </div>
      </div>
      <div class="header-meta">
        <span class="badge badge-neutral" data-testid="var-count-badge">
          {{ allCards.filter(c => c.status !== 'UNBORN').length }} activas
        </span>
      </div>
    </header>

    <div class="explanation-banner" data-testid="memory-explanation">
      <span class="explanation-icon" aria-hidden="true">💬</span>
      <p class="explanation-text">{{ explanation }}</p>
    </div>

    <!-- Estado vacío si no hay variables en memoria -->
    <div
      v-if="allCards.length === 0 || (allCards.every(c => c.status === 'UNBORN') && mode !== 'guided' && !includeUnborn)"
      class="memory-empty"
      data-testid="memory-empty"
    >
      <div class="empty-icon" aria-hidden="true">📦</div>
      <p class="empty-title">Memoria vacía</p>
      <p class="empty-desc">
        Aún no se han creado variables en este paso.
        <template v-if="safeStep === 0">
          Avanza al siguiente paso para ver cómo nace la primera variable.
        </template>
      </p>
    </div>

    <div v-else class="memory-content">
      <!-- Registro estable en filas para el laboratorio libre -->
      <template v-if="variant === 'rows'">
        <div v-if="localCards.length > 0" class="scope-group">
          <div v-if="isInsideFunction" class="scope-group-header">
            <span class="scope-badge local">Variables locales · {{ frameLabel }}</span>
          </div>
          <ul class="var-row-list" role="list">
            <li v-for="card in localCards" :key="card.name">
              <button
                type="button"
                class="var-row"
                :class="[
                  `status-${card.status.toLowerCase()}`,
                  {
                    'is-selected': card.isSelected,
                    'is-focus': card.isFocus,
                  },
                ]"
                :data-testid="`var-card-${card.name}`"
                :data-status="card.status"
                :aria-pressed="card.isSelected"
                :aria-label="rowAriaLabel(card)"
                @click="selectVariable(card.name)"
              >
                <span class="row-identity">
                  <span class="row-name" :title="card.name">{{ card.name }}</span>
                  <span class="type-badge" :data-type="card.pythonType">{{ card.pythonType }}</span>
                </span>
                <span
                  class="row-value"
                  :class="{ 'is-updated': card.status === 'UPDATED', 'is-unborn': card.status === 'UNBORN' }"
                >
                  <template v-if="card.status === 'UPDATED'">
                    <span class="val-prev">{{ card.previousFormatted }}</span>
                    <span class="flow-arrow" aria-hidden="true">→</span>
                    <span class="val-display val-new">{{ card.currentFormatted }}</span>
                  </template>
                  <template v-else-if="card.status === 'UNBORN'">—</template>
                  <template v-else>{{ card.currentFormatted }}</template>
                </span>
                <span class="row-state">
                  <span v-if="card.status === 'CREATED'" class="status-pill birth">Nace</span>
                  <span v-else-if="card.status === 'UPDATED'" class="status-pill update">Cambia</span>
                  <span v-else-if="card.status === 'IDLE'" class="status-pill idle">Conserva</span>
                  <span v-else class="status-pill unborn">Aún no creada</span>
                </span>
                <span v-if="card.isSelected" class="sr-only">Seleccionada</span>
              </button>
            </li>
          </ul>
        </div>

        <div v-if="isInsideFunction && globalCards.length > 0" class="scope-group">
          <div class="scope-group-header">
            <span class="scope-badge global">Variables globales (módulo)</span>
          </div>
          <ul class="var-row-list" role="list">
            <li v-for="card in globalCards" :key="`glob-${card.name}`">
              <button
                type="button"
                class="var-row is-global"
                :class="[
                  `status-${card.status.toLowerCase()}`,
                  { 'is-selected': card.isSelected },
                ]"
                :data-testid="`var-card-global-${card.name}`"
                :data-status="card.status"
                :aria-pressed="card.isSelected"
                :aria-label="rowAriaLabel(card)"
                @click="selectVariable(card.name)"
              >
                <span class="row-identity">
                  <span class="row-name" :title="card.name">{{ card.name }}</span>
                  <span class="type-badge" :data-type="card.pythonType">{{ card.pythonType }}</span>
                </span>
                <span
                  class="row-value"
                  :class="{ 'is-updated': card.status === 'UPDATED', 'is-unborn': card.status === 'UNBORN' }"
                >
                  <template v-if="card.status === 'UPDATED'">
                    <span class="val-prev">{{ card.previousFormatted }}</span>
                    <span class="flow-arrow" aria-hidden="true">→</span>
                    <span class="val-display val-new">{{ card.currentFormatted }}</span>
                  </template>
                  <template v-else-if="card.status === 'UNBORN'">—</template>
                  <template v-else>{{ card.currentFormatted }}</template>
                </span>
                <span class="row-state">
                  <span v-if="card.status === 'CREATED'" class="status-pill birth">Nace</span>
                  <span v-else-if="card.status === 'UPDATED'" class="status-pill update">Cambia</span>
                  <span v-else-if="card.status === 'IDLE'" class="status-pill idle">Conserva</span>
                  <span v-else class="status-pill unborn">Aún no creada</span>
                </span>
                <span v-if="card.isSelected" class="sr-only">Seleccionada</span>
              </button>
            </li>
          </ul>
        </div>
      </template>

      <template v-else>
      <!-- Cuadrícula de variables locales y globales -->
      <!-- Sección local -->
      <div class="scope-group" v-if="localCards.length > 0">
        <div v-if="isInsideFunction" class="scope-group-header">
          <span class="scope-badge local">Variables locales · {{ frameLabel }}</span>
        </div>
        <div class="cards-grid">
          <article
            v-for="card in localCards"
            :key="card.name"
            class="memory-card"
            :class="[
              `status-${card.status.toLowerCase()}`,
              {
                'is-selected': card.isSelected,
                'is-focus': card.isFocus,
              },
            ]"
            :data-testid="`var-card-${card.name}`"
            :data-status="card.status"
            role="article"
            tabindex="0"
            :aria-label="`Variable ${card.name}, tipo ${card.pythonType}, valor actual ${card.currentFormatted}, estado ${card.status}`"
            @click="selectVariable(card.name)"
            @keydown.enter="selectVariable(card.name)"
            @keydown.space.prevent="selectVariable(card.name)"
          >
            <header class="card-head">
              <span class="var-name" :title="card.name">{{ card.name }}</span>
              <span class="type-badge" :data-type="card.pythonType">{{ card.pythonType }}</span>
            </header>

            <div class="card-body">
              <!-- Nacimiento -->
              <div v-if="card.status === 'CREATED'" class="val-container is-birth">
                <span class="val-display val-birth">{{ card.currentFormatted }}</span>
                <span class="status-pill birth">Nace</span>
              </div>

              <!-- Modificación -->
              <div v-else-if="card.status === 'UPDATED'" class="val-container is-update">
                <div class="update-flow">
                  <span class="val-prev" :title="`Valor previo: ${card.previousFormatted}`">
                    {{ card.previousFormatted }}
                  </span>
                  <span class="flow-arrow" aria-hidden="true">→</span>
                  <span class="val-display val-new">{{ card.currentFormatted }}</span>
                </div>
                <span class="status-pill update">Cambia</span>
              </div>

              <!-- Reposo / Conservada -->
              <div v-else-if="card.status === 'IDLE'" class="val-container is-idle">
                <span class="val-display val-idle">{{ card.currentFormatted }}</span>
                <span class="status-pill idle">Conserva</span>
              </div>

              <!-- No nacida todavía -->
              <div v-else class="val-container is-unborn">
                <span class="val-display val-unborn">—</span>
                <span class="status-pill unborn">Aún no creada</span>
              </div>
            </div>

            <!-- Historial acumulado -->
            <footer v-if="showHistory && card.history.length > 0" class="card-history">
              <span class="history-label">Trayectoria:</span>
              <div class="history-track" role="group" aria-label="Historial de pasos de la variable">
                <button
                  v-for="entry in card.history"
                  :key="entry.sequence"
                  type="button"
                  class="history-pill"
                  :class="{
                    'is-current': entry.isCurrent,
                    'is-created': entry.status === 'CREATED',
                    'is-updated': entry.status === 'UPDATED',
                  }"
                  :title="`Paso ${entry.sequence + 1} (Línea ${entry.line}): ${entry.formattedValue}`"
                  :aria-label="`Ir al paso ${entry.sequence + 1}, valor ${entry.formattedValue}`"
                  @click.stop="handleStepJump(entry.sequence)"
                >
                  {{ entry.formattedValue }}
                </button>
              </div>
            </footer>
          </article>
        </div>
      </div>

      <!-- Sección global (solo en marcos de función) -->
      <div class="scope-group" v-if="isInsideFunction && globalCards.length > 0">
        <div class="scope-group-header">
          <span class="scope-badge global">Variables globales (módulo)</span>
        </div>
        <div class="cards-grid">
          <article
            v-for="card in globalCards"
            :key="`glob-${card.name}`"
            class="memory-card is-global"
            :class="[
              `status-${card.status.toLowerCase()}`,
              { 'is-selected': card.isSelected },
            ]"
            :data-testid="`var-card-global-${card.name}`"
            :data-status="card.status"
            role="article"
            tabindex="0"
            @click="selectVariable(card.name)"
            @keydown.enter="selectVariable(card.name)"
            @keydown.space.prevent="selectVariable(card.name)"
          >
            <header class="card-head">
              <span class="var-name">{{ card.name }}</span>
              <span class="type-badge" :data-type="card.pythonType">{{ card.pythonType }}</span>
            </header>
            <div class="card-body">
              <div v-if="card.status === 'UPDATED'" class="val-container is-update">
                <div class="update-flow">
                  <span class="val-prev">{{ card.previousFormatted }}</span>
                  <span class="flow-arrow" aria-hidden="true">→</span>
                  <span class="val-display">{{ card.currentFormatted }}</span>
                </div>
              </div>
              <div v-else class="val-container is-idle">
                <span class="val-display">{{ card.currentFormatted }}</span>
              </div>
            </div>
            <footer v-if="showHistory && card.history.length > 0" class="card-history">
              <span class="history-label">Trayectoria:</span>
              <div class="history-track">
                <button
                  v-for="entry in card.history"
                  :key="entry.sequence"
                  type="button"
                  class="history-pill"
                  :class="{ 'is-current': entry.isCurrent }"
                  @click.stop="handleStepJump(entry.sequence)"
                >
                  {{ entry.formattedValue }}
                </button>
              </div>
            </footer>
          </article>
        </div>
      </div>
      </template>
    </div>

    <p class="sr-only" role="status" aria-live="polite">{{ selectionAnnouncement }}</p>
  </section>
</template>

<style scoped>
.variable-memory-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  background: var(--color-bg-elevated);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  color: var(--color-ink);
  min-width: 0;
  width: 100%;
}

.variable-memory-view.compact {
  padding: var(--space-3);
  gap: var(--space-3);
}

.memory-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  border-bottom: 1px solid var(--color-line);
  padding-bottom: var(--space-3);
  flex-wrap: wrap;
}

.header-main {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.header-led {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--color-brand);
  box-shadow: 0 0 10px var(--color-brand);
  margin-top: 0.35rem;
  flex-shrink: 0;
}

.memory-title {
  margin: 0;
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
  line-height: var(--leading-snug);
}

.memory-subtitle {
  margin: 0.2rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.mono-badge {
  font-family: var(--font-mono);
  color: var(--color-brand-light);
  font-weight: var(--font-weight-medium);
}

.line-badge {
  font-family: var(--font-mono);
  background: rgb(var(--ink-rgb) / 0.06);
  border: 1px solid var(--color-line);
  padding: 0.1rem 0.35rem;
  border-radius: var(--radius-xs);
}

.scope-pill {
  font-family: var(--font-mono);
  background: var(--action-wash);
  color: var(--action);
  border: 1px solid color-mix(in srgb, var(--action) 25%, transparent);
  padding: 0.1rem 0.4rem;
  border-radius: var(--radius-xs);
}

.explanation-banner {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  background: var(--color-bg-raised);
  border: 1px solid var(--color-line-strong);
  border-left: 3px solid var(--color-brand);
  border-radius: var(--radius-sm);
  padding: 0.65rem 0.85rem;
}

.explanation-icon {
  font-size: 1.1rem;
  line-height: 1;
  flex-shrink: 0;
}

.explanation-text {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-normal);
}

.memory-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-6) var(--space-4);
  text-align: center;
  background: var(--paper-2);
  border: 1px dashed var(--color-line);
  border-radius: var(--radius-sm);
}

.empty-icon {
  font-size: 1.8rem;
  margin-bottom: var(--space-2);
  opacity: 0.7;
}

.empty-title {
  margin: 0;
  font-size: var(--text-base);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink-soft);
}

.empty-desc {
  margin: 0.35rem 0 0;
  font-size: var(--text-xs);
  color: var(--color-muted);
  max-width: 380px;
  line-height: var(--leading-normal);
}

.memory-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.scope-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.scope-group-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.scope-badge {
  font-size: var(--text-xs);
  font-family: var(--font-mono);
  padding: 0.15rem 0.5rem;
  border-radius: var(--radius-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.scope-badge.local {
  background: var(--action-wash);
  color: var(--action);
  border: 1px solid color-mix(in srgb, var(--action) 30%, transparent);
}

.scope-badge.global {
  background: var(--color-warning-bg);
  color: var(--color-warning);
  border: 1px solid var(--color-warning-border);
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: var(--space-3);
  min-width: 0;
}

.memory-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-3);
  background: var(--color-bg-raised);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  padding: 0.75rem 0.85rem;
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-standard), border-color var(--dur-fast) var(--ease-standard), background-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard);
  min-width: 0;
  outline: none;
}

.memory-card:hover {
  border-color: var(--color-line-strong);
  background: var(--color-bg-hover);
}

.memory-card:not(.status-unborn):hover {
  transform: translateY(-1px);
}

.memory-card:focus-visible {
  border-color: var(--action);
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.memory-card.is-selected {
  border-color: var(--color-brand);
  box-shadow: 0 0 0 1px var(--color-brand);
}

/* ── Estados visuales semánticos ────────────────────────────────── */
.memory-card.status-created {
  border-left: 3px solid var(--color-success);
  background: color-mix(in srgb, var(--color-success-bg) 55%, var(--color-bg-raised));
  animation: memory-state var(--dur-base) var(--ease-enter) both;
}

.memory-card.status-updated {
  border-left: 3px solid var(--color-warning);
  background: color-mix(in srgb, var(--color-warning-bg) 55%, var(--color-bg-raised));
  animation: memory-state var(--dur-base) var(--ease-enter) both;
}

.memory-card.status-idle {
  border-left: 3px solid var(--color-brand);
  transition: border-color var(--transition-fast) var(--ease-standard);
}

.memory-card.status-unborn {
  border: 1px dashed var(--color-line);
  opacity: 0.55;
  background: transparent;
  transition: opacity var(--transition-fast) var(--ease-standard);
}

@keyframes memory-state {
  from {
    opacity: 0;
    transform: translateY(3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Efecto de "flash" cuando una variable cambia de estado */
.memory-card.status-changed {
  animation: variable-change var(--transition-fast) var(--ease-out) both;
}

@keyframes variable-change {
  0% { box-shadow: 0 0 0 2px var(--color-brand-lighter); }
  50% { box-shadow: 0 0 0 2px var(--color-brand); }
  100% { box-shadow: 0 0 0 2px var(--color-brand-lighter); }
}

/* State change indicator badge */
.state-change-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-full);
  padding: 0.1rem 0.3rem;
  font-size: var(--text-xs);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
  opacity: 0;
  animation: badge-appear var(--transition-fast) var(--ease-out) both;
}

@keyframes badge-appear {
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
}

/* Reduce motion for memory states */
@media (prefers-reduced-motion: reduce) {
  .memory-card.status-created {
    animation: none;
    opacity: 1;
  }
  .memory-card.status-updated {
    animation: none;
    opacity: 1;
  }
  .memory-card.status-changed {
    animation: none;
  }
  .state-change-badge {
    animation: none;
    opacity: 1;
  }
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.var-name {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-brand-light);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-badge {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 0.1rem 0.35rem;
  border-radius: var(--radius-xs);
  background: rgb(var(--ink-rgb) / 0.05);
  color: var(--color-muted);
  border: 1px solid var(--color-line);
}

.type-badge[data-type="int"],
.type-badge[data-type="float"] {
  color: var(--color-warning);
  border-color: color-mix(in srgb, currentColor 30%, transparent);
}

.type-badge[data-type="str"] {
  color: var(--color-info);
  border-color: color-mix(in srgb, currentColor 30%, transparent);
}

.type-badge[data-type="bool"] {
  color: var(--color-success);
  border-color: color-mix(in srgb, currentColor 30%, transparent);
}

.card-body {
  display: flex;
  align-items: center;
  min-height: 2.2rem;
}

.val-container {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  width: 100%;
  gap: var(--space-2);
}

.val-display {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
  line-height: 1.2;
  word-break: break-all;
}

.val-birth {
  color: var(--color-success);
}

.val-unborn {
  color: var(--color-muted);
  font-weight: var(--font-weight-normal);
}

.update-flow {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.val-prev {
  font-family: var(--font-mono);
  font-size: 0.95rem;
  color: var(--color-muted);
  text-decoration: line-through;
  opacity: 0.75;
}

.flow-arrow {
  color: var(--color-warning);
  font-weight: var(--font-weight-bold);
  font-size: 0.95rem;
}

.val-new {
  color: var(--color-warning);
}

.status-pill {
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.1rem 0.35rem;
  border-radius: var(--radius-xs);
  flex-shrink: 0;
}

.status-pill.birth {
  background: var(--color-success-bg);
  color: var(--color-success);
  border: 1px solid var(--color-success-border);
}

.status-pill.update {
  background: var(--color-warning-bg);
  color: var(--color-warning);
  border: 1px solid var(--color-warning-border);
}

.status-pill.idle {
  background: rgb(var(--ink-rgb) / 0.04);
  color: var(--color-muted);
  border: 1px solid var(--color-line);
}

.status-pill.unborn {
  background: transparent;
  color: var(--color-muted);
  border: 1px dashed var(--color-line);
}

.card-history {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  border-top: 1px solid var(--color-line);
  padding-top: var(--space-2);
  margin-top: 0.2rem;
}

.history-label {
  font-size: var(--text-xs);
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.history-track {
  display: flex;
  gap: var(--space-1);
  overflow-x: auto;
  padding-bottom: 2px;
}

.history-pill {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  background: rgb(var(--ink-rgb) / 0.04);
  border: 1px solid var(--color-line);
  color: var(--color-ink-soft);
  padding: 0.1rem 0.4rem;
  border-radius: var(--radius-xs);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-standard), border-color var(--dur-fast) var(--ease-standard), color var(--dur-fast) var(--ease-standard), transform var(--dur-fast) var(--ease-standard);
  white-space: nowrap;
}

.history-pill:hover {
  background: rgb(var(--ink-rgb) / 0.08);
  border-color: var(--color-line-strong);
  color: var(--color-ink);
}

.history-pill:active {
  transform: translateY(1px);
}

.history-pill.is-current {
  background: var(--action-wash);
  border-color: var(--action);
  color: var(--color-ink);
  font-weight: var(--font-weight-semibold);
}

/* ── Variante de filas estable (laboratorio libre) ─────────────── */
.variable-memory-view.is-rows {
  padding: 0;
  gap: 0;
  background: var(--surface);
  border-color: var(--rule);
  border-radius: var(--r-2);
  overflow: hidden;
}

.is-rows .memory-header {
  margin: 0;
  padding: var(--sp-3) var(--sp-4);
  border-bottom: 1px solid var(--rule);
}

.is-rows .memory-title {
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.is-rows .memory-subtitle {
  color: var(--ink-3);
}

.is-rows .header-led {
  background: var(--action);
  box-shadow: none;
}

.is-rows .mono-badge {
  color: var(--action-strong);
}

.is-rows .scope-pill {
  background: var(--action-wash);
  color: var(--action-strong);
  border-color: var(--action);
}

.is-rows .explanation-banner {
  margin: var(--sp-3) var(--sp-4);
  border: 1px solid var(--rule);
  border-left: 3px solid var(--action);
  border-radius: var(--r-1);
  background: var(--paper-2);
}

.is-rows .explanation-text {
  color: var(--ink-2);
}

.is-rows .memory-content,
.is-rows .scope-group {
  gap: 0;
}

.is-rows .scope-group-header {
  padding: var(--sp-2) var(--sp-4) 0;
}

.is-rows .memory-empty {
  margin: var(--sp-3) var(--sp-4);
  background: var(--paper-2);
}

.var-row-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--rule);
}

.var-row {
  display: grid;
  grid-template-columns: minmax(8ch, 18ch) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  min-height: 44px;
  margin: 0;
  padding: var(--sp-2) var(--sp-4);
  border: 0;
  border-bottom: 1px solid var(--rule);
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.var-row:hover {
  background: var(--paper-2);
}

.var-row:focus-visible {
  outline: 2px solid var(--action);
  outline-offset: -2px;
}

.var-row.is-selected {
  background: var(--action-wash);
  box-shadow: inset 3px 0 0 var(--action);
}

.row-identity {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}

.row-name {
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--fs-14);
  font-weight: var(--font-weight-semibold);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-value {
  min-width: 0;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--fs-14);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.row-value .val-display {
  font-size: var(--fs-14);
  font-weight: var(--font-weight-medium);
  line-height: 1.5;
  word-break: normal;
}

.row-value .val-prev {
  font-size: var(--fs-14);
}

.row-value .flow-arrow {
  color: var(--color-warning);
}

.row-value.is-unborn {
  color: var(--ink-3);
}

.row-state {
  display: flex;
  justify-content: flex-end;
}

.var-row .status-pill {
  white-space: nowrap;
}

.var-row.status-unborn .row-name,
.var-row.status-unborn .type-badge {
  color: var(--ink-3);
}

@media (max-width: 560px) {
  .var-row {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "identity state"
      "value value";
    row-gap: var(--sp-1);
  }

  .row-identity {
    grid-area: identity;
  }

  .row-state {
    grid-area: state;
  }

  .row-value {
    grid-area: value;
  }
}

@media (max-width: 640px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .memory-card,
  .history-pill,
  .var-row {
    transition: none !important;
    animation: none !important;
    transform: none !important;
  }
}
</style>
