import { useState, useMemo } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const WEEKLY_DATA = [
  {wk:1,m:"Jan",proj:10000},{wk:2,m:"Jan",proj:50000},{wk:3,m:"Jan",proj:20000},{wk:4,m:"Jan",proj:15000},
  {wk:5,m:"Feb",proj:29000},{wk:6,m:"Feb",proj:27000},{wk:7,m:"Feb",proj:18000},{wk:8,m:"Feb",proj:18000},{wk:9,m:"Feb",proj:17000},
  {wk:10,m:"Mar",proj:12000},{wk:11,m:"Mar",proj:15000},{wk:12,m:"Mar",proj:38000},{wk:13,m:"Mar",proj:30000},
  {wk:14,m:"Apr",proj:40000},{wk:15,m:"Apr",proj:35000},{wk:16,m:"Apr",proj:45000},{wk:17,m:"Apr",proj:60000},
  {wk:18,m:"May",proj:55000},{wk:19,m:"May",proj:45000},{wk:20,m:"May",proj:53000},{wk:21,m:"May",proj:48000},{wk:22,m:"May",proj:65000},
  {wk:23,m:"Jun",proj:33000},{wk:24,m:"Jun",proj:40000},{wk:25,m:"Jun",proj:35000},{wk:26,m:"Jun",proj:33000},
  {wk:27,m:"Jul",proj:35000},{wk:28,m:"Jul",proj:40000},{wk:29,m:"Jul",proj:80000},{wk:30,m:"Jul",proj:37000},{wk:31,m:"Jul",proj:53000},
  {wk:32,m:"Aug",proj:58000},{wk:33,m:"Aug",proj:65000},{wk:34,m:"Aug",proj:73000},{wk:35,m:"Aug",proj:65000},
  {wk:36,m:"Sep",proj:80000},{wk:37,m:"Sep",proj:80000},{wk:38,m:"Sep",proj:70000},{wk:39,m:"Sep",proj:80000},
  {wk:40,m:"Oct",proj:65000},{wk:41,m:"Oct",proj:60000},{wk:42,m:"Oct",proj:67000},{wk:43,m:"Oct",proj:68000},
  {wk:44,m:"Nov",proj:57000},{wk:45,m:"Nov",proj:47000},{wk:46,m:"Nov",proj:60000},{wk:47,m:"Nov",proj:40000},{wk:48,m:"Nov",proj:95000},
  {wk:49,m:"Dec",proj:38000},{wk:50,m:"Dec",proj:34000},{wk:51,m:"Dec",proj:30000},{wk:52,m:"Dec",proj:20000},
];

const CURRENT_WEEK = 14;

// Assumptions — these are the dials the client can tune
const DEFAULT_ASSUMPTIONS = {
  avgOrderValue: 450,
  avgStemsPerBouquet: 12,
  avgBouquetsPerOrder: 8,
  wastePct: 0.12,
  stemsPerHarvestHour: 150,
  bouquetsPerProcessHour: 6,
};

const fmt = (n) => {
  if (n == null) return "—";
  const abs = Math.abs(n);
  if (abs >= 1000000) return (n<0?"-":"")+"$"+(abs/1000000).toFixed(2)+"M";
  if (abs >= 1000) return (n<0?"-":"")+"$"+(abs/1000).toFixed(1)+"K";
  return (n<0?"-":"")+"$"+abs.toFixed(0);
};

const fmtN = (n) => n == null ? "—" : Math.round(n).toLocaleString();

function StatusDot({ status }) {
  const colors = { green: "#a8d59b", yellow: "#d5c49b", red: "#d59b9b", grey: "rgba(255,255,255,0.2)" };
  return <span style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background: colors[status] || colors.grey, marginRight: 6 }} />;
}

function MetricRow({ label, target, unit, description, status, highlight }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 16px",
      background: highlight ? "rgba(168,213,155,0.04)" : "transparent",
      borderBottom: "1px solid rgba(255,255,255,0.03)",
    }}>
      <StatusDot status={status} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#e8ede6", marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", lineHeight: 1.4 }}>{description}</div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: highlight ? "#a8d59b" : "#e8ede6", fontVariantNumeric: "tabular-nums" }}>{target}</div>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: 0.5 }}>{unit}</div>
      </div>
    </div>
  );
}

function CrewCard({ crew, children, icon, color, isBottleneck }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: `1px solid ${isBottleneck ? color + "30" : "rgba(255,255,255,0.05)"}`,
      borderRadius: 14, overflow: "hidden", marginBottom: 16,
    }}>
      <div style={{
        padding: "16px 20px",
        background: isBottleneck ? color + "08" : "transparent",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: color + "18", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>{icon}</div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700 }}>{crew}</div>
          </div>
        </div>
        {isBottleneck && (
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
            color, background: color + "15", padding: "4px 10px", borderRadius: 5,
          }}>⚡ Primary Constraint</div>
        )}
      </div>
      {children}
    </div>
  );
}

export default function CrewTargets() {
  const [selectedWeek, setSelectedWeek] = useState(CURRENT_WEEK);
  const [assumptions, setAssumptions] = useState(DEFAULT_ASSUMPTIONS);
  const [showAssumptions, setShowAssumptions] = useState(false);

  const weekData = WEEKLY_DATA.find(w => w.wk === selectedWeek);
  const weekRevenue = weekData?.proj || 0;

  const targets = useMemo(() => {
    const { avgOrderValue, avgStemsPerBouquet, avgBouquetsPerOrder, wastePct, stemsPerHarvestHour, bouquetsPerProcessHour } = assumptions;
    const orders = Math.ceil(weekRevenue / avgOrderValue);
    const bouquets = orders * avgBouquetsPerOrder;
    const stemsNeeded = bouquets * avgStemsPerBouquet;
    const stemsWithWaste = Math.ceil(stemsNeeded / (1 - wastePct));
    const harvestHours = Math.ceil(stemsWithWaste / stemsPerHarvestHour);
    const processHours = Math.ceil(bouquets / bouquetsPerProcessHour);

    return { orders, bouquets, stemsNeeded, stemsWithWaste, harvestHours, processHours };
  }, [weekRevenue, assumptions]);

  const nearbyWeeks = WEEKLY_DATA.filter(w => Math.abs(w.wk - selectedWeek) <= 6);

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      background: "linear-gradient(165deg, #0f1a0f 0%, #1a2a1a 30%, #0d1a0d 100%)",
      color: "#e8ede6", minHeight: "100vh", padding: "24px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ maxWidth: 880, margin: "0 auto 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#a8d59b,#5a8f4e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎯</div>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(168,213,155,0.6)", fontWeight: 600 }}>Weekly Crew Targets</div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, margin: 0, background: "linear-gradient(90deg,#e8ede6,#a8d59b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Sunny Meadows Flower Farms
            </h1>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 4 }}>
          Targets derived from weekly sales projections · Barn crew is the primary constraint
        </div>
      </div>

      {/* Week Selector */}
      <div style={{ maxWidth: 880, margin: "0 auto 20px" }}>
        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 12, padding: "16px 20px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5, color: "rgba(255,255,255,0.35)", fontWeight: 600, marginBottom: 4 }}>Selected Week</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 28, fontWeight: 700, color: "#a8d59b" }}>Week {selectedWeek}</span>
                <span style={{ fontSize: 14, color: "rgba(255,255,255,0.4)" }}>{weekData?.m}</span>
                {selectedWeek === CURRENT_WEEK && <span style={{ fontSize: 9, fontWeight: 700, color: "#a8d59b", background: "rgba(168,213,155,0.1)", padding: "2px 8px", borderRadius: 4, textTransform: "uppercase", letterSpacing: 1 }}>This Week</span>}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5, color: "rgba(255,255,255,0.35)", fontWeight: 600, marginBottom: 4 }}>Revenue Target</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{fmt(weekRevenue)}</div>
            </div>
          </div>

          <input
            type="range" min={1} max={52} step={1} value={selectedWeek}
            onChange={e => setSelectedWeek(parseInt(e.target.value))}
            style={{
              width: "100%", height: 6, borderRadius: 3, appearance: "none", cursor: "pointer", outline: "none",
              background: `linear-gradient(to right, #5a8f4e ${((selectedWeek-1)/51)*100}%, rgba(255,255,255,0.08) ${((selectedWeek-1)/51)*100}%)`,
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "rgba(255,255,255,0.2)", marginTop: 4 }}>
            <span>Wk 1 · Jan</span><span>Wk 26 · Jun</span><span>Wk 52 · Dec</span>
          </div>

          {/* Mini revenue context */}
          <div style={{ display: "flex", alignItems: "end", gap: 2, height: 40, marginTop: 12 }}>
            {nearbyWeeks.map((w, i) => {
              const maxP = Math.max(...nearbyWeeks.map(x => x.proj));
              const h = Math.max(4, (w.proj / maxP) * 36);
              const isSel = w.wk === selectedWeek;
              return (
                <div key={i} onClick={() => setSelectedWeek(w.wk)} style={{
                  flex: 1, height: h, borderRadius: 2, cursor: "pointer", transition: "all 0.2s",
                  background: isSel ? "#a8d59b" : "rgba(255,255,255,0.08)",
                }} title={`Wk ${w.wk}: ${fmt(w.proj)}`} />
              );
            })}
          </div>
        </div>
      </div>

      {/* Assumptions Toggle */}
      <div style={{ maxWidth: 880, margin: "0 auto 16px" }}>
        <button onClick={() => setShowAssumptions(!showAssumptions)} style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 8, padding: "8px 14px", fontSize: 11, fontWeight: 600,
          color: "rgba(255,255,255,0.4)", cursor: "pointer", transition: "all 0.2s",
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <span style={{ transform: showAssumptions ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.2s", display: "inline-block" }}>▸</span>
          Tune Assumptions
          <span style={{ fontSize: 9, color: "rgba(255,255,255,0.25)" }}>— adjust these as you learn the real numbers</span>
        </button>

        {showAssumptions && (
          <div style={{
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 12, padding: "16px 20px", marginTop: 8,
          }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
              {[
                { key: "avgOrderValue", label: "Avg Order Value", unit: "$", min: 100, max: 1500, step: 25 },
                { key: "avgStemsPerBouquet", label: "Stems per Bouquet", unit: "stems", min: 5, max: 30, step: 1 },
                { key: "avgBouquetsPerOrder", label: "Bouquets per Order", unit: "bouquets", min: 1, max: 25, step: 1 },
                { key: "wastePct", label: "Waste / Shrink Rate", unit: "%", min: 0.03, max: 0.25, step: 0.01, isPct: true },
                { key: "stemsPerHarvestHour", label: "Stems per Harvest Hour", unit: "stems/hr", min: 50, max: 400, step: 10 },
                { key: "bouquetsPerProcessHour", label: "Bouquets per Process Hour", unit: "bouquets/hr", min: 2, max: 15, step: 1 },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>{field.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#a8d59b" }}>
                      {field.isPct ? (assumptions[field.key] * 100).toFixed(0) + "%" :
                       field.unit === "$" ? "$" + assumptions[field.key] :
                       assumptions[field.key]}
                    </span>
                  </div>
                  <input
                    type="range" min={field.min} max={field.max} step={field.step}
                    value={assumptions[field.key]}
                    onChange={e => setAssumptions(prev => ({ ...prev, [field.key]: parseFloat(e.target.value) }))}
                    style={{
                      width: "100%", height: 4, borderRadius: 2, appearance: "none", cursor: "pointer", outline: "none",
                      background: `linear-gradient(to right, #5a8f4e ${((assumptions[field.key]-field.min)/(field.max-field.min))*100}%, rgba(255,255,255,0.08) ${((assumptions[field.key]-field.min)/(field.max-field.min))*100}%)`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, padding: "8px 12px", background: "rgba(168,213,155,0.04)", borderRadius: 6, fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.5 }}>
              These are starting estimates. As crews begin tracking, replace these with real numbers — the targets will automatically recalculate.
            </div>
          </div>
        )}
      </div>

      {/* Flow Diagram */}
      <div style={{ maxWidth: 880, margin: "0 auto 20px" }}>
        <div style={{
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 12, padding: "16px 20px",
        }}>
          <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1.5, color: "rgba(255,255,255,0.3)", marginBottom: 12 }}>
            How Week {selectedWeek}'s {fmt(weekRevenue)} target flows to each crew
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 0, flexWrap: "wrap", justifyContent: "center" }}>
            {[
              { label: "Revenue Target", value: fmt(weekRevenue), color: "#e8ede6", sub: "weekly goal" },
              null,
              { label: "Orders Needed", value: fmtN(targets.orders), color: "#d59bb8", sub: `@ ${fmt(assumptions.avgOrderValue)} avg` },
              null,
              { label: "Bouquets to Make", value: fmtN(targets.bouquets), color: "#d5c49b", sub: `${assumptions.avgBouquetsPerOrder}/order` },
              null,
              { label: "Stems to Harvest", value: fmtN(targets.stemsWithWaste), color: "#a8d59b", sub: `incl. ${(assumptions.wastePct*100).toFixed(0)}% waste` },
            ].map((item, i) => item === null ? (
              <div key={i} style={{ fontSize: 16, color: "rgba(255,255,255,0.15)", padding: "0 8px" }}>→</div>
            ) : (
              <div key={i} style={{
                background: item.color + "08", border: `1px solid ${item.color}20`,
                borderRadius: 10, padding: "10px 14px", textAlign: "center", minWidth: 110,
              }}>
                <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: 1, color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{item.value}</div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Crew Cards */}
      <div style={{ maxWidth: 880, margin: "0 auto" }}>

        {/* BARN CREW */}
        <CrewCard crew="Barn Crew" icon="🏚️" color="#d5c49b" isBottleneck={true}>
          <div style={{ padding: "4px 0" }}>
            <MetricRow
              label="Bouquets Produced"
              target={fmtN(targets.bouquets)}
              unit="this week"
              description={`${fmtN(targets.orders)} orders × ${assumptions.avgBouquetsPerOrder} bouquets per order. This is THE number that determines whether you hit revenue.`}
              status="yellow"
              highlight={true}
            />
            <MetricRow
              label="Orders Fulfilled & Shipped"
              target={fmtN(targets.orders)}
              unit="orders out"
              description="Every order that ships is revenue realized. Track daily — are you on pace by Wednesday?"
              status="grey"
            />
            <MetricRow
              label="Fulfillment Rate"
              target="100%"
              unit="target"
              description="Orders completed vs. orders received. Below 95% means the office is outpacing your capacity."
              status="grey"
            />
            <MetricRow
              label="Waste / Shrink"
              target={`< ${(assumptions.wastePct * 100).toFixed(0)}%`}
              unit="of stems in"
              description="Stems that come in from the field but don't make it into a sellable product. Lower is better."
              status="grey"
            />
          </div>
          <div style={{ padding: "10px 16px", background: "rgba(213,196,155,0.04)", fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
            <strong style={{ color: "#d5c49b" }}>Why this crew's targets matter most:</strong> The barn is the bottleneck. When the barn falls behind, orders stack up, product quality drops from aging stems, and revenue stalls even if the farm is harvesting plenty. Bouquets produced per week is the single number that most directly predicts whether you hit the revenue target.
          </div>
        </CrewCard>

        {/* FARM CREW */}
        <CrewCard crew="Farm Crew" icon="🌱" color="#a8d59b" isBottleneck={false}>
          <div style={{ padding: "4px 0" }}>
            <MetricRow
              label="Stems Harvested"
              target={fmtN(targets.stemsWithWaste)}
              unit="this week"
              description={`Enough to produce ${fmtN(targets.bouquets)} bouquets plus ${(assumptions.wastePct*100).toFixed(0)}% buffer for waste. Over-harvesting without barn capacity just creates waste.`}
              status="grey"
              highlight={true}
            />
            <MetricRow
              label="Harvest Hours Required"
              target={fmtN(targets.harvestHours)}
              unit="crew hours"
              description={`At ~${assumptions.stemsPerHarvestHour} stems/hour. Use this to plan field labor for the week.`}
              status="grey"
            />
            <MetricRow
              label="Varieties Available"
              target="Track count"
              unit="this week"
              description="Simple count of varieties currently harvestable. More variety = higher order values and better bouquets."
              status="grey"
            />
          </div>
          <div style={{ padding: "10px 16px", background: "rgba(168,213,155,0.03)", fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
            <strong style={{ color: "#a8d59b" }}>Key principle:</strong> Farm crew output should match barn capacity, not exceed it. Harvesting more than the barn can process in a week means stems sitting in coolers losing quality. Coordinate Monday mornings — barn tells farm what they need, farm harvests to that number.
          </div>
        </CrewCard>

        {/* OFFICE CREW */}
        <CrewCard crew="Office Crew" icon="📋" color="#d59bb8" isBottleneck={false}>
          <div style={{ padding: "4px 0" }}>
            <MetricRow
              label="Revenue vs. Projection"
              target={fmt(weekRevenue)}
              unit="this week"
              description="Already on the sales scoreboard. This is the office crew's north star — are orders adding up to the weekly target?"
              status="grey"
              highlight={true}
            />
            <MetricRow
              label="Orders Booked"
              target={fmtN(targets.orders)}
              unit="this week"
              description={`At ${fmt(assumptions.avgOrderValue)} average order value. If average order value is lower, you need more orders. Track this to catch shortfalls early in the week.`}
              status="grey"
            />
            <MetricRow
              label="Open Customer Issues"
              target="< 5"
              unit="end of week"
              description="Unresolved complaints, late deliveries, quality issues. Keep this low — one bad experience with a grocery buyer has outsized impact."
              status="grey"
            />
            <MetricRow
              label="New Accounts / Reactivations"
              target="Track count"
              unit="monthly"
              description="Not a weekly target — track monthly. Even 1-2 new wholesale accounts per quarter drives meaningful growth."
              status="grey"
            />
          </div>
          <div style={{ padding: "10px 16px", background: "rgba(213,155,184,0.03)", fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
            <strong style={{ color: "#d59bb8" }}>Capacity awareness:</strong> Office crew should know barn throughput each week. If barn can produce {fmtN(targets.bouquets)} bouquets, don't book orders requiring {fmtN(Math.round(targets.bouquets * 1.3))}. Overselling creates the worst kind of problem — a customer you have to disappoint.
          </div>
        </CrewCard>
      </div>

      {/* Weekly Standup Guide */}
      <div style={{ maxWidth: 880, margin: "20px auto 0" }}>
        <div style={{
          background: "rgba(168,213,155,0.04)", border: "1px solid rgba(168,213,155,0.1)",
          borderRadius: 14, padding: "20px 24px",
        }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: "#a8d59b", marginBottom: 14 }}>
            Putting It Into Practice
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#e8ede6", marginBottom: 4 }}>Monday Morning Sync (15 min)</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>
                All three leads look at the week's revenue target together. Barn lead confirms processing capacity. Farm lead confirms harvest plan to match. Office lead confirms order pipeline. Everyone leaves knowing the same number.
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#e8ede6", marginBottom: 4 }}>Wednesday Check-In (5 min)</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>
                Quick pulse — are we on pace? Barn: how many bouquets are done vs. target? Office: orders booked so far? If you're behind by Wednesday, you can still adjust. By Friday it's too late.
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#e8ede6", marginBottom: 4 }}>Friday Close-Out (10 min)</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>
                Record the week's actual numbers. Did we hit target? If not, which crew was the constraint? Update the scoreboard. Over time, these numbers replace the assumptions above with real data.
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(0,0,0,0.15)", borderRadius: 8, fontSize: 11, color: "rgba(255,255,255,0.35)", lineHeight: 1.6 }}>
            <strong style={{ color: "rgba(255,255,255,0.5)" }}>Start here, refine later:</strong> The assumptions above (avg order value, stems per bouquet, etc.) are starting estimates. After 4 weeks of tracking, replace them with real numbers. The targets will automatically adjust. Don't let "we don't have perfect data" stop you from starting — directionally right beats precisely nothing.
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 880, margin: "32px auto 0", textAlign: "center" }}>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.15)" }}>
          Sunny Meadows Flower Farms · 2026 Crew Targets · Derived from weekly sales projections · Tune assumptions as real data comes in
        </div>
      </div>
    </div>
  );
}
