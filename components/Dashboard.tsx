"use client";

import { useEffect, useState } from "react";
import Chart, { smooth } from "./Chart";
import { INITIAL_DUE, INITIAL_TASKS, ORDER, PROJECT_COLORS, RANGES, STATUS, TOP, type RangeKey, type Status, type Task } from "@/lib/data";

const OPTS: [RangeKey, string][] = [["d7", "7D"], ["d30", "30D"], ["w12", "12S"]];
const BARS = Array.from({ length: 28 }, (_, i) => Math.round(30 + Math.abs(Math.sin(i * 1.7)) * 70));
const SPARK = smooth([0, 3, 5, 2, 4, 6, 3, 7].map((v, i) => [i * 17, 26 - v * 3] as [number, number]));
const dueLabel = (d: number) => (d === 0 ? "Vence hoy" : d === 1 ? "Vence mañana" : `Vence en ${d} d`);

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [due, setDue] = useState(INITIAL_DUE);
  const [range, setRange] = useState<RangeKey>("d7");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [hello, setHello] = useState("Panel de proyectos");
  const [today, setToday] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches");
    setToday(new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }));
  }, []);

  const count = (s: Status) => tasks.filter((t) => t.status === s).length;
  const done = count("done");
  const pct = Math.round((done / tasks.length) * 100);
  const review = tasks.filter((t) => t.status === "review");
  const r = RANGES[range];
  const total = r.now.reduce((a, b) => a + b, 0);
  const prevTotal = r.prev.reduce((a, b) => a + b, 0);
  const week = RANGES.d7.now.reduce((a, b) => a + b, 0);
  const byProject = Object.keys(PROJECT_COLORS).map((p) => ({ name: p, n: tasks.filter((t) => t.project === p).length }));

  const setStatus = (id: string, status: Status) =>
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)));
  const nextStatus = (t: Task) => setStatus(t.id, ORDER[(ORDER.indexOf(t.status) + 1) % ORDER.length]);
  const addTask = () => {
    const title = window.prompt("¿Cómo se llama la nueva tarea?");
    if (!title) return;
    setTasks((ts) => [{ id: `TK-${205 + ts.length - INITIAL_TASKS.length}`, title, project: "Rediseño web", who: "TÚ", due: "7 d", status: "todo" }, ...ts]);
  };

  return (
    <>
      <div className="orb o1" />
      <div className="orb o2" />
      <div className="app">
        <aside className="glass" aria-label="Navegación">
          <div className="brand"><span className="logo" />Tablero</div>
          <div className="sec">Trabajo</div>
          <a className="nav on" href="#"><i>▦</i>Panel</a>
          <a className="nav" href="#"><i>✓</i>Tareas<b>{tasks.length - done}</b></a>
          <a className="nav" href="#"><i>◧</i>Proyectos<b>4</b></a>
          <a className="nav" href="#"><i>◷</i>Calendario</a>
          <a className="nav" href="#"><i>☺</i>Equipo</a>
          <div className="sec">Comunicación</div>
          <a className="nav" href="#"><i>✉</i>Mensajes<b>3</b></a>
          <div className="sp" />
          <button className="nav" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><i>☾</i>Cambiar tema</button>
          <div className="me"><span className="av">TÚ</span><div><div>Tu espacio</div><small style={{ color: "var(--mut)" }}>Equipo de 4 personas</small></div></div>
        </aside>

        <main>
          <header>
            <div><h1>{hello}</h1><p className="sub">{today && `${today} · `}Panel de proyectos</p></div>
            <button className="btn" onClick={addTask}>+ Nueva tarea</button>
          </header>

          <section className="glass big">
            <div className="kpis">
              <div className="kpi"><span>Hechas hasta ahora</span><b>{done + 3}</b><span className="tag">↑ 18 %</span> <span>frente a ayer</span></div>
              <div className="kpi"><span>Últimos 7 días</span><b>{week}</b><span className="tag">↑ 5,5 %</span> <span>frente a la semana previa</span></div>
              <div className="kpi"><span>Tareas nuevas hoy</span><b>5</b>
                <svg width="100%" height="28" viewBox="0 0 120 28" preserveAspectRatio="none"><path d={SPARK} fill="none" stroke="var(--acc)" strokeWidth="2" /></svg>
              </div>
            </div>
            <div className="chartbox">
              <div className="hd">
                <div><h2>Ritmo del equipo</h2><p>{r.subtitle} · {total} en total, {Math.round((total / prevTotal - 1) * 100)} % más que el periodo anterior (línea punteada)</p></div>
                <div className="seg" role="group" aria-label="Rango">
                  {OPTS.map(([k, label]) => (<button key={k} aria-pressed={range === k} onClick={() => setRange(k)}>{label}</button>))}
                </div>
              </div>
              <Chart labels={r.labels} now={r.now} prev={r.prev} />
            </div>
          </section>

          <div className="side1">
            <section className="glass card">
              <div className="hd"><div><h2>Meta del sprint</h2><p>Quedan 6 días</p></div></div>
              <div className="ringrow">
                <svg width="116" height="116" viewBox="0 0 116 116">
                  <circle cx="58" cy="58" r="48" fill="none" stroke="var(--hov)" strokeWidth="10" />
                  <circle className="ring" cx="58" cy="58" r="48" fill="none" stroke="var(--acc)" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 58 58)" strokeDasharray="301.6" strokeDashoffset={301.6 * (1 - pct / 100)} />
                  <text className="ringT" x="58" y="64" textAnchor="middle">{pct} %</text>
                </svg>
                <div className="kv">
                  <div><span>Hechas</span><b>{done}</b></div>
                  <div><span>Faltan</span><b>{tasks.length - done}</b></div>
                  <div><span>Ritmo necesario</span><b>{((tasks.length - done) / 6).toFixed(1)}/día</b></div>
                </div>
              </div>
            </section>
            <section className="glass card">
              <div className="hd"><div><h2>Equipo ahora</h2><p>Personas conectadas</p></div></div>
              <b style={{ font: "700 34px var(--font-display)" }}>3</b> <span style={{ color: "var(--mut)" }}>de 4 en línea</span>
              <div className="bars">{BARS.map((h, i) => (<i key={i} style={{ height: `${h}%` }} />))}</div>
              <div className="kv">
                <div><span>En curso</span><b>{count("doing")}</b></div>
                <div><span>En revisión</span><b>{count("review")}</b></div>
                <div><span>Bloqueadas</span><b>1</b></div>
              </div>
            </section>
          </div>

          <section className="glass card c4">
            <div className="hd"><div><h2>Cola de revisión</h2><p>{review.length ? `${review.length} esperan aprobación` : "Todo al día"}</p></div></div>
            {review.length ? review.map((t) => (
              <div className="row" key={t.id}>
                <span className="av">{t.who}</span>
                <div className="t"><b>{t.title}</b><small>{t.id} · {t.project}</small></div>
                <button className="act" onClick={() => setStatus(t.id, "done")}>Aprobar</button>
              </div>
            )) : <div className="empty">No hay revisiones pendientes.</div>}
          </section>

          <section className="glass card c4">
            <div className="hd"><div><h2>Plazos cercanos</h2><p>Lo que vence primero</p></div></div>
            {due.map((x, i) => (
              <div className="row" key={x.title}>
                <div className="t"><b>{x.title}</b><small>{dueLabel(x.days)}</small></div>
                <div className="mini"><i style={{ width: `${x.progress}%` }} /></div>
                <button className="act" onClick={() => setDue((d) => d.map((y, j) => (j === i ? { ...y, days: y.days + 1 } : y)))}>Posponer</button>
              </div>
            ))}
          </section>

          <section className="glass card c4">
            <div className="hd"><div><h2>Tareas por proyecto</h2><p>{tasks.length} tareas en 4 proyectos</p></div></div>
            <div className="stack">{byProject.map((p) => (<i key={p.name} style={{ width: `${(p.n / tasks.length) * 100}%`, background: PROJECT_COLORS[p.name] }} />))}</div>
            {byProject.map((p) => (
              <div className="row leg" key={p.name}>
                <em style={{ background: PROJECT_COLORS[p.name] }} />{p.name}
                <span className="n">{Math.round((p.n / tasks.length) * 100)} % · {p.n}</span>
              </div>
            ))}
          </section>

          <section className="glass card c8">
            <div className="hd"><div><h2>Últimas tareas</h2><p>Pulsa una fila para cambiar su estado</p></div></div>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr><th>Código</th><th>Tarea</th><th>Responsable</th><th className="hide-s">Vence</th><th>Estado</th></tr></thead>
                <tbody>
                  {tasks.slice(0, 7).map((t) => (
                    <tr key={t.id} onClick={() => nextStatus(t)}>
                      <td>{t.id}</td>
                      <td>{t.title}<br /><small style={{ color: "var(--mut)" }}>{t.project}</small></td>
                      <td><span className="av">{t.who}</span></td>
                      <td className="hide-s">{t.due}</td>
                      <td><span className="pill" style={{ color: STATUS[t.status].color, background: `color-mix(in srgb, ${STATUS[t.status].color} 15%, transparent)` }}>{STATUS[t.status].label}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="glass card c4">
            <div className="hd"><div><h2>Más activos</h2><p>Tareas cerradas, últimos 30 días</p></div></div>
            {TOP.map(([name, n]) => (
              <div className="row" key={name}>
                <span className="av">{name.slice(0, 2).toUpperCase()}</span>
                <div className="t"><b>{name}</b><div className="mini" style={{ width: "100%", marginTop: 6 }}><i style={{ width: `${(n / 41) * 100}%` }} /></div></div>
                <b>{n}</b>
              </div>
            ))}
          </section>
        </main>
      </div>
    </>
  );
}