<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { usePact } from "./composables/usePact";
import { useTraceEngine } from "./composables/useTraceEngine";
import { getExercise, microtestExerciseId } from "./domain/exercises";
import { PATTERNS, type DiagnosisPatternId } from "./domain/diagnosis/hypotheses";
import type { PredictionInput } from "./domain/pact/types";
import { PATTERN_PRESENTATION, PACT_STAGE_PRESENTATION } from "./components/patternMeta";
import PredictionForm from "./components/PredictionForm.vue";
import AnalysisSummary from "./components/AnalysisSummary.vue";
import DiagnosticPanel from "./components/DiagnosticPanel.vue";
import PACTProgress from "./components/PACTProgress.vue";
import TransferStage from "./components/TransferStage.vue";
import CompletionSummary from "./components/CompletionSummary.vue";
import CodeWindow from "./components/CodeWindow.vue";
import LearnView from "./views/LearnView.vue";
import ExperimentView from "./views/ExperimentView.vue";
import ProgressView from "./views/ProgressView.vue";
import DemoTour from "./components/DemoTour.vue";
import OnboardingCoach from "./components/OnboardingCoach.vue";

type Screen = "home" | "learn" | "experiment" | "progress" | "session";

const pact = usePact();
const engine = useTraceEngine();

const screen = ref<Screen>(pact.session.value ? "session" : "home");
const mobileNavOpen = ref(false);
const showResume = ref(pact.resumed.value);
const pendingPattern = ref<DiagnosisPatternId | null>(null);

const ONBOARDING_KEY = "traza:onboarding:v1";
const demoOpen = ref(false);
const onboardingOpen = ref(false);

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
  handleNav("experiment");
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
    if (next) screen.value = "session";
  },
);
watch(
  () => pact.resumed.value,
  (next) => {
    if (next) showResume.value = true;
  },
);

function setScreen(next: Screen): void {
  screen.value = next;
  mobileNavOpen.value = false;
}

function handleNav(target: "home" | "learn" | "experiment" | "progress" | "session"): void {
  if (target === "session") {
    setScreen("session");
    return;
  }
  setScreen(target);
}

function performStartSession(patternId: DiagnosisPatternId): void {
  pact.startSession(patternId);
  showResume.value = false;
  pendingPattern.value = null;
  setScreen("session");
}

function startSession(patternId: DiagnosisPatternId): void {
  if (session.value && session.value.stage !== "completed") {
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
}

function handleBeforeUnload(event: BeforeUnloadEvent): void {
  if (session.value && session.value.stage !== "completed") {
    event.preventDefault();
    event.returnValue = "";
  }
}

onMounted(() => {
  window.addEventListener("beforeunload", handleBeforeUnload);
  if (!pact.session.value && !hasSeenOnboarding()) onboardingOpen.value = true;
});
onUnmounted(() => window.removeEventListener("beforeunload", handleBeforeUnload));

watch(screen, (next) => {
  if (next !== "home" && onboardingOpen.value) {
    onboardingOpen.value = false;
    markOnboardingSeen();
  }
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

async function handleContrastCheck(microtestId: string, response: string): Promise<void> {
  const result = await engine.run(microtestExerciseId(microtestId));
  if (!result) return;
  pact.answerContrast({
    microtestId,
    response,
    observedOutput: result.output,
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
  pact.restartSession();
  showResume.value = false;
  setScreen("session");
}

function handleBackToPatterns(): void {
  pact.discardSavedSession();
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
    <div v-if="mobileNavOpen" class="nav-scrim" aria-hidden="true" @click="mobileNavOpen = false"></div>

    <div v-if="pendingPattern" class="modal-scrim" @click.self="cancelPendingSession">
      <div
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
        <h2 id="session-guard-title">Reemplazar la sesión en curso</h2>
        <p id="session-guard-description">
          Tienes una sesión de <strong>{{ pattern?.name ?? patternIdLabel }}</strong> en la etapa
          <strong>{{ stagePresentation.label.toLowerCase() }}</strong>. Si continúas, el progreso
          actual se reemplaza por una nueva sesión de
          <strong>{{ pendingPatternName }}</strong>.
        </p>
        <div class="guard-actions">
          <button type="button" class="btn btn-secondary" data-testid="session-guard-cancel" @click="cancelPendingSession">
            Cancelar y conservar
          </button>
          <button type="button" class="btn btn-signal" data-testid="session-guard-confirm" @click="confirmPendingSession">
            Comenzar otra sesión
          </button>
        </div>
      </div>
    </div>

    <aside class="app-sidebar" :class="{ open: mobileNavOpen }" aria-label="Navegación principal">
      <div class="sidebar-top">
        <button class="brand" type="button" aria-label="Ir al inicio de TRAZA" @click="handleNav('home')">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="currentColor" opacity="0.15" />
              <path d="M7 16.5 12.6 22 25 9.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M7 9.5h8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />
            </svg>
          </span>
          <span class="brand-copy">
            <strong>TRAZA</strong>
            <span>laboratorio de lectura</span>
          </span>
        </button>
        <button class="nav-close" type="button" aria-label="Cerrar menú" @click="mobileNavOpen = false">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <nav class="side-nav" aria-label="Secciones principales">
        <p class="side-label">Explorar</p>
        <button type="button" class="side-link" :class="{ active: screen === 'home' }" @click="handleNav('home')">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
          </svg>
          Inicio
        </button>
        <button type="button" class="side-link" :class="{ active: screen === 'learn' }" @click="handleNav('learn')">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M2 3l6.5 6.5a8.5 8.5 0 0 1 4 13.5M19 21l-6.5-6.5a8.5 8.5 0 0 1-4-13.5" />
            <line x1="12" y1="12" x2="12.01" y2="12.01" />
          </svg>
          Aprender
        </button>
        <button type="button" class="side-link" :class="{ active: screen === 'experiment' }" @click="handleNav('experiment')">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M10 2v2" />
            <path d="M14 2v2" />
            <path d="M2 18h20" />
            <path d="M6 6h.01" />
            <path d="M18 14h.01" />
            <path d="M14 10h.01" />
            <path d="M6 14h.01" />
            <path d="M18 6h.01" />
            <path d="M2 12h20" />
            <path d="M6 10h.01" />
            <path d="M14 6h.01" />
            <path d="M10 14h.01" />
            <path d="M2 6h20" />
          </svg>
          Experimentar
        </button>
        <button type="button" class="side-link" :class="{ active: screen === 'progress' }" @click="handleNav('progress')">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          </svg>
          Mi Progreso
        </button>

        <button
          v-if="hasSession"
          type="button"
          class="side-link side-link-session"
          :class="{ active: screen === 'session' }"
          @click="handleNav('session')"
        >
          <span class="live-dot" aria-hidden="true"></span>
          Sesión activa
          <span class="side-stage">{{ stage === "completed" ? "Resumen" : stagePresentation.label }}</span>
        </button>
      </nav>

      <div class="sidebar-foot">
        <div
          class="engine-state"
          role="status"
          aria-live="polite"
          :data-tone="engine.status.value === 'error' ? 'danger' : engine.status.value === 'ready' || engine.status.value === 'success' ? 'ok' : 'live'"
        >
          <span class="engine-dot" aria-hidden="true"></span>
          <span>
            {{
              engine.status.value === "loading"
                ? "Cargando Python"
                : engine.status.value === "running"
                  ? "Ejecutando"
                  : engine.status.value === "error"
                    ? "Motor con error"
                    : engine.status.value === "ready" || engine.status.value === "success"
                      ? "Python listo"
                      : "Motor en espera"
            }}
          </span>
        </div>
        <p>Todo ocurre en tu navegador. Sin cuentas ni servidores.</p>
      </div>
    </aside>

    <div class="app-frame">
      <header class="app-topbar">
        <div class="topbar-left">
          <button class="menu-button" type="button" aria-label="Abrir menú" @click="mobileNavOpen = true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div class="breadcrumbs" aria-label="Ubicación">
            <span class="crumb-root">TRAZA</span>
            <span class="crumb-sep" aria-hidden="true">/</span>
            <span class="crumb">
              {{
                screen === "home"
                  ? "Inicio"
                  : screen === "learn"
                    ? "Aprender"
                    : screen === "experiment"
                      ? "Experimentar"
                      : screen === "progress"
                        ? "Mi Progreso"
                        : screen === "session"
                          ? patternIdLabel
                          : "Inicio"
              }}
            </span>
            <template v-if="screen === 'session' && stage">
              <span class="crumb-sep" aria-hidden="true">/</span>
              <span class="crumb crumb-stage">{{ stage === "completed" ? "Resumen" : stagePresentation.label }}</span>
            </template>
          </div>
        </div>

        <div class="topbar-actions">
          <button
            type="button"
            class="btn btn-ghost btn-sm demo-open-btn"
            data-testid="open-demo"
            aria-label="Abrir recorrido guiado"
            @click="openDemo"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <polygon points="10 8 16 12 10 16 10 8" />
            </svg>
            <span>Recorrido</span>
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
          <span v-if="screen === 'session' && session" class="session-code">{{ session.sessionId.slice(-6) }}</span>
        </div>
      </header>

      <main class="app-main">
        <div v-if="sessionWarning" class="alert alert-warning session-warning" role="alert" data-testid="session-warning">
          <svg class="alert-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div class="alert-content">
            <p class="alert-title">No se pudo recuperar la sesión guardada</p>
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
          <p><strong>Sesión recuperada.</strong> Continúas en la etapa de {{ stagePresentation.label.toLowerCase() }}.</p>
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
              <p class="eyebrow">Un laboratorio para aprender paso a paso</p>
              <h1 id="home-title">Tu primer programa empieza <em>aquí.</em></h1>
              <p class="hero-lead">
                Python es un lenguaje para darle instrucciones a la computadora. No necesitas experiencia:
                empezaremos mostrando un mensaje y veremos juntos qué sucede.
              </p>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary btn-lg" @click="handleNav('learn')">
                  Empezar a aprender
                  <svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
                <button type="button" class="btn btn-ghost btn-lg" @click="handleNav('experiment')">
                  Ir a Experimentar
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
                  <span class="hero-console-label">Lo que muestra</span>
                  <code>Hola mundo</code>
                </div>
              </div>
            </div>
          </div>

          <section class="home-next-step" aria-labelledby="home-next-title">
            <div>
              <p class="eyebrow">Tu recorrido</p>
              <h2 id="home-next-title">Una idea nueva en cada lección.</h2>
              <p>Observa el ejemplo, predice qué ocurrirá y ejecútalo para comprobarlo.</p>
            </div>
            <button type="button" class="btn btn-primary" @click="handleNav('learn')">Ver mi primera lección</button>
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
        <section v-else-if="screen === 'experiment'" class="view view-experiment" aria-labelledby="experiment-title">
          <ExperimentView @start-pact="startSession" />
        </section>

        <!-- ═══ MI PROGRESO ═══════════════════════════════════ -->
        <section v-else-if="screen === 'progress'" class="view view-progress" aria-labelledby="progress-title">
          <ProgressView />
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

          <div class="workspace-body">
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
        </section>
      </main>
    </div>

    <DemoTour :open="demoOpen" @close="demoOpen = false" @start-practice="startDemoPractice" />
    <OnboardingCoach :open="onboardingOpen" @close="closeOnboarding" />
  </div>
</template>

<style scoped>
/* ═══ Shell ═════════════════════════════════════════════════════ */
.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  align-items: start;
}

.app-sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-5) var(--space-4);
  border-right: 1px solid var(--color-line);
  background:
    linear-gradient(180deg, rgba(59, 91, 219, 0.05), transparent 22%),
    rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(18px);
  overflow-y: auto;
  z-index: var(--z-sticky);
}

.sidebar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-brand-light);
  cursor: pointer;
  font-family: inherit;
  text-align: left;
}
.brand-mark {
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(91, 124, 255, 0.3);
  border-radius: 9px;
  background: rgba(91, 124, 255, 0.08);
}
.brand-mark svg {
  width: 26px;
  height: 26px;
}
.brand-copy {
  display: grid;
  gap: 0.1rem;
  line-height: 1;
}
.brand-copy strong {
  font-family: var(--font-display);
  font-size: 1.22rem;
  letter-spacing: 0.09em;
  color: var(--color-ink);
}
.brand-copy span {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}
.nav-close {
  display: none;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-ink-soft);
  cursor: pointer;
}

.side-label {
  margin: 0 0 0.4rem 0.55rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.17em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.side-nav {
  display: grid;
  gap: 0.18rem;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}
.side-link {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  min-height: 40px;
  padding: 0.55rem 0.6rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-ink-soft);
  font-family: inherit;
  font-size: var(--text-sm);
  text-align: left;
  cursor: pointer;
  transition: all var(--transition-fast);
}
.side-link svg {
  flex: 0 0 17px;
  color: var(--color-muted);
  transition: color var(--transition-fast);
}
.side-link:hover {
  background: rgba(240, 237, 230, 0.035);
  color: var(--color-ink);
}
.side-link:hover svg {
  color: var(--color-brand-light);
}
.side-link.active {
  background: linear-gradient(90deg, rgba(91, 124, 255, 0.14), rgba(91, 124, 255, 0.02));
  border-color: rgba(91, 124, 255, 0.16);
  color: var(--color-ink);
}
.side-link.active svg {
  color: var(--color-brand-light);
}
.side-count {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted-light);
}
.side-link-session {
  margin-top: 0.35rem;
  border-color: rgba(237, 61, 74, 0.18);
  background: rgba(237, 61, 74, 0.05);
}
.side-link-session .side-stage {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-signal-light);
}
.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-signal);
  box-shadow: 0 0 10px rgba(237, 61, 74, 0.9);
  animation: pulse 2s ease-in-out infinite;
}

.side-patterns {
  display: grid;
  gap: 0.12rem;
}
.side-pattern {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  min-height: 36px;
  padding: 0.4rem 0.55rem;
  border: 0;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--color-muted);
  font-family: inherit;
  font-size: var(--text-xs);
  text-align: left;
  cursor: pointer;
  transition: all var(--transition-fast);
}
.side-pattern:hover {
  color: var(--color-ink-soft);
  background: rgba(240, 237, 230, 0.03);
}
.side-pattern-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--pattern-color);
  box-shadow: 0 0 8px -1px var(--pattern-color);
  flex: 0 0 6px;
}
.side-pattern-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.side-pattern-index,
.side-pattern-state {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted-light);
}
.side-pattern-state {
  color: var(--color-success);
}
.side-pattern.is-active {
  color: var(--color-ink);
  background: var(--pattern-bg);
}
.side-pattern.is-done {
  color: var(--color-ink-soft);
}

.sidebar-foot {
  margin-top: auto;
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-line);
}
.engine-state {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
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
  box-shadow: 0 0 8px rgba(61, 220, 151, 0.8);
}
.engine-state[data-tone="live"] .engine-dot {
  background: var(--color-warning);
  animation: pulse 1.4s ease-in-out infinite;
}
.engine-state[data-tone="danger"] {
  color: var(--color-danger);
}
.engine-state[data-tone="danger"] .engine-dot {
  background: var(--color-danger);
}
.sidebar-foot p {
  margin: 0.45rem 0 0;
  font-size: 0.7rem;
  line-height: 1.55;
  color: var(--color-muted-light);
}

.app-frame {
  min-width: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.app-topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: var(--header-height);
  padding: 0.65rem var(--space-6);
  border-bottom: 1px solid var(--color-line);
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(18px);
}
.demo-open-btn {
  min-height: 36px;
  color: var(--color-ink-soft);
}
.demo-open-btn:hover {
  color: var(--color-ink);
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
  place-items: center;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-ink-soft);
  cursor: pointer;
}
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}
.crumb-root {
  color: var(--color-muted-light);
}
.crumb-sep {
  color: var(--color-muted-light);
}
.crumb {
  overflow: hidden;
  text-overflow: ellipsis;
}
.crumb-stage {
  color: var(--color-signal-light);
}
.topbar-actions {
  display: flex;
  align-items: center;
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
  max-width: 1440px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-6) var(--space-16);
  min-width: 0;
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
  border: 1px solid rgba(91, 124, 255, 0.24);
  border-left: 2px solid var(--color-brand);
  border-radius: var(--radius-sm);
  background: rgba(91, 124, 255, 0.055);
}
.resume-icon {
  display: grid;
  place-items: center;
  color: var(--color-brand-light);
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
  color: var(--color-signal-light);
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
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  background:
    radial-gradient(420px 180px at 90% -20%, rgba(91, 124, 255, 0.12), transparent 65%),
    rgba(0, 0, 0, 0.016);
  box-shadow: var(--shadow-lg);
}
.hero-code-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 38px 38px;
  mask-image: linear-gradient(180deg, transparent, black 40%, transparent);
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
  background: rgba(0, 0, 0, 0.26);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}
.hero-console-label {
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted-light);
}
.hero-console code {
  color: var(--color-brand-light);
}
.hero-console-arrow {
  color: var(--color-signal);
}
.hero-glyph {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: rgba(0, 0, 0, 0.012);
}
.hero-glyph p {
  margin: 0;
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
  color: var(--color-muted);
}

.home-next-step,
.home-session-resume {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  margin-top: var(--space-6);
  padding: var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: rgba(0, 0, 0, 0.015);
}

.home-next-step h2,
.home-session-resume h2 {
  margin: 0.25rem 0;
  font-size: var(--text-xl);
}

.home-next-step p:not(.eyebrow),
.home-session-resume p:not(.eyebrow) {
  margin: 0;
  color: var(--color-ink-soft);
}

.home-session-resume {
  border-color: rgba(237, 61, 74, 0.24);
}

.home-session-resume .eyebrow {
  margin: 0;
  color: var(--color-signal-light);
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
  background: linear-gradient(160deg, rgba(0, 0, 0, 0.028), transparent 48%);
  overflow: hidden;
  transition: border-color var(--transition-base), transform var(--transition-base), box-shadow var(--transition-base);
  isolation: isolate;
}
.pattern-card:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--pattern-color) 42%, transparent);
  box-shadow: 0 26px 60px -38px var(--pattern-color);
}
.pattern-card.completed {
  border-color: rgba(61, 220, 151, 0.28);
}
.pattern-card-glow {
  position: absolute;
  top: -40%;
  right: -20%;
  width: 60%;
  height: 70%;
  border-radius: 50%;
  background: radial-gradient(circle, var(--pattern-color), transparent 68%);
  opacity: 0.09;
  pointer-events: none;
  z-index: -1;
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
  height: 1px;
  background: var(--pattern-accent);
  box-shadow: 0 0 20px var(--pattern-accent);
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
  box-shadow: 0 0 6px var(--color-brand);
}
.prediction-guide-card {
  background: rgba(0, 0, 0, 0.02);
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
  background: rgba(61, 220, 151, 0.08);
  border: 1px solid rgba(61, 220, 151, 0.2);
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
  background: rgba(0, 0, 0, 0.66);
  backdrop-filter: blur(4px);
}
.session-guard {
  width: min(32rem, 100%);
  display: grid;
  gap: var(--space-3);
  padding: var(--space-6);
  border: 1px solid var(--color-signal-line);
  border-radius: var(--radius-lg);
  background: var(--color-bg-elevated);
  box-shadow: var(--shadow-xl);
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
  .app-shell {
    grid-template-columns: minmax(0, 1fr);
  }
  .app-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    height: 100dvh;
    width: min(86vw, 310px);
    transform: translateX(-105%);
    transition: transform var(--transition-base);
    box-shadow: var(--shadow-xl);
    z-index: var(--z-modal);
  }
  .app-sidebar.open {
    transform: translateX(0);
  }
  .nav-close {
    display: grid;
  }
  .nav-scrim {
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-modal) - 1);
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(3px);
  }
  .menu-button {
    display: grid;
  }
  .app-topbar {
    padding-inline: var(--space-4);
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
  .breadcrumbs {
    font-size: var(--text-xs);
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
  .home-next-step,
  .home-session-resume {
    align-items: stretch;
    flex-direction: column;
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
