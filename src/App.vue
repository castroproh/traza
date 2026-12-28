<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import { usePact } from "./composables/usePact";
import { useTraceEngine } from "./composables/useTraceEngine";
import { getExercise, microtestExerciseId } from "./domain/exercises";
import { PATTERNS, type DiagnosisPatternId } from "./domain/diagnosis/hypotheses";
import type { PredictionInput } from "./domain/pact/types";
import { PATTERN_PRESENTATION, PACT_STAGE_PRESENTATION } from "./components/patterns/patternMeta";
import PredictionForm from "./components/editor/PredictionForm.vue";
import AnalysisSummary from "./components/feedback/AnalysisSummary.vue";
import DiagnosticPanel from "./components/feedback/DiagnosticPanel.vue";
import PACTProgress from "./components/pact/PACTProgress.vue";
import TransferStage from "./components/pact/TransferStage.vue";
import CompletionSummary from "./components/feedback/CompletionSummary.vue";
import CodeWindow from "./components/editor/CodeWindow.vue";
import LearnView from "./views/LearnView.vue";
import ExperimentView from "./views/ExperimentView.vue";
import ProgressView from "./views/ProgressView.vue";
import DemoTour from "./components/layout/DemoTour.vue";
import OnboardingCoach from "./components/feedback/OnboardingCoach.vue";
import PedagogicalPanel from "./components/pedagogical/PedagogicalPanel.vue";
import { copy } from "./content/interface/copy.es";
import type { SourceRunReceipt } from "./engine/messages";
import { describeProgramError } from "./engine/errors";

type Screen = "home" | "learn" | "experiment" | "progress" | "recorrido" | "session";

const pact = usePact();
const requestedProtocol = new URLSearchParams(window.location.search).get("engine");
const engine = useTraceEngine({ protocol: requestedProtocol === "v2" ? "v2" : "v1" });

/**
 * Navegación sin dependencias: cada pantalla tiene una ruta hash propia y
 * estable. Así el botón Atrás del navegador, una recarga y un enlace directo
 * conservan la pantalla. El motor es local; sin service worker, una recarga
 * en frío depende de la caché del navegador.
 */
const SCREEN_HASH: Record<Screen, string> = {
  home: "",
  learn: "#/aprender",
  experiment: "#/experimentar",
  progress: "#/progreso",
  recorrido: "#/recorrido",
  session: "#/sesion",
};

function readScreenFromHash(): Screen | null {
  const hash = window.location.hash;
  const match = (Object.entries(SCREEN_HASH) as Array<[Screen, string]>).find(
    ([, value]) => value === hash,
  );
  return match ? match[0] : null;
}

const hashedScreen = readScreenFromHash();
const initialScreen: Screen =
  hashedScreen === "session" && !pact.session.value
    ? "home"
    : (hashedScreen ?? (pact.session.value ? "session" : "home"));
const screen = ref<Screen>(initialScreen);
const mobileNavOpen = ref(false);
const showResume = ref(pact.resumed.value);
const pendingPattern = ref<DiagnosisPatternId | null>(null);
const menuButton = ref<HTMLButtonElement | null>(null);
const primaryNav = ref<HTMLElement | null>(null);
const guardDialog = ref<HTMLElement | null>(null);
const guardCancel = ref<HTMLButtonElement | null>(null);

const ONBOARDING_KEY = "traza:onboarding:v1";
const demoOpen = ref(false);
const onboardingOpen = ref(false);
const revealGuidedPractices = ref(false);

function hasSeenOnboarding(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === "seen";
  } catch {
    return true;
  }
}

function markOnboardingSeen(): void {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, "seen");
  } catch {
    // El recorrido funciona aunque el navegador bloquee el almacenamiento.
  }
}

function openDemo(): void {
  onboardingOpen.value = false;
  markOnboardingSeen();
  mobileNavOpen.value = false;
  demoOpen.value = true;
}

function closeOnboarding(): void {
  onboardingOpen.value = false;
  markOnboardingSeen();
}

function startDemoPractice(): void {
  demoOpen.value = false;
  markOnboardingSeen();
  revealGuidedPractices.value = true;
  handleNav("experiment");
}

function guidedPracticesReady(): void {
  revealGuidedPractices.value = false;
}

const session = pact.session;
const stage = pact.stage;
const pattern = computed(() =>
  session.value ? PATTERNS.find((item) => item.id === session.value?.patternId) ?? null : null,
);
const patternVisual = computed(() =>
  pattern.value ? PATTERN_PRESENTATION[pattern.value.id as DiagnosisPatternId] : null,
);
const mainExercise = pact.mainExercise;
const transferExercise = pact.transferExercise;
const mainCode = computed(() =>
  mainExercise.value ? getExercise(mainExercise.value.exerciseId)?.code ?? "" : "",
);
const transferCode = computed(() =>
  transferExercise.value ? getExercise(transferExercise.value.exerciseId)?.code ?? "" : "",
);

const stagePresentation = computed(
  () =>
    PACT_STAGE_PRESENTATION.find((item) => item.id === stage.value) ?? PACT_STAGE_PRESENTATION[0],
);
const stageIndex = computed(() =>
  PACT_STAGE_PRESENTATION.findIndex((item) => item.id === stage.value),
);
const stageNumber = computed(() =>
  stage.value === "completed" ? "05" : String(Math.max(stageIndex.value + 1, 1)).padStart(2, "0"),
);

const summary = pact.summary;
const exportJson = computed(() => pact.exportJson());
const hasSession = computed(() => session.value !== null);
const sessionWarning = computed(() => pact.loadMessage.value);
const patternIdLabel = computed(() => pattern.value?.id ?? "TRAZA");
const pendingPatternName = computed(
  () => PATTERNS.find((item) => item.id === pendingPattern.value)?.name ?? "",
);
const activePatternAccent = computed(() => patternVisual.value?.accent ?? "var(--color-brand)");
const firstProgramCode = 'print("Hola mundo")';
const homeRun = shallowRef<SourceRunReceipt | null>(null);
const homeOutput = computed(() => homeRun.value?.result.output ?? "");

async function runHomeDemo(): Promise<void> {
  const receipt = await engine.runSource({
    activityId: "home:demo",
    codeVersion: 1,
    source: firstProgramCode,
  });
  if (receipt) homeRun.value = receipt;
}
const activePracticeIntro = computed(() => {
  const introductions: Record<string, string> = {
    RANGE: "Un rango genera una secuencia de números. Observa cuál aparece primero y en qué punto deja de repetir.",
    ACUMULADORES: "Un acumulador guarda un total. En cada vuelta, Python usa el valor anterior para actualizarlo.",
    CONDICIONALES: "Una condición es una pregunta que puede responderse sí o no. Python comprueba la respuesta y elige qué instrucciones ejecutar.",
    FUNCIONES: "Una función es un grupo de instrucciones con nombre. Puede recibir datos y devolver un resultado para usarlo después.",
  };
  return introductions[pattern.value?.id ?? ""] ?? "Lee el ejemplo y sigue las instrucciones paso a paso.";
});

watch(
  () => pact.session.value?.stage,
  (next) => {
    if (next) setScreen("session");
  },
);
watch(
  () => pact.resumed.value,
  (next) => {
    if (next) showResume.value = true;
  },
);

type Theme = "light" | "dark";
const theme = ref<Theme>("light");
const projector = ref(false);

function applyTheme(next: Theme): void {
  theme.value = next;
  document.documentElement.dataset.theme = next;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", next === "dark" ? "#0e1013" : "#f4f1ea");
  try {
    window.localStorage.setItem("traza:theme", next);
  } catch {
    // El tema funciona aunque el navegador bloquee el almacenamiento.
  }
}

function toggleTheme(): void {
  applyTheme(theme.value === "dark" ? "light" : "dark");
}

function applyProjector(on: boolean): void {
  projector.value = on;
  document.documentElement.dataset.presentation = on ? "true" : "false";
  try {
    window.localStorage.setItem("traza:presentation", on ? "1" : "0");
  } catch {
    // El modo proyector funciona aunque el navegador bloquee el almacenamiento.
  }
}

function toggleProjector(): void {
  applyProjector(!projector.value);
}

function focusMainHeading(): void {
  const main = document.getElementById("main-content");
  if (!main) return;
  const heading = main.querySelector("h1, h2");
  if (heading instanceof HTMLElement) {
    heading.setAttribute("tabindex", "-1");
    heading.focus();
  }
}

function writeHash(next: Screen, replace = false): void {
  const nextHash = SCREEN_HASH[next];
  if (nextHash === window.location.hash) return;
  const url = `${window.location.pathname}${window.location.search}${nextHash}`;
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

function setScreen(next: Screen, options: { replace?: boolean } = {}): void {
  screen.value = next;
  mobileNavOpen.value = false;
  writeHash(next, options.replace ?? false);
}

function handleNav(target: "home" | "learn" | "experiment" | "progress" | "recorrido" | "session"): void {
  setScreen(target);
}

function handleLocationChange(): void {
  const next = readScreenFromHash();
  if (!next) return;
  if (next === "session" && !pact.session.value) {
    setScreen("home", { replace: true });
    return;
  }
  screen.value = next;
  mobileNavOpen.value = false;
}

/** Mantiene el foco dentro de un diálogo o panel modal. */
function trapFocus(container: HTMLElement | null, event: KeyboardEvent): void {
  if (event.key !== "Tab" || !container) return;
  const focusable = container.querySelectorAll<HTMLElement>(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );
  if (focusable.length === 0) return;
  const first = focusable[0]!;
  const last = focusable[focusable.length - 1]!;
  if (!container.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

async function openMobileNav(): Promise<void> {
  mobileNavOpen.value = true;
  await nextTick();
  primaryNav.value?.querySelector<HTMLElement>("button")?.focus();
}

function closeMobileNav(restoreFocus = true): void {
  if (!mobileNavOpen.value) return;
  mobileNavOpen.value = false;
  if (restoreFocus) menuButton.value?.focus();
}

function handleDrawerKeydown(event: KeyboardEvent): void {
  if (!mobileNavOpen.value) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeMobileNav();
    return;
  }
  trapFocus(primaryNav.value, event);
}

function handleGuardKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
    cancelPendingSession();
    return;
  }
  trapFocus(guardDialog.value, event);
}

function performStartSession(patternId: DiagnosisPatternId): void {
  if (!pact.startSession(patternId)) return;
  showResume.value = false;
  pendingPattern.value = null;
  setScreen("session");
}

function startSession(patternId: DiagnosisPatternId): void {
  if (session.value) {
    pendingPattern.value = patternId;
    return;
  }
  performStartSession(patternId);
}

function confirmPendingSession(): void {
  if (pendingPattern.value) performStartSession(pendingPattern.value);
}

function cancelPendingSession(): void {
  pendingPattern.value = null;
  void nextTick(() => focusMainHeading());
}

function handleBeforeUnload(event: BeforeUnloadEvent): void {
  if (session.value && session.value.stage !== "completed") {
    event.preventDefault();
    event.returnValue = "";
  }
}

onMounted(() => {
  window.addEventListener("beforeunload", handleBeforeUnload);
  window.addEventListener("popstate", handleLocationChange);
  window.addEventListener("hashchange", handleLocationChange);
  let storedTheme: string | null = null;
  let storedProjector: string | null = null;
  try {
    storedTheme = window.localStorage.getItem("traza:theme");
    storedProjector = window.localStorage.getItem("traza:presentation");
  } catch {
    // Sin almacenamiento se mantiene el tema claro predeterminado.
  }
  // Tema claro por defecto: el oscuro es una alternativa elegida por la persona.
  applyTheme(storedTheme === "dark" ? "dark" : "light");
  applyProjector(storedProjector === "1");
  if (screen.value !== "session" && window.location.hash === SCREEN_HASH.session) {
    writeHash(screen.value, true);
  }
  if (!pact.session.value && !hasSeenOnboarding()) onboardingOpen.value = true;
});
onUnmounted(() => {
  window.removeEventListener("beforeunload", handleBeforeUnload);
  window.removeEventListener("popstate", handleLocationChange);
  window.removeEventListener("hashchange", handleLocationChange);
  document.body.classList.remove("nav-locked");
});

watch(
  () => pendingPattern.value,
  async (next) => {
    if (!next) return;
    await nextTick();
    guardCancel.value?.focus();
  },
);

watch(mobileNavOpen, (open) => {
  document.body.classList.toggle("nav-locked", open);
});

watch(hasSession, (open) => {
  if (!open && screen.value === "session") setScreen("home", { replace: true });
});

watch(screen, async (next) => {
  if (next !== "home" && onboardingOpen.value) {
    onboardingOpen.value = false;
    markOnboardingSeen();
  }
  await nextTick();
  focusMainHeading();
});

function handleSubmitPrediction(input: PredictionInput): void {
  pact.submitMainPrediction(input);
  showResume.value = false;
}

async function handleRunMain(): Promise<void> {
  const exercise = mainExercise.value;
  if (!exercise || !session.value) return;
  const result = await engine.run(exercise.exerciseId);
  if (!result) return;
  if (pact.stage.value === "analysis" && !pact.session.value?.analysis) {
    pact.recordMainAnalysis(result);
  }
}

async function handleRetrace(): Promise<void> {
  const exercise = mainExercise.value;
  if (!exercise) return;
  await engine.run(exercise.exerciseId);
}

/**
 * La observación de una microprueba incluye el error real cuando lo hay.
 * Algunas micropruebas terminan deliberadamente con una excepción (por ejemplo,
 * NameError al usar una variable local fuera de su función); el mensaje de
 * error forma parte del resultado que el estudiante debe contrastar.
 */
function contrastObservation(result: {
  output: string;
  error?: string;
  errorKind?: "syntax" | "unsupported" | "runtime" | "resource";
  errorLine?: number;
}): string {
  const output = result.output.trimEnd();
  if (!result.error) return output;
  // El número de línea se informa en el diagnóstico; no forma parte de la salida observada.
  const observedError = describeProgramError(result.error, result.errorKind);
  return output.length > 0 ? `${output}\n${observedError}` : observedError;
}

async function handleContrastCheck(microtestId: string, response: string): Promise<void> {
  const result = await engine.run(microtestExerciseId(microtestId));
  if (!result) return;
  pact.answerContrast({
    microtestId,
    response,
    observedOutput: contrastObservation(result),
  });
  if (!result.success) engine.clearProgramError();
}

function handleFinishContrast(): void {
  pact.finishContrast();
}

function handleTransferPredict(input: PredictionInput): void {
  pact.submitTransferPrediction(input);
}

async function handleRunTransfer(): Promise<void> {
  const exercise = transferExercise.value;
  if (!exercise) return;
  const result = await engine.run(exercise.exerciseId);
  if (!result) return;
  if (pact.session.value?.transfer && !pact.session.value.transfer.analysis) {
    pact.recordTransferResult(result);
  }
  if (!result.success) engine.clearProgramError();
}

function handleCompleteSession(): void {
  pact.finishSession();
}

function handleRetryEngine(): void {
  void engine.initialize();
}

function handleRestartEngine(): void {
  engine.restart();
}

function handleRestartSession(): void {
  if (session.value) startSession(session.value.patternId);
}

function handleBackToPatterns(): void {
  if (!pact.discardSavedSession()) return;
  showResume.value = false;
  setScreen("home");
}

function handleChangePattern(): void {
  setScreen("experiment");
}

function dismissResume(): void {
  showResume.value = false;
}

</script>

<template>
  <div class="app-shell" :class="{ 'nav-open': mobileNavOpen }">
    <a class="skip-link" href="#main-content">Saltar al contenido</a>
    <div v-if="mobileNavOpen" class="nav-scrim" aria-hidden="true" @click="closeMobileNav()"></div>

    <div
      v-if="pendingPattern"
      class="modal-scrim"
      @click.self="cancelPendingSession"
      @keydown="handleGuardKeydown"
    >
      <div
        ref="guardDialog"
        class="session-guard"
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-guard-title"
        aria-describedby="session-guard-description"
        data-testid="session-guard-dialog"
      >
        <div class="guard-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <h2 id="session-guard-title">Descartar la sesión anterior</h2>
        <p id="session-guard-description">
          Existe una sesión anterior de <strong>{{ pattern?.name ?? patternIdLabel }}</strong> en la etapa
          <strong>{{ stagePresentation.label.toLowerCase() }}</strong>. Descartarla puede eliminar el progreso
          guardado. Si continúas, se reemplazarán juntas las copias v1 y v2 por una nueva sesión de
          <strong>{{ pendingPatternName }}</strong>.
        </p>
        <p v-if="pact.persistenceWarning.value" class="alert-message" role="status">
          {{ pact.persistenceWarning.value }}
        </p>
        <div class="guard-actions">
          <button ref="guardCancel" type="button" class="btn btn-secondary" data-testid="session-guard-cancel" @click="cancelPendingSession">
            Conservar sesión anterior
          </button>
          <button type="button" class="btn btn-signal" data-testid="session-guard-confirm" @click="confirmPendingSession">
            Descartar y comenzar nueva
          </button>
        </div>
      </div>
    </div>

    <header class="app-topbar" :class="{ 'has-session': hasSession }">
      <div class="topbar-left">
        <button
          ref="menuButton"
          class="menu-button"
          type="button"
          :aria-label="mobileNavOpen ? 'Cerrar menú' : 'Abrir menú'"
          :aria-expanded="mobileNavOpen"
          aria-controls="primary-nav"
          @click="mobileNavOpen ? closeMobileNav() : openMobileNav()"
        >
          <svg v-if="mobileNavOpen" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
          <svg v-else width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <button class="brand" type="button" :aria-label="`Ir al inicio de TRAZA · ${copy.brandSubtitle}`" @click="handleNav('home')">
          <span class="brand-copy">
            <img
              class="brand-logo brand-logo--light"
              src="/logo-traza-negro.png"
              alt=""
              aria-hidden="true"
              width="1424"
              height="392"
              decoding="async"
              draggable="false"
            />
            <img
              class="brand-logo brand-logo--dark"
              src="/logo-traza-blanco.png"
              alt=""
              aria-hidden="true"
              width="1424"
              height="392"
              decoding="async"
              draggable="false"
            />
            <span class="brand-fallback" aria-hidden="true">TRAZA</span>
            <span class="brand-subtitle">{{ copy.brandSubtitle }}</span>
          </span>
        </button>

        <nav
          id="primary-nav"
          ref="primaryNav"
          class="topnav"
          aria-label="Secciones principales"
          @keydown="handleDrawerKeydown"
        >
          <button type="button" class="nav-item" :class="{ active: screen === 'home' }" :aria-current="screen === 'home' ? 'page' : undefined" @click="handleNav('home')">Inicio</button>
          <button type="button" class="nav-item" :class="{ active: screen === 'learn' }" :aria-current="screen === 'learn' ? 'page' : undefined" @click="handleNav('learn')">Aprender</button>
          <button type="button" class="nav-item" :class="{ active: screen === 'experiment' }" :aria-current="screen === 'experiment' ? 'page' : undefined" @click="handleNav('experiment')">Experimentar</button>
          <button type="button" class="nav-item" :class="{ active: screen === 'recorrido' }" :aria-current="screen === 'recorrido' ? 'page' : undefined" @click="handleNav('recorrido')">Recorrido</button>
          <button type="button" class="nav-item" :class="{ active: screen === 'progress' }" :aria-current="screen === 'progress' ? 'page' : undefined" @click="handleNav('progress')">Mi Progreso</button>
          <button
            v-if="hasSession"
            type="button"
            class="nav-item nav-item--session"
            :class="{ active: screen === 'session' }"
            :aria-current="screen === 'session' ? 'page' : undefined"
            :aria-label="stage === 'completed' ? 'Sesión activa, resumen' : `Sesión activa, etapa ${stagePresentation.label}`"
            @click="handleNav('session')"
          >
            <span class="live-dot" aria-hidden="true"></span>
            Sesión
            <span class="nav-stage">{{ stage === "completed" ? "Resumen" : stagePresentation.label }}</span>
          </button>
        </nav>
      </div>

      <div class="topbar-actions">
        <div
          class="engine-state"
          role="status"
          aria-live="polite"
          :data-tone="engine.status.value === 'error' ? 'danger' : engine.status.value === 'cancelled' ? 'warn' : engine.status.value === 'ready' || engine.status.value === 'success' ? 'ok' : 'live'"
        >
          <span class="engine-dot" aria-hidden="true"></span>
          <span class="engine-label">
            {{
              engine.status.value === "loading"
                ? "Cargando Python"
                : engine.status.value === "running"
                  ? "Ejecutando"
                  : engine.status.value === "cancelled"
                    ? "Ejecución cancelada"
                  : engine.status.value === "error"
                    ? "Motor con error"
                    : engine.status.value === "ready" || engine.status.value === "success"
                      ? "Python listo"
                      : "Motor en espera"
            }}
          </span>
        </div>

        <button
          type="button"
          class="icon-btn"
          :aria-label="theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          :aria-pressed="theme === 'dark'"
          @click="toggleTheme"
        >
          <svg v-if="theme === 'dark'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
        </button>
        <button
          type="button"
          class="icon-btn"
          :aria-label="projector ? 'Desactivar modo proyector' : 'Activar modo proyector'"
          :aria-pressed="projector"
          @click="toggleProjector"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <rect x="3" y="4" width="18" height="12" rx="1.5" />
            <path d="M8 20h8M12 16v4" />
          </svg>
        </button>

        <button
          type="button"
          class="btn btn-ghost btn-sm demo-open-btn"
          data-testid="open-demo"
          aria-label="Guía: abrir recorrido"
          @click="openDemo"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
          <span>Guía</span>
        </button>
        <button
          v-if="hasSession && screen !== 'session'"
          type="button"
          class="btn btn-primary btn-sm"
          @click="handleNav('session')"
        >
          Continuar sesión
          <svg class="btn-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
        <span
          v-if="screen === 'session' && session"
          class="session-code"
          :title="`Código de sesión local: ${session.sessionId.slice(-6)}`"
        >
          <span class="sr-only">Código de sesión local: </span>{{ session.sessionId.slice(-6) }}
        </span>
      </div>
    </header>

      <main id="main-content" class="app-main" tabindex="-1">
        <div v-if="sessionWarning" class="alert alert-warning session-warning" role="alert" data-testid="session-warning">
          <svg class="alert-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div class="alert-content">
            <p class="alert-title">
              {{ pact.recoveredFromV2.value ? "La copia principal está dañada" : "No se pudo recuperar la sesión guardada" }}
            </p>
            <p class="alert-message">{{ sessionWarning }}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-testid="discard-session" @click="handleBackToPatterns">
            Descartar sesión
          </button>
        </div>

        <div v-if="showResume && hasSession && screen === 'session'" class="resume-banner" data-testid="resume-banner" role="status">
          <span class="resume-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </span>
          <p>
            <strong>Sesión recuperada.</strong>
            <template v-if="pact.recoveredFromV2.value"> Se restauró desde la copia v2 local.</template>
            Continúas en la etapa de {{ stagePresentation.label.toLowerCase() }}.
          </p>
          <button type="button" class="btn btn-ghost btn-sm" @click="dismissResume">Ocultar</button>
        </div>

        <div v-if="pact.error.value" class="alert alert-danger app-error" role="alert">
          <div class="alert-content">{{ pact.error.value }}</div>
        </div>
        <div v-if="pact.persistenceWarning.value" class="alert alert-warning app-error" role="status">
          <div class="alert-content">{{ pact.persistenceWarning.value }}</div>
        </div>

        <!-- ═══ INICIO ═══════════════════════════════════════════════ -->
        <section v-if="screen === 'home'" class="view view-home" aria-labelledby="home-title">
          <div class="home-hero">
            <div class="hero-copy">
              <p class="eyebrow">{{ copy.home.eyebrow }}</p>
              <h1 id="home-title">{{ copy.home.title }}</h1>
              <p class="hero-lead">{{ copy.home.subtitle }}</p>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary btn-lg" @click="handleNav('experiment')">
                  {{ copy.home.primary }}
                  <svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
                <button type="button" class="btn btn-ghost btn-lg" @click="handleNav('learn')">
                  {{ copy.home.secondary }}
                </button>
              </div>
            </div>

            <div class="hero-visual">
              <div class="hero-code-card">
                <CodeWindow
                  :code="firstProgramCode"
                  title="mi_primer_programa.py"
                  hint="Una instrucción que muestra un mensaje."
                  :show-copy="false"
                />
                <div class="hero-console" aria-label="Resultado del programa">
                  <span class="hero-console-label">{{ copy.home.demoResultLabel }}</span>
                  <code v-if="homeOutput">{{ homeOutput }}</code>
                  <template v-else>
                    <span class="hero-console-hint">{{ copy.home.demoHint }}</span>
                    <button
                      type="button"
                      class="btn btn-secondary btn-sm"
                      :disabled="engine.status.value === 'running' || engine.status.value === 'loading'"
                      @click="runHomeDemo"
                    >
                      {{ engine.status.value === 'running' ? copy.home.demoRunning : copy.home.demoRun }}
                    </button>
                  </template>
                </div>
              </div>
            </div>
          </div>

          <section class="home-double" aria-labelledby="home-double-title">
            <header class="home-double-head">
              <div>
                <p class="eyebrow">El método en una imagen</p>
                <h2 id="home-double-title">Dos trazos sobre el mismo eje.</h2>
                <p>
                  La predicción va arriba, discontinua. La ejecución real va abajo, sólida.
                  Cuando se separan, la marca ámbar señala dónde y el texto explica qué ocurrió.
                  La divergencia es información, no una calificación.
                </p>
              </div>
              <span class="illustrative-tag">Ejemplo ilustrativo · no es una predicción real</span>
            </header>
            <figure class="home-trace" aria-labelledby="home-trace-caption">
              <figcaption id="home-trace-caption" class="sr-only">
                Ejemplo ilustrativo de doble trazo: la predicción espera 2, 3, 4 y la
                ejecución real de range(2, 6) produce 2, 3, 4, 5.
              </figcaption>
              <div class="home-trace-row">
                <span class="home-trace-label">Predicción</span>
                <span class="home-trace-line home-trace-line--prediction" aria-hidden="true">
                  <i class="home-trace-point">2</i>
                  <i class="home-trace-point">3</i>
                  <i class="home-trace-point">4</i>
                </span>
                <span class="home-trace-note">«termina en 4»</span>
              </div>
              <div class="home-trace-row">
                <span class="home-trace-label">Ejecución real</span>
                <span class="home-trace-line home-trace-line--real" aria-hidden="true">
                  <i class="home-trace-point">2</i>
                  <i class="home-trace-point">3</i>
                  <i class="home-trace-point">4</i>
                  <i class="home-trace-point home-trace-point--divergent">5</i>
                </span>
                <span class="home-trace-note">range(2, 6) no incluye el 6</span>
              </div>
              <p class="home-trace-caption">
                La divergencia aparece en el cuarto valor: la predicción se detiene en 4 y
                Python todavía muestra 5. Esa diferencia es la información que se analiza.
              </p>
            </figure>
            <ul class="home-honesty-list" aria-label="Límites y garantías del entorno">
              <li><strong>Local.</strong> El código se ejecuta en tu navegador con Pyodide; no se envía a un servidor.</li>
              <li><strong>Sin cuentas.</strong> La sesión se guarda solo en este dispositivo y puede exportarse.</li>
              <li><strong>Sin promesas de aprendizaje.</strong> La app muestra evidencia observable; no mide ni certifica comprensión.</li>
              <li><strong>Offline con matices.</strong> No hay service worker: sin caché del navegador, una recarga en frío puede necesitar el servidor local.</li>
            </ul>
          </section>

          <section class="home-pact" aria-labelledby="home-pact-title">
            <header class="home-pact-head">
              <div>
                <p class="eyebrow">Recorrido PACT</p>
                <h2 id="home-pact-title">El método en cuatro estaciones.</h2>
                <p class="home-pact-claim">Antes de ejecutar, predice. Después, comprende qué ocurrió.</p>
              </div>
              <div class="home-pact-actions">
                <button type="button" class="btn btn-secondary" @click="handleNav('recorrido')">
                  Ver el recorrido
                </button>
                <button type="button" class="btn btn-primary" @click="handleNav('learn')">
                  Ver mi primera lección
                </button>
              </div>
            </header>
            <ol class="pact-rail">
              <li>
                <span class="pact-index">01</span>
                <h3>Predicción</h3>
                <p>Escribe qué crees que hará Python y por qué. La hipótesis queda registrada antes de ejecutar.</p>
              </li>
              <li>
                <span class="pact-index">02</span>
                <h3>Análisis</h3>
                <p>Ejecuta el programa y lee la traza: líneas, eventos y variables, paso a paso.</p>
              </li>
              <li>
                <span class="pact-index">03</span>
                <h3>Contraste</h3>
                <p>Pon a prueba tu explicación con micropruebas y observa qué evidencia la apoya o la contradice.</p>
              </li>
              <li>
                <span class="pact-index">04</span>
                <h3>Transferencia</h3>
                <p>Aplica la misma idea en un problema distinto para separar la regla del ejemplo concreto.</p>
              </li>
            </ol>
          </section>

          <section v-if="hasSession" class="home-session-resume" aria-label="Sesión PACT en curso">
            <div>
              <p class="eyebrow">Práctica avanzada en curso</p>
              <h2>{{ pattern?.name }}</h2>
              <p>Puedes continuar donde te quedaste cuando quieras.</p>
            </div>
            <button type="button" class="btn btn-secondary" @click="handleNav('session')">Continuar sesión</button>
          </section>
        </section>

        <!-- ═══ APRENDER ═════════════════════════════════════════ -->
        <section v-else-if="screen === 'learn'" class="view view-learn" aria-labelledby="learn-title">
          <LearnView @open-experiment="handleNav('experiment')" />
        </section>

        <!-- ═══ EXPERIMENTAR ═══════════════════════════════════ -->
        <section v-else-if="screen === 'experiment'" class="view view-experiment" aria-label="Experimentar">
          <ExperimentView
            :reveal-guided-practices="revealGuidedPractices"
            @guided-practices-ready="guidedPracticesReady"
            @start-pact="startSession"
          />
        </section>

        <!-- ═══ RECORRIDO ═════════════════════════════════════ -->
        <section v-else-if="screen === 'recorrido'" class="view view-recorrido" aria-labelledby="recorrido-title">
          <header class="recorrido-head">
            <p class="eyebrow">Recorrido</p>
            <h1 id="recorrido-title">Cómo se aprende en TRAZA</h1>
            <p class="recorrido-lead">
              Una misma secuencia para cada idea: primero te comprometes con una predicción,
              después observas lo que Python hizo y contrastas la diferencia con evidencia.
            </p>
            <div class="recorrido-actions">
              <button type="button" class="btn btn-primary" @click="openDemo">
                Abrir recorrido guiado
              </button>
              <button type="button" class="btn btn-secondary" @click="handleNav('experiment')">
                Entrar al laboratorio
              </button>
            </div>
          </header>

          <section v-if="hasSession" class="recorrido-progress" aria-label="Progreso de la sesión PACT">
            <PACTProgress :stage="stage!" />
          </section>
          <section v-else class="recorrido-progress" aria-label="Progreso de la sesión PACT">
            <div class="recorrido-progress-empty">
              <p class="eyebrow">Progreso</p>
              <h2>Sin sesión iniciada</h2>
              <p>Inicia una práctica guiada para ver tu avance aquí.</p>
            </div>
          </section>

          <section class="recorrido-method" aria-labelledby="recorrido-method-title">
            <div class="recorrido-method-head">
              <p class="eyebrow">Cinta de registro</p>
              <h2 id="recorrido-method-title">Predecir, analizar, contrastar, transferir.</h2>
            </div>
            <ol class="recorrido-stages">
              <li>
                <span class="recorrido-number">01</span>
                <div>
                  <h3>Predicción</h3>
                  <p>Antes de ejecutar, escribes qué esperas y por qué. No es una nota: es una hipótesis verificable.</p>
                </div>
              </li>
              <li>
                <span class="recorrido-number">02</span>
                <div>
                  <h3>Análisis</h3>
                  <p>La traza muestra cada línea, evento y cambio de variables. Leer el proceso importa más que acertar la salida.</p>
                </div>
              </li>
              <li>
                <span class="recorrido-number">03</span>
                <div>
                  <h3>Contraste</h3>
                  <p>Micropruebas breves producen evidencia a favor o en contra de tu explicación. La app muestra qué apoya cada dato.</p>
                </div>
              </li>
              <li>
                <span class="recorrido-number">04</span>
                <div>
                  <h3>Transferencia</h3>
                  <p>Un problema nuevo comprueba si la idea se sostiene fuera del ejemplo original.</p>
                </div>
              </li>
            </ol>
          </section>

          <aside class="recorrido-note" aria-label="Límites del recorrido">
            <p class="eyebrow">Qué sí y qué no</p>
            <p>
              TRAZA registra evidencia observable y se ejecuta en tu navegador. No crea cuentas, no envía
              tu código a un servidor y no certifica comprensión: muestra lo que hiciste y lo que Python
              produjo. Sin service worker, una recarga en frío puede depender de la caché del navegador.
            </p>
          </aside>
        </section>

        <!-- ═══ MI PROGRESO ═══════════════════════════════════ -->
        <section v-else-if="screen === 'progress'" class="view view-progress" aria-labelledby="progress-title">
          <ProgressView
            @open-learn="handleNav('learn')"
            @open-experiment="handleNav('experiment')"
            @open-session="handleNav('session')"
          />
        </section>

        <!-- ═══ SESIÓN / WORKSPACE ══════════════════════════════════ -->
        <section v-else-if="screen === 'session' && session" class="view view-session" aria-labelledby="session-title">
          <header class="workspace-head" :class="`pattern-${patternVisual?.slug ?? 'range'}`" :style="{ '--pattern-accent': activePatternAccent }">
            <div class="workspace-title">
              <p class="eyebrow">Práctica guiada · {{ stage === "completed" ? "Completada" : `Etapa ${stageNumber} de 04` }}</p>
              <h1 id="session-title">{{ pattern?.name }}</h1>
              <p class="workspace-sub">
                {{ stage === "completed" ? "Lectura final de la evidencia registrada." : stagePresentation.description }}
              </p>
              <p class="workspace-learning-intro">{{ activePracticeIntro }}</p>
            </div>
            <div class="workspace-actions">
              <span class="stage-pill">{{ stage === "completed" ? "Resumen" : stagePresentation.label }}</span>
              <button type="button" class="btn btn-secondary btn-sm" @click="handleChangePattern">Elegir otra práctica</button>
              <button v-if="stage !== 'completed'" type="button" class="btn btn-ghost btn-sm" @click="handleRestartSession">Reiniciar</button>
            </div>
          </header>

          <PACTProgress v-if="stage && stage !== 'completed'" :stage="stage" class="workspace-stepper" />
          <PedagogicalPanel v-if="stage && stage !== 'completed'" :enabled="true" :session="session" />

          <Transition name="stage-swap" mode="out-in">
            <div :key="stage ?? 'pending'" class="workspace-body">
            <div v-if="stage === 'prediction' && mainExercise" class="stage-shell stage-shell-prediction" data-testid="prediction-stage">
              <div class="prediction-laboratory-layout">
                <aside class="prediction-code-col">
                  <div class="lab-col-header">
                    <span class="file-tag">
                      <span class="dot" aria-hidden="true"></span>
                      programa.py
                    </span>
                    <span class="badge badge-brand">{{ patternIdLabel }}</span>
                  </div>
                  <CodeWindow
                    :code="mainCode"
                    title="programa.py"
                    hint="Lee atentamente cada instrucción antes de predecir."
                  />
                  <div class="prediction-guide-card">
                    <h4>Antes de ejecutar</h4>
                    <p>{{ mainExercise.purpose }}</p>
                    <div class="guide-note">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                      Escribe lo que crees que pasará. Después verás el resultado real de Python para compararlo.
                    </div>
                  </div>
                </aside>

                <div class="prediction-form-col">
                  <div class="stage-intro">
                    <div>
                      <span class="stage-kicker">Antes de ejecutar</span>
                      <h2>{{ mainExercise.title }}</h2>
                    </div>
                    <span class="stage-hint">Inmutable al enviar</span>
                  </div>
                  <PredictionForm
                    :exercise="mainExercise"
                    :code="mainCode"
                    test-id-prefix="prediction"
                    submit-label="Guardar lo que creo y ejecutar"
                    @submit="handleSubmitPrediction"
                  />
                </div>
              </div>
            </div>

            <AnalysisSummary
              v-else-if="stage === 'analysis' && mainExercise && session.prediction"
              :exercise-id="mainExercise.exerciseId"
              :title="mainExercise.title"
              :code="mainCode"
              :purpose="mainExercise.purpose"
              :prediction="session.prediction"
              :analysis="session.analysis"
              :result="engine.result.value"
              :status="engine.status.value"
              :engine-error="engine.errorMessage.value"
              :accent="activePatternAccent"
              @run="handleRunMain"
              @complete="pact.goToContrast"
              @retry-engine="handleRetryEngine"
              @restart-engine="handleRestartEngine"
              @retrace="handleRetrace"
            />

            <DiagnosticPanel
              v-else-if="stage === 'contrast'"
              :pattern-name="pattern?.name ?? ''"
              :hypotheses="pact.hypotheses.value"
              :selection="pact.selection.value"
              :microtest="pact.currentMicrotest.value"
              :contrast="session.contrast"
              :can-complete="pact.canCompleteContrast.value"
              :engine-status="engine.status.value"
              :engine-error="engine.errorMessage.value"
              @check="handleContrastCheck"
              @complete="handleFinishContrast"
              @retry-engine="handleRetryEngine"
            />

            <TransferStage
              v-else-if="stage === 'transfer' && transferExercise"
              :exercise="transferExercise"
              :code="transferCode"
              :prediction="session.transfer?.prediction ?? null"
              :analysis="session.transfer?.analysis ?? null"
              :result="engine.result.value"
              :status="engine.status.value"
              :engine-error="engine.errorMessage.value"
              :accent="activePatternAccent"
              @submit="handleTransferPredict"
              @run="handleRunTransfer"
              @complete="handleCompleteSession"
              @retry-engine="handleRetryEngine"
            />

            <CompletionSummary
              v-else-if="stage === 'completed' && summary"
              :summary="summary"
              :export-json="exportJson"
              :session-id="session.sessionId"
              @back="handleBackToPatterns"
              @restart="handleRestartSession"
            />
            </div>
          </Transition>
        </section>
      </main>

    <DemoTour :open="demoOpen" @close="demoOpen = false" @start-practice="startDemoPractice" />
    <OnboardingCoach :open="onboardingOpen" @close="closeOnboarding" />
  </div>
</template>

<style scoped>
/* ═══ Shell ═════════════════════════════════════════════════════ */
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.skip-link {
  position: fixed;
  top: var(--sp-2);
  left: var(--sp-2);
  z-index: calc(var(--z-sticky) + 1);
  transform: translateY(-200%);
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-2);
  background: var(--ink);
  color: var(--paper);
  font-size: var(--fs-14);
  transition: transform var(--dur-fast) var(--ease-standard);
}
.skip-link:focus {
  transform: translateY(0);
}

.brand {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-brand-light);
  cursor: pointer;
  font-family: inherit;
  text-align: left;
}
.brand-copy {
  display: grid;
  gap: 0.15rem;
  min-width: 0;
  line-height: 1;
}
.brand-logo {
  display: block;
  height: 30px;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}
.brand-logo--dark {
  display: none;
}
[data-theme="dark"] .brand-logo--light {
  display: none;
}
[data-theme="dark"] .brand-logo--dark {
  display: block;
}
.brand-fallback {
  display: none;
}
@media (forced-colors: active) {
  /* Los PNG no se recolorean con los colores del sistema: se usa el
     wordmark textual para no perder la marca en alto contraste. */
  html .brand .brand-logo {
    display: none;
  }
  .brand-fallback {
    display: block;
    font-family: var(--font-display);
    font-size: 1.22rem;
    line-height: 1;
    letter-spacing: 0.09em;
    color: CanvasText;
  }
}
.brand-subtitle {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}

.app-topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: var(--space-4);
  height: 56px;
  padding: 0 var(--space-6);
  border-bottom: 1px solid var(--color-line);
  background: var(--surface);
}
.topbar-left {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}
.menu-button {
  display: none;
  width: 40px;
  height: 40px;
  align-self: center;
  place-items: center;
  border: 1px solid var(--color-line);
  border-radius: var(--r-2);
  background: transparent;
  color: var(--color-ink-soft);
  cursor: pointer;
}
.topnav {
  display: flex;
  align-self: stretch;
  align-items: stretch;
  gap: var(--sp-1);
  min-width: 0;
}
.nav-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  padding: 0 var(--sp-3);
  border: 0;
  background: transparent;
  color: var(--ink-2);
  font-family: var(--font-ui);
  font-size: var(--fs-14);
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition:
    color var(--dur-fast) var(--ease-standard),
    background-color var(--dur-fast) var(--ease-standard),
    transform var(--dur-fast) var(--ease-standard);
}
.nav-item::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--dur-fast) var(--ease-standard);
}
.nav-item:hover {
  color: var(--ink);
  background: var(--paper-2);
}
.nav-item:active {
  transform: translateY(1px);
}
.nav-item.active {
  color: var(--ink);
}
.nav-item.active::after {
  transform: scaleX(1);
}
.nav-item:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}
.nav-item--session {
  color: var(--discrepancia);
}
.nav-stage {
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--discrepancia);
}

.engine-state {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: var(--sp-1) var(--sp-2);
  border: 1px solid var(--color-line);
  border-radius: var(--r-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}
.engine-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-muted);
}
.engine-state[data-tone="ok"] {
  color: var(--color-success);
}
.engine-state[data-tone="ok"] .engine-dot {
  background: var(--color-success);
}
.engine-state[data-tone="live"] .engine-dot {
  background: var(--color-warning);
}
.engine-state[data-tone="danger"] {
  color: var(--color-danger);
}
.engine-state[data-tone="danger"] .engine-dot {
  background: var(--color-danger);
}
.engine-state[data-tone="warn"] {
  color: var(--color-warning);
}
.engine-state[data-tone="warn"] .engine-dot {
  background: var(--color-warning);
}

.icon-btn {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-line);
  border-radius: var(--r-2);
  background: transparent;
  color: var(--ink-2);
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-standard),
    color var(--dur-fast) var(--ease-standard),
    transform var(--dur-fast) var(--ease-standard);
}
.icon-btn:hover {
  background: var(--paper-2);
  color: var(--ink);
}
.icon-btn:active {
  transform: scale(0.94);
}
.icon-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
.demo-open-btn {
  min-height: 36px;
  color: var(--color-ink-soft);
}
.demo-open-btn:hover {
  color: var(--color-ink);
}

@media (max-width: 1280px) {
  /* El estado del motor conserva su texto para lectores de pantalla;
     en pantalla queda solo el punto cuando no cabe la etiqueta. */
  .engine-label {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
  .nav-item {
    padding: 0 var(--sp-2);
  }
}

/* Con una sesión activa la cabecera necesita sitio para la etapa. Se retira
   la etapa duplicada (la página ya la muestra) y se compactan las acciones
   antes de que la navegación invada los controles. */
@media (max-width: 1599px) {
  .app-topbar.has-session .nav-stage {
    display: none;
  }
}

@media (max-width: 1400px) {
  .app-topbar.has-session .demo-open-btn span {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
  .app-topbar.has-session .engine-label {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
}

/* La navegación se convierte en cajón antes de que los cinco destinos y
   las acciones choquen. El cajón cerrado no debe recibir foco ni quedar
   en el árbol de accesibilidad. */
@media (max-width: 1200px) {
  .menu-button {
    display: grid;
  }
  .topnav {
    position: fixed;
    top: var(--header-height);
    left: 0;
    bottom: 0;
    z-index: var(--z-sticky);
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    width: 260px;
    max-width: 80vw;
    padding: var(--sp-3);
    background: var(--surface);
    border-right: 1px solid var(--color-line);
    border-top: 1px solid var(--color-line);
    overflow-y: auto;
    visibility: hidden;
    transform: translateX(-100%);
    transition:
      transform var(--dur-base) var(--ease-standard),
      visibility 0s linear var(--dur-base);
  }
  .nav-open .topnav {
    visibility: visible;
    transform: translateX(0);
    /* Al abrir, visibility cambia de inmediato para que el foco
       programático pueda entrar en el primer destino. */
    transition:
      transform var(--dur-base) var(--ease-standard),
      visibility 0s linear 0s;
  }
  .nav-item {
    padding: var(--sp-3);
    border-radius: var(--r-2);
  }
  .nav-scrim {
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-sticky) - 1);
    background: rgba(20, 22, 27, 0.4);
  }
}
/* Sin animación el cajón no necesita retardo de visibility: se abre y se
   cierra de inmediato, y el foco programático siempre encuentra el destino. */
@media (max-width: 1200px) and (prefers-reduced-motion: reduce) {
  .topnav,
  .nav-open .topnav {
    transition: none;
  }
}
@media (max-width: 640px) {
  .app-topbar {
    height: 52px;
    padding: 0 var(--sp-3);
    gap: var(--sp-2);
  }
  .topnav {
    top: 52px;
  }
  .brand-logo {
    height: 28px;
  }
  .demo-open-btn span {
    display: none;
  }
  .session-code {
    display: none;
  }
}
.topbar-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: var(--space-3);
}
.session-code {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: var(--color-muted-light);
  border: 1px solid var(--color-line);
  border-radius: 2px;
  padding: 0.22rem 0.4rem;
}

.app-main {
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: var(--space-6) var(--space-6) var(--space-16);
  min-width: 0;
}

.app-main:focus {
  outline: none;
}

.app-main :is(h1, h2):focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}

.session-warning {
  margin-bottom: var(--space-4);
}
.app-error {
  margin-bottom: var(--space-4);
}
.resume-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--rule);
  border-left: 3px solid var(--hipotesis);
  border-radius: var(--r-2);
  background: var(--hipotesis-wash);
}
.resume-icon {
  display: grid;
  place-items: center;
  color: var(--hipotesis);
}
.resume-banner p {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
}
.resume-banner strong {
  color: var(--color-ink);
}
.resume-banner .btn {
  margin-left: auto;
}

/* ═══ Home ═════════════════════════════════════════════════════ */
.view {
  min-width: 0;
}
.view-home {
  display: grid;
  gap: clamp(3rem, 6vw, 6rem);
}
.home-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  gap: clamp(1.5rem, 4vw, 4rem);
  align-items: center;
  padding-top: var(--space-6);
}
.hero-copy h1 {
  margin: 0.7rem 0 0;
  font-size: clamp(2.6rem, 5.6vw, 5.1rem);
  line-height: 0.96;
  letter-spacing: -0.045em;
  max-width: 13ch;
}
.hero-copy h1 em {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 400;
  color: var(--discrepancia);
  letter-spacing: -0.02em;
}
.hero-lead {
  max-width: 38rem;
  margin: var(--space-5) 0 0;
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}
.hero-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
  margin-top: var(--space-6);
}
.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  margin: var(--space-8) 0 0;
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-line);
  max-width: 34rem;
}
.hero-stats dt {
  font-family: var(--font-display);
  font-size: clamp(1.3rem, 2.4vw, 1.9rem);
  font-weight: var(--font-weight-semibold);
  color: var(--color-ink);
  letter-spacing: -0.03em;
}
.hero-stats dd {
  margin: 0.15rem 0 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.hero-visual {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}
.hero-code-card {
  position: relative;
  min-width: 0;
  max-width: 100%;
  border: 1px solid var(--color-line);
  border-top: 3px solid var(--ink);
  border-radius: var(--r-2);
  padding: var(--space-4);
  background: var(--surface);
}
.hero-console {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  margin-top: var(--space-3);
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: var(--paper-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
.hero-console-label {
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.hero-console code {
  color: var(--actual);
}
.hero-console-hint {
  color: var(--color-muted);
}
.hero-console-arrow {
  color: var(--discrepancia);
}
.hero-glyph {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--paper-2);
}
.hero-glyph p {
  margin: 0;
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
  color: var(--color-muted);
}

.home-double {
  display: grid;
  gap: var(--sp-4);
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-line);
}

.home-double-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.home-double-head > div {
  max-width: 66ch;
}

.home-double-head h2 {
  margin: 0.25rem 0;
  font-size: clamp(1.6rem, 3vw, 2.5rem);
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.home-double-head p:not(.eyebrow) {
  margin: 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.home-trace {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-top: 3px solid var(--ink);
  background: var(--surface);
}

.home-trace-row {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-4);
}

.home-trace-label {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.home-trace-line {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0;
  min-width: 0;
}

.home-trace-line::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  border-top: 2px dashed var(--prediccion);
}

.home-trace-line--real::before {
  border-top: 2px solid var(--realidad);
}

.home-trace-point {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 2.35rem;
  height: 2.35rem;
  border: 1px solid var(--color-line-strong);
  background: var(--surface);
  color: var(--color-ink);
  font-family: var(--font-mono);
  font-size: var(--fs-14);
  font-style: normal;
}

.home-trace-line--prediction .home-trace-point {
  border-color: var(--prediccion);
  color: var(--prediccion);
}

.home-trace-line--real .home-trace-point {
  border-color: var(--realidad);
  color: var(--realidad);
}

.home-trace-point--divergent {
  border-color: var(--divergencia) !important;
  color: var(--divergencia) !important;
  background: var(--divergencia-wash) !important;
}

.home-trace-note {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  color: var(--ink-3);
  text-align: right;
}

.home-trace-caption {
  margin: 0;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-line);
  color: var(--color-ink-soft);
  font-size: var(--fs-14);
  line-height: var(--leading-relaxed);
}

.illustrative-tag {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0.3rem 0.65rem;
  border: 1px dashed var(--divergencia);
  border-radius: var(--r-1);
  background: var(--divergencia-wash);
  color: var(--divergencia);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.home-honesty-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.home-honesty-list li {
  padding-top: var(--sp-2);
  border-top: 2px solid var(--rule-strong);
  color: var(--color-ink-soft);
  font-size: var(--fs-14);
  line-height: 1.55;
}

.home-honesty-list strong {
  color: var(--color-ink);
}

/* ── Cinta PACT de la portada ─────────────────────────────────── */
.home-pact {
  display: grid;
  gap: var(--space-5);
  margin-top: var(--space-6);
  padding-top: var(--space-5);
  border-top: 2px solid var(--ink);
}

.home-pact-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-5);
  flex-wrap: wrap;
}

.home-pact-head > div:first-child {
  max-width: 60ch;
}

.home-pact-head h2 {
  margin: 0.3rem 0 0;
  font-size: clamp(1.5rem, 2.6vw, 2.1rem);
}

.home-pact-claim {
  margin: 0.55rem 0 0;
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-style: italic;
  line-height: var(--leading-relaxed);
  color: var(--ink);
}

.home-pact-actions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.pact-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.pact-rail li {
  padding: var(--space-3) var(--space-4) var(--space-4);
  border-right: 1px dotted var(--rule);
}

.pact-rail li:first-child {
  padding-left: 0;
}

.pact-rail li:last-child {
  border-right: 0;
}

.pact-index {
  display: block;
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.14em;
  color: var(--divergencia);
}

.pact-rail h3 {
  margin: var(--space-2) 0 0.35rem;
  font-size: var(--text-base);
}

.pact-rail p {
  margin: 0;
  color: var(--color-ink-soft);
  font-size: var(--fs-14);
  line-height: 1.55;
}

.home-session-resume {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  margin-top: var(--space-4);
  padding: var(--space-4) 0;
  border-top: 1px solid var(--discrepancia);
  border-bottom: 1px solid var(--color-line);
}

.home-session-resume h2 {
  margin: 0.25rem 0;
  font-size: var(--text-xl);
}

.home-session-resume p:not(.eyebrow) {
  margin: 0;
  color: var(--color-ink-soft);
}

.home-session-resume .eyebrow {
  margin: 0;
  color: var(--discrepancia);
}

/* ── Recorrido ─────────────────────────────────────────────────── */
.view-recorrido {
  display: grid;
  gap: clamp(2.5rem, 5vw, 4rem);
  max-width: 76rem;
}

.recorrido-head {
  max-width: 62rem;
  padding-top: var(--space-6);
}

.recorrido-head h1 {
  margin: 0.6rem 0 0;
  max-width: 18ch;
  font-size: clamp(2.3rem, 4.8vw, 4.4rem);
  line-height: 0.98;
  letter-spacing: -0.045em;
}

.recorrido-lead {
  max-width: 58ch;
  margin: var(--space-5) 0 0;
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}

.recorrido-actions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
  margin-top: var(--space-5);
}

.recorrido-method {
  display: grid;
  gap: var(--space-5);
  padding-top: var(--space-5);
  border-top: 2px solid var(--ink);
}

.recorrido-method-head h2 {
  margin: 0.3rem 0 0;
  font-size: clamp(1.5rem, 2.8vw, 2.3rem);
  letter-spacing: -0.03em;
}

.recorrido-stages {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.recorrido-stages li {
  display: grid;
  grid-template-columns: 4.5rem minmax(0, 1fr);
  gap: var(--space-4);
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--color-line);
}

.recorrido-number {
  font-family: var(--font-mono);
  font-size: var(--fs-14);
  letter-spacing: 0.12em;
  color: var(--divergencia);
}

.recorrido-stages h3 {
  margin: 0;
  font-size: var(--text-lg);
}

.recorrido-stages p {
  max-width: 66ch;
  margin: 0.3rem 0 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.recorrido-note {
  max-width: 72ch;
  padding: var(--space-3) var(--space-4);
  border-left: 3px solid var(--prediccion);
  background: var(--prediccion-wash);
}

.recorrido-note p:not(.eyebrow) {
  margin: 0.35rem 0 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.recorrido-progress {
  max-width: 62rem;
  padding-top: var(--space-6);
  padding-bottom: var(--space-4);
}

.recorrido-progress-empty {
  text-align: center;
  padding: var(--space-8) 0;
  max-width: 62rem;
}

.recorrido-progress-empty h2 {
  margin: 0.5rem 0 0;
  font-size: clamp(1.5rem, 2.8vw, 2.3rem);
  letter-spacing: -0.03em;
}

.recorrido-progress-empty p {
  margin: 0.5rem 0 0;
  max-width: 48ch;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.workspace-learning-intro {
  max-width: 64ch;
  margin: var(--space-2) 0 0;
  padding-left: var(--space-3);
  border-left: 2px solid var(--pattern-accent);
  color: var(--color-ink-soft);
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
}

.patterns-block {
  padding-top: var(--space-8);
  border-top: 1px solid var(--color-line);
}
.section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  margin-bottom: var(--space-6);
}
.header-copy .eyebrow {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-brand);
}
.header-copy h2 {
  margin: 0.35rem 0 0;
  font-size: clamp(1.5rem, 2.8vw, 2.2rem);
  letter-spacing: -0.03em;
}
.header-copy p {
  margin: var(--space-3) 0 0;
  color: var(--color-ink-soft);
  max-width: 52rem;
}
.section-meta {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.meta-chip {
  padding: 0.34rem 0.55rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.pattern-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}
.pattern-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  overflow: hidden;
  transition: border-color var(--transition-base), transform var(--transition-base);
  isolation: isolate;
}
.pattern-card:hover {
  border-color: var(--pattern-color);
}
.pattern-card.completed {
  border-color: var(--color-success-border);
}
.pattern-card-glow {
  display: none;
}
.pattern-card-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.pattern-index {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  color: var(--pattern-color);
}
.pattern-badge {
  padding: 0.22rem 0.45rem;
  border: 1px solid color-mix(in srgb, var(--pattern-color) 34%, transparent);
  border-radius: 2px;
  background: var(--pattern-bg);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.12em;
  color: var(--pattern-color);
}
.pattern-card-header .badge {
  margin-left: auto;
}
.pattern-glyph-wrap {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: rgba(0, 0, 0, 0.2);
  overflow: hidden;
}
.pattern-card-body {
  display: grid;
  gap: 0.45rem;
}
.pattern-card-body h3 {
  font-size: var(--text-xl);
  letter-spacing: -0.025em;
}
.pattern-tagline {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--pattern-color);
  font-weight: var(--font-weight-medium);
}
.pattern-desc {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}
.pattern-concept {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin: 0.35rem 0 0;
  padding: 0.55rem 0.65rem;
  border-left: 2px solid var(--pattern-color);
  background: var(--pattern-bg);
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
  color: var(--color-ink-soft);
}
.pattern-concept strong {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--pattern-color);
}
.pattern-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.25rem;
}
.pattern-tags span {
  padding: 0.18rem 0.38rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: var(--color-muted);
}
.pattern-card-footer {
  display: grid;
  gap: var(--space-3);
  margin-top: auto;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-line);
}
.pattern-exercises {
  display: grid;
  gap: 0.22rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
}
.pattern-exercises span::before {
  content: "→";
  margin-right: 0.4rem;
  color: var(--pattern-color);
  opacity: 0.7;
}

.home-method {
  padding-top: var(--space-8);
  border-top: 1px solid var(--color-line);
}
.method-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--color-line);
  border-bottom: 1px solid var(--color-line);
}
.method-rail li {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-5);
  border-right: 1px solid var(--color-line);
}
.method-rail li:last-child {
  border-right: 0;
}
.method-index {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  color: var(--color-signal);
}
.method-rail h3 {
  font-size: var(--text-base);
}
.method-rail p {
  margin: 0.25rem 0 0;
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
  color: var(--color-muted);
}

/* ═══ Páginas internas ══════════════════════════════════════════ */
.page-head {
  max-width: 58rem;
  margin-bottom: var(--space-10);
}
.page-head h1 {
  margin: 0.65rem 0 0;
  font-size: clamp(2.1rem, 4.4vw, 3.7rem);
  letter-spacing: -0.04em;
}
.page-head .lead {
  margin-top: var(--space-4);
}
.view-learn,
.view-experiment,
.view-progress {
  display: grid;
  gap: var(--space-6);
  padding-top: var(--space-4);
}

/* ═══ Workspace / Session ═══════════════════════════════════════════════════ */
.view-session {
  display: grid;
  gap: var(--space-5);
}
.workspace-head {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}
.workspace-head::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 76px;
  height: 2px;
  background: var(--pattern-accent);
}
.workspace-title {
  min-width: 0;
}
.workspace-title h1 {
  margin: 0.45rem 0 0;
  font-size: clamp(1.7rem, 3.2vw, 2.5rem);
  letter-spacing: -0.035em;
}
.workspace-sub {
  margin: 0.45rem 0 0;
  max-width: 44rem;
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
  color: var(--color-muted);
}
.workspace-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.stage-pill {
  padding: 0.28rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--pattern-accent) 36%, transparent);
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--pattern-accent) 9%, transparent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--pattern-accent);
}
.workspace-stepper {
  padding: var(--space-3) 0 var(--space-2);
}
.workspace-body {
  min-width: 0;
}
.stage-swap-enter-active {
  transition: transform var(--dur-base) var(--ease-enter);
}
.stage-swap-leave-active {
  transition: none;
}
.stage-swap-enter-from {
  transform: translateY(6px);
}
.stage-shell {
  display: grid;
  gap: var(--space-5);
}
.prediction-laboratory-layout {
  display: grid;
  grid-template-columns: minmax(320px, 42%) 1fr;
  gap: var(--space-6);
  align-items: start;
}
.prediction-code-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  position: sticky;
  top: var(--space-4);
}
.lab-col-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.file-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-ink-soft);
}
.file-tag .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-brand);
}
.prediction-guide-card {
  background: var(--paper-2);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}
.prediction-guide-card h4 {
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-ink);
  margin-bottom: var(--space-2);
}
.prediction-guide-card p {
  font-size: var(--text-xs);
  color: var(--color-muted);
  line-height: var(--leading-normal);
  margin: 0 0 var(--space-3);
}
.guide-note {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-success);
  background: var(--color-success-bg);
  border: 1px solid var(--color-success-border);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
}
.empty-quick-patterns {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  justify-content: center;
  margin-top: var(--space-4);
}
.empty-quick-patterns .btn-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  margin-right: 0.35rem;
}

/* ═══ Diálogo de protección de sesión ══════════════════════════ */
.modal-scrim {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  padding: var(--space-4);
  background: rgba(8, 9, 13, 0.72);
}
.session-guard {
  width: min(32rem, 100%);
  display: grid;
  gap: var(--space-3);
  padding: var(--space-6);
  border: 1px solid var(--color-signal-line);
  border-radius: var(--r-2);
  background: var(--color-bg-elevated);
}
.guard-icon {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: var(--radius-md);
  background: var(--color-signal-soft);
  color: var(--color-signal-light);
}
.session-guard h2 {
  font-size: var(--text-lg);
}
.session-guard p {
  margin: 0;
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}
.session-guard strong {
  color: var(--color-ink);
}
.guard-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  flex-wrap: wrap;
  margin-top: var(--space-2);
}
.method-diagram-block {
  margin: var(--space-4) 0 var(--space-8);
}
.stage-intro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.stage-intro h2 {
  margin: 0.35rem 0 0;
  font-size: clamp(1.5rem, 2.6vw, 2.1rem);
}
.stage-intro p {
  margin: 0.4rem 0 0;
  max-width: 46rem;
  font-size: var(--text-sm);
  color: var(--color-muted);
}
.stage-kicker {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-signal);
}
.stage-hint {
  padding: 0.3rem 0.5rem;
  border: 1px solid var(--color-line);
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}

/* ═══ Responsive ════════════════════════════════════════════════ */
/* Cuatro garantías: en tableta se agrupan 2 × 2 para no dejar una
   columna huérfana al final de la tira. */
@media (min-width: 761px) and (max-width: 1100px) {
  .home-honesty-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1180px) {
  .home-hero {
    grid-template-columns: 1fr;
  }
  .hero-copy h1 {
    max-width: 16ch;
  }
  .hero-visual {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
    align-items: start;
  }
  .method-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .method-rail li:nth-child(2) {
    border-right: 0;
  }
  .method-rail li:nth-child(-n + 2) {
    border-bottom: 1px solid var(--color-line);
  }
}

@media (max-width: 1024px) {
  .prediction-laboratory-layout {
    grid-template-columns: 1fr;
  }
  .prediction-code-col {
    position: static;
  }
  .pattern-grid {
    grid-template-columns: 1fr;
  }
  .learning-row,
  .learning-row.reverse {
    grid-template-columns: 1fr;
  }
  .learning-row.reverse .learning-visual {
    order: 0;
  }
  .progress-grid {
    grid-template-columns: 1fr;
  }
  .empty-pattern-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pact-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pact-rail li:nth-child(2) {
    border-right: 0;
  }
  .pact-rail li:nth-child(-n + 2) {
    border-bottom: 1px dotted var(--rule);
  }
  .pact-rail li:nth-child(3) {
    padding-left: 0;
  }
}

@media (max-width: 900px) {
  /* La marca completa no cabe junto a los controles en tableta; se conserva
     el wordmark y se evita que el subtítulo choque con «Python listo». */
  .brand-subtitle {
    display: none;
  }
}

@media (max-width: 860px) {
  .method-grid {
    grid-template-columns: 1fr;
  }
  .hero-visual {
    grid-template-columns: 1fr;
  }
  .pattern-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .app-main {
    padding: var(--space-4) var(--space-4) var(--space-12);
  }
  .home-honesty-list {
    grid-template-columns: 1fr;
  }
  .home-double-head {
    flex-direction: column;
  }
  .home-pact-head {
    align-items: flex-start;
    flex-direction: column;
  }
  .home-trace-row {
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }
  .home-trace-note {
    text-align: left;
  }
  .pact-rail {
    grid-template-columns: 1fr;
  }
  .pact-rail li,
  .pact-rail li:first-child,
  .pact-rail li:nth-child(3) {
    padding: var(--space-3) 0;
    border-right: 0;
    border-bottom: 1px dotted var(--rule);
  }
  .pact-rail li:last-child {
    border-bottom: 0;
  }
  .recorrido-stages li {
    grid-template-columns: 1fr;
    gap: var(--space-1);
  }
  .hero-stats {
    grid-template-columns: 1fr 1fr;
  }
  .method-rail {
    grid-template-columns: 1fr;
  }
  .method-rail li {
    border-right: 0;
    border-bottom: 1px solid var(--color-line);
  }
  .method-rail li:last-child {
    border-bottom: 0;
  }
  .workspace-actions {
    width: 100%;
  }
  .stage-intro {
    align-items: flex-start;
  }
  .learning-exercises {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .topbar-actions .session-code {
    display: none;
  }
  .demo-open-btn span {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .demo-open-btn {
    padding: 0.4rem;
  }
  .hero-copy h1 {
    font-size: clamp(2.3rem, 12vw, 3.3rem);
  }
  .hero-actions .btn {
    width: 100%;
    justify-content: center;
  }
  .home-session-resume {
    align-items: stretch;
    flex-direction: column;
  }
  .home-pact-actions,
  .recorrido-actions {
    width: 100%;
  }
  .home-pact-actions .btn,
  .recorrido-actions .btn {
    flex: 1 1 auto;
  }
  .hero-stats {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }
  .resume-banner {
    flex-wrap: wrap;
  }
  .resume-banner .btn {
    margin-left: 0;
  }
  .pattern-card {
    padding: var(--space-4);
  }
  .empty-pattern-grid {
    grid-template-columns: 1fr;
  }
  .workspace-actions .btn {
    flex: 1 1 auto;
  }
}
</style>
