import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import Scoreboard from "./Scoreboard";
import MarketingBudget from "./MarketingBudget";
import CrewTargets from "./CrewTargets";

function Nav() {
  const location = useLocation();
  const links = [
    { to: "/", label: "Home" },
    { to: "/scoreboard", label: "Sales Scoreboard" },
    { to: "/marketing-budget", label: "Marketing Budget" },
    { to: "/crew-targets", label: "Crew Targets" },
  ];
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(15,26,15,0.92)", backdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      padding: "0 16px",
    }}>
      <div style={{
        maxWidth: 960, margin: "0 auto",
        display: "flex", gap: 0, overflowX: "auto",
      }}>
        {links.map(l => (
          <Link key={l.to} to={l.to} style={{
            padding: "12px 16px", fontSize: 12, fontWeight: 600,
            color: location.pathname === l.to ? "#a8d59b" : "rgba(255,255,255,0.4)",
            textDecoration: "none", whiteSpace: "nowrap",
            borderBottom: location.pathname === l.to ? "2px solid #a8d59b" : "2px solid transparent",
            transition: "all 0.2s",
          }}>{l.label}</Link>
        ))}
      </div>
    </nav>
  );
}

function Home() {
  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      background: "linear-gradient(165deg, #0f1a0f 0%, #1a2a1a 30%, #0d1a0d 100%)",
      color: "#e8ede6", minHeight: "100vh", padding: "60px 16px",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap" rel="stylesheet" />
      <div style={{ textAlign: "center", maxWidth: 600 }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%", margin: "0 auto 24px",
          background: "linear-gradient(135deg, #a8d59b, #5a8f4e)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32,
        }}>🌻</div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 800,
          margin: "0 0 8px", lineHeight: 1.2,
          background: "linear-gradient(90deg, #e8ede6, #a8d59b)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>Sunny Meadows<br/>Flower Farms</h1>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 40 }}>
          2026 Operations Dashboard
        </p>
        <div style={{ display: "grid", gap: 12, maxWidth: 400, margin: "0 auto" }}>
          {[
            { to: "/scoreboard", icon: "📊", title: "Sales Scoreboard", desc: "Weekly projections vs actuals · YTD tracking · Monthly breakdown" },
            { to: "/marketing-budget", icon: "📣", title: "Marketing Budget", desc: "Channel allocation · Seasonal spend calendar · Activity breakdown" },
            { to: "/crew-targets", icon: "🎯", title: "Crew Targets", desc: "Barn · Farm · Office · Weekly metrics tied to revenue goals" },
          ].map(card => (
            <Link key={card.to} to={card.to} style={{
              display: "flex", alignItems: "center", gap: 14,
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 12, padding: "16px 20px", textDecoration: "none", color: "#e8ede6",
              transition: "all 0.2s",
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                background: "rgba(168,213,155,0.08)", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22,
              }}>{card.icon}</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>{card.title}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", lineHeight: 1.4 }}>{card.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scoreboard" element={<Scoreboard />} />
        <Route path="/marketing-budget" element={<MarketingBudget />} />
        <Route path="/crew-targets" element={<CrewTargets />} />
      </Routes>
    </BrowserRouter>
  );
}
