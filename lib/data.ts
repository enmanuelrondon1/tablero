// lib/data.ts
export type Status = "todo" | "doing" | "review" | "done";
export type RangeKey = "d7" | "d30" | "w12";

export type Task = {
  id: string; // código visible (TK-204); también identifica la tarea en la base de datos
  title: string;
  project: string;
  who: string; // iniciales del responsable
  whoName: string;
  due: string; // texto corto: "hoy", "mañana", "3 d"
  days: number | null; // días hasta el vencimiento
  status: Status;
};
export type ProjectInfo = { name: string; color: string };

export const ORDER: Status[] = ["todo", "doing", "review", "done"];
export const STATUS: Record<Status, { label: string; color: string }> = {
  todo: { label: "Por hacer", color: "var(--mut)" },
  doing: { label: "En curso", color: "var(--acc)" },
  review: { label: "Revisión", color: "var(--warn)" },
  done: { label: "Hecho", color: "var(--ok)" },
};

export function shortDue(n: number | null) {
  if (n === null) return "—";
  if (n === 0) return "hoy";
  if (n === 1) return "mañana";
  if (n === -1) return "ayer";
  return n > 0 ? `${n} d` : `hace ${-n} d`;
}

const wave = (base: number, phase: number, slope: number) =>
  Array.from({ length: 30 }, (_, i) =>
    Math.round(base + 4 * Math.sin(i / 3 + phase) + i / slope),
  );

// Datos de ejemplo del gráfico (aún no vienen de la base de datos)
export const RANGES: Record<
  RangeKey,
  { labels: string[]; now: number[]; prev: number[]; subtitle: string }
> = {
  d7: {
    labels: ["L", "M", "X", "J", "V", "S", "D"],
    now: [8, 12, 9, 15, 13, 6, 11],
    prev: [7, 9, 10, 11, 12, 5, 9],
    subtitle: "Tareas cerradas por día",
  },
  d30: {
    labels: Array.from({ length: 30 }, (_, i) => (i % 5 ? "" : `d${i + 1}`)),
    now: wave(10, 0, 6),
    prev: wave(9, 1, 9),
    subtitle: "Tareas cerradas en 30 días",
  },
  w12: {
    labels: Array.from({ length: 12 }, (_, i) => `S${i + 1}`),
    now: [38, 44, 41, 52, 49, 57, 55, 63, 60, 68, 72, 70],
    prev: [34, 39, 40, 44, 46, 49, 50, 54, 55, 58, 60, 63],
    subtitle: "Tareas cerradas por semana",
  },
};
