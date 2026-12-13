// app/page.tsx
import { Suspense } from "react";
import Dashboard from "@/components/Dashboard";
import { getDashboardData } from "@/lib/queries";

async function DashboardData() {
  const { tasks, projects } = await getDashboardData();
  return <Dashboard tasks={tasks} projects={projects} />;
}

export default function Home() {
  return (
    <Suspense fallback={<p style={{ padding: 24, color: "var(--mut)" }}>Cargando tablero…</p>}>
      <DashboardData />
    </Suspense>
  );
}