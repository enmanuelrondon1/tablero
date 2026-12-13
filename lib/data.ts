export type Status = "todo" | "doing" | "review" | "done";
export type RangeKey = "d7" | "d30" | "w12";
export type Task = { id: string; title: string; project: string; who: string; due: string; status: Status };
export type Deadline = { title: string; days: number; progress: number };

export const ORDER: Status[] = ["todo", "doing", "review", "done"];
export const STATUS: Record<Status, { label: string; color: string }> = {
  todo: { label: "Por hacer", color: "var(--mut)" },
  doing: { label: "En curso", color: "var(--acc)" },
  review: { label: "Revisión", color: "var(--warn)" },
  done: { label: "Hecho", color: "var(--ok)" },
};
export const PROJECT_COLORS: Record<string, string> = {
  "Rediseño web": "#6C7CFF",
  "App móvil": "#FFB454",
  Lanzamiento: "#35D0BA",
  Soporte: "#E36BD0",
};

const t = (id: string, title: string, project: string, who: string, due: string, status: Status): Task => ({ id, title, project, who, due, status });
export const INITIAL_TASKS: Task[] = [
  t("TK-204", "Pantalla de pagos", "App móvil", "MR", "hoy", "doing"),
  t("TK-203", "Maquetar página de inicio", "Rediseño web", "AL", "mañana", "review"),
  t("TK-202", "Guion de la demo", "Lanzamiento", "JS", "3 d", "todo"),
  t("TK-201", "Corregir cierre en Android", "App móvil", "JS", "hoy", "review"),
  t("TK-200", "Guía de preguntas frecuentes", "Soporte", "MR", "2 d", "doing"),
  t("TK-199", "Revisar contraste", "Rediseño web", "AL", "5 d", "todo"),
  t("TK-198", "Elegir tipografías", "Rediseño web", "AL", "ayer", "done"),
  t("TK-197", "Contratar fotógrafo", "Lanzamiento", "MR", "ayer", "done"),
  t("TK-196", "Respuestas automáticas", "Soporte", "AL", "hace 2 d", "done"),
  t("TK-195", "Notificaciones push", "App móvil", "MR", "7 d", "todo"),
  t("TK-194", "Plan de comunicación", "Lanzamiento", "JS", "4 d", "review"),
  t("TK-193", "Migrar el blog", "Rediseño web", "JS", "6 d", "doing"),
];

export const INITIAL_DUE: Deadline[] = [
  { title: "Pantalla de pagos", days: 0, progress: 70 },
  { title: "Corregir cierre en Android", days: 0, progress: 90 },
  { title: "Guía de preguntas frecuentes", days: 2, progress: 45 },
  { title: "Guion de la demo", days: 3, progress: 15 },
];

export const TOP: [string, number][] = [["Ana L.", 41], ["Marcos R.", 36], ["Julia S.", 29], ["Tú", 17]];

const wave = (base: number, phase: number, slope: number) =>
  Array.from({ length: 30 }, (_, i) => Math.round(base + 4 * Math.sin(i / 3 + phase) + i / slope));

export const RANGES: Record<RangeKey, { labels: string[]; now: number[]; prev: number[]; subtitle: string }> = {
  d7: { labels: ["L", "M", "X", "J", "V", "S", "D"], now: [8, 12, 9, 15, 13, 6, 11], prev: [7, 9, 10, 11, 12, 5, 9], subtitle: "Tareas cerradas por día" },
  d30: { labels: Array.from({ length: 30 }, (_, i) => (i % 5 ? "" : `d${i + 1}`)), now: wave(10, 0, 6), prev: wave(9, 1, 9), subtitle: "Tareas cerradas en 30 días" },
  w12: { labels: Array.from({ length: 12 }, (_, i) => `S${i + 1}`), now: [38, 44, 41, 52, 49, 57, 55, 63, 60, 68, 72, 70], prev: [34, 39, 40, 44, 46, 49, 50, 54, 55, 58, 60, 63], subtitle: "Tareas cerradas por semana" },
};