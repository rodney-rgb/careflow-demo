import { useState } from "react";

const ACCENT = "#1B6CA8";
const ACCENT2 = "#0E9F6E";
const WARN = "#E3342F";
const GOLD = "#C9933A";
const BG = "#F7F9FC";
const DARK = "#0F1E2E";
const MID = "#3D5A73";
const LIGHT = "#E8EFF6";

/* ── tiny helpers ─────────────────────────────────────────── */
const Divider = () => (
  <div style={{ height: 1, background: "linear-gradient(90deg,transparent,#CBD8E6,transparent)", margin: "36px 0" }} />
);

const Tag = ({ children, color = ACCENT }) => (
  <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "1.2px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, background: color + "18", color, border: `1px solid ${color}30` }}>{children}</span>
);

const Check = ({ color = ACCENT2 }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
    <circle cx="7" cy="7" r="7" fill={color + "22"} />
    <path d="M4 7l2 2 4-4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ── PIPELINE FLOWCHART ───────────────────────────────────── */
const FLOW_NODES = [
  {
    id: "intake", label: "Client Inquiry", icon: "📋",
    desc: "Web form / phone call / referral",
    color: "#1B6CA8", x: 0,
  },
  {
    id: "zoho_lead", label: "Zoho CRM Lead Created", icon: "☁️",
    desc: "Auto-creates Lead record · New Inquiry stage",
    color: "#7C3AED", x: 1,
  },
  {
    id: "dialpad_sms", label: "Dialpad Welcome SMS", icon: "💬",
    desc: "Auto-SMS fires within 60 seconds",
    color: "#0E9F6E", x: 2,
  },
  {
    id: "coordinator", label: "Care Coordinator Assigned", icon: "👤",
    desc: "Task auto-assigned · 24hr follow-up reminder set",
    color: "#C9933A", x: 3,
  },
  {
    id: "call", label: "Intake Call via Dialpad", icon: "📞",
    desc: "AI transcript recorded · Risk level assessed",
    color: "#1B6CA8", x: 4,
  },
  {
    id: "zoho_update", label: "Zoho CRM Updated", icon: "🔄",
    desc: "Stage → Assessment · Transcript attached · Notes logged",
    color: "#7C3AED", x: 5,
  },
  {
    id: "risk_check", label: "Risk Routing", icon: "⚡",
    desc: "High-risk → escalate  |  Standard → onboarding flow",
    color: "#E3342F", x: 6,
  },
  {
    id: "onboard", label: "Onboarding & Active Care", icon: "✅",
    desc: "Scheduled sessions · Automated reminders · KPI dashboard",
    color: "#0E9F6E", x: 7,
  },
];

function PipelineFlow() {
  const [hovered, setHovered] = useState(null);

  return (
    <div style={{ overflowX: "auto", paddingBottom: 8 }}>
      <div style={{ minWidth: 860, position: "relative", padding: "16px 0 24px" }}>

        {/* connector line */}
        <div style={{ position: "absolute", top: 56, left: 40, right: 40, height: 3, background: `linear-gradient(90deg,${ACCENT},#7C3AED,${ACCENT2})`, borderRadius: 2, zIndex: 0 }} />

        {/* nodes */}
        <div style={{ display: "flex", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
          {FLOW_NODES.map((node, i) => (
            <div key={node.id} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 100, cursor: "default" }}>

              {/* circle */}
              <div style={{
                width: 52, height: 52, borderRadius: "50%",
                background: hovered === i ? node.color : "#fff",
                border: `3px solid ${node.color}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, boxShadow: hovered === i ? `0 6px 24px ${node.color}44` : "0 2px 8px rgba(0,0,0,0.10)",
                transition: "all 0.2s", marginBottom: 10,
              }}>{node.icon}</div>

              {/* label */}
              <div style={{ fontSize: 10, fontWeight: 800, color: hovered === i ? node.color : DARK, textAlign: "center", lineHeight: 1.3, marginBottom: 4, letterSpacing: "0.2px" }}>{node.label}</div>
              <div style={{ fontSize: 9, color: "#94A3B8", textAlign: "center", lineHeight: 1.4, opacity: hovered === i ? 1 : 0.7, transition: "opacity 0.2s" }}>{node.desc}</div>

              {/* step number */}
              <div style={{ marginTop: 6, fontSize: 9, fontWeight: 800, color: node.color, background: node.color + "15", borderRadius: 10, padding: "1px 7px" }}>Step {i + 1}</div>
            </div>
          ))}
        </div>

        {/* branch label at risk routing */}
        <div style={{ position: "absolute", bottom: 0, left: "73%", transform: "translateX(-50%)", display: "flex", gap: 8 }}>
          <span style={{ fontSize: 9, background: WARN + "20", color: WARN, padding: "2px 8px", borderRadius: 10, fontWeight: 700 }}>HIGH RISK → Escalate</span>
          <span style={{ fontSize: 9, background: ACCENT2 + "20", color: ACCENT2, padding: "2px 8px", borderRadius: 10, fontWeight: 700 }}>STANDARD → Onboard</span>
        </div>
      </div>
    </div>
  );
}

/* ── TIMELINE ─────────────────────────────────────────────── */
const TIMELINE = [
  {
    week: "Week 1", label: "Discovery & Setup", color: ACCENT,
    tasks: [
      "Kickoff call — map existing workflows & data",
      "Zoho CRM trial activated & configured",
      "Behavioral health pipeline stages created",
      "Custom intake fields & HIPAA-conscious data model set up",
    ],
    deliverable: "Live Zoho CRM environment ready",
  },
  {
    week: "Week 2", label: "Automation Build", color: "#7C3AED",
    tasks: [
      "Dialpad account connected to Zoho CRM",
      "Webhook automations built (missed call, voicemail, completed)",
      "Auto-SMS templates written & activated",
      "AI transcript → Zoho CRM log configured",
    ],
    deliverable: "Full Dialpad ↔ Zoho automation live",
  },
  {
    week: "Week 3", label: "Workflows & Routing", color: GOLD,
    tasks: [
      "Intake pipeline automations tested end-to-end",
      "High-risk escalation routing configured",
      "Task auto-assignment rules built",
      "Dashboard & KPI reporting set up",
    ],
    deliverable: "Escalation + reporting system live",
  },
  {
    week: "Week 4", label: "Training & Launch", color: ACCENT2,
    tasks: [
      "Staff training session (Zoho CRM + Dialpad)",
      "SOPs documented for intake flow",
      "Go-live with real client data",
      "30-day support window begins",
    ],
    deliverable: "Full system live — team trained & confident",
  },
];

function Timeline() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {TIMELINE.map((phase, i) => (
        <div key={phase.week} style={{ display: "flex", gap: 0 }}>
          {/* spine */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 52, flexShrink: 0 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: phase.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 800, boxShadow: `0 4px 16px ${phase.color}44`, flexShrink: 0 }}>{i + 1}</div>
            {i < TIMELINE.length - 1 && <div style={{ width: 2, flex: 1, background: `linear-gradient(${phase.color},${TIMELINE[i + 1].color})`, minHeight: 40, margin: "4px 0" }} />}
          </div>

          {/* content */}
          <div style={{ flex: 1, paddingLeft: 16, paddingBottom: i < TIMELINE.length - 1 ? 28 : 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: phase.color, background: phase.color + "18", padding: "2px 10px", borderRadius: 20, letterSpacing: "1px", textTransform: "uppercase" }}>{phase.week}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: DARK, fontFamily: "'Playfair Display', serif" }}>{phase.label}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
              {phase.tasks.map(t => (
                <div key={t} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12, color: MID, lineHeight: 1.5 }}>
                  <Check color={phase.color} />
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: phase.color + "12", border: `1px solid ${phase.color}30`, borderRadius: 8, padding: "6px 12px" }}>
              <span style={{ fontSize: 11 }}>🎯</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: phase.color }}>{phase.deliverable}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── PRICING TABLE ────────────────────────────────────────── */
const PACKAGES = [
  {
    name: "Essentials",
    price: "$6,500",
    period: "one-time",
    color: ACCENT,
    desc: "Perfect for small behavioral health practices getting started.",
    features: [
      "Zoho CRM setup (up to 3 users)",
      "Behavioral health pipeline (5 stages)",
      "Dialpad integration & call logging",
      "3 automation workflows",
      "Basic KPI dashboard",
      "1 training session",
      "30-day email support",
    ],
    cta: "Get Started",
    highlight: false,
  },
  {
    name: "CareFlow Pro",
    price: "$10,500",
    period: "one-time",
    color: "#7C3AED",
    desc: "The complete system Kylie described — built for growing orgs.",
    features: [
      "Everything in Essentials",
      "Up to 10 users",
      "Full Dialpad ↔ Zoho automation suite",
      "AI transcript → CRM logging",
      "High-risk escalation routing",
      "SMS automation templates (6)",
      "Custom intake pipeline & forms",
      "Full KPI dashboard & reporting",
      "2 training sessions + SOPs doc",
      "60-day priority support",
    ],
    cta: "Most Popular",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "$18,000+",
    period: "one-time",
    color: GOLD,
    desc: "Multi-location orgs with complex workflows and compliance needs.",
    features: [
      "Everything in CareFlow Pro",
      "Unlimited users",
      "Multi-location setup",
      "HIPAA workflow audit & documentation",
      "Custom Zoho Deluge scripting",
      "Dialpad call routing & IVR setup",
      "Analytics & executive reporting",
      "Quarterly strategy reviews",
      "Dedicated implementation manager",
    ],
    cta: "Contact Us",
    highlight: false,
  },
];

const RETAINER = [
  { label: "Starter Support", price: "$1,500/mo", desc: "5 hrs/mo · fixes, tweaks, questions" },
  { label: "Growth Retainer", price: "$2,500/mo", desc: "10 hrs/mo · new automations + reporting" },
  { label: "Partner Retainer", price: "$3,500/mo", desc: "20 hrs/mo · ongoing builds + strategy" },
];

/* ── MAIN PROPOSAL ────────────────────────────────────────── */
export default function Proposal() {
  const [activeSection, setActiveSection] = useState("overview");

  const nav = [
    { id: "overview", label: "Overview" },
    { id: "pipeline", label: "Pipeline Flow" },
    { id: "timeline", label: "Timeline" },
    { id: "pricing", label: "Pricing" },
    { id: "next", label: "Next Steps" },
  ];

  const scrollTo = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div style={{ background: BG, minHeight: "100vh", fontFamily: "'Lato', sans-serif", color: DARK }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Lato:wght@400;500;700;900&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#CBD8E6;border-radius:4px}
        section { animation: fadeUp 0.4s ease; }
      `}</style>

      {/* ── STICKY NAV ── */}
      <div style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(247,249,252,0.95)", backdropFilter: "blur(10px)", borderBottom: "1px solid #DDE6EF", padding: "0 32px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", height: 52 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: `linear-gradient(135deg,${ACCENT},#7C3AED)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚡</div>
            <span style={{ fontSize: 13, fontWeight: 900, color: DARK, letterSpacing: "-0.3px" }}>CareFlow Proposal</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {nav.map(n => (
              <button key={n.id} onClick={() => scrollTo(n.id)} style={{ padding: "5px 12px", borderRadius: 6, border: "none", background: activeSection === n.id ? ACCENT : "transparent", color: activeSection === n.id ? "#fff" : MID, fontFamily: "inherit", fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>{n.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px 80px" }}>

        {/* ── HERO ── */}
        <div style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1B3A5A 60%, #1B6CA8 100%)`, borderRadius: "0 0 24px 24px", padding: "52px 48px 44px", marginBottom: 48, position: "relative", overflow: "hidden" }}>
          {/* background texture dots */}
          {[...Array(18)].map((_, i) => (
            <div key={i} style={{ position: "absolute", width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.08)", top: `${10 + (i * 23) % 80}%`, left: `${5 + (i * 17) % 90}%` }} />
          ))}
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              <Tag color="#7DD3FC">Behavioral Health</Tag>
              <Tag color={ACCENT2}>Zoho CRM</Tag>
              <Tag color="#C4B5FD">Dialpad</Tag>
              <Tag color={GOLD}>HIPAA-Conscious</Tag>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#fff", fontFamily: "'Playfair Display', serif", lineHeight: 1.25, marginBottom: 12, maxWidth: 560 }}>
              CareFlow: Zoho CRM & Dialpad Automation System
            </div>
            <div style={{ fontSize: 14, color: "#94A3B8", lineHeight: 1.7, maxWidth: 540, marginBottom: 28 }}>
              Prepared for <strong style={{ color: "#7DD3FC" }}>Kylie Smith</strong> — a fully integrated intake pipeline, communication automation, and KPI dashboard purpose-built for your behavioral health organization.
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {[["📅", "4-Week Delivery"], ["⚡", "Full Automation"], ["🔒", "HIPAA-Conscious"], ["📊", "Live KPI Dashboard"]].map(([icon, label]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, padding: "6px 12px" }}>
                  <span style={{ fontSize: 14 }}>{icon}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#CBD5E1" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── OVERVIEW ── */}
        <section id="overview">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 4, height: 28, background: ACCENT, borderRadius: 2 }} />
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: "'Playfair Display', serif", color: DARK }}>What We're Building</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 32 }}>
            {[
              { icon: "☁️", title: "Zoho CRM", color: ACCENT, items: ["Behavioral health pipeline (5 stages)", "Custom intake fields & forms", "Risk-level tracking per client", "Automated task assignment", "KPI dashboard & reporting"] },
              { icon: "📞", title: "Dialpad Automation", color: "#7C3AED", items: ["Call logging → Zoho CRM sync", "AI transcripts attached to records", "Missed call → auto SMS + task", "High-risk call routing", "Voicemail transcription workflow"] },
              { icon: "⚡", title: "Integration Bridge", color: ACCENT2, items: ["Welcome SMS on new intake", "Stage change triggers", "Escalation alerts for high-risk", "30-day follow-up automation", "HIPAA-conscious data handling"] },
            ].map(col => (
              <div key={col.title} style={{ background: "#fff", border: "1px solid #DDE6EF", borderRadius: 14, padding: "20px", borderTop: `3px solid ${col.color}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <span style={{ fontSize: 20 }}>{col.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: DARK }}>{col.title}</span>
                </div>
                {col.items.map(item => (
                  <div key={item} style={{ display: "flex", gap: 7, alignItems: "flex-start", marginBottom: 7, fontSize: 11, color: MID, lineHeight: 1.5 }}>
                    <Check color={col.color} /><span>{item}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Problem/Solution */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ background: "#FFF5F5", border: "1px solid #FECACA", borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: WARN, letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 12 }}>The Problem Today</div>
              {["Missed calls go untracked — clients fall through the cracks", "Manual CRM entry wastes hours every week", "No visibility into which clients are high-risk", "Dialpad and Zoho operate as disconnected silos", "Staff rely on memory for follow-ups"].map(p => (
                <div key={p} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 8, fontSize: 11, color: "#7F1D1D", lineHeight: 1.5 }}>
                  <span style={{ color: WARN, fontSize: 13, flexShrink: 0, marginTop: 1 }}>✗</span><span>{p}</span>
                </div>
              ))}
            </div>
            <div style={{ background: "#F0FDF4", border: "1px solid #A7F3D0", borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: ACCENT2, letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 12 }}>The CareFlow Solution</div>
              {["Every call auto-logged — nothing falls through", "Zoho CRM updates itself via Dialpad webhooks", "Risk-level routing built into every workflow", "Dialpad + Zoho talk to each other in real time", "Auto tasks, reminders, and SMS — zero manual effort"].map(p => (
                <div key={p} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 8, fontSize: 11, color: "#065F46", lineHeight: 1.5 }}>
                  <Check color={ACCENT2} /><span>{p}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Divider />

        {/* ── PIPELINE FLOW ── */}
        <section id="pipeline">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 4, height: 28, background: "#7C3AED", borderRadius: 2 }} />
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: "'Playfair Display', serif", color: DARK }}>Automation Pipeline Flow</h2>
          </div>
          <p style={{ fontSize: 12, color: "#64748B", marginBottom: 20, marginTop: 4 }}>End-to-end journey from first contact to active care — every step automated.</p>
          <div style={{ background: "#fff", border: "1px solid #DDE6EF", borderRadius: 16, padding: "24px 20px" }}>
            <PipelineFlow />
          </div>

          {/* Automation callouts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 16 }}>
            {[
              { trigger: "New Intake Submitted", action: "Zoho Lead created + Welcome SMS via Dialpad", icon: "🆕", color: ACCENT },
              { trigger: "Call Missed (High Risk)", action: "Auto-SMS + Zoho escalation task + Alert sent", icon: "📵", color: WARN },
              { trigger: "Call Completed", action: "AI transcript → Zoho CRM · Stage auto-advanced", icon: "✅", color: ACCENT2 },
              { trigger: "Voicemail Received", action: "Dialpad AI transcribes · Callback SMS + Zoho task", icon: "📬", color: GOLD },
              { trigger: "Stage: Assessment", action: "Assessment form sent · 48hr reminder scheduled", icon: "📝", color: "#7C3AED" },
              { trigger: "No Contact 3 Days", action: "Auto-outbound call scheduled + SMS reminder", icon: "⏰", color: MID },
            ].map(a => (
              <div key={a.trigger} style={{ background: a.color + "08", border: `1px solid ${a.color}25`, borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 16, marginBottom: 6 }}>{a.icon}</div>
                <div style={{ fontSize: 10, fontWeight: 800, color: a.color, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 4 }}>TRIGGER</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: DARK, marginBottom: 6 }}>{a.trigger}</div>
                <div style={{ fontSize: 10, color: MID, lineHeight: 1.5 }}>→ {a.action}</div>
              </div>
            ))}
          </div>
        </section>

        <Divider />

        {/* ── TIMELINE ── */}
        <section id="timeline">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 4, height: 28, background: GOLD, borderRadius: 2 }} />
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: "'Playfair Display', serif", color: DARK }}>Implementation Timeline</h2>
          </div>
          <p style={{ fontSize: 12, color: "#64748B", marginBottom: 24, marginTop: 4 }}>From kickoff to fully live system in 4 weeks. No long drawn-out projects.</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <Timeline />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* summary card */}
              <div style={{ background: `linear-gradient(135deg,${DARK},#1B3A5A)`, borderRadius: 14, padding: "22px 24px", color: "#fff" }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#7DD3FC", letterSpacing: "1px", textTransform: "uppercase", marginBottom: 14 }}>Project At a Glance</div>
                {[
                  ["🗓", "Duration", "4 Weeks"],
                  ["👥", "Users Supported", "Up to 10 (Pro)"],
                  ["⚡", "Automations Built", "10+ workflows"],
                  ["📞", "Dialpad Webhooks", "4 event types"],
                  ["📊", "KPI Dashboards", "3 dashboards"],
                  ["🎓", "Training Sessions", "2 included"],
                  ["🛡", "Support Window", "60 days post-launch"],
                ].map(([icon, label, val]) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ fontSize: 13 }}>{icon}</span>
                      <span style={{ fontSize: 11, color: "#94A3B8" }}>{label}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#E2E8F0" }}>{val}</span>
                  </div>
                ))}
              </div>

              {/* what you need card */}
              <div style={{ background: "#fff", border: "1px solid #DDE6EF", borderRadius: 14, padding: "18px 20px" }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: ACCENT, letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 12 }}>What You'll Need</div>
                {[
                  ["Zoho CRM account", "Free 15-day trial available"],
                  ["Dialpad Pro or Enterprise", "Required for webhook access"],
                  ["1hr kickoff call", "We handle everything else"],
                  ["Staff for 2 training sessions", "~1hr each"],
                ].map(([item, note]) => (
                  <div key={item} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: DARK }}>{item}</div>
                    <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 1 }}>{note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Divider />

        {/* ── PRICING ── */}
        <section id="pricing">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 4, height: 28, background: ACCENT2, borderRadius: 2 }} />
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: "'Playfair Display', serif", color: DARK }}>Investment</h2>
          </div>
          <p style={{ fontSize: 12, color: "#64748B", marginBottom: 24, marginTop: 4 }}>One-time setup fee. Optional monthly retainer for ongoing growth.</p>

          {/* packages */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 24 }}>
            {PACKAGES.map(pkg => (
              <div key={pkg.name} style={{ background: pkg.highlight ? `linear-gradient(160deg,${DARK},#1B3A5A)` : "#fff", border: `2px solid ${pkg.highlight ? pkg.color : "#DDE6EF"}`, borderRadius: 16, padding: "22px 20px", position: "relative", boxShadow: pkg.highlight ? `0 12px 40px ${pkg.color}30` : "none" }}>
                {pkg.highlight && (
                  <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: pkg.color, color: "#fff", fontSize: 9, fontWeight: 800, padding: "3px 14px", borderRadius: 20, letterSpacing: "1px", whiteSpace: "nowrap" }}>✦ RECOMMENDED FOR YOU</div>
                )}
                <div style={{ fontSize: 10, fontWeight: 800, color: pkg.highlight ? "#A78BFA" : pkg.color, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>{pkg.name}</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: pkg.highlight ? "#fff" : DARK, fontFamily: "'Playfair Display', serif", lineHeight: 1, marginBottom: 2 }}>{pkg.price}</div>
                <div style={{ fontSize: 10, color: pkg.highlight ? "#64748B" : "#94A3B8", marginBottom: 10 }}>{pkg.period}</div>
                <div style={{ fontSize: 11, color: pkg.highlight ? "#94A3B8" : MID, marginBottom: 16, lineHeight: 1.5 }}>{pkg.desc}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 20 }}>
                  {pkg.features.map(f => (
                    <div key={f} style={{ display: "flex", gap: 7, alignItems: "flex-start", fontSize: 11, color: pkg.highlight ? "#CBD5E1" : MID, lineHeight: 1.5 }}>
                      <Check color={pkg.highlight ? "#A78BFA" : pkg.color} /><span>{f}</span>
                    </div>
                  ))}
                </div>
                <button style={{ width: "100%", padding: "11px", borderRadius: 9, border: "none", background: pkg.highlight ? `linear-gradient(135deg,${pkg.color},#6D28D9)` : pkg.color + "18", color: pkg.highlight ? "#fff" : pkg.color, fontFamily: "inherit", fontSize: 12, fontWeight: 800, cursor: "pointer", letterSpacing: "0.5px" }}>
                  {pkg.cta}
                </button>
              </div>
            ))}
          </div>

          {/* retainer */}
          <div style={{ background: "#fff", border: "1px solid #DDE6EF", borderRadius: 14, padding: "20px 24px" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: GOLD, letterSpacing: "0.8px", textTransform: "uppercase", marginBottom: 16 }}>+ Monthly Retainer Options (Optional)</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {RETAINER.map(r => (
                <div key={r.label} style={{ background: BG, border: "1px solid #DDE6EF", borderRadius: 10, padding: "14px 16px" }}>
                  <div style={{ fontSize: 16, fontWeight: 900, color: DARK, fontFamily: "'Playfair Display', serif" }}>{r.price}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: MID, marginTop: 2 }}>{r.label}</div>
                  <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 4 }}>{r.desc}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, fontSize: 11, color: "#94A3B8", lineHeight: 1.6 }}>
              💡 <strong style={{ color: MID }}>Year 1 value example:</strong> CareFlow Pro ($10,500) + Growth Retainer × 12 ($30,000) = <strong style={{ color: DARK }}>$40,500 total value delivered</strong>
            </div>
          </div>
        </section>

        <Divider />

        {/* ── NEXT STEPS ── */}
        <section id="next">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 4, height: 28, background: WARN, borderRadius: 2 }} />
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, fontFamily: "'Playfair Display', serif", color: DARK }}>Next Steps</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
            {[
              { step: "01", label: "Reply to this proposal", desc: "Let us know which package fits your needs and any questions you have.", color: ACCENT },
              { step: "02", label: "30-min discovery call", desc: "We map your existing workflows and confirm scope before any work begins.", color: "#7C3AED" },
              { step: "03", label: "Sign & 50% deposit", desc: "Simple contract, no hidden fees. Work begins within 48 hours of deposit.", color: GOLD },
              { step: "04", label: "Week 1 kickoff", desc: "Your Zoho + Dialpad system is live in 4 weeks. We handle everything.", color: ACCENT2 },
            ].map(s => (
              <div key={s.step} style={{ background: "#fff", border: "1px solid #DDE6EF", borderRadius: 12, padding: "18px 20px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: s.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, flexShrink: 0 }}>{s.step}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: DARK, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: MID, lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA banner */}
          <div style={{ background: `linear-gradient(135deg,${DARK},#1B3A5A,${ACCENT})`, borderRadius: 16, padding: "28px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: 6 }}>Ready to build CareFlow for your organization?</div>
              <div style={{ fontSize: 12, color: "#94A3B8" }}>Proposal valid for 30 days · 4-week delivery · 60-day support included</div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ padding: "12px 22px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)", color: "#fff", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Schedule a Call</button>
              <button style={{ padding: "12px 22px", borderRadius: 10, border: "none", background: "#fff", color: DARK, fontFamily: "inherit", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>Accept Proposal →</button>
            </div>
          </div>

          {/* footer */}
          <div style={{ textAlign: "center", marginTop: 32, fontSize: 10, color: "#CBD5E1" }}>
            This proposal was prepared specifically for Kylie Smith · Behavioral Health Organization · {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </div>
        </section>

      </div>
    </div>
  );
}