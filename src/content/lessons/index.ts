export const LESSON_PHASES = [
  "discover",
  "observe",
  "predict",
  "execute",
  "understand",
  "experiment",
  "check",
] as const;

export type LessonPhase = (typeof LESSON_PHASES)[number];

export type LessonJsonValue = string | number | boolean | null | LessonJsonValue[] | { [key: string]: LessonJsonValue };
export type LessonVisualization = "console" | "memory" | "timeline" | "chart" | "decision" | "function";

export interface LessonDefinition {
  id: string;
  level: number;
  order: number;
  title: string;
  concept: string;
  prerequisites: string[];

  discover: {
    idea: string;
    analogy: string;
    illustration?: string;
  };
  observe: {
    code: string;
    focusLines: number[];
    annotations: CodeAnnotation[];
  };
  predict: {
    question: string;
    options: PredictionOption[];
    allowCustom: boolean;
  };
  execute: LessonExecution;
  understand: {
    explanation: string;
    technicalTerms: TermIntro[];
  };
  experiment: {
    suggestions: ExperimentSuggestion[];
    editableLines: number[];
    constraints?: CodeConstraints;
  };
  check: LessonCheck;
}

export interface ConsoleVisualizationConfig {
  showLineHighlight?: boolean;
  animateOutput?: boolean;
}

export interface MemoryVisualizationConfig {
  focusVariables?: string[];
  showHistory?: boolean;
  mode?: "auto" | "guided";
}

export type LessonExecution =
  | {
      visualization?: "console";
      visualizationConfig?: ConsoleVisualizationConfig;
      autoPlay?: boolean;
    }
  | {
      visualization: "memory";
      visualizationConfig?: MemoryVisualizationConfig;
      autoPlay?: boolean;
    }
  | {
      visualization: Exclude<LessonVisualization, "console" | "memory">;
      visualizationConfig?: Readonly<Record<string, LessonJsonValue>>;
      autoPlay?: boolean;
    };

interface LessonCheckBase {
  task: string;
  starterCode: string;
  successMessage: string;
  hint?: string;
}

export type LessonCheck = LessonCheckBase & (
  | { validation: "output-contains"; validationConfig: { requiredPatterns: string[]; minLines?: number } }
  | { validation: "output-exact"; validationConfig: { expectedOutput: string } }
  | { validation: "pattern"; validationConfig: { pattern: string } }
  | { validation: "custom"; validationConfig: { validatorId: string } }
);

export interface CodeAnnotation {
  line: number;
  text: string;
  type: "info" | "key-concept" | "warning";
}

export interface PredictionOption {
  label: string;
  value: string;
  isUncertain: boolean;
}

export interface TermIntro {
  term: string;
  definition: string;
  example: string;
}

export interface ExperimentSuggestion {
  description: string;
  codeChange: { line: number; newText: string };
  expectedObservation: string;
}

export interface CodeConstraints {
  maxLength?: number;
  allowOnlyPrint?: boolean;
  allowedKeywords?: string[];
}

export const lessons: Record<string, LessonDefinition> = {};

export function registerLesson(lesson: LessonDefinition): void {
  lessons[lesson.id] = lesson;
}

export function getLesson(id: string): LessonDefinition | undefined {
  return lessons[id];
}

export function getLessonsByLevel(level: number): LessonDefinition[] {
  return Object.values(lessons)
    .filter((l) => l.level === level)
    .sort((a, b) => a.order - b.order);
}

export function getAllLessons(): LessonDefinition[] {
  return Object.values(lessons).sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    return a.order - b.order;
  });
}

export function getNextLesson(currentId: string): LessonDefinition | undefined {
  const all = getAllLessons();
  const idx = all.findIndex((l) => l.id === currentId);
  return all[idx + 1];
}

export function getPreviousLesson(currentId: string): LessonDefinition | undefined {
  const all = getAllLessons();
  const idx = all.findIndex((l) => l.id === currentId);
  return all[idx - 1];
}
