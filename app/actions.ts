// app/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import type { Status } from "@/lib/data";

const toDb = { todo: "TODO", doing: "DOING", review: "REVIEW", done: "DONE" } as const;

export async function setStatus(code: string, status: Status) {
  if (!(status in toDb)) return;
  await prisma.task.update({
    where: { code },
    data: { status: toDb[status], completedAt: status === "done" ? new Date() : null },
  });
  revalidatePath("/");
}

export async function postpone(code: string) {
  const task = await prisma.task.findUnique({ where: { code }, select: { dueAt: true } });
  if (!task) return;
  const base = task.dueAt ?? new Date();
  await prisma.task.update({ where: { code }, data: { dueAt: new Date(base.getTime() + 86400000) } });
  revalidatePath("/");
}

export async function createTask(title: string, projectName: string) {
  const clean = title.trim().slice(0, 120);
  if (!clean) return;
  const project = await prisma.project.findUnique({ where: { name: projectName } });
  if (!project) return;
  const last = await prisma.task.findFirst({ orderBy: { code: "desc" }, select: { code: true } });
  const next = last ? parseInt(last.code.replace("TK-", ""), 10) + 1 : 1;
  const me = await prisma.member.findUnique({ where: { initials: "TÚ" } });
  await prisma.task.create({
    data: {
      code: `TK-${next}`,
      title: clean,
      projectId: project.id,
      assigneeId: me?.id ?? null,
      dueAt: new Date(Date.now() + 7 * 86400000),
    },
  });
  revalidatePath("/");
}