import { useState } from "react";
import ZohoCRM from "./ZohoCRM";
import Dialpad from "./Dialpad";
import Proposal from "./Proposal";

export default function App() {
  const [tab, setTab] = useState("zoho");

  const tabs = [
    { id: "zoho", label: "🏥 Zoho CRM Demo" },
    { id: "dialpad", label: "📞 Dialpad Demo" },
    { id: "proposal", label: "📋 Proposal" },
  ];

  return (
    <div style={{ fontFamily: "sans-serif" }}>
      <div style={{ background: "#0f2340", padding: "12px 24px", display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: "#7dd3fc", fontWeight: 800, fontSize: 16, marginRight: 16 }}>⚡ CareFlow</span>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer",
            background: tab === t.id ? "#1B6CA8" : "rgba(255,255,255,0.08)",
            color: tab === t.id ? "#fff" : "#94a3b8",
            fontWeight: 700, fontSize: 12
          }}>{t.label}</button>
        ))}
      </div>
      {tab === "zoho" && <ZohoCRM />}
      {tab === "dialpad" && <Dialpad />}
      {tab === "proposal" && <Proposal />}
    </div>
  );
}