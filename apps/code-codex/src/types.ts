export type TrackId = 'JavaScript' | 'TypeScript' | 'C++' | 'Java' | 'Python' | 'GitHub';
export type LangId = 'JavaScript' | 'TypeScript' | 'C++' | 'Java' | 'Python';
export type EntryLevel = 'base' | 'intermedio' | 'avanzado' | 'critico';
export type EntryKind = 'patron' | 'estructura' | 'algoritmo' | 'workflow' | 'debug' | 'rendimiento';

export interface CodexEntry {
  id: string;
  track: TrackId;
  level: EntryLevel;
  kind: EntryKind;
  title: string;
  summary: string;
  code: string;
  complexity?: string;
  pitfalls: string[];
  tags: string[];
}

export interface CompareTopic {
  id: string;
  title: string;
  focus: string;
  snippets: Record<LangId, string>;
}

export interface QuizQuestion {
  id: string;
  track: TrackId;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface ResourceLink {
  title: string;
  url: string;
  kind: 'docs' | 'practica' | 'herramienta' | 'libro';
  note: string;
}

export interface RoadmapStep {
  id: string;
  track: TrackId;
  phase: string;
  goal: string;
}

export interface PersonalNote {
  id: string;
  track: TrackId;
  title: string;
  code: string;
  note: string;
  createdAt: string;
}

export const TRACKS: TrackId[] = ['JavaScript', 'TypeScript', 'C++', 'Java', 'Python', 'GitHub'];
export const LANGS: LangId[] = ['JavaScript', 'TypeScript', 'C++', 'Java', 'Python'];

export const TRACK_META: Record<TrackId, { short: string; runtime: string; focus: string }> = {
  JavaScript: { short: 'JS', runtime: 'V8 / Browser / Node', focus: 'Event loop, web APIs y async moderno' },
  TypeScript: { short: 'TS', runtime: 'tsc → JavaScript', focus: 'Tipado estático, genéricos y seguridad' },
  'C++': { short: 'C++', runtime: 'g++ / clang++ (nativo)', focus: 'Memoria, STL, RAII y máximo rendimiento' },
  Java: { short: 'JV', runtime: 'JVM (javac / java)', focus: 'OOP, tipos fuertes, concurrencia y backend' },
  Python: { short: 'PY', runtime: 'CPython 3.12+', focus: 'Productividad, datos, scripts e IA' },
  GitHub: { short: 'GH', runtime: 'Git / Actions / gh CLI', focus: 'CI/CD, PRs, seguridad y automatización' },
};
