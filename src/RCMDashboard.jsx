import { useState, useEffect } from "react";

// ── THEME ────────────────────────────────────────────────────
const T = {
  bg: "#060A12",
  surface: "#0C1220",
  card: "#111827",
  border: "#1E2D45",
  accent: "#00C7B7",
  accent2: "#3B82F6",
  gold: "#F59E0B",
  red: "#EF4444",
  green: "#10B981",
  purple: "#8B5CF6",
  text: "#F1F5F9",
  muted: "#64748B",
  dim: "#1E2D45",
};

// ── DEMO DATA ────────────────────────────────────────────────
const CLAIMS = [
  { id: "CLM-4421", patient: "Jordan M.", payer: "UnitedHealth", code: "99213", amount: 285, status: "Approved", days: 3, type: "Medical" },
  { id: "CLM-4420", patient: "Marcus T.", payer: "Aetna", code: "E0601", amount: 1240, status: "Denied", days: 12, type: "DME", denialCode: "CO-97" },
  { id: "CLM-4419", patient: "Diana F.", payer: "Medicare", code: "99214", amount: 420, status: "Pending", days: 5, type: "Medical" },
  { id: "CLM-4418", patient: "Priya S.", payer: "Medicaid", code: "K0001", amount: 890, status: "Approved", days: 8, type: "DME" },
  { id: "CLM-4417", patient: "Eli R.", payer: "BCBS", code: "99215", amount: 560, status: "Submitted", days: 1, type: "Medical" },
  { id: "CLM-4416", patient: "Sarah K.", payer: "Cigna", code: "E1390", amount: 2100, status: "Denied", days: 18, type: "DME", denialCode: "CO-16" },
  { id: "CLM-4415", patient: "James P.", payer: "UnitedHealth", code: "99212", amount: 180, status: "Approved", days: 4, type: "Medical" },
  { id: "CLM-4414", patient: "Lisa M.", payer: "Aetna", code: "A4253", amount: 340, status: "Pending", days: 7, type: "DME" },
];

const DENIALS = [
  { id: "DEN-221", patient: "Marcus T.", payer: "Aetna", code: "CO-97", desc: "Service already adjudicated", amount: 1240, date: "Jun 1", appealable: true, winRate: 72 },
  { id: "DEN-220", patient: "Sarah K.", payer: "Cigna", code: "CO-16", desc: "Lacks information needed", amount: 2100, date: "May 28", appealable: true, winRate: 85 },
  { id: "DEN-219", patient: "Tom B.", payer: "Medicare", code: "CO-50", desc: "Not deemed medically necessary", amount: 680, date: "May 25", appealable: true, winRate: 45 },
  { id: "DEN-218", patient: "Amy C.", payer: "BCBS", code: "PR-96", desc: "Non-covered charge", amount: 320, date: "May 22", appealable: false, winRate: 0 },
  { id: "DEN-217", patient: "Ron D.", payer: "Medicaid", code: "CO-4", desc: "Service inconsistent with modifier", amount: 890, date: "May 20", appealable: true, winRate: 68 },
];

const AR_DATA = [
  { payer: "UnitedHealth", "0-30": 42800, "31-60": 12400, "61-90": 3200, "90+": 800, total: 59200, avgDays: 24 },
  { payer: "Aetna", "0-30": 38200, "31-60": 18900, "61-90": 8400, "90+": 3100, total: 68600, avgDays: 38 },
  { payer: "Medicare", "0-30": 28400, "31-60": 6200, "61-90": 1100, "90+": 200, total: 35900, avgDays: 19 },
  { payer: "Medicaid", "0-30": 18900, "31-60": 12400, "61-90": 9800, "90+": 6200, total: 47300, avgDays: 52 },
  { payer: "BCBS", "0-30": 31200, "31-60": 9800, "61-90": 2400, "90+": 600, total: 44000, avgDays: 28 },
  { payer: "Cigna", "0-30": 22100, "31-60": 14200, "61-90": 6800, "90+": 2900, total: 46000, avgDays: 41 },
];

const AUTHS = [
  { id: "AUTH-881", patient: "Jordan M.", service: "Physical Therapy (16 visits)", payer: "UnitedHealth", submitted: "May 28", expires: "Jun 11", daysLeft: 7, status: "Approved", type: "Medical" },
  { id: "AUTH-880", patient: "Marcus T.", service: "CPAP Equipment (E0601)", payer: "Aetna", submitted: "Jun 1", expires: "Jun 8", daysLeft: 4, status: "Pending", type: "DME" },
  { id: "AUTH-879", patient: "Diana F.", service: "MRI Brain w/Contrast", payer: "Medicare", submitted: "May 20", expires: "Jul 20", daysLeft: 46, status: "Approved", type: "Medical" },
  { id: "AUTH-878", patient: "Priya S.", service: "Power Wheelchair (K0005)", payer: "Medicaid", submitted: "May 15", expires: "Jun 5", daysLeft: 1, status: "Approved", type: "DME" },
  { id: "AUTH-877", patient: "Eli R.", service: "Infusion Therapy (96365)", payer: "BCBS", submitted: "Jun 2", expires: "Jun 16", daysLeft: 12, status: "Pending", type: "Medical" },
  { id: "AUTH-876", patient: "Sarah K.", service: "Hospital Bed (E0250)", payer: "Cigna", submitted: "Apr 30", expires: "Jun 1", daysLeft: -3, status: "Expired", type: "DME" },
  { id: "AUTH-875", patient: "James P.", service: "Cardiac Monitoring", payer: "UnitedHealth", submitted: "May 25", expires: "Jun 25", daysLeft: 21, status: "Approved", type: "Medical" },
  { id: "AUTH-874", patient: "Lisa M.", service: "CGM System (A4253)", payer: "Aetna", submitted: "Jun 3", expires: "Jun 10", daysLeft: 6, status: "Denied", type: "DME" },
];

const MONTHLY = [
  { month: "Jan", collected: 142000, billed: 198000, denied: 28000 },
  { month: "Feb", collected: 168000, billed: 224000, denied: 22000 },
  { month: "Mar", collected: 185000, billed: 241000, denied: 18000 },
  { month: "Apr", collected: 172000, billed: 228000, denied: 24000 },
  { month: "May", collected: 209000, billed: 268000, denied: 14000 },
  { month: "Jun", collected: 231000, billed: 289000, denied: 11000 },
];

// ── HELPERS ──────────────────────────────────────────────────
const fmt = (n) => n >= 1000000 ? `$${(n/1000000).toFixed(1)}M` : n >= 1000 ? `$${(n/1000).toFixed(0)}K` : `$${n}`;

function urgencyColor(days) {
  if (days < 0) return T.muted;
  if (days <= 7) return T.red;
  if (days <= 14) return T.gold;
  return T.green;
}

function statusColor(status) {
  const map = { Approved: T.green, Denied: T.red, Pending: T.gold, Submitted: T.accent2, Expired: T.muted };
  return map[status] || T.muted;
}

// ── COMPONENTS ───────────────────────────────────────────────
function KPI({ label, value, sub, color, icon, trend }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "20px 22px", borderTop: `3px solid ${color}`, flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 900, color: T.text, fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.5px", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 10, color: T.muted, marginTop: 5, fontWeight: 700, letterSpacing: "0.8px", textTransform: "uppercase" }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color, marginTop: 3, fontWeight: 700 }}>{trend} {sub}</div>}
    </div>
  );
}

function Badge({ label, color }) {
  return <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 8px", borderRadius: 20, background: color + "20", color, border: `1px solid ${color}40`, letterSpacing: "0.5px", textTransform: "uppercase", whiteSpace: "nowrap" }}>{label}</span>;
}

function MiniBar({ value, max, color }) {
  return (
    <div style={{ height: 4, background: T.border, borderRadius: 2, overflow: "hidden", width: "100%" }}>
      <div style={{ height: "100%", width: `${Math.min(100, (value / max) * 100)}%`, background: color, borderRadius: 2, transition: "width 0.6s ease" }} />
    </div>
  );
}

// ── CLAIMS TAB ───────────────────────────────────────────────
function ClaimsTab() {
  const [filter, setFilter] = useState("All");
  const statuses = ["All", "Submitted", "Pending", "Approved", "Denied"];
  const filtered = filter === "All" ? CLAIMS : CLAIMS.filter(c => c.status === filter);
  const totalApproved = CLAIMS.filter(c => c.status === "Approved").reduce((s, c) => s + c.amount, 0);
  const totalDenied = CLAIMS.filter(c => c.status === "Denied").reduce((s, c) => s + c.amount, 0);
  const cleanRate = Math.round((CLAIMS.filter(c => c.status === "Approved").length / CLAIMS.length) * 100);

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <KPI label="Total Billed" value={fmt(CLAIMS.reduce((s,c)=>s+c.amount,0))} color={T.accent} icon="💰" sub="This week" trend="↑" />
        <KPI label="Approved" value={fmt(totalApproved)} color={T.green} icon="✅" sub="Collected" trend="↑" />
        <KPI label="Denied" value={fmt(totalDenied)} color={T.red} icon="❌" sub="At risk" trend="↓" />
        <KPI label="Clean Rate" value={`${cleanRate}%`} color={T.accent2} icon="🎯" sub="Industry: 85%" trend="↑" />
      </div>

      {/* Filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 14px", borderRadius: 7, border: `1px solid ${filter === s ? statusColor(s) : T.border}`, background: filter === s ? statusColor(s) + "20" : "transparent", color: filter === s ? statusColor(s) : T.muted, fontFamily: "inherit", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{s}</button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr 0.8fr 0.8fr 0.7fr 0.8fr", gap: 12, padding: "10px 18px", background: T.surface, borderBottom: `1px solid ${T.border}` }}>
          {["Claim ID", "Patient", "Payer", "Code", "Amount", "Days", "Status"].map(h => (
            <div key={h} style={{ fontSize: 9, fontWeight: 800, color: T.muted, letterSpacing: "1px", textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>
        {filtered.map(c => (
          <div key={c.id} style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr 0.8fr 0.8fr 0.7fr 0.8fr", gap: 12, padding: "13px 18px", borderBottom: `1px solid ${T.bg}`, alignItems: "center" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: T.accent, fontFamily: "monospace" }}>{c.id}</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: T.text }}>{c.patient}</div>
              <div style={{ fontSize: 9, color: T.muted, marginTop: 1 }}>{c.type}</div>
            </div>
            <div style={{ fontSize: 11, color: T.muted }}>{c.payer}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: T.text, fontFamily: "monospace" }}>{c.code}</div>
            <div style={{ fontSize: 12, fontWeight: 800, color: T.text }}>${c.amount.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: T.muted }}>{c.days}d</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Badge label={c.status} color={statusColor(c.status)} />
              {c.denialCode && <Badge label={c.denialCode} color={T.red} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── DENIALS TAB ──────────────────────────────────────────────
function DenialsTab() {
  const totalAtRisk = DENIALS.reduce((s, d) => s + d.amount, 0);
  const recoverable = DENIALS.filter(d => d.appealable).reduce((s, d) => s + d.amount, 0);

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <KPI label="Total Denied" value={fmt(totalAtRisk)} color={T.red} icon="❌" sub="Revenue at risk" trend="" />
        <KPI label="Recoverable" value={fmt(recoverable)} color={T.gold} icon="⚡" sub="Via appeal" trend="" />
        <KPI label="Avg Win Rate" value="68%" color={T.green} icon="🏆" sub="When appealed" trend="↑" />
        <KPI label="Denial Rate" value="4.2%" color={T.accent2} icon="📊" sub="Was 18% before" trend="↓" />
      </div>

      {/* Denial reason breakdown */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "18px 20px", marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: T.muted, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 14 }}>Top Denial Reasons</div>
        {[
          { code: "CO-97", desc: "Service already adjudicated", count: 8, pct: 32 },
          { code: "CO-16", desc: "Lacks information needed", count: 6, pct: 24 },
          { code: "CO-50", desc: "Not medically necessary", count: 5, pct: 20 },
          { code: "PR-96", desc: "Non-covered charge", count: 4, pct: 16 },
          { code: "CO-4", desc: "Service inconsistent with modifier", count: 2, pct: 8 },
        ].map(r => (
          <div key={r.code} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: T.red, fontFamily: "monospace", background: T.red + "15", padding: "2px 7px", borderRadius: 5 }}>{r.code}</span>
                <span style={{ fontSize: 11, color: T.muted }}>{r.desc}</span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 800, color: T.text }}>{r.count} claims · {r.pct}%</span>
            </div>
            <MiniBar value={r.pct} max={100} color={T.red} />
          </div>
        ))}
      </div>

      {/* Denial list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {DENIALS.map(d => (
          <div key={d.id} style={{ background: T.card, border: `1px solid ${d.appealable ? T.gold + "30" : T.border}`, borderRadius: 12, padding: "16px 18px", display: "flex", alignItems: "center", gap: 14, borderLeft: `4px solid ${d.appealable ? T.gold : T.muted}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: T.text }}>{d.patient}</span>
                <Badge label={d.code} color={T.red} />
                <span style={{ fontSize: 10, color: T.muted }}>{d.date}</span>
              </div>
              <div style={{ fontSize: 11, color: T.muted }}>{d.payer} · {d.desc}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: T.text, fontFamily: "'Bebas Neue', sans-serif" }}>${d.amount.toLocaleString()}</div>
              {d.appealable && <div style={{ fontSize: 9, color: T.gold, fontWeight: 700 }}>WIN RATE: {d.winRate}%</div>}
            </div>
            <button style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${d.appealable ? T.gold : T.border}`, background: d.appealable ? T.gold + "15" : "transparent", color: d.appealable ? T.gold : T.muted, fontFamily: "inherit", fontSize: 10, fontWeight: 800, cursor: d.appealable ? "pointer" : "not-allowed", whiteSpace: "nowrap" }}>
              {d.appealable ? "⚡ Appeal" : "Non-Appealable"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── AR TAB ───────────────────────────────────────────────────
function ARTab() {
  const total = AR_DATA.reduce((s, r) => s + r.total, 0);
  const over90 = AR_DATA.reduce((s, r) => s + r["90+"], 0);
  const max = Math.max(...AR_DATA.map(r => r.total));

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <KPI label="Total AR" value={fmt(total)} color={T.accent} icon="💵" sub="Outstanding" trend="" />
        <KPI label="Avg Days in AR" value="34" color={T.gold} icon="📅" sub="Was 52 days" trend="↓" />
        <KPI label="90+ Days" value={fmt(over90)} color={T.red} icon="⚠️" sub="Critical" trend="" />
        <KPI label="Collection Rate" value="94%" color={T.green} icon="✅" sub="Industry: 78%" trend="↑" />
      </div>

      {/* Trend chart */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "20px", marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: T.muted, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 16 }}>Monthly Collections vs Billed vs Denied</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 120 }}>
          {MONTHLY.map(m => {
            const maxVal = Math.max(...MONTHLY.map(x => x.billed));
            return (
              <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%" }}>
                <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 2, width: "100%" }}>
                  <div style={{ flex: 1, height: `${(m.billed/maxVal)*100}%`, background: T.accent2 + "40", borderRadius: "3px 3px 0 0", minHeight: 4 }} />
                  <div style={{ flex: 1, height: `${(m.collected/maxVal)*100}%`, background: T.green, borderRadius: "3px 3px 0 0", minHeight: 4 }} />
                  <div style={{ flex: 1, height: `${(m.denied/maxVal)*100}%`, background: T.red + "80", borderRadius: "3px 3px 0 0", minHeight: 4 }} />
                </div>
                <div style={{ fontSize: 9, color: T.muted, fontWeight: 700 }}>{m.month}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
          {[["Billed", T.accent2], ["Collected", T.green], ["Denied", T.red]].map(([l, c]) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
              <span style={{ fontSize: 10, color: T.muted, fontWeight: 700 }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AR by payer */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr 1fr 0.8fr 0.8fr", gap: 10, padding: "10px 18px", background: T.surface, borderBottom: `1px solid ${T.border}` }}>
          {["Payer", "0-30 Days", "31-60 Days", "61-90 Days", "90+ Days", "Total", "Avg Days"].map(h => (
            <div key={h} style={{ fontSize: 9, fontWeight: 800, color: T.muted, letterSpacing: "0.8px", textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>
        {AR_DATA.map(r => (
          <div key={r.payer} style={{ padding: "12px 18px", borderBottom: `1px solid ${T.bg}` }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr 1fr 0.8fr 0.8fr", gap: 10, alignItems: "center", marginBottom: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: T.text }}>{r.payer}</div>
              <div style={{ fontSize: 11, color: T.green }}>{fmt(r["0-30"])}</div>
              <div style={{ fontSize: 11, color: T.gold }}>{fmt(r["31-60"])}</div>
              <div style={{ fontSize: 11, color: "#F97316" }}>{fmt(r["61-90"])}</div>
              <div style={{ fontSize: 11, color: T.red }}>{fmt(r["90+"])}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: T.text }}>{fmt(r.total)}</div>
              <div style={{ fontSize: 11, color: r.avgDays > 45 ? T.red : r.avgDays > 30 ? T.gold : T.green, fontWeight: 700 }}>{r.avgDays}d</div>
            </div>
            <MiniBar value={r.total} max={max} color={r.avgDays > 45 ? T.red : r.avgDays > 30 ? T.gold : T.accent2} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PRIOR AUTH TAB ───────────────────────────────────────────
function AuthTab() {
  const expiringSoon = AUTHS.filter(a => a.daysLeft >= 0 && a.daysLeft <= 7).length;
  const expired = AUTHS.filter(a => a.daysLeft < 0).length;
  const approved = AUTHS.filter(a => a.status === "Approved").length;

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <KPI label="Total Auths" value={AUTHS.length} color={T.accent} icon="📋" sub="Active" trend="" />
        <KPI label="Approved" value={approved} color={T.green} icon="✅" sub="Ready to bill" trend="" />
        <KPI label="Expiring Soon" value={expiringSoon} color={T.red} icon="⏰" sub="Within 7 days" trend="" />
        <KPI label="Expired" value={expired} color={T.muted} icon="❌" sub="Revenue lost" trend="" />
      </div>

      {/* Urgency alerts */}
      <div style={{ background: T.red + "10", border: `1px solid ${T.red}30`, borderRadius: 12, padding: "14px 18px", marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: T.red, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 10 }}>🚨 Urgent — Action Required</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {AUTHS.filter(a => a.daysLeft <= 7).map(a => (
            <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ color: urgencyColor(a.daysLeft), fontSize: 14 }}>{a.daysLeft < 0 ? "❌" : a.daysLeft <= 4 ? "🔴" : "🟡"}</span>
                <span style={{ color: T.text, fontWeight: 700 }}>{a.patient}</span>
                <span style={{ color: T.muted }}>— {a.service}</span>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ color: urgencyColor(a.daysLeft), fontWeight: 800, fontSize: 11 }}>
                  {a.daysLeft < 0 ? "EXPIRED" : `${a.daysLeft} days left`}
                </span>
                <button style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${T.red}`, background: T.red + "15", color: T.red, fontFamily: "inherit", fontSize: 9, fontWeight: 800, cursor: "pointer" }}>Renew Now</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full auth list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {AUTHS.map(a => (
          <div key={a.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 18px", display: "flex", alignItems: "center", gap: 14, borderLeft: `4px solid ${urgencyColor(a.daysLeft)}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: T.text }}>{a.patient}</span>
                <Badge label={a.type} color={a.type === "DME" ? T.purple : T.accent2} />
                <Badge label={a.status} color={statusColor(a.status)} />
                <span style={{ fontSize: 10, color: T.muted, fontFamily: "monospace" }}>{a.id}</span>
              </div>
              <div style={{ fontSize: 11, color: T.muted, marginBottom: 3 }}>{a.service}</div>
              <div style={{ fontSize: 10, color: T.muted }}>Payer: <span style={{ color: T.text }}>{a.payer}</span> · Submitted: <span style={{ color: T.text }}>{a.submitted}</span> · Expires: <span style={{ color: urgencyColor(a.daysLeft) }}>{a.expires}</span></div>
            </div>
            <div style={{ textAlign: "center", minWidth: 80 }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: urgencyColor(a.daysLeft), fontFamily: "'Bebas Neue', sans-serif", lineHeight: 1 }}>
                {a.daysLeft < 0 ? "EXP" : a.daysLeft}
              </div>
              <div style={{ fontSize: 9, color: T.muted, fontWeight: 700, textTransform: "uppercase" }}>
                {a.daysLeft < 0 ? "Expired" : "Days Left"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {a.daysLeft <= 14 && a.daysLeft >= 0 && (
                <button style={{ padding: "7px 12px", borderRadius: 7, border: `1px solid ${T.gold}`, background: T.gold + "15", color: T.gold, fontFamily: "inherit", fontSize: 9, fontWeight: 800, cursor: "pointer" }}>Renew</button>
              )}
              <button style={{ padding: "7px 12px", borderRadius: 7, border: `1px solid ${T.border}`, background: "transparent", color: T.muted, fontFamily: "inherit", fontSize: 9, fontWeight: 800, cursor: "pointer" }}>Details</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN DASHBOARD ───────────────────────────────────────────
export default function RCMDashboard() {
  const [tab, setTab] = useState("claims");
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const tabs = [
    { id: "claims", label: "Claims", icon: "💰", alert: null },
    { id: "denials", label: "Denials", icon: "❌", alert: DENIALS.length },
    { id: "ar", label: "AR Tracker", icon: "📅", alert: null },
    { id: "auth", label: "Prior Auth", icon: "📋", alert: AUTHS.filter(a => a.daysLeft <= 7).length },
  ];

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "'DM Sans', sans-serif", color: T.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: ${T.bg}; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
        button:active { transform: scale(0.97); }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Top bar */}
      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "0 28px", display: "flex", justifyContent: "space-between", alignItems: "center", height: 60, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: `linear-gradient(135deg, ${T.accent}, ${T.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚕️</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.text, fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "1px" }}>COREMETRIC RCM DASHBOARD</div>
            <div style={{ fontSize: 9, color: T.muted, letterSpacing: "1px", textTransform: "uppercase" }}>Revenue Cycle Management · Medical & DME</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", gap: 16 }}>
            {[["$301K", "Collected MTD", T.green], ["4.2%", "Denial Rate", T.gold], ["34d", "Avg AR Days", T.accent2]].map(([v, l, c]) => (
              <div key={l} style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: c, fontFamily: "'Bebas Neue', sans-serif", lineHeight: 1 }}>{v}</div>
                <div style={{ fontSize: 8, color: T.muted, textTransform: "uppercase", letterSpacing: "0.5px" }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ width: 1, height: 32, background: T.border }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: T.green + "15", border: `1px solid ${T.green}30`, borderRadius: 8, padding: "4px 10px" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.green }} />
            <span style={{ fontSize: 10, color: T.green, fontWeight: 700 }}>LIVE</span>
          </div>
          <div style={{ fontSize: 10, color: T.muted }}>{time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
        </div>
      </div>

      {/* Tab nav */}
      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "0 28px", display: "flex", gap: 4 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "14px 20px", border: "none", background: "transparent", borderBottom: `3px solid ${tab === t.id ? T.accent : "transparent"}`, color: tab === t.id ? T.accent : T.muted, fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 7, transition: "all 0.2s", position: "relative" }}>
            <span>{t.icon}</span>
            {t.label}
            {t.alert && <span style={{ background: T.red, color: "#fff", fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 6px", marginLeft: 2 }}>{t.alert}</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto", animation: "fadeUp 0.3s ease" }}>
        {tab === "claims" && <ClaimsTab />}
        {tab === "denials" && <DenialsTab />}
        {tab === "ar" && <ARTab />}
        {tab === "auth" && <AuthTab />}
      </div>
    </div>
  );
}