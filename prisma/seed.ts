// prisma/seed.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  }),
});

type S = "TODO" | "DOING" | "REVIEW" | "DONE";

const day = (n: number) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
};

const projects: [string, string][] = [
  ["Rediseño web", "#6C7CFF"],
  ["App móvil", "#FFB454"],
  ["Lanzamiento", "#35D0BA"],
  ["Soporte", "#E36BD0"],
];

const members: [string, string][] = [
  ["Ana L.", "AL"],
  ["Marcos R.", "MR"],
  ["Julia S.", "JS"],
  ["Tú", "TÚ"],
];

// código, título, proyecto, responsable, días hasta el vencimiento, estado
const tasks: [string, string, string, string, number, S][] = [
  ["TK-204", "Pantalla de pagos", "App móvil", "MR", 0, "DOING"],
  ["TK-203", "Maquetar página de inicio", "Rediseño web", "AL", 1, "REVIEW"],
  ["TK-202", "Guion de la demo", "Lanzamiento", "JS", 3, "TODO"],
  ["TK-201", "Corregir cierre en Android", "App móvil", "JS", 0, "REVIEW"],
  ["TK-200", "Guía de preguntas frecuentes", "Soporte", "MR", 2, "DOING"],
  ["TK-199", "Revisar contraste", "Rediseño web", "AL", 5, "TODO"],
  ["TK-198", "Elegir tipografías", "Rediseño web", "AL", -1, "DONE"],
  ["TK-197", "Contratar fotógrafo", "Lanzamiento", "MR", -1, "DONE"],
  ["TK-196", "Respuestas automáticas", "Soporte", "AL", -2, "DONE"],
  ["TK-195", "Notificaciones push", "App móvil", "MR", 7, "TODO"],
  ["TK-194", "Plan de comunicación", "Lanzamiento", "JS", 4, "REVIEW"],
  ["TK-193", "Migrar el blog", "Rediseño web", "JS", 6, "DOING"],
];

async function main() {
  for (const [name, color] of projects) {
    await prisma.project.upsert({ where: { name }, update: { color }, create: { name, color } });
  }
  for (const [name, initials] of members) {
    await prisma.member.upsert({ where: { initials }, update: { name }, create: { name, initials } });
  }

  const projectId = new Map((await prisma.project.findMany()).map((p) => [p.name, p.id]));
  const memberId = new Map((await prisma.member.findMany()).map((m) => [m.initials, m.id]));

  for (const [code, title, project, who, days, status] of tasks) {
    await prisma.task.upsert({
      where: { code },
      update: {}, // si ya existe, no se pisa lo que hayas cambiado
      create: {
        code,
        title,
        status,
        dueAt: day(days),
        completedAt: status === "DONE" ? day(days) : null,
        projectId: projectId.get(project)!,
        assigneeId: memberId.get(who) ?? null,
      },
    });
  }
  console.log("Datos de ejemplo cargados.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });