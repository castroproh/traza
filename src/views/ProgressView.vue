<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { usePact } from "../composables/usePact";
import { PACT_STAGE_PRESENTATION } from "../components/patternMeta";
import { getAllLessons } from "../content/lessons";

const pact = usePact();

const session = pact.session;
const stage = pact.stage;

const completedLessons = ref<string[]>([]);
const totalTime = ref(0);

onMounted(() => {
  // Load persisted progress
  const saved = localStorage.getItem("traza2-progress");
  if (saved) {
    try {
      const data = JSON.parse(saved);
      completedLessons.value = data.completedLessons || [];
      totalTime.value = data.totalTime || 0;
    } catch {
      // Ignore invalid data
    }
  }
});

const allLessons = getAllLessons();
const totalLessons = allLessons.length;
const completedCount = computed(() => completedLessons.value.length);
const progressPercent = computed(() => totalLessons > 0 ? Math.round((completedCount.value / totalLessons) * 100) : 0);

const lessonsByLevel = computed(() => {
  const grouped: Record<number, typeof allLessons> = {};
  for (const lesson of allLessons) {
    if (!grouped[lesson.level]) grouped[lesson.level] = [];
    (grouped[lesson.level] as typeof allLessons).push(lesson);
  }
  return grouped;
});

const levelOrder = computed(() => Object.keys(lessonsByLevel.value ?? {}).map(Number).sort((a, b) => a - b));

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

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

const hasPactSession = computed(() => session.value !== null);
const currentSession = computed(() => session.value!);
const currentStage = computed(() => (stage.value ?? "prediction") as string);
const currentStageIndex = computed(() => {
  if (!session.value || stage.value === "completed") return PACT_STAGE_PRESENTATION.length;
  return PACT_STAGE_PRESENTATION.findIndex((s) => s.id === stage.value);
});
const pactProgressPercent = computed(() => {
  if (!session.value) return 0;
  if (stage.value === "completed") return 100;
  const stageIndex = PACT_STAGE_PRESENTATION.findIndex((s) => s.id === stage.value);
  return Math.round(((stageIndex + 1) / PACT_STAGE_PRESENTATION.length) * 100);
});

function exportProgress(): void {
  const data = {
    completedLessons: completedLessons.value,
    totalTime: totalTime.value,
    pactSession: session.value ? {
      patternId: session.value.patternId,
      stage: session.value.stage,
      sessionId: session.value.sessionId,
    } : null,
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

// Methods for template
function levelPercent(level: number): number {
  const lessons = lessonsByLevel.value[level] || [];
  if (lessons.length === 0) return 0;
  const completed = lessons.filter(l => completedLessons.value.includes(l.id)).length;
  return Math.round((completed / lessons.length) * 100);
}

function levelCompleted(level: number): number {
  const lessons = lessonsByLevel.value[level] || [];
  return lessons.filter(l => completedLessons.value.includes(l.id)).length;
}

function isLessonCompleted(lessonId: string): boolean {
  return completedLessons.value.includes(lessonId);
}
</script>

<template>
  <div class="progress-view">
    <header class="progress-header">
      <div class="header-content">
        <p class="header-eyebrow">📊 MI PROGRESO</p>
        <h1>Tu avance en TRAZA</h1>
        <p class="header-desc">
          Solo datos reales guardados en este navegador. Sin cuentas, sin comparaciones.
        </p>
      </div>
      <button type="button" class="btn btn-secondary" @click="exportProgress">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
        Exportar progreso
      </button>
    </header>

    <section class="progress-overview" aria-labelledby="overview-title">
      <h2 id="overview-title">Resumen global</h2>
      <div class="overview-cards">
        <article class="overview-card">
          <div class="card-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div class="card-content">
            <strong>{{ completedCount }} / {{ totalLessons }}</strong>
            <span>Lecciones completadas</span>
          </div>
        </article>
        <article class="overview-card">
          <div class="card-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div class="card-content">
            <strong>{{ formatTime(totalTime) }}</strong>
            <span>Tiempo total estimado</span>
          </div>
        </article>
        <article class="overview-card">
          <div class="card-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div class="card-content">
            <strong>{{ progressPercent }}%</strong>
            <span>Progreso total</span>
          </div>
        </article>
      </div>
      <div class="progress-bar-large" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-fill-large" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </section>

    <section class="progress-levels" aria-labelledby="levels-title">
      <h2 id="levels-title">Por niveles</h2>
      <div class="levels-grid">
        <article 
          v-for="level in levelOrder" 
          :key="level"
          class="level-card"
        >
          <header class="level-card-header">
            <div class="level-info">
              <span class="level-badge">Nivel {{ level }}</span>
              <h3>{{ levelLabels[level] || `Nivel ${level}` }}</h3>
            </div>
            <div class="level-progress-mini">
              <div class="mini-bar" role="progressbar" :aria-valuenow="levelPercent(level)" aria-valuemin="0" aria-valuemax="100">
                <div class="mini-fill" :style="{ width: levelPercent(level) + '%' }"></div>
              </div>
              <span class="mini-text">{{ levelCompleted(level) }} / {{ lessonsByLevel[level]?.length || 0 }}</span>
            </div>
          </header>
          <ul class="lesson-list">
            <li 
              v-for="lesson in lessonsByLevel[level]" 
              :key="lesson.id"
              class="lesson-item"
              :class="{ completed: isLessonCompleted(lesson.id) }"
            >
              <span class="lesson-status" aria-hidden="true">
                <svg v-if="isLessonCompleted(lesson.id)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span v-else class="lesson-number">{{ lesson.id }}</span>
              </span>
              <div class="lesson-info">
                <span class="lesson-title">{{ lesson.title }}</span>
                <span class="lesson-concept">{{ lesson.concept }}</span>
              </div>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section v-if="hasPactSession" class="progress-pact" aria-labelledby="pact-title">
      <h2 id="pact-title">Sesión PACT actual</h2>
      <div class="pact-session-card">
        <div class="pact-session-header">
          <div>
            <span class="pact-pattern">{{ currentSession.patternId }}</span>
            <span class="pact-stage-badge" :class="currentStage === 'completed' ? 'completed' : ''">
              {{ currentStage === 'completed' ? 'Completada' : PACT_STAGE_PRESENTATION.find(s => s.id === currentStage)?.label }}
            </span>
          </div>
          <div class="pact-progress-ring" role="progressbar" :aria-valuenow="pactProgressPercent" aria-valuemin="0" aria-valuemax="100">
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="none" stroke="var(--color-line)" stroke-width="6" />
              <circle 
                cx="32" 
                cy="32" 
                r="28" 
                fill="none" 
                stroke="var(--color-brand)" 
                stroke-width="6" 
                stroke-linecap="round"
                :stroke-dasharray="pactProgressPercent / 100 * 176 + ' 176'"
                transform="rotate(-90 32 32)"
                style="transition: stroke-dasharray 0.5s ease-out;"
              />
            </svg>
            <span class="pact-percent">{{ pactProgressPercent }}%</span>
          </div>
        </div>
        <div class="pact-stages">
          <div 
            v-for="s in PACT_STAGE_PRESENTATION" 
            :key="s.id"
            class="pact-stage-item"
            :class="{ 
              done: currentStageIndex >= PACT_STAGE_PRESENTATION.findIndex(x => x.id === s.id),
              current: currentStageIndex === PACT_STAGE_PRESENTATION.findIndex(x => x.id === s.id),
            }"
          >
            <span class="stage-dot" aria-hidden="true"></span>
            <span class="stage-label">{{ s.label }}</span>
          </div>
        </div>
      </div>
    </section>

    <section v-else class="progress-empty-pact">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
      <h3>Sin sesión PACT activa</h3>
      <p>Inicia un recorrido PACT desde <strong>APRENDER</strong> para ver tu progreso aquí.</p>
    </section>
  </div>
</template>

<style scoped>
.progress-view {
  display: grid;
  gap: var(--space-6);
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
  min-width: 0;
}

.progress-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-line);
}

.header-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-brand);
  margin-bottom: var(--space-2);
}

.progress-header h1 {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
}

.header-desc {
  margin: var(--space-2) 0 0;
  color: var(--color-ink-soft);
  max-width: 50ch;
}

.progress-overview h2,
.progress-levels h2,
.progress-pact h2,
.progress-empty-pact h3 {
  margin: 0 0 var(--space-4);
  font-size: var(--text-xl);
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.overview-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), transparent);
  transition: all var(--transition-base);
}

.overview-card:hover {
  border-color: rgba(91, 124, 255, 0.3);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.card-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: rgba(91, 124, 255, 0.12);
  color: var(--color-brand);
  flex-shrink: 0;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.card-content strong {
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: var(--color-ink);
}

.card-content span {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}

.progress-bar-large {
  height: 8px;
  border-radius: var(--radius-full);
  background: rgba(240, 237, 230, 0.08);
  overflow: hidden;
}

.progress-fill-large {
  height: 100%;
  border-radius: var(--radius-full);
  background: linear-gradient(90deg, var(--color-brand), var(--color-signal));
  transition: width var(--transition-slow);
}

.levels-grid {
  display: grid;
  gap: var(--space-4);
}

.level-card {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.015), transparent);
}

.level-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-line);
  background: rgba(0, 0, 0, 0.15);
  flex-wrap: wrap;
}

.level-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.level-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-brand);
  background: rgba(91, 124, 255, 0.1);
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-full);
  width: fit-content;
}

.level-card-header h3 {
  margin: 0;
  font-size: var(--text-lg);
}

.level-progress-mini {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 140px;
}

.mini-bar {
  flex: 1;
  height: 6px;
  border-radius: var(--radius-full);
  background: rgba(240, 237, 230, 0.08);
  overflow: hidden;
}

.mini-fill {
  height: 100%;
  border-radius: var(--radius-full);
  background: linear-gradient(90deg, var(--color-brand), var(--color-success));
  transition: width var(--transition-slow);
}

.mini-text {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-muted);
  white-space: nowrap;
}

.lesson-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.lesson-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-line);
  transition: background var(--transition-fast);
}

.lesson-item:last-child {
  border-bottom: none;
}

.lesson-item:hover {
  background: rgba(255, 255, 255, 0.015);
}

.lesson-item.completed {
  opacity: 0.7;
}

.lesson-status {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  color: var(--color-success);
}

.lesson-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: var(--color-muted);
  background: rgba(255, 255, 255, 0.04);
  border-radius: var(--radius-full);
}

.lesson-info {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.lesson-title {
  font-size: var(--text-sm);
  color: var(--color-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lesson-concept {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: var(--color-muted);
}

.pact-session-card {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), transparent);
}

.pact-session-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
  flex-wrap: wrap;
}

.pact-pattern {
  font-family: var(--font-mono);
  font-size: var(--text-lg);
  letter-spacing: 0.1em;
  font-weight: 600;
  color: var(--color-brand);
}

.pact-stage-badge {
  padding: 0.3rem 0.6rem;
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: rgba(91, 124, 255, 0.12);
  color: var(--color-brand);
  border: 1px solid rgba(91, 124, 255, 0.2);
}

.pact-stage-badge.completed {
  background: rgba(61, 220, 151, 0.12);
  color: var(--color-success);
  border-color: rgba(61, 220, 151, 0.2);
}

.pact-progress-ring {
  display: grid;
  place-items: center;
  position: relative;
}

.pact-percent {
  position: absolute;
  font-family: var(--font-display);
  font-size: 1.25rem;
  color: var(--color-ink);
}

.pact-stages {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.pact-stage-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.pact-stage-item.done {
  background: rgba(61, 220, 151, 0.06);
}

.pact-stage-item.current {
  background: rgba(91, 124, 255, 0.08);
  border: 1px solid rgba(91, 124, 255, 0.2);
}

.stage-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-muted);
  border: 2px solid var(--color-bg);
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.pact-stage-item.done .stage-dot {
  background: var(--color-success);
  box-shadow: 0 0 8px rgba(61, 220, 151, 0.6);
}

.pact-stage-item.current .stage-dot {
  background: var(--color-brand);
  box-shadow: 0 0 10px rgba(91, 124, 255, 0.7);
  animation: pulse 2s ease-in-out infinite;
}

.stage-label {
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
}

.pact-stage-item.done .stage-label {
  color: var(--color-success);
}

.pact-stage-item.current .stage-label {
  color: var(--color-brand);
  font-weight: 500;
}

.progress-empty-pact {
  display: grid;
  place-items: center;
  gap: var(--space-4);
  padding: var(--space-10) var(--space-5);
  border: 1px dashed var(--color-line-strong);
  border-radius: var(--radius-lg);
  text-align: center;
}

.progress-empty-pact svg {
  color: var(--color-muted-light);
}

.progress-empty-pact h3 {
  margin: 0;
  font-size: var(--text-lg);
}

.progress-empty-pact p {
  margin: 0;
  color: var(--color-muted);
  max-width: 40ch;
}

.progress-empty-pact strong {
  color: var(--color-ink);
}

@media (max-width: 760px) {
  .level-card-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .level-progress-mini {
    min-width: 0;
    width: 100%;
  }
  
  .pact-session-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>