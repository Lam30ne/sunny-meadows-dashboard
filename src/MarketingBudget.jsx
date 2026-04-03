import { useState, useMemo } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const WEEKLY_PROJECTIONS = [
  { wk:1,m:"Jan",proj:10000},{wk:2,m:"Jan",proj:50000},{wk:3,m:"Jan",proj:20000},{wk:4,m:"Jan",proj:15000},
  { wk:5,m:"Feb",proj:29000},{wk:6,m:"Feb",proj:27000},{wk:7,m:"Feb",proj:18000},{wk:8,m:"Feb",proj:18000},{wk:9,m:"Feb",proj:17000},
  { wk:10,m:"Mar",proj:12000},{wk:11,m:"Mar",proj:15000},{wk:12,m:"Mar",proj:38000},{wk:13,m:"Mar",proj:30000},
  { wk:14,m:"Apr",proj:40000},{wk:15,m:"Apr",proj:35000},{wk:16,m:"Apr",proj:45000},{wk:17,m:"Apr",proj:60000},
  { wk:18,m:"May",proj:55000},{wk:19,m:"May",proj:45000},{wk:20,m:"May",proj:53000},{wk:21,m:"May",proj:48000},{wk:22,m:"May",proj:65000},
  { wk:23,m:"Jun",proj:33000},{wk:24,m:"Jun",proj:40000},{wk:25,m:"Jun",proj:35000},{wk:26,m:"Jun",proj:33000},
  { wk:27,m:"Jul",proj:35000},{wk:28,m:"Jul",proj:40000},{wk:29,m:"Jul",proj:80000},{wk:30,m:"Jul",proj:37000},{wk:31,m:"Jul",proj:53000},
  { wk:32,m:"Aug",proj:58000},{wk:33,m:"Aug",proj:65000},{wk:34,m:"Aug",proj:73000},{wk:35,m:"Aug",proj:65000},
  { wk:36,m:"Sep",proj:80000},{wk:37,m:"Sep",proj:80000},{wk:38,m:"Sep",proj:70000},{wk:39,m:"Sep",proj:80000},
  { wk:40,m:"Oct",proj:65000},{wk:41,m:"Oct",proj:60000},{wk:42,m:"Oct",proj:67000},{wk:43,m:"Oct",proj:68000},
  { wk:44,m:"Nov",proj:57000},{wk:45,m:"Nov",proj:47000},{wk:46,m:"Nov",proj:60000},{wk:47,m:"Nov",proj:40000},{wk:48,m:"Nov",proj:95000},
  { wk:49,m:"Dec",proj:38000},{wk:50,m:"Dec",proj:34000},{wk:51,m:"Dec",proj:30000},{wk:52,m:"Dec",proj:20000},
];

const ANNUAL_REV = 2383000;

const CHANNELS = [
  {
    id: "grocery",
    name: "Grocery Retail",
    detail: "Giant Eagle, Whole Foods",
    color: "#a8d59b",
    revShare: 0.40,
    budgetShare: 0.28,
    activities: [
      { name: "Brand photography & content", pct: 0.30 },
      { name: "Social media (organic + boosted)", pct: 0.25 },
      { name: "In-store POS & collateral", pct: 0.20 },
      { name: "Packaging refresh / seasonal", pct: 0.15 },
      { name: "PR & local media", pct: 0.10 },
    ],
    seasonalWeights: [0.5,0.6,0.7,0.9,1.2,0.8,0.7,1.0,1.1,1.2,1.4,0.8],
    notes: "Spend follows retail peaks. Pre-load before Mother's Day, fall holidays, and Thanksgiving/Christmas. Brand photography 2x/year (spring + fall).",
  },
  {
    id: "florist",
    name: "Wholesale Florists",
    detail: "Large accounts, B2B relationships",
    color: "#d5c49b",
    revShare: 0.35,
    budgetShare: 0.15,
    activities: [
      { name: "Seasonal lookbook / catalog", pct: 0.35 },
      { name: "Trade shows & events", pct: 0.25 },
      { name: "Account relationship touches", pct: 0.20 },
      { name: "B2B email campaigns", pct: 0.20 },
    ],
    seasonalWeights: [0.6,0.8,1.0,1.0,0.8,0.7,0.6,0.9,1.2,1.3,1.2,0.8],
    notes: "Lowest marketing cost channel. Lookbooks before wedding season (Mar) and fall (Aug). Trade presence 1-2x/year. Relationship-driven — marketing supports sales, doesn't replace it.",
  },
  {
    id: "online_b2b",
    name: "Online Florist Portal",
    detail: "Self-service ordering for florists",
    color: "#9bb8d5",
    revShare: 0.10,
    budgetShare: 0.15,
    activities: [
      { name: "Email — availability & new varieties", pct: 0.30 },
      { name: "Product photography", pct: 0.30 },
      { name: "Website / UX maintenance", pct: 0.25 },
      { name: "SEO & content", pct: 0.15 },
    ],
    seasonalWeights: [0.7,0.8,1.0,1.1,1.0,0.9,0.8,1.0,1.2,1.1,1.0,0.7],
    notes: "Steady low spend. Product photography aligns with harvest cycles. Email is the primary driver — availability updates convert directly to orders.",
  },
  {
    id: "dtc",
    name: "Direct to Consumer",
    detail: "Online bouquets + winter tuber sales",
    color: "#d59bb8",
    revShare: 0.15,
    budgetShare: 0.42,
    activities: [
      { name: "Paid social (Meta, Pinterest)", pct: 0.30 },
      { name: "Email marketing & flows", pct: 0.25 },
      { name: "Content creation (social/blog)", pct: 0.20 },
      { name: "SEO & website optimization", pct: 0.15 },
      { name: "Tuber season campaigns (Nov-Feb)", pct: 0.10 },
    ],
    seasonalWeights: [1.3,1.5,0.8,1.0,1.4,0.7,0.6,0.7,0.8,0.9,1.3,1.5],
    notes: "Highest variable spend channel. Heavy push for Valentine's (Feb), Mother's Day (May), and tuber pre-sales (Nov-Feb). Paid social is the primary acquisition lever. Email flows handle retention.",
  },
];

const fmt = (n) => {
  if (n == null) return "—";
  const abs = Math.abs(n);
  if (abs >= 1000000) return (n<0?"-":"")+"$"+(abs/1000000).toFixed(2)+"M";
  if (abs >= 1000) return (n<0?"-":"")+"$"+(abs/1000).toFixed(1)+"K";
  return (n<0?"-":"")+"$"+abs.toFixed(0);
};

const fmtFull = (n) => (n<0?"-":"")+"$"+Math.abs(n).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:0});

const fmtPct = (n) => (n*100).toFixed(1)+"%";

function Bar({ value, max, color, height=8 }) {
  const pct = Math.min(Math.max((value/max)*100,0),100);
  return (
    <div style={{width:"100%",height,borderRadius:height/2,background:"rgba(255,255,255,0.06)"}}>
      <div style={{width:`${pct}%`,height:"100%",borderRadius:height/2,background:color,transition:"width 0.5s ease"}}/>
    </div>
  );
}

export default function MarketingBudget() {
  const [budgetPct, setBudgetPct] = useState(4.5);
  const [activeChannel, setActiveChannel] = useState(null);
  const [view, setView] = useState("channels");

  const totalBudget = ANNUAL_REV * (budgetPct / 100);

  const monthlyRevenue = useMemo(() => {
    return MONTHS.map(m => {
      const wks = WEEKLY_PROJECTIONS.filter(w => w.m === m);
      return { month: m, revenue: wks.reduce((s,w) => s + w.proj, 0) };
    });
  }, []);

  const channelBudgets = useMemo(() => {
    return CHANNELS.map(ch => {
      const annualBudget = totalBudget * ch.budgetShare;
      const weightSum = ch.seasonalWeights.reduce((s,w) => s+w, 0);
      const monthly = MONTHS.map((m, i) => {
        const weight = ch.seasonalWeights[i];
        const spend = annualBudget * (weight / weightSum);
        return { month: m, spend, weight };
      });
      return { ...ch, annualBudget, monthly };
    });
  }, [totalBudget]);

  const monthlyTotals = useMemo(() => {
    return MONTHS.map((m, i) => {
      const totalSpend = channelBudgets.reduce((s, ch) => s + ch.monthly[i].spend, 0);
      const rev = monthlyRevenue[i].revenue;
      return { month: m, spend: totalSpend, revenue: rev, pctOfRev: totalSpend / rev };
    });
  }, [channelBudgets, monthlyRevenue]);

  const maxMonthlySpend = Math.max(...monthlyTotals.map(m => m.spend));
  const maxMonthlyRev = Math.max(...monthlyRevenue.map(m => m.revenue));

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      background: "linear-gradient(165deg, #0f1a0f 0%, #1a2a1a 30%, #0d1a0d 100%)",
      color: "#e8ede6", minHeight: "100vh", padding: "24px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ maxWidth: 960, margin: "0 auto 28px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:6 }}>
          <div style={{ width:36,height:36,borderRadius:"50%",background:"linear-gradient(135deg,#a8d59b,#5a8f4e)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>📊</div>
          <div>
            <div style={{fontSize:11,letterSpacing:2,textTransform:"uppercase",color:"rgba(168,213,155,0.6)",fontWeight:600}}>Marketing Budget Framework</div>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,margin:0,background:"linear-gradient(90deg,#e8ede6,#a8d59b)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
              Sunny Meadows Flower Farms
            </h1>
          </div>
        </div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.35)",marginTop:4}}>
          2026 · Based on {fmtFull(ANNUAL_REV)} projected revenue · Seasonal allocation model
        </div>
      </div>

      {/* Budget Slider */}
      <div style={{ maxWidth:960, margin:"0 auto 24px" }}>
        <div style={{
          background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)",
          borderRadius:12, padding:"20px 24px",
        }}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:16}}>
            <div>
              <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1.5,color:"rgba(255,255,255,0.35)",fontWeight:600,marginBottom:4}}>Total Annual Marketing Budget</div>
              <div style={{fontSize:32,fontWeight:700,color:"#a8d59b",fontFamily:"'DM Sans',sans-serif"}}>{fmtFull(Math.round(totalBudget))}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1.5,color:"rgba(255,255,255,0.35)",fontWeight:600,marginBottom:4}}>% of Revenue</div>
              <div style={{fontSize:32,fontWeight:700,color:"#e8ede6"}}>{budgetPct.toFixed(1)}%</div>
            </div>
          </div>
          <div style={{position:"relative",marginBottom:8}}>
            <input
              type="range" min="2" max="8" step="0.5" value={budgetPct}
              onChange={(e) => setBudgetPct(parseFloat(e.target.value))}
              style={{
                width:"100%",height:6,borderRadius:3,appearance:"none",
                background:`linear-gradient(to right, #5a8f4e ${((budgetPct-2)/6)*100}%, rgba(255,255,255,0.08) ${((budgetPct-2)/6)*100}%)`,
                cursor:"pointer",outline:"none",
              }}
            />
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"rgba(255,255,255,0.25)"}}>
            <span>2% · Conservative</span>
            <span>5% · Balanced</span>
            <span>8% · Growth</span>
          </div>
          <div style={{marginTop:14,padding:"10px 14px",background:"rgba(168,213,155,0.05)",borderRadius:8,border:"1px solid rgba(168,213,155,0.1)"}}>
            <div style={{fontSize:11,color:"rgba(255,255,255,0.5)",lineHeight:1.5}}>
              {budgetPct <= 3 ? "Conservative range — suits a business growing primarily through existing relationships. Covers essentials: brand photography, email, and seasonal POS materials. Limited paid acquisition." :
               budgetPct <= 5.5 ? "Balanced range — recommended for Sunny Meadows. Maintains brand presence at retail, supports wholesale relationships, and funds targeted DTC campaigns around key seasonal moments." :
               "Growth range — aggressive investment in new customer acquisition and brand building. Appropriate if planning to expand into new retail accounts or significantly grow the DTC channel."}
            </div>
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div style={{maxWidth:960,margin:"0 auto 16px"}}>
        <div style={{display:"flex",gap:4}}>
          {[{key:"channels",label:"By Channel"},{key:"calendar",label:"Monthly Calendar"},{key:"activities",label:"Activity Breakdown"}].map(tab=>(
            <button key={tab.key} onClick={()=>{setView(tab.key);setActiveChannel(null);}} style={{
              padding:"8px 16px",fontSize:12,fontWeight:600,
              border:`1px solid ${view===tab.key?"rgba(168,213,155,0.3)":"rgba(255,255,255,0.06)"}`,
              background:view===tab.key?"rgba(168,213,155,0.08)":"transparent",
              color:view===tab.key?"#a8d59b":"rgba(255,255,255,0.4)",
              borderRadius:8,cursor:"pointer",transition:"all 0.2s",
            }}>{tab.label}</button>
          ))}
        </div>
      </div>

      {/* Channel View */}
      {view === "channels" && (
        <div style={{maxWidth:960,margin:"0 auto"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
            {channelBudgets.map((ch,i) => (
              <div key={i} onClick={()=>setActiveChannel(activeChannel===ch.id?null:ch.id)} style={{
                background: activeChannel===ch.id ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                border:`1px solid ${activeChannel===ch.id ? ch.color+"40" : "rgba(255,255,255,0.05)"}`,
                borderRadius:12,padding:"18px 20px",cursor:"pointer",transition:"all 0.2s",
              }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <div>
                    <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:700,marginBottom:2}}>{ch.name}</div>
                    <div style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>{ch.detail}</div>
                  </div>
                  <div style={{
                    fontSize:10,fontWeight:700,color:ch.color,
                    background:ch.color+"15",padding:"3px 8px",borderRadius:4,
                  }}>{fmtPct(ch.budgetShare)}</div>
                </div>

                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
                  <div>
                    <div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:"rgba(255,255,255,0.3)",marginBottom:2}}>Annual Budget</div>
                    <div style={{fontSize:20,fontWeight:700,color:ch.color}}>{fmtFull(Math.round(ch.annualBudget))}</div>
                  </div>
                  <div>
                    <div style={{fontSize:9,textTransform:"uppercase",letterSpacing:1,color:"rgba(255,255,255,0.3)",marginBottom:2}}>Est. Revenue</div>
                    <div style={{fontSize:20,fontWeight:700}}>{fmt(ANNUAL_REV * ch.revShare)}</div>
                  </div>
                </div>

                <div style={{marginBottom:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:9,color:"rgba(255,255,255,0.3)"}}>Budget share</span>
                    <span style={{fontSize:9,color:"rgba(255,255,255,0.3)"}}>{fmtPct(ch.budgetShare)} of total</span>
                  </div>
                  <Bar value={ch.budgetShare} max={0.5} color={ch.color} />
                </div>
                <div style={{marginBottom:14}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:9,color:"rgba(255,255,255,0.3)"}}>Revenue share</span>
                    <span style={{fontSize:9,color:"rgba(255,255,255,0.3)"}}>{fmtPct(ch.revShare)} of total</span>
                  </div>
                  <Bar value={ch.revShare} max={0.5} color="rgba(255,255,255,0.2)" />
                </div>

                <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",lineHeight:1.5,borderTop:"1px solid rgba(255,255,255,0.04)",paddingTop:10}}>
                  {ch.notes}
                </div>

                {activeChannel === ch.id && (
                  <div style={{marginTop:14,borderTop:"1px solid rgba(255,255,255,0.06)",paddingTop:12}}>
                    <div style={{fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:1,color:"rgba(255,255,255,0.4)",marginBottom:10}}>Monthly Allocation</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:4}}>
                      {ch.monthly.map((mo,j)=>(
                        <div key={j} style={{textAlign:"center"}}>
                          <div style={{fontSize:8,color:"rgba(255,255,255,0.25)",marginBottom:4}}>{mo.month}</div>
                          <div style={{
                            height:Math.max(8, (mo.spend / Math.max(...ch.monthly.map(m=>m.spend))) * 40),
                            background:ch.color+"60",borderRadius:3,marginBottom:4,transition:"height 0.3s ease",
                          }}/>
                          <div style={{fontSize:9,fontWeight:600,color:ch.color}}>{fmt(mo.spend)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar View */}
      {view === "calendar" && (
        <div style={{maxWidth:960,margin:"0 auto"}}>
          <div style={{
            background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.06)",
            borderRadius:12,overflow:"hidden",
          }}>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead>
                  <tr style={{borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
                    {["Month","Revenue","Total Spend","% of Rev",
                      ...CHANNELS.map(c=>c.name.split(" ")[0])
                    ].map((h,i)=>(
                      <th key={i} style={{
                        padding:"10px 10px",textAlign:i>=1?"right":"left",
                        fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:1,
                        color:"rgba(255,255,255,0.3)",whiteSpace:"nowrap",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthlyTotals.map((mt,i)=>(
                    <tr key={i} style={{borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                      <td style={{padding:"10px",fontWeight:600}}>{mt.month}</td>
                      <td style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums",color:"rgba(255,255,255,0.5)"}}>{fmt(mt.revenue)}</td>
                      <td style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums",fontWeight:600,color:"#a8d59b"}}>{fmtFull(Math.round(mt.spend))}</td>
                      <td style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums",
                        color: mt.pctOfRev > 0.06 ? "#d5c49b" : "rgba(255,255,255,0.4)",
                      }}>{fmtPct(mt.pctOfRev)}</td>
                      {channelBudgets.map((ch,j)=>(
                        <td key={j} style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums",color:ch.color+"aa",fontSize:11}}>
                          {fmtFull(Math.round(ch.monthly[i].spend))}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr style={{borderTop:"2px solid rgba(255,255,255,0.08)",fontWeight:700}}>
                    <td style={{padding:"10px"}}>Total</td>
                    <td style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums"}}>{fmt(ANNUAL_REV)}</td>
                    <td style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums",color:"#a8d59b"}}>{fmtFull(Math.round(totalBudget))}</td>
                    <td style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums"}}>{fmtPct(totalBudget/ANNUAL_REV)}</td>
                    {channelBudgets.map((ch,j)=>(
                      <td key={j} style={{padding:"10px",textAlign:"right",fontVariantNumeric:"tabular-nums",color:ch.color}}>{fmtFull(Math.round(ch.annualBudget))}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Revenue vs Spend Visual */}
          <div style={{marginTop:16,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:12,padding:"18px 20px"}}>
            <div style={{fontSize:12,fontWeight:600,color:"rgba(255,255,255,0.5)",marginBottom:14}}>Revenue vs Marketing Spend by Month</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(12,1fr)",gap:6,alignItems:"end",height:120}}>
              {monthlyTotals.map((mt,i)=>{
                const revH = (mt.revenue/maxMonthlyRev)*100;
                const spendH = (mt.spend/maxMonthlyRev)*100;
                return (
                  <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                    <div style={{width:"100%",display:"flex",gap:2,alignItems:"end",height:100}}>
                      <div style={{flex:1,height:`${revH}%`,background:"rgba(255,255,255,0.08)",borderRadius:"3px 3px 0 0",transition:"height 0.3s"}}/>
                      <div style={{flex:1,height:`${spendH}%`,background:"#a8d59b50",borderRadius:"3px 3px 0 0",transition:"height 0.3s",minHeight:2}}/>
                    </div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,0.3)",marginTop:4}}>{mt.month}</div>
                  </div>
                );
              })}
            </div>
            <div style={{display:"flex",gap:16,justifyContent:"center",marginTop:10,fontSize:10,color:"rgba(255,255,255,0.3)"}}>
              <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,background:"rgba(255,255,255,0.08)",borderRadius:2,display:"inline-block"}}/>Revenue</span>
              <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,background:"#a8d59b50",borderRadius:2,display:"inline-block"}}/>Marketing Spend</span>
            </div>
          </div>
        </div>
      )}

      {/* Activities View */}
      {view === "activities" && (
        <div style={{maxWidth:960,margin:"0 auto"}}>
          <div style={{display:"grid",gap:16}}>
            {channelBudgets.map((ch,i)=>(
              <div key={i} style={{
                background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",
                borderRadius:12,padding:"18px 20px",
              }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                  <div>
                    <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:700}}>{ch.name}</div>
                    <div style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>{ch.detail}</div>
                  </div>
                  <div style={{fontSize:18,fontWeight:700,color:ch.color}}>{fmtFull(Math.round(ch.annualBudget))}</div>
                </div>
                <div style={{display:"grid",gap:8}}>
                  {ch.activities.map((act,j)=>{
                    const actBudget = ch.annualBudget * act.pct;
                    return (
                      <div key={j} style={{display:"flex",alignItems:"center",gap:12}}>
                        <div style={{flex:"0 0 200px",fontSize:12,color:"rgba(255,255,255,0.6)"}}>{act.name}</div>
                        <div style={{flex:1}}>
                          <Bar value={act.pct} max={0.35} color={ch.color} height={6} />
                        </div>
                        <div style={{flex:"0 0 70px",textAlign:"right",fontSize:12,fontWeight:600,fontVariantNumeric:"tabular-nums",color:ch.color}}>
                          {fmtFull(Math.round(actBudget))}
                        </div>
                        <div style={{flex:"0 0 40px",textAlign:"right",fontSize:10,color:"rgba(255,255,255,0.3)"}}>
                          {fmtPct(act.pct)}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{marginTop:12,padding:"8px 12px",background:"rgba(255,255,255,0.02)",borderRadius:6,fontSize:11,color:"rgba(255,255,255,0.35)",lineHeight:1.5}}>
                  💡 {ch.notes}
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div style={{marginTop:20,background:"rgba(168,213,155,0.04)",border:"1px solid rgba(168,213,155,0.1)",borderRadius:12,padding:"18px 20px"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#a8d59b",marginBottom:10}}>Budget Philosophy</div>
            <div style={{fontSize:12,color:"rgba(255,255,255,0.5)",lineHeight:1.7}}>
              This framework allocates <strong style={{color:"#e8ede6"}}>{fmtPct(budgetPct/100)}</strong> of projected revenue to marketing,
              weighted <strong style={{color:"#e8ede6"}}>42% toward DTC</strong> (highest cost-to-acquire channel) and
              just <strong style={{color:"#e8ede6"}}>15% toward wholesale florists</strong> (lowest cost, relationship-driven).
              Grocery gets <strong style={{color:"#e8ede6"}}>28%</strong> to maintain brand visibility at shelf.
              Monthly spend is seasonally weighted — heavier before Valentine's, Mother's Day, wedding season,
              and fall holidays — so marketing dollars arrive 2-4 weeks ahead of revenue peaks.
              Adjust the slider above to model different investment levels.
            </div>
          </div>
        </div>
      )}

      <div style={{maxWidth:960,margin:"32px auto 0",textAlign:"center"}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.15)"}}>
          Sunny Meadows Flower Farms · 2026 Marketing Budget Framework · Revenue shares are estimated — refine with actual channel data
        </div>
      </div>
    </div>
  );
}
