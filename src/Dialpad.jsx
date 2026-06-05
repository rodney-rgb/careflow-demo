import { useState, useEffect, useRef } from "react";

// ── Simulated live data ───────────────────────────────────────────────────────
const DEMO_CONTACTS = [
  { id: 1, name: "Jordan M.", phone: "+15552104422", risk: "low", service: "Annual Physical", zohoId: "5000000111" },
  { id: 2, name: "Priya S.", phone: "+15553349021", risk: "low", service: "Cardiology Consult", zohoId: "5000000222" },
  { id: 3, name: "Marcus T.", phone: "+15558817734", risk: "high", service: "Urgent Care", zohoId: "5000000333" },
  { id: 4, name: "Diana F.", phone: "+15554451190", risk: "medium", service: "Chronic Disease Mgmt", zohoId: "5000000444" },
  { id: 5, name: "Unknown Caller", phone: "+15559876543", risk: null, service: null, zohoId: null },
];

const INITIAL_CALL_LOG = [
  { id: "c1", contactId: 1, type: "inbound", status: "completed", duration: "4m 32s", time: "10:14 AM", transcript: "Client discussed upcoming session. Confirmed Thursday appointment. Mood reported stable.", escalated: false, smsFollowUp: true, zohoLogged: true },
  { id: "c2", contactId: 3, type: "inbound", status: "missed", duration: null, time: "9:47 AM", transcript: null, escalated: true, smsFollowUp: true, zohoLogged: true },
  { id: "c3", contactId: 2, type: "outbound", status: "completed", duration: "2m 11s", time: "9:05 AM", transcript: "Confirmed group session for Friday. Client asked about parking.", escalated: false, smsFollowUp: false, zohoLogged: true },
  { id: "c4", contactId: 4, type: "inbound", status: "voicemail", duration: "0m 48s", time: "8:33 AM", transcript: "Patient left message about rescheduling Monday appointment.", escalated: false, smsFollowUp: true, zohoLogged: false },
];

const INITIAL_SMS_LOG = [
  { id: "s1", contactId: 1, direction: "outbound", text: "Hi Jordan, just confirming your Thursday session at 2pm. Reply YES to confirm.", time: "10:16 AM", status: "delivered", auto: true },
  { id: "s2", contactId: 1, direction: "inbound", text: "YES, I'll be there!", time: "10:19 AM", status: "received", auto: false },
  { id: "s3", contactId: 3, direction: "outbound", text: "Hi Marcus, we missed your call. A patient coordinator will follow up within the hour. This is urgent priority.", time: "9:48 AM", status: "delivered", auto: true },
  { id: "s4", contactId: 4, direction: "outbound", text: "Hi Diana, we got your voicemail about rescheduling. We'll call you back shortly to find a new time.", time: "8:35 AM", status: "delivered", auto: true },
];

const AUTOMATION_RULES = [
  { id: "r1", trigger: "Missed call (any)", action: "Send auto-SMS + create Zoho task + escalate if high-risk", active: true, icon: "📵", color: "#ef4444" },
  { id: "r2", trigger: "Call completed", action: "Log to Zoho CRM + attach AI transcript", active: true, icon: "✅", color: "#10b981" },
  { id: "r3", trigger: "Voicemail received", action: "Send callback SMS + create follow-up task in Zoho", active: true, icon: "📬", color: "#f59e0b" },
  { id: "r4", trigger: "New intake form submitted", action: "Send welcome SMS via Dialpad", active: true, icon: "🆕", color: "#6366f1" },
  { id: "r5", trigger: "High-priority patient calls", action: "Priority route to senior physician", active: true, icon: "⚠️", color: "#ef4444" },
  { id: "r6", trigger: "No contact for 3 days", action: "Auto-schedule outbound call + SMS reminder", active: false, icon: "⏰", color: "#94a3b8" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const RISK_COLORS = { low: "#10b981", medium: "#f59e0b", high: "#ef4444", null: "#94a3b8" };

function getContact(id) { return DEMO_CONTACTS.find(c => c.id === id); }

function Avatar({ name, size = 34, risk }) {
  const initials = name?.split(" ").map(w => w[0]).join("").slice(0, 2) || "?";
  const bg = risk ? RISK_COLORS[risk] + "30" : "#e2e8f0";
  const color = risk ? RISK_COLORS[risk] : "#64748b";
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 800, flexShrink: 0, border: `2px solid ${color}40`, fontFamily: "'Sora', sans-serif" }}>
      {initials}
    </div>
  );
}

function StatusBadge({ status }) {
  const map = { completed: ["#10b981", "✓ Completed"], missed: ["#ef4444", "✗ Missed"], voicemail: ["#f59e0b", "📬 Voicemail"], delivered: ["#10b981", "Delivered"], received: ["#6366f1", "Received"], pending: ["#94a3b8", "Pending"] };
  const [color, label] = map[status] || ["#94a3b8", status];
  return <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: color + "20", color, border: `1px solid ${color}40`, letterSpacing: "0.5px", textTransform: "uppercase", whiteSpace: "nowrap" }}>{label}</span>;
}

function LiveIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", width: 8, height: 8 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#10b981", animation: "ping 1.5s cubic-bezier(0,0,0.2,1) infinite" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#10b981" }} />
      </div>
      <span style={{ fontSize: 10, fontWeight: 700, color: "#10b981", letterSpacing: "0.5px" }}>LIVE DEMO</span>
    </div>
  );
}

function SimulatedCallToast({ event, onDismiss }) {
  if (!event) return null;
  const contact = getContact(event.contactId);
  const isMissed = event.type === "missed";
  const isInbound = event.type === "inbound";

  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 9999, width: 320,
      background: "#0f172a", borderRadius: 16, overflow: "hidden",
      boxShadow: "0 24px 60px rgba(0,0,0,0.5)", border: "1px solid #1e293b",
      animation: "slideInRight 0.4s cubic-bezier(0.16,1,0.3,1)"
    }}>
      <div style={{ background: isMissed ? "#ef444420" : "#10b98120", padding: "12px 16px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{isMissed ? "📵" : isInbound ? "📞" : "📤"}</span>
          <span style={{ fontSize: 11, fontWeight: 800, color: isMissed ? "#ef4444" : "#10b981", letterSpacing: "0.5px", textTransform: "uppercase" }}>
            {isMissed ? "Missed Call" : isInbound ? "Incoming Call" : "Call Ended"}
          </span>
        </div>
        <button onClick={onDismiss} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 16 }}>×</button>
      </div>
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <Avatar name={contact?.name || "Unknown"} size={38} risk={contact?.risk} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", fontFamily: "'Sora', sans-serif" }}>{contact?.name || "Unknown Caller"}</div>
            <div style={{ fontSize: 11, color: "#64748b" }}>{contact?.phone}</div>
          </div>
          {contact?.risk === "high" && <span style={{ marginLeft: "auto", fontSize: 9, background: "#ef444420", color: "#ef4444", padding: "3px 8px", borderRadius: 20, fontWeight: 800, border: "1px solid #ef444440" }}>HIGH RISK</span>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {event.actions?.map((action, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", background: "#1e293b", borderRadius: 8, fontSize: 11, color: "#94a3b8" }}>
              <span style={{ color: "#10b981" }}>⚡</span>
              <span>{action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function DialpadAutomationDemo() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [callLog, setCallLog] = useState(INITIAL_CALL_LOG);
  const [smsLog, setSmsLog] = useState(INITIAL_SMS_LOG);
  const [rules, setRules] = useState(AUTOMATION_RULES);
  const [liveEvent, setLiveEvent] = useState(null);
  const [selectedCall, setSelectedCall] = useState(null);
  const [smsCompose, setSmsCompose] = useState({ contactId: null, text: "" });
  const [simulating, setSimulating] = useState(false);
  const [stats, setStats] = useState({ totalCalls: 12, missedCalls: 2, autoSMS: 8, zohoSynced: 11, escalations: 1 });

  const simulateEvent = (type) => {
    if (simulating) return;
    setSimulating(true);

    const scenarios = {
      missed: {
        contactId: 3,
        type: "missed",
        actions: [
          "Auto-SMS sent to patient",
          "Zoho task created: Follow up — high risk",
          "Escalated to senior physician",
          "CRM record updated: Last contact = now"
        ]
      },
      inbound: {
        contactId: 1,
        type: "inbound",
        actions: [
          "Call connected to Jordan M.",
          "AI transcription recording started",
          "Zoho CRM activity log opened"
        ]
      },
      completed: {
        contactId: 2,
        type: "completed",
        actions: [
          "Call transcript saved",
          "Zoho CRM: activity logged",
          "Auto follow-up SMS queued"
        ]
      },
      voicemail: {
        contactId: 4,
        type: "voicemail",
        actions: [
          "Voicemail transcribed by Dialpad AI",
          "Callback SMS sent to Diana F.",
          "Zoho task: Return call within 2hrs"
        ]
      }
    };

    const event = scenarios[type];
    setLiveEvent(event);

    // Add to call log
    if (type !== "inbound") {
      const contact = getContact(event.contactId);
      const newCall = {
        id: `c${Date.now()}`,
        contactId: event.contactId,
        type: type === "missed" ? "inbound" : type === "voicemail" ? "inbound" : "outbound",
        status: type === "missed" ? "missed" : type === "voicemail" ? "voicemail" : "completed",
        duration: type === "completed" ? "3m 12s" : type === "voicemail" ? "0m 55s" : null,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        transcript: type === "completed" ? "Patient confirmed next appointment. Discussed medication concerns." : type === "voicemail" ? "Client left voicemail about rescheduling." : null,
        escalated: type === "missed" && contact?.risk === "high",
        smsFollowUp: type !== "inbound",
        zohoLogged: type !== "voicemail"
      };
      setCallLog(prev => [newCall, ...prev]);
      setStats(prev => ({
        ...prev,
        totalCalls: prev.totalCalls + 1,
        missedCalls: type === "missed" ? prev.missedCalls + 1 : prev.missedCalls,
        autoSMS: type !== "inbound" ? prev.autoSMS + 1 : prev.autoSMS,
        zohoSynced: type !== "voicemail" ? prev.zohoSynced + 1 : prev.zohoSynced,
        escalations: (type === "missed" && contact?.risk === "high") ? prev.escalations + 1 : prev.escalations
      }));

      // Add auto SMS
      if (type === "missed" || type === "voicemail") {
        const msgs = {
          missed: `Hi ${contact?.name?.split(" ")[0]}, we missed your call. A patient coordinator will follow up shortly.`,
          voicemail: `Hi ${contact?.name?.split(" ")[0]}, we received your voicemail and will call you back soon.`
        };
        const newSMS = {
          id: `s${Date.now()}`,
          contactId: event.contactId,
          direction: "outbound",
          text: msgs[type],
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          status: "delivered",
          auto: true
        };
        setSmsLog(prev => [newSMS, ...prev]);
      }
    }

    setTimeout(() => {
      setLiveEvent(null);
      setSimulating(false);
    }, 5000);
  };

  const sendManualSMS = () => {
    if (!smsCompose.contactId || !smsCompose.text.trim()) return;
    const newSMS = {
      id: `s${Date.now()}`,
      contactId: smsCompose.contactId,
      direction: "outbound",
      text: smsCompose.text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "delivered",
      auto: false
    };
    setSmsLog(prev => [newSMS, ...prev]);
    setSmsCompose({ contactId: null, text: "" });
    setStats(prev => ({ ...prev, autoSMS: prev.autoSMS + 1 }));
  };

  const toggleRule = (id) => setRules(r => r.map(rule => rule.id === id ? { ...rule, active: !rule.active } : rule));

  const s = {
    root: { minHeight: "100vh", background: "#080c14", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0" },
    sidebar: { width: 230, background: "#0c1220", borderRight: "1px solid #1a2540", padding: "24px 0", display: "flex", flexDirection: "column", flexShrink: 0 },
    main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
    topbar: { background: "#0c1220", borderBottom: "1px solid #1a2540", padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" },
    content: { flex: 1, overflow: "auto", padding: 24 },
    card: { background: "#0f1623", border: "1px solid #1a2540", borderRadius: 14, overflow: "hidden" },
    label: { fontSize: 10, fontWeight: 700, color: "#475569", letterSpacing: "1px", textTransform: "uppercase", marginBottom: 8, display: "block" },
    input: { width: "100%", background: "#080c14", border: "1px solid #1e2d45", borderRadius: 8, padding: "9px 12px", color: "#e2e8f0", fontFamily: "inherit", fontSize: 12, outline: "none", boxSizing: "border-box" },
  };

  const kpis = [
    { label: "Total Calls Today", value: stats.totalCalls, icon: "📞", color: "#6366f1", sub: "All agents" },
    { label: "Missed Calls", value: stats.missedCalls, icon: "📵", color: "#ef4444", sub: "Auto-SMS sent" },
    { label: "Auto-SMS Sent", value: stats.autoSMS, icon: "💬", color: "#10b981", sub: "0 manual needed" },
    { label: "Zoho Synced", value: stats.zohoSynced, icon: "🔄", color: "#f59e0b", sub: "CRM activities" },
    { label: "Escalations", value: stats.escalations, icon: "⚡", color: "#ef4444", sub: "High-priority patients" },
  ];

  return (
    <div style={s.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes ping { 75%,100%{transform:scale(2);opacity:0} }
        @keyframes slideInRight { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        ::-webkit-scrollbar{width:4px;height:4px} ::-webkit-scrollbar-track{background:#080c14} ::-webkit-scrollbar-thumb{background:#1e2d45;border-radius:4px}
        input:focus,select:focus,textarea:focus{border-color:#6366f1!important}
        button:active{transform:scale(0.97)}
      `}</style>

      <SimulatedCallToast event={liveEvent} onDismiss={() => setLiveEvent(null)} />

      <div style={{ display: "flex", minHeight: "100vh" }}>
        {/* Sidebar */}
        <div style={s.sidebar}>
          <div style={{ padding: "0 20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📞</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#f1f5f9", fontFamily: "'Sora',sans-serif" }}>MedFlow Calls</div>
                <div style={{ fontSize: 9, color: "#475569", letterSpacing: "1px", textTransform: "uppercase" }}>Medical Practice</div>
              </div>
            </div>
            <LiveIndicator />
          </div>

          {[
            { id: "dashboard", icon: "▦", label: "Dashboard" },
            { id: "calls", icon: "📞", label: "Call Log" },
            { id: "sms", icon: "💬", label: "SMS Center" },
            { id: "automations", icon: "⚡", label: "Automations" },
            { id: "simulate", icon: "▶", label: "Live Simulator" },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", background: activeTab === tab.id ? "rgba(99,102,241,0.12)" : "transparent", border: "none", borderLeft: `3px solid ${activeTab === tab.id ? "#6366f1" : "transparent"}`, color: activeTab === tab.id ? "#a5b4fc" : "#475569", fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer", textAlign: "left", width: "100%", transition: "all 0.2s", letterSpacing: "0.3px" }}>
              <span style={{ fontSize: 14 }}>{tab.icon}</span>{tab.label}
            </button>
          ))}

          <div style={{ marginTop: "auto", padding: "20px" }}>
            <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 9, color: "#6366f1", fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>Zoho CRM Bridge</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                <span style={{ fontSize: 10, color: "#34d399" }}>Connected & Syncing</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        <div style={s.main}>
          {/* Topbar */}
          <div style={s.topbar}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#f1f5f9", fontFamily: "'Sora',sans-serif" }}>
                {activeTab === "dashboard" && "Communication Dashboard"}
                {activeTab === "calls" && "Call Log"}
                {activeTab === "sms" && "SMS Center"}
                {activeTab === "automations" && "Automation Rules"}
                {activeTab === "simulate" && "Live Event Simulator"}
              </div>
              <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>Dialpad API v2 · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ fontSize: 10, color: "#475569", background: "#1a2540", padding: "5px 10px", borderRadius: 6 }}>
                {rules.filter(r => r.active).length}/{rules.length} rules active
              </div>
            </div>
          </div>

          <div style={s.content}>

            {/* DASHBOARD */}
            {activeTab === "dashboard" && (
              <div style={{ animation: "fadeUp 0.3s ease" }}>
                {/* KPIs */}
                <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
                  {kpis.map(k => (
                    <div key={k.label} style={{ flex: 1, minWidth: 120, background: "#0f1623", border: "1px solid #1a2540", borderRadius: 12, padding: "16px 18px", borderTop: `3px solid ${k.color}` }}>
                      <div style={{ fontSize: 20, marginBottom: 6 }}>{k.icon}</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9", fontFamily: "'Sora',sans-serif", lineHeight: 1 }}>{k.value}</div>
                      <div style={{ fontSize: 10, color: "#475569", marginTop: 4, fontWeight: 600 }}>{k.label}</div>
                      <div style={{ fontSize: 9, color: k.color, marginTop: 2, fontWeight: 700 }}>{k.sub}</div>
                    </div>
                  ))}
                </div>

                {/* Recent activity + active automations */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div style={s.card}>
                    <div style={{ padding: "14px 18px", borderBottom: "1px solid #1a2540", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>Recent Calls</span>
                      <button onClick={() => setActiveTab("calls")} style={{ fontSize: 10, color: "#6366f1", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 700 }}>View all →</button>
                    </div>
                    {callLog.slice(0, 4).map(call => {
                      const contact = getContact(call.contactId);
                      return (
                        <div key={call.id} style={{ padding: "11px 18px", borderBottom: "1px solid #111827", display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar name={contact?.name} size={30} risk={contact?.risk} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{contact?.name}</div>
                            <div style={{ fontSize: 10, color: "#475569" }}>{call.time} · {call.type}</div>
                          </div>
                          <StatusBadge status={call.status} />
                          <div style={{ display: "flex", gap: 4 }}>
                            {call.zohoLogged && <span title="Zoho synced" style={{ fontSize: 12 }}>🔄</span>}
                            {call.smsFollowUp && <span title="SMS sent" style={{ fontSize: 12 }}>💬</span>}
                            {call.escalated && <span title="Escalated" style={{ fontSize: 12 }}>⚡</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={s.card}>
                    <div style={{ padding: "14px 18px", borderBottom: "1px solid #1a2540" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>Active Automations</span>
                    </div>
                    {rules.filter(r => r.active).map(rule => (
                      <div key={rule.id} style={{ padding: "11px 18px", borderBottom: "1px solid #111827", display: "flex", alignItems: "flex-start", gap: 10 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: rule.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{rule.icon}</div>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#e2e8f0" }}>{rule.trigger}</div>
                          <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{rule.action}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CALL LOG */}
            {activeTab === "calls" && (
              <div style={{ animation: "fadeUp 0.3s ease" }}>
                <div style={s.card}>
                  <div style={{ padding: "12px 20px", borderBottom: "1px solid #1a2540", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 12 }}>
                    {["Contact", "Type", "Status", "Duration", "Automations", "Time"].map(h => (
                      <div key={h} style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: "0.8px", textTransform: "uppercase" }}>{h}</div>
                    ))}
                  </div>
                  {callLog.map(call => {
                    const contact = getContact(call.contactId);
                    return (
                      <div key={call.id}>
                        <div onClick={() => setSelectedCall(selectedCall?.id === call.id ? null : call)} style={{ padding: "13px 20px", borderBottom: "1px solid #0d1526", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 12, alignItems: "center", cursor: "pointer", background: selectedCall?.id === call.id ? "#12192b" : "transparent", transition: "background 0.15s" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Avatar name={contact?.name} size={32} risk={contact?.risk} />
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Sora',sans-serif" }}>{contact?.name}</div>
                              <div style={{ fontSize: 10, color: "#334155" }}>{contact?.phone}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: 11, color: call.type === "inbound" ? "#6366f1" : "#10b981", fontWeight: 600 }}>
                            {call.type === "inbound" ? "↙ Inbound" : "↗ Outbound"}
                          </div>
                          <StatusBadge status={call.status} />
                          <div style={{ fontSize: 11, color: "#475569" }}>{call.duration || "—"}</div>
                          <div style={{ display: "flex", gap: 5 }}>
                            {call.zohoLogged && <span style={{ fontSize: 10, background: "#f59e0b20", color: "#f59e0b", padding: "2px 6px", borderRadius: 5, fontWeight: 700 }}>CRM</span>}
                            {call.smsFollowUp && <span style={{ fontSize: 10, background: "#10b98120", color: "#10b981", padding: "2px 6px", borderRadius: 5, fontWeight: 700 }}>SMS</span>}
                            {call.escalated && <span style={{ fontSize: 10, background: "#ef444420", color: "#ef4444", padding: "2px 6px", borderRadius: 5, fontWeight: 700 }}>ESC</span>}
                          </div>
                          <div style={{ fontSize: 11, color: "#334155" }}>{call.time}</div>
                        </div>
                        {selectedCall?.id === call.id && call.transcript && (
                          <div style={{ padding: "14px 20px 16px 72px", background: "#0a1019", borderBottom: "1px solid #0d1526", animation: "fadeUp 0.2s ease" }}>
                            <div style={{ fontSize: 9, color: "#6366f1", fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>AI TRANSCRIPT SUMMARY</div>
                            <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6, background: "#0f1623", border: "1px solid #1a2540", borderRadius: 8, padding: "10px 14px" }}>{call.transcript}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SMS CENTER */}
            {activeTab === "sms" && (
              <div style={{ animation: "fadeUp 0.3s ease", display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Compose */}
                <div style={{ ...s.card, padding: "18px 20px" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#6366f1", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 14 }}>⚡ Send SMS via Dialpad</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr auto", gap: 10, alignItems: "end" }}>
                    <div>
                      <label style={s.label}>To</label>
                      <select style={{ ...s.input, appearance: "none" }} value={smsCompose.contactId || ""} onChange={e => setSmsCompose(p => ({ ...p, contactId: parseInt(e.target.value) || null }))}>
                        <option value="">Select client...</option>
                        {DEMO_CONTACTS.filter(c => c.name !== "Unknown Caller").map(c => (
                          <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={s.label}>Message</label>
                      <input style={s.input} placeholder="Type your message..." value={smsCompose.text} onChange={e => setSmsCompose(p => ({ ...p, text: e.target.value })) } onKeyDown={e => e.key === "Enter" && sendManualSMS()} />
                    </div>
                    <button onClick={sendManualSMS} style={{ padding: "9px 18px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", borderRadius: 8, color: "#fff", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>Send →</button>
                  </div>
                </div>

                {/* SMS log */}
                <div style={s.card}>
                  <div style={{ padding: "12px 20px", borderBottom: "1px solid #1a2540" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>Message History</span>
                  </div>
                  {smsLog.map(sms => {
                    const contact = getContact(sms.contactId);
                    const isOut = sms.direction === "outbound";
                    return (
                      <div key={sms.id} style={{ padding: "13px 20px", borderBottom: "1px solid #0d1526", display: "flex", alignItems: "flex-start", gap: 12 }}>
                        <Avatar name={contact?.name} size={32} risk={contact?.risk} />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", fontFamily: "'Sora',sans-serif" }}>{contact?.name}</span>
                            <span style={{ fontSize: 9, color: isOut ? "#10b981" : "#6366f1", fontWeight: 700, textTransform: "uppercase", background: (isOut ? "#10b981" : "#6366f1") + "20", padding: "1px 6px", borderRadius: 4 }}>{isOut ? "↗ Sent" : "↙ Received"}</span>
                            {sms.auto && <span style={{ fontSize: 9, color: "#f59e0b", fontWeight: 700, background: "#f59e0b20", padding: "1px 6px", borderRadius: 4 }}>AUTO</span>}
                            <span style={{ fontSize: 10, color: "#334155", marginLeft: "auto" }}>{sms.time}</span>
                          </div>
                          <div style={{ fontSize: 12, color: "#94a3b8", background: "#0a1019", border: "1px solid #1a2540", borderRadius: 8, padding: "9px 12px", lineHeight: 1.5 }}>{sms.text}</div>
                        </div>
                        <StatusBadge status={sms.status} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AUTOMATIONS */}
            {activeTab === "automations" && (
              <div style={{ animation: "fadeUp 0.3s ease", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 12, padding: "14px 18px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 20 }}>⚡</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc" }}>Dialpad Webhook → Zoho CRM Bridge</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 3 }}>These rules fire automatically when Dialpad sends webhook events. No manual work needed.</div>
                  </div>
                </div>
                {rules.map(rule => (
                  <div key={rule.id} style={{ ...s.card, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, opacity: rule.active ? 1 : 0.5, transition: "opacity 0.2s" }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: rule.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0, border: `1px solid ${rule.color}30` }}>{rule.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", marginBottom: 3 }}>
                        <span style={{ color: rule.color }}>TRIGGER:</span> {rule.trigger}
                      </div>
                      <div style={{ fontSize: 11, color: "#475569" }}>
                        <span style={{ color: "#6366f1" }}>ACTION:</span> {rule.action}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: rule.active ? "#10b981" : "#475569" }}>{rule.active ? "ON" : "OFF"}</span>
                      <div onClick={() => toggleRule(rule.id)} style={{ width: 40, height: 22, borderRadius: 11, background: rule.active ? "#10b981" : "#1e2d45", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
                        <div style={{ position: "absolute", top: 3, left: rule.active ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SIMULATOR */}
            {activeTab === "simulate" && (
              <div style={{ animation: "fadeUp 0.3s ease" }}>
                <div style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)", borderRadius: 14, padding: "20px 24px", marginBottom: 20 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#a5b4fc", fontFamily: "'Sora',sans-serif", marginBottom: 6 }}>🎯 Live Demo Simulator</div>
                  <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.6 }}>
                    Click any scenario below to simulate a real Dialpad webhook event firing. Watch the automation chain react in real time — call log updates, SMS sends, Zoho CRM sync, and escalation alerts all happen automatically.
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  {[
                    { type: "missed", icon: "📵", label: "Missed Call — High Risk Client", desc: "Marcus T. calls in. No one answers. Watch: auto-SMS fires, Zoho task created, escalation triggered.", color: "#ef4444", detail: ["Dialpad fires: call.state = missed", "Auto-SMS → Marcus: 'We missed your call...'", "Zoho task created: 'Follow up — high risk'", "Escalation alert → senior physician"] },
                    { type: "completed", icon: "✅", label: "Call Completed — AI Transcript", desc: "Outbound call to Priya S. ends. Watch: transcript saved, Zoho activity logged, follow-up queued.", color: "#10b981", detail: ["Dialpad fires: call.state = hungup", "AI transcript extracted & summarized", "Zoho CRM: activity logged to contact", "Next follow-up task auto-scheduled"] },
                    { type: "voicemail", icon: "📬", label: "Voicemail Received", desc: "Diana F. leaves a voicemail. Watch: transcribed by Dialpad AI, callback SMS sent, Zoho task created.", color: "#f59e0b", detail: ["Dialpad fires: call.state = voicemail", "Dialpad AI transcribes voicemail", "Auto-SMS → Diana: 'We got your voicemail...'", "Zoho task: 'Return call within 2hrs'"] },
                    { type: "inbound", icon: "📞", label: "Inbound Call — Active", desc: "Jordan M. calls in and connects. Watch: live call indicator, CRM record pulled up, transcript starts.", color: "#6366f1", detail: ["Dialpad fires: call.state = ringing", "Zoho CRM: contact record surfaced", "AI transcription begins recording", "Call logged to activity timeline"] },
                  ].map(scenario => (
                    <div key={scenario.type} style={{ ...s.card, padding: "20px", cursor: "pointer", transition: "border-color 0.2s, transform 0.15s", border: `1px solid ${simulating ? "#1a2540" : scenario.color + "40"}` }} onClick={() => simulateEvent(scenario.type)}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: scenario.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: `1px solid ${scenario.color}30` }}>{scenario.icon}</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: "#f1f5f9", fontFamily: "'Sora',sans-serif", lineHeight: 1.3 }}>{scenario.label}</div>
                      </div>
                      <div style={{ fontSize: 11, color: "#475569", marginBottom: 14, lineHeight: 1.5 }}>{scenario.desc}</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                        {scenario.detail.map((d, i) => (
                          <div key={i} style={{ fontSize: 10, color: "#334155", display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ color: scenario.color, fontSize: 10 }}>→</span>{d}
                          </div>
                        ))}
                      </div>
                      <button style={{ marginTop: 14, width: "100%", padding: "10px", background: simulating ? "#1e2d45" : `linear-gradient(135deg, ${scenario.color}cc, ${scenario.color})`, border: "none", borderRadius: 8, color: simulating ? "#334155" : "#fff", fontFamily: "inherit", fontSize: 11, fontWeight: 800, cursor: simulating ? "not-allowed" : "pointer", letterSpacing: "0.5px", textTransform: "uppercase" }}>
                        {simulating ? "Running..." : "▶ Simulate This Event"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}