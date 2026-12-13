// lib/queries.ts
import { prisma } from "@/lib/db";
import { shortDue, type ProjectInfo, type Task } from "@/lib/data";

const toUi = { TODO: "todo", DOING: "doing", REVIEW: "review", DONE: "done" } as const;

function daysUntil(date: Date) {
  const a = new Date();
  a.setHours(0, 0, 0, 0);
  const b = new Date(date);
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export async function getDashboardData() {
  const [rows, projects] = await Promise.all([
    prisma.task.findMany({ include: { project: true, assignee: true }, orderBy: { code: "desc" } }),
    prisma.project.findMany({ orderBy: { name: "asc" } }),
  ]);

  const tasks: Task[] = rows.map((t) => {
    const days = t.dueAt ? daysUntil(t.dueAt) : null;
    return {
      id: t.code,
      title: t.title,
      project: t.project.name,
      who: t.assignee?.initials ?? "—",
      whoName: t.assignee?.name ?? "Sin asignar",
      due: shortDue(days),
      days,
      status: toUi[t.status],
    };
  });

  const projectList: ProjectInfo[] = projects.map((p) => ({ name: p.name, color: p.color }));
  return { tasks, projects: projectList };
}