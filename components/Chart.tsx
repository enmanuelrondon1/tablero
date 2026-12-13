type Pt = [number, number];
const f = (n: number) => n.toFixed(1);

export function smooth(p: Pt[]) {
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 1; i < p.length; i++) {
    const m = (p[i - 1][0] + p[i][0]) / 2;
    d += ` C${f(m)},${f(p[i - 1][1])} ${f(m)},${f(p[i][1])} ${f(p[i][0])},${f(p[i][1])}`;
  }
  return d;
}

export default function Chart({ labels, now, prev }: { labels: string[]; now: number[]; prev: number[] }) {
  const W = 700, H = 250, L = 36, B = 26;
  const max = Math.ceil((Math.max(...now, ...prev) * 1.15) / 5) * 5;
  const X = (i: number) => L + (i * (W - L - 8)) / (now.length - 1);
  const Y = (v: number) => H - B - (v / max) * (H - B - 10);
  const pa: Pt[] = now.map((v, i) => [X(i), Y(v)]);
  const pb: Pt[] = prev.map((v, i) => [X(i), Y(v)]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Tareas completadas por periodo">
      <defs>
        <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--acc)" stopOpacity=".45" />
          <stop offset="1" stopColor="var(--acc)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((k) => {
        const v = (max * k) / 4;
        const y = Y(v);
        return (
          <g key={k}>
            <line x1={L} x2={W} y1={y} y2={y} stroke="var(--bd)" />
            <text x={0} y={y + 4}>{Math.round(v)}</text>
          </g>
        );
      })}
      {labels.map((t, i) => (t ? <text key={i} x={X(i)} y={H - 6} textAnchor="middle">{t}</text> : null))}
      <path d={`${smooth(pa)} L${f(X(now.length - 1))},${H - B} L${f(X(0))},${H - B}Z`} fill="url(#gr)" />
      <path d={smooth(pb)} fill="none" stroke="var(--mut)" strokeDasharray="4 4" strokeWidth="1.5" />
      <path d={smooth(pa)} fill="none" stroke="var(--acc)" strokeWidth="2.5" />
    </svg>
  );
}