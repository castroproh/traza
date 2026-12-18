<script setup lang="ts">
import { ref, computed } from "vue";
import { getAllLessons, registerLesson } from "../content/lessons";
import { lesson01 } from "../content/lessons/0.1";
import LessonPlayer from "../components/lessons/LessonPlayer.vue";
import { plural } from "../content/interface/copy.es";

// Register lessons
registerLesson(lesson01);

const allLessons = computed(() => getAllLessons());
const currentLessonId = ref<string | null>(null);
const showLesson = ref(false);
const emit = defineEmits<{ (event: "open-experiment"): void }>();

const futureTopics = [
  "Guardar información con variables",
  "Hacer operaciones con números",
  "Elegir qué hacer según una situación",
  "Repetir instrucciones",
  "Crear instrucciones reutilizables",
];

const lessonsByLevel = computed(() => {
  const lessons = allLessons.value ?? [];
  const grouped: Record<number, typeof lessons> = {};
  for (const lesson of lessons) {
    if (!grouped[lesson.level]) grouped[lesson.level] = [];
    (grouped[lesson.level] as typeof lessons).push(lesson);
  }
  return grouped;
});

const levelOrder = computed(() =>
  Object.keys(lessonsByLevel.value ?? {})
    .map(Number)
    .sort((a, b) => a - b),
);

function startLesson(lessonId: string): void {
  currentLessonId.value = lessonId;
  showLesson.value = true;
}

function closeLesson(): void {
  showLesson.value = false;
  currentLessonId.value = null;
}

function handleLessonComplete(_lessonId: string): void {
  closeLesson();
}

const levelLabels: Record<number, string> = { 0: "Primer contacto con Python" };
</script>

<template>
  <div class="learn-view">
    <header class="learn-head">
      <div class="learn-hero">
        <p class="eyebrow">Aprender</p>
        <h1 id="learn-title">Aprende Python desde cero</h1>
        <p class="hero-description">
          Python es un lenguaje para dar instrucciones a la computadora. No necesitas saber programar:
          empezaremos con una orden sencilla y verás qué hace paso a paso.
        </p>
        <p class="learn-method-note">
          En cada lección: descubre una idea, observa un ejemplo, predice, ejecuta y prueba por tu cuenta.
        </p>
      </div>
      <aside class="learn-recommendation" aria-label="Lección recomendada">
        <p class="recommendation-label">Siguiente paso recomendado</p>
        <span class="lesson-badge">Lección 0.1</span>
        <h2>Tu primera instrucción</h2>
        <p>Aprende a mostrar un mensaje y a cambiar el texto que aparece.</p>
        <button v-if="allLessons[0]" type="button" class="btn btn-primary" @click="startLesson(allLessons[0].id)">
          Empezar la lección
        </button>
      </aside>
    </header>

    <div v-if="!showLesson" class="learn-main">
      <section class="learning-map" aria-labelledby="learning-map-title">
        <header class="learning-map-header">
          <div>
            <p class="eyebrow">Tu recorrido</p>
            <h2 id="learning-map-title">Empieza con una sola idea</h2>
            <p>
              Por ahora está disponible la primera lección. Los siguientes temas aparecerán
              cuando sus lecciones estén listas.
            </p>
          </div>
        </header>

        <nav class="curriculum" aria-label="Lecciones disponibles">
          <template v-for="level in levelOrder" :key="level">
            <section class="level-section">
              <header class="level-header">
                <div class="level-title">
                  <span class="level-number">Nivel {{ level }}</span>
                  <h2>{{ levelLabels[level] || `Nivel ${level}` }}</h2>
                </div>
                <span class="level-count">
                  {{ plural(lessonsByLevel[level]?.length || 0, "lección", "lecciones") }}
                </span>
              </header>
              <ul class="lesson-grid">
                <li v-for="lesson in lessonsByLevel[level]" :key="lesson.id" class="lesson-card">
                  <button type="button" class="lesson-card-link" @click="startLesson(lesson.id)">
                    <span class="lesson-card-header">
                      <span class="lesson-badge">{{ lesson.id }}</span>
                      <span class="lesson-concept-badge">{{ lesson.concept }}</span>
                    </span>
                    <span class="lesson-card-copy">
                      <span class="lesson-title">{{ lesson.title }}</span>
                      <span class="lesson-desc">{{ lesson.discover.idea }}</span>
                    </span>
                    <span class="lesson-action">
                      Abrir lección
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </span>
                  </button>
                </li>
              </ul>
            </section>
          </template>
        </nav>

        <p class="future-topics">
          <span class="future-topics__label">Temas que vendrán:</span>
          {{ futureTopics.join(" · ") }} <span class="future-topics__note">Aún no disponible</span>
        </p>
      </section>

      <aside class="supplementary-practice">
        <div>
          <p class="eyebrow">Para quien ya tiene experiencia</p>
          <h2>¿Buscas un reto adicional?</h2>
          <p>
            En Experimentar puedes escribir código y abrir prácticas guiadas sobre secuencias,
            totales, decisiones y funciones.
          </p>
        </div>
        <button type="button" class="btn btn-secondary" @click="emit('open-experiment')">
          Ver prácticas complementarias
        </button>
      </aside>
    </div>

    <LessonPlayer v-else :lesson-id="currentLessonId!" @lesson-complete="handleLessonComplete" />
  </div>
</template>

<style scoped>
.learn-view {
  display: grid;
  width: 100%;
  gap: clamp(2rem, 4vw, 3rem);
  max-width: 76rem;
  margin: 0 auto;
  padding-top: var(--space-4);
  min-width: 0;
}

.learn-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 360px);
  gap: clamp(1.5rem, 4vw, 4rem);
  align-items: start;
  padding-bottom: var(--space-5);
  border-bottom: 2px solid var(--ink);
}

.learn-hero {
  max-width: 60ch;
}

.learn-hero h1 {
  margin: 0 0 var(--space-4);
  font-size: clamp(2.2rem, 4.5vw, 4.1rem);
  line-height: 0.98;
  letter-spacing: -0.045em;
}

.hero-description {
  margin: 0 0 var(--space-4);
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
}

.learn-method-note {
  max-width: 54ch;
  margin: 0;
  padding-left: var(--space-3);
  border-left: 2px solid var(--prediccion);
  color: var(--color-ink-soft);
  font-size: var(--fs-14);
  line-height: var(--leading-relaxed);
}

.learn-recommendation {
  display: grid;
  justify-items: start;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-top: 3px solid var(--prediccion);
  background: var(--surface);
}

.recommendation-label {
  margin: 0;
  color: var(--ink-3);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.learn-recommendation h2,
.learn-recommendation p:not(.recommendation-label) {
  margin: 0;
}

.learn-recommendation h2 {
  font-size: var(--text-xl);
  letter-spacing: -0.02em;
}

.learn-recommendation p:not(.recommendation-label) {
  color: var(--color-ink-soft);
  font-size: var(--fs-14);
  line-height: var(--leading-relaxed);
}

.learn-recommendation .btn {
  margin-top: var(--space-2);
}

.learn-main {
  display: grid;
  gap: clamp(2rem, 4vw, 3rem);
}

.learning-map {
  display: grid;
  gap: var(--space-5);
}

.learning-map-header {
  max-width: 62ch;
}

.learning-map-header h2 {
  margin: 0.3rem 0 0;
  font-size: clamp(1.4rem, 2.6vw, 2rem);
  letter-spacing: -0.03em;
}

.learning-map-header p:not(.eyebrow) {
  margin: var(--space-2) 0 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.curriculum {
  display: grid;
  gap: var(--space-6);
}

.level-section {
  display: grid;
  gap: var(--space-2);
  border-top: 1px solid var(--color-line);
}

.level-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  padding-top: var(--space-3);
}

.level-title {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.level-number {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--divergencia);
}

.level-header h2 {
  margin: 0;
  font-size: var(--text-lg);
}

.level-count {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.lesson-grid {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.lesson-card {
  border-bottom: 1px solid var(--color-line);
}

.lesson-card-link {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  width: 100%;
  padding: var(--space-3) 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.lesson-card-link:hover .lesson-title {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
}

.lesson-card-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.lesson-card-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.lesson-badge,
.lesson-concept-badge {
  padding: 0.15rem 0.4rem;
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.06em;
}

.lesson-badge {
  color: var(--prediccion);
  background: var(--prediccion-wash);
}

.lesson-concept-badge {
  color: var(--ink-3);
  border: 1px solid var(--color-line);
}

.lesson-card-copy {
  grid-column: 1;
  display: grid;
  gap: 0.15rem;
  min-width: 0;
}

.lesson-title {
  font-family: var(--font-display);
  font-size: var(--fs-18);
  font-weight: var(--font-weight-semibold);
  letter-spacing: -0.02em;
  color: var(--color-ink);
}

.lesson-desc {
  color: var(--ink-3);
  font-size: var(--fs-14);
  line-height: 1.5;
}

.lesson-action {
  grid-column: 2;
  grid-row: 1 / span 2;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--prediccion);
  white-space: nowrap;
}

.future-topics {
  display: block;
  margin: var(--space-2) 0 0;
  padding-top: var(--space-3);
  border-top: 1px dashed var(--rule);
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.6;
}

.future-topics__label {
  margin-right: var(--sp-2);
  font-family: var(--font-code);
  font-size: var(--fs-12);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.future-topics__note {
  color: var(--ink-3);
}

.supplementary-practice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-line);
}

.supplementary-practice > div {
  max-width: 62ch;
}

.supplementary-practice h2 {
  margin: 0.3rem 0 0;
  font-size: var(--text-lg);
}

.supplementary-practice p:not(.eyebrow) {
  margin: var(--space-2) 0 0;
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

@media (max-width: 900px) {
  .learn-head {
    grid-template-columns: 1fr;
  }
  .learn-recommendation {
    max-width: 34rem;
  }
}

@media (max-width: 640px) {
  .lesson-card-link {
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }
  .lesson-action {
    grid-column: 1;
    grid-row: auto;
  }
  .supplementary-practice {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
