import { useState, useMemo } from "react";

const WEEKS = [
  { wk:1,  month:"Jan", projections:10000, adj:4940.18, actual:29409.48, overBudget:19409.48, ytdOver:19409.48, ytdTotal:29409.48 },
  { wk:2,  month:"Jan", projections:50000, adj:52953.20, actual:16081.77, overBudget:-33918.23, ytdOver:-14508.75, ytdTotal:45491.25 },
  { wk:3,  month:"Jan", projections:20000, adj:23604.25, actual:45838.66, overBudget:25838.66, ytdOver:11329.91, ytdTotal:91329.91 },
  { wk:4,  month:"Jan", projections:15000, adj:15391.95, actual:46897.63, overBudget:31897.63, ytdOver:43227.54, ytdTotal:138227.54 },
  { wk:5,  month:"Feb", projections:29000, adj:29081.28, actual:28904.13, overBudget:-95.87, ytdOver:43131.67, ytdTotal:167131.67 },
  { wk:6,  month:"Feb", projections:27000, adj:27492.06, actual:21620.43, overBudget:-5379.57, ytdOver:37752.10, ytdTotal:188752.10 },
  { wk:7,  month:"Feb", projections:18000, adj:17361.41, actual:32265.54, overBudget:14265.54, ytdOver:52017.64, ytdTotal:221017.64 },
  { wk:8,  month:"Feb", projections:18000, adj:18352.09, actual:15798.98, overBudget:-2201.02, ytdOver:49816.62, ytdTotal:236816.62 },
  { wk:9,  month:"Feb", projections:17000, adj:17074.35, actual:40144.60, overBudget:23144.60, ytdOver:72961.22, ytdTotal:276961.22 },
  { wk:10, month:"Mar", projections:12000, adj:12295.67, actual:25035.43, overBudget:13035.43, ytdOver:85996.65, ytdTotal:301996.65 },
  { wk:11, month:"Mar", projections:15000, adj:14036.00, actual:50963.14, overBudget:35963.14, ytdOver:121959.79, ytdTotal:352959.79 },
  { wk:12, month:"Mar", projections:38000, adj:38430.00, actual:54528.93, overBudget:16528.93, ytdOver:138488.72, ytdTotal:407488.72 },
  { wk:13, month:"Mar", projections:30000, adj:30592.92, actual:30000.00, overBudget:0, ytdOver:138488.72, ytdTotal:437488.72 },
  { wk:14, month:"Apr", projections:40000, adj:39515.34, actual:40000.00, overBudget:0, ytdOver:138488.72, ytdTotal:477488.72, note:"" },
  { wk:15, month:"Apr", projections:35000, adj:35494.71, actual:35000.00, overBudget:0, ytdOver:138488.72, ytdTotal:512488.72 },
  { wk:16, month:"Apr", projections:45000, adj:46739.38, actual:45000.00, overBudget:0, ytdOver:138488.72, ytdTotal:557488.72, note:"Easter" },
  { wk:17, month:"Apr", projections:60000, adj:60527.79, actual:60000.00, overBudget:0, ytdOver:138488.72, ytdTotal:617488.72 },
  { wk:18, month:"May", projections:55000, adj:54815.05, actual:55000.00, overBudget:0, ytdOver:138488.72, ytdTotal:672488.72 },
  { wk:19, month:"May", projections:45000, adj:44158.90, actual:45000.00, overBudget:0, ytdOver:138488.72, ytdTotal:717488.72, note:"MD" },
  { wk:20, month:"May", projections:53000, adj:53932.12, actual:53000.00, overBudget:0, ytdOver:138488.72, ytdTotal:770488.72 },
  { wk:21, month:"May", projections:48000, adj:48806.49, actual:48000.00, overBudget:0, ytdOver:138488.72, ytdTotal:818488.72 },
  { wk:22, month:"May", projections:65000, adj:65979.15, actual:65000.00, overBudget:0, ytdOver:138488.72, ytdTotal:883488.72 },
  { wk:23, month:"Jun", projections:33000, adj:33026.88, actual:33000.00, overBudget:0, ytdOver:138488.72, ytdTotal:916488.72 },
  { wk:24, month:"Jun", projections:40000, adj:40475.08, actual:40000.00, overBudget:0, ytdOver:138488.72, ytdTotal:956488.72 },
  { wk:25, month:"Jun", projections:35000, adj:35986.16, actual:35000.00, overBudget:0, ytdOver:138488.72, ytdTotal:991488.72 },
  { wk:26, month:"Jun", projections:33000, adj:33923.42, actual:33000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1024488.72 },
  { wk:27, month:"Jul", projections:35000, adj:35228.55, actual:35000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1059488.72 },
  { wk:28, month:"Jul", projections:40000, adj:39979.50, actual:40000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1099488.72 },
  { wk:29, month:"Jul", projections:80000, adj:81430.24, actual:80000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1179488.72 },
  { wk:30, month:"Jul", projections:37000, adj:37586.42, actual:37000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1216488.72 },
  { wk:31, month:"Jul", projections:53000, adj:53404.88, actual:53000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1269488.72 },
  { wk:32, month:"Aug", projections:58000, adj:58587.01, actual:58000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1327488.72 },
  { wk:33, month:"Aug", projections:65000, adj:64589.75, actual:65000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1392488.72 },
  { wk:34, month:"Aug", projections:73000, adj:73517.80, actual:73000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1465488.72 },
  { wk:35, month:"Aug", projections:65000, adj:64064.98, actual:65000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1530488.72 },
  { wk:36, month:"Sep", projections:80000, adj:79962.25, actual:80000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1610488.72 },
  { wk:37, month:"Sep", projections:80000, adj:79086.28, actual:80000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1690488.72 },
  { wk:38, month:"Sep", projections:70000, adj:70527.61, actual:70000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1760488.72 },
  { wk:39, month:"Sep", projections:80000, adj:79510.66, actual:80000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1840488.72 },
  { wk:40, month:"Oct", projections:65000, adj:66464.64, actual:65000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1905488.72 },
  { wk:41, month:"Oct", projections:60000, adj:60339.52, actual:60000.00, overBudget:0, ytdOver:138488.72, ytdTotal:1965488.72 },
  { wk:42, month:"Oct", projections:67000, adj:67398.48, actual:67000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2032488.72 },
  { wk:43, month:"Oct", projections:68000, adj:68505.93, actual:68000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2100488.72 },
  { wk:44, month:"Nov", projections:57000, adj:57292.98, actual:57000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2157488.72 },
  { wk:45, month:"Nov", projections:47000, adj:47356.88, actual:47000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2204488.72 },
  { wk:46, month:"Nov", projections:60000, adj:60959.96, actual:60000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2264488.72 },
  { wk:47, month:"Nov", projections:40000, adj:40669.56, actual:40000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2304488.72 },
  { wk:48, month:"Nov", projections:95000, adj:97990.87, actual:95000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2399488.72 },
  { wk:49, month:"Dec", projections:38000, adj:38423.29, actual:38000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2437488.72 },
  { wk:50, month:"Dec", projections:34000, adj:34010.05, actual:34000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2471488.72 },
  { wk:51, month:"Dec", projections:30000, adj:31937.20, actual:30000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2501488.72 },
  { wk:52, month:"Dec", projections:20000, adj:19449.57, actual:20000.00, overBudget:0, ytdOver:138488.72, ytdTotal:2521488.72 },
];

const MONTHS_META = [
  { month:"Jan", project:90000,  actual:138227.54, sum:95000 },
  { month:"Feb", project:108000, actual:98589.08,  sum:92000 },
  { month:"Mar", project:97000,  actual:160527.50, sum:112000 },
  { month:"Apr", project:170000, actual:180000,    sum:180000 },
  { month:"May", project:224000, actual:266000,    sum:266000 },
  { month:"Jun", project:152000, actual:141000,    sum:141000 },
  { month:"Jul", project:145000, actual:192000,    sum:192000 },
  { month:"Aug", project:287000, actual:261000,    sum:314000 },
  { month:"Sep", project:280000, actual:310000,    sum:310000 },
  { month:"Oct", project:215000, actual:260000,    sum:260000 },
  { month:"Nov", project:232000, actual:299000,    sum:299000 },
  { month:"Dec", project:126000, actual:122000,    sum:122000 },
];

const CURRENT_WEEK = 14;
const TOTAL_PROJECTED = 2383000;
const TOTAL_ADJ = 2403260.71;
const TOTAL_ACTUAL_YTD = 437488.72;
const YTD_OVER = 138488.72;

const fmt = (n) => {
  if (n == null) return "—";
  const abs = Math.abs(n);
  if (abs >= 1000000) return (n < 0 ? "-" : "") + "$" + (abs / 1000000).toFixed(2) + "M";
  if (abs >= 1000) return (n < 0 ? "-" : "") + "$" + (abs / 1000).toFixed(1) + "K";
  return (n < 0 ? "-" : "") + "$" + abs.toFixed(0);
};

const fmtFull = (n) => {
  if (n == null) return "—";
  return (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const MONTH_ORDER = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function MiniBar({ value, max, color }) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <div style={{ width: "100%", height: 6, borderRadius: 3, background: "rgba(255,255,255,0.08)" }}>
      <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: color, transition: "width 0.6s ease" }} />
    </div>
  );
}

function SparkChart({ data, currentWeek }) {
  const maxVal = Math.max(...data.map(d => Math.max(d.projections, d.actual)));
  const w = 720;
  const h = 160;
  const pad = { t: 10, b: 25, l: 0, r: 0 };
  const cw = (w - pad.l - pad.r) / data.length;

  const projPath = data.map((d, i) => {
    const x = pad.l + i * cw + cw / 2;
    const y = pad.t + (1 - d.projections / maxVal) * (h - pad.t - pad.b);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");

  const actPath = data.map((d, i) => {
    const x = pad.l + i * cw + cw / 2;
    const y = pad.t + (1 - d.actual / maxVal) * (h - pad.t - pad.b);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");

  const monthBounds = [];
  let lastMonth = null;
  data.forEach((d, i) => {
    if (d.month !== lastMonth) {
      monthBounds.push({ month: d.month, startIdx: i });
      lastMonth = d.month;
    }
  });

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto" }}>
      {monthBounds.map((mb, i) => {
        const x = pad.l + mb.startIdx * cw;
        return (
          <g key={i}>
            {i > 0 && <line x1={x} y1={pad.t} x2={x} y2={h - pad.b} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />}
            <text x={x + 4} y={h - 6} fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="inherit">{mb.month}</text>
          </g>
        );
      })}
      {currentWeek <= 52 && (
        <rect
          x={pad.l + (currentWeek - 1) * cw}
          y={pad.t}
          width={cw}
          height={h - pad.t - pad.b}
          fill="rgba(168,213,155,0.12)"
          rx="2"
        />
      )}
      <path d={projPath} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d={actPath} fill="none" stroke="#a8d59b" strokeWidth="2" />
      {data.filter(d => d.wk <= currentWeek).map((d, i) => {
        const idx = data.indexOf(d);
        const x = pad.l + idx * cw + cw / 2;
        const y = pad.t + (1 - d.actual / maxVal) * (h - pad.t - pad.b);
        return d.wk === currentWeek ? (
          <circle key={i} cx={x} cy={y} r="4" fill="#a8d59b" stroke="#1a2a1a" strokeWidth="2" />
        ) : null;
      })}
    </svg>
  );
}

export default function SunnyMeadowsScoreboard() {
  const [view, setView] = useState("overview");
  const [selectedMonth, setSelectedMonth] = useState(null);

  const actualWeeks = WEEKS.filter(w => w.wk <= CURRENT_WEEK);
  const projectedThruNow = actualWeeks.reduce((s, w) => s + w.projections, 0);
  const actualThruNow = actualWeeks.reduce((s, w) => s + w.actual, 0);
  const overUnder = actualThruNow - projectedThruNow;
  const pctOfAnnual = (actualThruNow / TOTAL_PROJECTED) * 100;

  const monthlyData = useMemo(() => {
    return MONTH_ORDER.map(m => {
      const meta = MONTHS_META.find(mm => mm.month === m);
      const wks = WEEKS.filter(w => w.month === m);
      const weeklyProjSum = wks.reduce((s, w) => s + w.projections, 0);
      const weeklyActSum = wks.reduce((s, w) => s + w.actual, 0);
      const hasActual = wks.some(w => w.wk <= CURRENT_WEEK);
      const isComplete = wks.every(w => w.wk <= CURRENT_WEEK);
      const isCurrent = wks.some(w => w.wk === CURRENT_WEEK);
      return { ...meta, weeklyProjSum, weeklyActSum, hasActual, isComplete, isCurrent, weeks: wks };
    });
  }, []);

  const detailWeeks = selectedMonth
    ? WEEKS.filter(w => w.month === selectedMonth)
    : WEEKS;

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      background: "linear-gradient(165deg, #0f1a0f 0%, #1a2a1a 30%, #0d1a0d 100%)",
      color: "#e8ede6",
      minHeight: "100vh",
      padding: "24px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ maxWidth: 960, margin: "0 auto", marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg, #a8d59b, #5a8f4e)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>🌻</div>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(168,213,155,0.6)", fontWeight: 600 }}>
              2026 Sales Scoreboard
            </div>
            <h1 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 26, fontWeight: 700, margin: 0,
              background: "linear-gradient(90deg, #e8ede6, #a8d59b)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              Sunny Meadows Flower Farms
            </h1>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 4 }}>
          Week {CURRENT_WEEK} of 52 · April 2026 · Data through Q1 actuals
        </div>
      </div>

      {/* Hero Stats */}
      <div style={{ maxWidth: 960, margin: "0 auto", marginBottom: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          {[
            { label: "YTD Actual", value: fmtFull(actualThruNow), sub: `of ${fmt(TOTAL_PROJECTED)} annual target`, accent: "#a8d59b" },
            { label: "Over Projection", value: (overUnder >= 0 ? "+" : "") + fmtFull(overUnder), sub: `vs. ${fmtFull(projectedThruNow)} projected`, accent: overUnder >= 0 ? "#a8d59b" : "#d59b9b" },
            { label: "% of Annual Goal", value: pctOfAnnual.toFixed(1) + "%", sub: `Week ${CURRENT_WEEK} of 52 (${((CURRENT_WEEK/52)*100).toFixed(0)}% through year)`, accent: "#d5c49b" },
            { label: "Adj. Projection (8%↑)", value: fmtFull(TOTAL_ADJ), sub: `+${fmt(TOTAL_ADJ - TOTAL_PROJECTED)} over base`, accent: "rgba(255,255,255,0.5)" },
          ].map((card, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 12,
              padding: "16px 18px",
            }}>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5, color: "rgba(255,255,255,0.35)", marginBottom: 6, fontWeight: 600 }}>{card.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: card.accent, fontFamily: "'DM Sans', sans-serif" }}>{card.value}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 4 }}>{card.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Spark Chart */}
      <div style={{ maxWidth: 960, margin: "0 auto", marginBottom: 28 }}>
        <div style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 12, padding: "16px 18px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.5)" }}>Weekly Sales · Projected vs Actual</div>
            <div style={{ display: "flex", gap: 16, fontSize: 10, color: "rgba(255,255,255,0.35)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 16, height: 2, background: "rgba(255,255,255,0.25)", display: "inline-block", borderTop: "1px dashed rgba(255,255,255,0.25)" }} />
                Projected
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 16, height: 2, background: "#a8d59b", display: "inline-block" }} />
                Actual
              </span>
            </div>
          </div>
          <SparkChart data={WEEKS} currentWeek={CURRENT_WEEK} />
        </div>
      </div>

      {/* View Tabs */}
      <div style={{ maxWidth: 960, margin: "0 auto", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 4 }}>
          {[
            { key: "overview", label: "Monthly Overview" },
            { key: "weekly", label: "Weekly Detail" },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => { setView(tab.key); setSelectedMonth(null); }}
              style={{
                padding: "8px 16px",
                fontSize: 12,
                fontWeight: 600,
                border: "1px solid",
                borderColor: view === tab.key ? "rgba(168,213,155,0.3)" : "rgba(255,255,255,0.06)",
                background: view === tab.key ? "rgba(168,213,155,0.08)" : "transparent",
                color: view === tab.key ? "#a8d59b" : "rgba(255,255,255,0.4)",
                borderRadius: 8,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >{tab.label}</button>
          ))}
        </div>
      </div>

      {/* Monthly Overview */}
      {view === "overview" && (
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
            {monthlyData.map((m, i) => {
              const diff = m.weeklyActSum - m.weeklyProjSum;
              const isFuture = !m.hasActual;
              const maxBar = Math.max(m.weeklyProjSum, m.weeklyActSum, m.project);
              return (
                <div
                  key={i}
                  onClick={() => { setSelectedMonth(m.month); setView("weekly"); }}
                  style={{
                    background: m.isCurrent ? "rgba(168,213,155,0.05)" : "rgba(255,255,255,0.02)",
                    border: `1px solid ${m.isCurrent ? "rgba(168,213,155,0.15)" : "rgba(255,255,255,0.05)"}`,
                    borderRadius: 12,
                    padding: "16px 18px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    opacity: isFuture ? 0.45 : 1,
                    position: "relative",
                  }}
                >
                  {m.isCurrent && (
                    <div style={{
                      position: "absolute", top: 10, right: 12,
                      fontSize: 9, fontWeight: 700, letterSpacing: 1,
                      color: "#a8d59b", textTransform: "uppercase",
                      background: "rgba(168,213,155,0.1)",
                      padding: "2px 8px", borderRadius: 4,
                    }}>Current</div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700 }}>{m.month}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>{m.weeks.length} weeks</div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: "rgba(255,255,255,0.3)", marginBottom: 2 }}>Projected</div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{fmt(m.weeklyProjSum)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: "rgba(255,255,255,0.3)", marginBottom: 2 }}>Actual</div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: isFuture ? "rgba(255,255,255,0.4)" : "#a8d59b" }}>{fmt(m.weeklyActSum)}</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)" }}>Projected</span>
                      <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)" }}>{fmt(m.weeklyProjSum)}</span>
                    </div>
                    <MiniBar value={m.weeklyProjSum} max={maxBar} color="rgba(255,255,255,0.15)" />
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)" }}>Actual</span>
                      <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)" }}>{fmt(m.weeklyActSum)}</span>
                    </div>
                    <MiniBar value={m.weeklyActSum} max={maxBar} color={diff >= 0 ? "#a8d59b" : "#d59b9b"} />
                  </div>

                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 8,
                  }}>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>Variance</span>
                    <span style={{
                      fontSize: 13, fontWeight: 700,
                      color: diff > 0 ? "#a8d59b" : diff < 0 ? "#d59b9b" : "rgba(255,255,255,0.4)",
                    }}>
                      {diff > 0 ? "+" : ""}{fmt(diff)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly Detail */}
      {view === "weekly" && (
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          {selectedMonth && (
            <div style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={() => setSelectedMonth(null)} style={{
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.5)", borderRadius: 6, padding: "4px 10px", fontSize: 11,
                cursor: "pointer",
              }}>← All Weeks</button>
              <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.5)" }}>Showing: {selectedMonth}</span>
            </div>
          )}
          {/* Month filter pills */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 12 }}>
            <button
              onClick={() => setSelectedMonth(null)}
              style={{
                padding: "4px 10px", fontSize: 10, fontWeight: 600,
                border: `1px solid ${!selectedMonth ? "rgba(168,213,155,0.3)" : "rgba(255,255,255,0.06)"}`,
                background: !selectedMonth ? "rgba(168,213,155,0.08)" : "transparent",
                color: !selectedMonth ? "#a8d59b" : "rgba(255,255,255,0.35)",
                borderRadius: 6, cursor: "pointer",
              }}
            >All</button>
            {MONTH_ORDER.map(m => (
              <button
                key={m}
                onClick={() => setSelectedMonth(m)}
                style={{
                  padding: "4px 10px", fontSize: 10, fontWeight: 600,
                  border: `1px solid ${selectedMonth === m ? "rgba(168,213,155,0.3)" : "rgba(255,255,255,0.06)"}`,
                  background: selectedMonth === m ? "rgba(168,213,155,0.08)" : "transparent",
                  color: selectedMonth === m ? "#a8d59b" : "rgba(255,255,255,0.35)",
                  borderRadius: 6, cursor: "pointer",
                }}
              >{m}</button>
            ))}
          </div>

          <div style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 12,
            overflow: "hidden",
          }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["Wk", "Month", "Projected", "Adj (8%)", "Actual", "Over/Under", "YTD Over", "YTD Total"].map((h, i) => (
                      <th key={i} style={{
                        padding: "10px 12px",
                        textAlign: i >= 2 ? "right" : "left",
                        fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2,
                        color: "rgba(255,255,255,0.3)",
                        whiteSpace: "nowrap",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detailWeeks.map((w, i) => {
                    const isCurrent = w.wk === CURRENT_WEEK;
                    const isPast = w.wk < CURRENT_WEEK;
                    const isFuture = w.wk > CURRENT_WEEK;
                    return (
                      <tr
                        key={i}
                        style={{
                          borderBottom: "1px solid rgba(255,255,255,0.03)",
                          background: isCurrent ? "rgba(168,213,155,0.06)" : "transparent",
                          opacity: isFuture ? 0.4 : 1,
                        }}
                      >
                        <td style={{ padding: "8px 12px", fontWeight: isCurrent ? 700 : 500 }}>
                          {w.wk}
                          {w.note && <span style={{ fontSize: 9, color: "#d5c49b", marginLeft: 4 }}>{w.note}</span>}
                          {isCurrent && <span style={{ fontSize: 8, color: "#a8d59b", marginLeft: 4, fontWeight: 700 }}>◀</span>}
                        </td>
                        <td style={{ padding: "8px 12px", color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{w.month}</td>
                        <td style={{ padding: "8px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(w.projections)}</td>
                        <td style={{ padding: "8px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums", color: "rgba(255,255,255,0.4)" }}>{fmt(w.adj)}</td>
                        <td style={{ padding: "8px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 600, color: isPast || isCurrent ? "#a8d59b" : "rgba(255,255,255,0.4)" }}>{fmt(w.actual)}</td>
                        <td style={{
                          padding: "8px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 600,
                          color: w.overBudget > 0 ? "#a8d59b" : w.overBudget < 0 ? "#d59b9b" : "rgba(255,255,255,0.25)",
                        }}>
                          {w.overBudget > 0 ? "+" : ""}{fmt(w.overBudget)}
                        </td>
                        <td style={{
                          padding: "8px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums",
                          color: w.ytdOver > 0 ? "#a8d59b" : w.ytdOver < 0 ? "#d59b9b" : "rgba(255,255,255,0.25)",
                        }}>
                          {w.ytdOver > 0 ? "+" : ""}{fmt(w.ytdOver)}
                        </td>
                        <td style={{ padding: "8px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{fmt(w.ytdTotal)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ maxWidth: 960, margin: "32px auto 0", textAlign: "center" }}>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.15)" }}>
          Sunny Meadows Flower Farms · 2026 Sales Projections · Base projection increase: 7.09% YoY
        </div>
      </div>
    </div>
  );
}
