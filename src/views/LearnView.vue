<script setup lang="ts">
import { ref, computed } from "vue";
import { getAllLessons, registerLesson } from "../content/lessons";
import { lesson01 } from "../content/lessons/0.1";
import LessonPlayer from "../components/lesson/LessonPlayer.vue";
import { plural } from "../ui/copy.es";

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

const levelOrder = computed(() => Object.keys(lessonsByLevel.value ?? {}).map(Number).sort((a, b) => a - b));

function startLesson(lessonId: string): void {
  currentLessonId.value = lessonId;
  showLesson.value = true;
}

function closeLesson(): void {
  showLesson.value = false;
  currentLessonId.value = null;
}

function handleLessonComplete(_lessonId: string): void {
  // Could persist progress here
  closeLesson();
}

const levelLabels: Record<number, string> = { 0: "Primer contacto con Python" };
</script>

<template>
  <div class="learn-view">
    <header class="learn-header">
      <div class="learn-hero">
        <div class="hero-content">
          <p class="hero-eyebrow">Aprender</p>
          <h1>Aprende Python desde cero</h1>
          <p class="hero-description">
            Python es un lenguaje para dar instrucciones a la computadora. No necesitas saber programar:
            empezaremos con una orden sencilla y verás qué hace paso a paso.
          </p>
          <p class="learn-method-note">En cada lección: descubre una idea, observa un ejemplo, predice, ejecuta y prueba por tu cuenta.</p>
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
      </div>
    </header>

    <main class="learn-main" v-if="!showLesson">
      <section class="learning-map" aria-labelledby="learning-map-title">
        <header class="learning-map-header">
          <div>
            <p class="hero-eyebrow">Tu recorrido</p>
            <h2 id="learning-map-title">Empieza con una sola idea</h2>
            <p>Por ahora está disponible la primera lección. Los siguientes temas aparecerán cuando sus lecciones estén listas.</p>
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
              <span class="level-count">{{ plural(lessonsByLevel[level]?.length || 0, "lección", "lecciones") }}</span>
            </header>
            <div class="lesson-grid">
              <article
                v-for="lesson in lessonsByLevel[level]" 
                :key="lesson.id"
                class="lesson-card"
              >
                <button type="button" class="lesson-card-link" @click="startLesson(lesson.id)">
                  <div class="lesson-card-header">
                    <span class="lesson-badge">{{ lesson.id }}</span>
                    <span class="lesson-concept-badge">{{ lesson.concept }}</span>
                  </div>
                  <h3>{{ lesson.title }}</h3>
                  <p class="lesson-desc">{{ lesson.discover.idea }}</p>
                  <div class="lesson-card-footer">
                    <span class="lesson-action">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                      Abrir lección
                    </span>
                  </div>
                </button>
              </article>
            </div>
          </section>
        </template>
        </nav>

        <p class="future-topics" id="future-topics-title">
          <span class="future-topics__label">Temas que vendrán:</span>
          {{ futureTopics.join(" · ") }} <span class="future-topics__note">Aún no disponible</span>
        </p>
      </section>

      <aside class="supplementary-practice">
        <div>
          <p class="hero-eyebrow">Para quien ya tiene experiencia</p>
          <h2>¿Buscas un reto adicional?</h2>
          <p>En Experimentar puedes escribir código y abrir prácticas guiadas sobre secuencias, totales, decisiones y funciones.</p>
        </div>
        <button type="button" class="btn btn-secondary" @click="emit('open-experiment')">Ver prácticas complementarias</button>
      </aside>
    </main>

    <LessonPlayer
      v-else
      :lesson-id="currentLessonId!"
      @lesson-complete="handleLessonComplete"
    />
  </div>
</template>

<style scoped>
.learn-view {
  display: grid;
  gap: var(--space-6);
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
  min-width: 0;
}

.learn-header {
  border-bottom: 1px solid var(--color-line);
  padding-bottom: var(--space-6);
}

.learn-hero {
  display: grid;
  grid-template-columns: 1fr minmax(0, 400px);
  gap: var(--space-8);
  align-items: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--color-brand);
  margin-bottom: var(--space-3);
}

.hero-content h1 {
  margin: 0 0 var(--space-4);
  font-size: clamp(2rem, 4vw, 3.5rem);
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.hero-description {
  margin: 0 0 var(--space-6);
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--color-ink-soft);
  max-width: 48ch;
}

.learn-method-note {
  max-width: 54ch;
  margin: calc(var(--space-4) * -1) 0 0;
  color: var(--color-muted);
  font-size: var(--text-sm);
  line-height: var(--leading-relaxed);
}

.learn-recommendation {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: var(--space-3);
  padding: var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.recommendation-label {
  margin: 0;
  color: var(--color-brand-light);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.learn-recommendation h2,
.learn-recommendation p:not(.recommendation-label) {
  margin: 0;
}

.learn-recommendation p:not(.recommendation-label) {
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.learning-map-header {
  margin-bottom: var(--space-4);
}

.learning-map-header h2,
.future-topics h3,
.supplementary-practice h2 {
  margin: 0.25rem 0;
}

.learning-map-header > div > p:last-child,
.future-topics > div > p,
.supplementary-practice p:not(.hero-eyebrow) {
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.future-topics {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: var(--space-5);
  margin-top: var(--space-5);
  padding: var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
}

.future-topics ul {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.future-topics li {
  display: grid;
  grid-template-columns: 1rem minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-ink-soft);
  font-size: var(--text-sm);
}

.future-topics li span {
  color: var(--color-muted);
}

.future-topics small {
  color: var(--color-muted);
  font-size: var(--text-xs);
}

.supplementary-practice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  padding: var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
}

.supplementary-practice p:not(.hero-eyebrow) {
  max-width: 60ch;
  margin-bottom: 0;
}

.hero-stats {
  display: flex;
  gap: var(--space-6);
  flex-wrap: wrap;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stat strong {
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: var(--color-ink);
}

.stat span {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-muted);
}

.hero-illustration {
  display: flex;
  justify-content: center;
}

.curriculum {
  display: grid;
  gap: var(--space-8);
}

.level-section {
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--surface);
}

.level-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-line);
  background: var(--paper-2);
  flex-wrap: wrap;
}

.level-title {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.level-number {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-brand);
  background: var(--paper-2);
  padding: 0.2rem 0.5rem;
  border-radius: var(--radius-full);
}

.level-header h2 {
  margin: 0;
  font-size: var(--text-xl);
}

.level-count {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
  background: var(--paper-2);
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-full);
}

.lesson-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-4);
  padding: var(--space-5);
}

.lesson-card {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-bg-elevated);
  cursor: pointer;
  transition: all var(--transition-base);
}

.lesson-card:hover {
  transform: translateY(-2px);
  border-color: var(--rule-strong);
  box-shadow: var(--shadow-md), 0 0 0 1px var(--paper-2);
}

.lesson-card-link {
  display: grid;
  gap: var(--space-3);
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.lesson-card-link:focus-visible {
  outline: 2px solid var(--color-brand-light);
  outline-offset: 4px;
}

.lesson-card-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.lesson-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: var(--color-brand);
  background: var(--paper-2);
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-xs);
}

.lesson-concept-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  color: var(--color-muted);
  background: var(--paper-2);
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-xs);
}

.lesson-card h3 {
  margin: 0;
  font-size: var(--text-base);
  line-height: 1.3;
}

.lesson-desc {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-ink-soft);
  line-height: var(--leading-relaxed);
}

.lesson-card-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-line);
}

.lesson-action {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-brand);
}

@media (max-width: 760px) {
  .learn-hero {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .learn-recommendation {
    text-align: left;
  }
  
  .hero-illustration {
    max-width: 100%;
    overflow-x: auto;
  }
  
  .lesson-grid {
    grid-template-columns: 1fr;
  }

  .future-topics {
    grid-template-columns: 1fr;
  }

  .supplementary-practice {
    align-items: stretch;
    flex-direction: column;
  }
}

.lesson-grid {
  grid-template-columns: 1fr;
  gap: 0;
}
.lesson-card {
  border: 0;
  border-bottom: 1px solid var(--color-line);
  border-radius: 0;
  background: transparent;
}
.lesson-card:last-child {
  border-bottom: 0;
}
.lesson-card-link {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  padding: var(--sp-4) var(--sp-2);
}
.lesson-card-header {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  flex: 0 0 auto;
}
.lesson-card h3 {
  flex: 1 1 auto;
  margin: 0;
  font-size: var(--fs-18);
}
.lesson-desc {
  display: none;
}
.lesson-card-footer {
  flex: 0 0 auto;
}
.lesson-concept-badge {
  color: var(--ink-3);
}
.future-topics {
  display: block;
  margin-top: var(--sp-6);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--color-line);
  font-size: var(--fs-14);
  color: var(--ink-2);
  line-height: 1.6;
}
.future-topics__label {
  font-family: var(--font-code);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: var(--fs-12);
  color: var(--ink-3);
  margin-right: var(--sp-2);
}
.future-topics__note {
  color: var(--ink-3);
}
@media (max-width: 640px) {
  .lesson-card-link {
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .lesson-card h3 {
    flex-basis: 100%;
  }
}
</style>
