import { useState } from "react";
import ZohoCRM from "./ZohoCRM";
import Dialpad from "./Dialpad";
import Proposal from "./Proposal";
import RCMDashboard from "./RCMDashboard";

export default function App() {
  const [tab, setTab] = useState("zoho");

  const tabs = [
    { id: "zoho", label: "🏥 Patient CRM" },
    { id: "dialpad", label: "📞 Call Automation" },
    { id: "rcm", label: "⚕️ RCM Dashboard" },
    { id: "proposal", label: "📋 Proposal" },
  ];

  return (
    <div style={{ fontFamily: "sans-serif", minHeight: "100vh", background: "#060A12" }}>
      {/* Nav */}
      <div style={{
        background: "#0C1220",
        borderBottom: "1px solid #1E2D45",
        padding: "0 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 58,
        position: "sticky",
        top: 0,
        zIndex: 999,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: "linear-gradient(135deg, #00C7B7, #3B82F6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, boxShadow: "0 0 16px rgba(0,199,183,0.3)"
          }}>⚕️</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#F1F5F9", letterSpacing: "-0.3px" }}>MedFlow CRM</div>
            <div style={{ fontSize: 9, color: "#64748B", letterSpacing: "1px", textTransform: "uppercase" }}>General Medical Practice</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4 }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                background: tab === t.id ? "rgba(0,199,183,0.12)" : "transparent",
                color: tab === t.id ? "#00C7B7" : "#64748B",
                fontFamily: "inherit",
                fontSize: 12,
                fontWeight: 700,
                borderBottom: `2px solid ${tab === t.id ? "#00C7B7" : "transparent"}`,
                transition: "all 0.2s",
              }}
            >{t.label}</button>
          ))}
        </div>

        {/* Live badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 8, padding: "5px 12px" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10B981" }} />
          <span style={{ fontSize: 10, color: "#10B981", fontWeight: 700 }}>DEMO MODE</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ minHeight: "calc(100vh - 58px)" }}>
        {tab === "zoho" && <ZohoCRM />}
        {tab === "dialpad" && <Dialpad />}
        {tab === "rcm" && <RCMDashboard />}
        {tab === "proposal" && <Proposal />}
      </div>
    </div>
  );
}