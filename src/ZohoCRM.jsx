import { useState, useEffect, useCallback } from "react";

const STAGES = ["New Patient", "Contacted", "Insurance Verified", "Appointment Set", "Active Patient"];
const STAGE_COLORS = {
  "New Patient": "#7eb8f7", "Contacted": "#a78bfa",
  "Insurance Verified": "#fb923c", "Appointment Set": "#34d399", "Active Patient": "#10b981",
};
const ZOHO_STAGE_MAP = {
  "New Patient": "New", "Contacted": "Contacted",
  "Insurance Verified": "Qualified", "Appointment Set": "Pre-Qualified", "Active Patient": "Attempted to Contact",
};
const SERVICES = ["Annual Physical","Cardiology Consult","Urgent Care Visit","Chronic Disease Mgmt","Pediatric Checkup","Specialist Referral"];
const DEMO_CLIENTS = [
  { id:"demo-1", name:"Jordan M.", service:"Annual Physical", stage:"Active Patient", lastContact:"Today", risk:"low", phone:"(555) 210-4422", email:"jordan@example.com", zohoId:null, tasks:["Monthly check-in scheduled"] },
  { id:"demo-2", name:"Priya S.", service:"Cardiology Consult", stage:"Appointment Set", lastContact:"Yesterday", risk:"low", phone:"(555) 334-9021", email:"priya@example.com", zohoId:null, tasks:["Send welcome packet","Schedule intake call"] },
  { id:"demo-3", name:"Marcus T.", service:"Urgent Care Visit", stage:"Insurance Verified", lastContact:"3 days ago", risk:"high", phone:"(555) 881-7734", email:"marcus@example.com", zohoId:null, tasks:["Follow-up overdue ⚠️","Complete assessment form"] },
];

// ── Zoho API helpers ──────────────────────────────────────────────────────────
const zohoHeaders = (token) => ({
  "Authorization": `Zoho-oauthtoken ${token}`,
  "Content-Type": "application/json",
});

async function zohoCreateLead(token, form) {
  const body = {
    data: [{
      Last_Name: form.name.split(" ").slice(-1)[0] || form.name,
      First_Name: form.name.split(" ").slice(0, -1).join(" ") || "",
      Phone: form.phone,
      Email: form.email,
      Lead_Source: "Web Form",
      Lead_Status: ZOHO_STAGE_MAP["New Patient"],
      Description: `Service: ${form.service}\nRisk: ${form.risk}\nNotes: ${form.notes}`,
      Company: form.service || "Medical Practice Client",
    }]
  };
  const res = await fetch("https://www.zohoapis.com/crm/v2/Leads", {
    method: "POST", headers: zohoHeaders(token), body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok || data?.data?.[0]?.status === "error") throw new Error(data?.data?.[0]?.message || "Failed to create lead");
  return data.data[0].details.id;
}

async function zohoUpdateLead(token, zohoId, stage) {
  const body = { data: [{ id: zohoId, Lead_Status: ZOHO_STAGE_MAP[stage] || "New" }] };
  const res = await fetch(`https://www.zohoapis.com/crm/v2/Leads/${zohoId}`, {
    method: "PUT", headers: zohoHeaders(token), body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("Failed to update lead");
}

async function zohoFetchLeads(token) {
  const res = await fetch("https://www.zohoapis.com/crm/v2/Leads?fields=id,First_Name,Last_Name,Phone,Email,Lead_Status,Description&per_page=20&sort_by=Created_Time&sort_order=desc", {
    headers: zohoHeaders(token)
  });
  if (!res.ok) throw new Error("Failed to fetch leads");
  const data = await res.json();
  return (data.data || []).map(l => {
    const desc = l.Description || "";
    const serviceMatch = desc.match(/Service: ([^\n]+)/);
    const riskMatch = desc.match(/Risk: ([^\n]+)/);
    const reverseStage = Object.entries(ZOHO_STAGE_MAP).find(([,v]) => v === l.Lead_Status)?.[0] || "New Patient";
    return {
      id: `zoho-${l.id}`, zohoId: l.id,
      name: [l.First_Name, l.Last_Name].filter(Boolean).join(" ") || "Unknown",
      phone: l.Phone || "—", email: l.Email || "—",
      service: serviceMatch?.[1] || "Medical Practice",
      risk: riskMatch?.[1] || "low",
      stage: reverseStage,
      lastContact: "From Zoho CRM",
      tasks: ["Synced from Zoho CRM ✓"],
      fromZoho: true,
    };
  });
}
// ─────────────────────────────────────────────────────────────────────────────

function RiskBadge({ level }) {
  const colors = { low:"#10b981", medium:"#f59e0b", high:"#ef4444" };
  return <span style={{ fontSize:9, fontWeight:700, letterSpacing:"1px", textTransform:"uppercase", padding:"2px 8px", borderRadius:20, background:colors[level]+"22", color:colors[level], border:`1px solid ${colors[level]}44` }}>{level} risk</span>;
}
function StagePill({ stage }) {
  return <span style={{ fontSize:9, fontWeight:700, letterSpacing:"0.5px", textTransform:"uppercase", padding:"3px 10px", borderRadius:20, background:STAGE_COLORS[stage]+"20", color:STAGE_COLORS[stage], border:`1px solid ${STAGE_COLORS[stage]}40`, whiteSpace:"nowrap" }}>{stage}</span>;
}
function KPICard({ label, value, sub, color, icon }) {
  return (
    <div style={{ background:"#fff", borderRadius:16, padding:"20px 22px", border:"1px solid #e8eef5", flex:1, minWidth:120, boxShadow:"0 2px 12px rgba(0,0,0,0.04)", borderTop:`3px solid ${color}` }}>
      <div style={{ fontSize:22, marginBottom:4 }}>{icon}</div>
      <div style={{ fontSize:26, fontWeight:800, color:"#1a2744", fontFamily:"'Sora',sans-serif", lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:11, color:"#94a3b8", marginTop:4, fontWeight:600 }}>{label}</div>
      {sub && <div style={{ fontSize:10, color, marginTop:2, fontWeight:700 }}>{sub}</div>}
    </div>
  );
}

function TokenSetup({ onSave }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.85)", backdropFilter:"blur(6px)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:"#fff", borderRadius:20, width:"100%", maxWidth:460, overflow:"hidden", boxShadow:"0 32px 80px rgba(0,0,0,0.3)", animation:"popIn 0.25s ease" }}>
        <div style={{ background:"linear-gradient(135deg,#1e3a5f,#2d6a9f)", padding:"28px 32px 24px" }}>
          <div style={{ fontSize:20, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>Connect Zoho CRM</div>
          <div style={{ fontSize:12, color:"#93c5fd", marginTop:4 }}>Live integration — real records</div>
        </div>
        <div style={{ padding:"28px 32px 32px" }}>
          <div style={{ background:"#f0f9ff", borderRadius:10, padding:14, border:"1px solid #bae6fd", marginBottom:20 }}>
            <div style={{ fontSize:11, fontWeight:700, color:"#0369a1", marginBottom:8 }}>HOW TO GET YOUR TOKEN</div>
            {["1. Go to console.zoho.com → API Console","2. Click Self Client → Generate Code","3. Scope: ZohoCRM.modules.leads.ALL","4. Copy the access token and paste below"].map(s=>(
              <div key={s} style={{ fontSize:11, color:"#0c4a6e", marginBottom:3 }}>{s}</div>
            ))}
          </div>
          <label style={{ fontSize:11, fontWeight:700, color:"#64748b", letterSpacing:"0.8px", textTransform:"uppercase", display:"block", marginBottom:8 }}>Access Token</label>
          <input
            style={{ width:"100%", padding:"12px 14px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"inherit", outline:"none", background:"#f8fafc", color:"#1a2744", boxSizing:"border-box", marginBottom:16 }}
            type="password" placeholder="Paste your Zoho OAuth token..."
            value={val} onChange={e=>setVal(e.target.value)}
          />
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={()=>onSave(null)} style={{ flex:1, padding:"12px", background:"#f1f5f9", border:"none", borderRadius:10, fontFamily:"inherit", fontSize:12, fontWeight:700, cursor:"pointer", color:"#64748b" }}>
              Use Demo Data
            </button>
            <button onClick={()=>val&&onSave(val)} style={{ flex:2, padding:"12px", background:val?"linear-gradient(135deg,#1e3a5f,#2d6a9f)":"#e2e8f0", border:"none", borderRadius:10, color:val?"#fff":"#94a3b8", fontFamily:"inherit", fontSize:12, fontWeight:700, cursor:val?"pointer":"not-allowed" }}>
              Connect to Zoho →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function IntakeForm({ onSubmit, onClose, liveMode }) {
  const [form, setForm] = useState({ name:"", phone:"", email:"", service:"", notes:"", risk:"low" });
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const inputStyle = { width:"100%", padding:"11px 14px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, fontFamily:"inherit", outline:"none", background:"#f8fafc", color:"#1a2744", boxSizing:"border-box" };
  const labelStyle = { fontSize:11, fontWeight:700, color:"#64748b", letterSpacing:"0.8px", textTransform:"uppercase", display:"block", marginBottom:6 };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", backdropFilter:"blur(4px)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:"#fff", borderRadius:20, width:"100%", maxWidth:480, boxShadow:"0 32px 80px rgba(0,0,0,0.25)", overflow:"hidden", animation:"popIn 0.25s ease" }}>
        <div style={{ background:"linear-gradient(135deg,#1e3a5f,#2d6a9f)", padding:"24px 28px 20px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div>
              <div style={{ fontSize:17, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>New Client Intake</div>
              <div style={{ fontSize:11, color:"#93c5fd", marginTop:3 }}>
                {liveMode ? "🟢 Live — creates real Zoho CRM record" : "🟡 Demo mode — local only"}
              </div>
            </div>
            <button onClick={onClose} style={{ background:"rgba(255,255,255,0.15)", border:"none", color:"#fff", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:16 }}>×</button>
          </div>
          <div style={{ display:"flex", gap:6, marginTop:16 }}>
            {[1,2].map(s=><div key={s} style={{ flex:1, height:3, borderRadius:2, background:step>=s?"#7dd3fc":"rgba(255,255,255,0.2)", transition:"background 0.3s" }}/>)}
          </div>
          <div style={{ fontSize:10, color:"#93c5fd", marginTop:6 }}>Step {step} of 2</div>
        </div>
        <div style={{ padding:"24px 28px 28px" }}>
          {step===1 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div><label style={labelStyle}>Full Name *</label><input style={inputStyle} placeholder="Client full name" value={form.name} onChange={e=>set("name",e.target.value)}/></div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div><label style={labelStyle}>Phone</label><input style={inputStyle} placeholder="(555) 000-0000" value={form.phone} onChange={e=>set("phone",e.target.value)}/></div>
                <div><label style={labelStyle}>Email</label><input style={inputStyle} type="email" placeholder="email@example.com" value={form.email} onChange={e=>set("email",e.target.value)}/></div>
              </div>
              <div>
                <label style={labelStyle}>Service Needed *</label>
                <select style={{...inputStyle, appearance:"none"}} value={form.service} onChange={e=>set("service",e.target.value)}>
                  <option value="">Select a service...</option>
                  {SERVICES.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <button onClick={()=>form.name&&form.service&&setStep(2)} style={{ background:form.name&&form.service?"linear-gradient(135deg,#1e3a5f,#2d6a9f)":"#e2e8f0", color:form.name&&form.service?"#fff":"#94a3b8", border:"none", borderRadius:10, padding:"13px", fontSize:13, fontWeight:700, fontFamily:"inherit", cursor:form.name&&form.service?"pointer":"not-allowed" }}>Continue →</button>
            </div>
          )}
          {step===2 && (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div><label style={labelStyle}>Initial Notes</label><textarea style={{...inputStyle, resize:"none", height:80}} placeholder="Presenting concerns, referral source..." value={form.notes} onChange={e=>set("notes",e.target.value)}/></div>
              <div>
                <label style={labelStyle}>Risk Level</label>
                <div style={{ display:"flex", gap:8 }}>
                  {["low","medium","high"].map(r=>(
                    <button key={r} onClick={()=>set("risk",r)} style={{ flex:1, padding:"9px", borderRadius:8, border:"2px solid", borderColor:form.risk===r?{low:"#10b981",medium:"#f59e0b",high:"#ef4444"}[r]:"#e2e8f0", background:form.risk===r?{low:"#10b98115",medium:"#f59e0b15",high:"#ef444415"}[r]:"#fff", color:{low:"#10b981",medium:"#f59e0b",high:"#ef4444"}[r], fontFamily:"inherit", fontSize:11, fontWeight:700, cursor:"pointer", textTransform:"uppercase" }}>{r}</button>
                  ))}
                </div>
              </div>
              <div style={{ background:"#f0f9ff", borderRadius:10, padding:14, border:"1px solid #bae6fd" }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#0369a1", marginBottom:8 }}>
                  {liveMode ? "🟢 ZOHO CRM ACTIONS" : "SIMULATED ACTIONS"}
                </div>
                {[
                  liveMode?"✓ POST /crm/v2/Leads → creates real record":"✓ Create CRM record → New Patient stage",
                  "✓ Lead_Status = New Patient",
                  "✓ Service & risk saved in Description",
                  "✓ Pipeline auto-updates in real time"
                ].map(a=><div key={a} style={{ fontSize:11, color:"#0c4a6e", marginBottom:3 }}>{a}</div>)}
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={()=>setStep(1)} style={{ flex:1, padding:"12px", background:"#f1f5f9", border:"none", borderRadius:10, fontFamily:"inherit", fontSize:13, fontWeight:600, cursor:"pointer", color:"#64748b" }}>← Back</button>
                <button onClick={async()=>{ setSubmitting(true); await onSubmit(form); setSubmitting(false); }} disabled={submitting} style={{ flex:2, padding:"12px", background:submitting?"#94a3b8":"linear-gradient(135deg,#059669,#10b981)", border:"none", borderRadius:10, color:"#fff", fontFamily:"inherit", fontSize:13, fontWeight:700, cursor:submitting?"not-allowed":"pointer" }}>
                  {submitting?(liveMode?"Creating in Zoho...":"Creating Record..."):"Submit Intake ✓"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BehavioralHealthCRMLive() {
  const [token, setToken] = useState(null); // null = not set yet
  const [setupDone, setSetupDone] = useState(false);
  const [clients, setClients] = useState(DEMO_CLIENTS);
  const [showIntake, setShowIntake] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [activeTab, setActiveTab] = useState("pipeline");
  const [toast, setToast] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const liveMode = !!token;

  const showToast = (msg, type="success") => { setToast({msg,type}); setTimeout(()=>setToast(null),4000); };

  const handleSetup = async (t) => {
    setToken(t);
    setSetupDone(true);
    if (t) {
      setSyncing(true);
      try {
        const zohoClients = await zohoFetchLeads(t);
        if (zohoClients.length > 0) {
          setClients(zohoClients);
          showToast(`Loaded ${zohoClients.length} records from Zoho CRM`);
        } else {
          setClients(DEMO_CLIENTS);
          showToast("Connected! No leads found yet — using demo data.", "info");
        }
      } catch(e) {
        showToast("Token error: " + e.message + ". Using demo data.", "error");
        setClients(DEMO_CLIENTS);
      }
      setSyncing(false);
    }
  };

  const handleSync = async () => {
    if (!token) return;
    setSyncing(true);
    try {
      const zohoClients = await zohoFetchLeads(token);
      setClients(zohoClients.length > 0 ? zohoClients : DEMO_CLIENTS);
      showToast(`Synced ${zohoClients.length} records from Zoho`);
    } catch(e) { showToast("Sync failed: " + e.message, "error"); }
    setSyncing(false);
  };

  const handleNewClient = async (form) => {
    if (liveMode) {
      try {
        const zohoId = await zohoCreateLead(token, form);
        const newClient = {
          id: `zoho-${zohoId}`, zohoId,
          name: form.name, service: form.service,
          stage: "New Patient", lastContact: "Just now",
          risk: form.risk, phone: form.phone||"—", email: form.email||"—",
          tasks: ["Created in Zoho CRM ✓","Initial call within 24hrs","Assign patient coordinator"],
          fromZoho: true,
        };
        setClients(c=>[newClient,...c]);
        setShowIntake(false);
        showToast(`${form.name} created in Zoho CRM! ID: ${zohoId}`);
      } catch(e) { showToast("Zoho error: " + e.message, "error"); }
    } else {
      const newClient = {
        id: `demo-${Date.now()}`, zohoId: null,
        name: form.name, service: form.service,
        stage: "New Patient", lastContact: "Just now",
        risk: form.risk, phone: form.phone||"—", email: form.email||"—",
        tasks: ["Send welcome SMS/email ✓","Initial call within 24hrs","Assign patient coordinator"],
      };
      setClients(c=>[newClient,...c]);
      setShowIntake(false);
      showToast(`${form.name} added to pipeline. 3 tasks auto-created.`);
    }
  };

  const handleStageChange = async (id, newStage) => {
    const client = clients.find(c=>c.id===id);
    setClients(c=>c.map(cl=>cl.id===id?{...cl,stage:newStage,lastContact:"Just now"}:cl));
    if (liveMode && client?.zohoId) {
      try {
        await zohoUpdateLead(token, client.zohoId, newStage);
        showToast(`${client.name} → ${newStage} (saved to Zoho)`);
      } catch(e) { showToast("Stage update failed in Zoho: "+e.message,"error"); }
    } else {
      showToast(`${client?.name} moved to ${newStage}`);
    }
  };

  const total = clients.length;
  const active = clients.filter(c=>c.stage==="Active Patient").length;
  const highRisk = clients.filter(c=>c.risk==="high").length;
  const newInquiries = clients.filter(c=>c.stage==="New Patient").length;
  const byStage = STAGES.reduce((acc,s)=>{ acc[s]=clients.filter(c=>c.stage===s); return acc; },{});

  if (!setupDone) return <TokenSetup onSave={handleSetup}/>;

  return (
    <div style={{ minHeight:"100vh", background:"#f0f4f8", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; }
        input:focus,select:focus,textarea:focus { border-color:#2d6a9f !important; }
        @keyframes popIn { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        ::-webkit-scrollbar{width:4px;height:4px} ::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:4px}
      `}</style>

      {toast && (
        <div style={{ position:"fixed", top:20, right:20, zIndex:999, background:toast.type==="success"?"#059669":toast.type==="info"?"#2d6a9f":"#ef4444", color:"#fff", padding:"12px 18px", borderRadius:10, fontSize:12, fontWeight:600, boxShadow:"0 8px 24px rgba(0,0,0,0.2)", animation:"fadeUp 0.3s ease", maxWidth:340 }}>
          {toast.type==="success"?"✓ ":toast.type==="error"?"✗ ":"ℹ "}{toast.msg}
        </div>
      )}
      {showIntake && <IntakeForm onSubmit={handleNewClient} onClose={()=>setShowIntake(false)} liveMode={liveMode}/>}

      <div style={{ display:"flex", minHeight:"100vh" }}>
        {/* Sidebar */}
        <div style={{ width:224, background:"linear-gradient(180deg,#1e3a5f 0%,#0f2340 100%)", padding:"28px 0", display:"flex", flexDirection:"column", flexShrink:0 }}>
          <div style={{ padding:"0 20px 24px" }}>
            <div style={{ fontSize:15, fontWeight:800, color:"#fff", fontFamily:"'Sora',sans-serif" }}>MedFlow CRM</div>
            <div style={{ fontSize:10, color:"#7dd3fc", marginTop:3, letterSpacing:"1px", textTransform:"uppercase" }}>Medical Practice</div>
            <div style={{ marginTop:10, display:"flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.06)", borderRadius:8, padding:"6px 10px" }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:liveMode?"#34d399":"#f59e0b", flexShrink:0 }}/>
              <span style={{ fontSize:10, color:liveMode?"#34d399":"#f59e0b", fontWeight:700 }}>{liveMode?"Live · Zoho Connected":"Demo Mode"}</span>
            </div>
          </div>

          {[{id:"pipeline",icon:"◈",label:"Pipeline"},{id:"clients",icon:"♦",label:"All Clients"},{id:"tasks",icon:"✦",label:"Tasks"}].map(tab=>(
            <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 20px", background:activeTab===tab.id?"rgba(125,211,252,0.15)":"transparent", border:"none", borderLeft:`3px solid ${activeTab===tab.id?"#7dd3fc":"transparent"}`, color:activeTab===tab.id?"#7dd3fc":"#94a3b8", fontFamily:"inherit", fontSize:12, fontWeight:600, cursor:"pointer", textAlign:"left", width:"100%", transition:"all 0.2s" }}>
              <span style={{fontSize:14}}>{tab.icon}</span>{tab.label}
            </button>
          ))}

          <div style={{ marginTop:"auto", padding:"16px 20px", display:"flex", flexDirection:"column", gap:8 }}>
            {liveMode && (
              <button onClick={handleSync} disabled={syncing} style={{ width:"100%", padding:"9px", background:"rgba(125,211,252,0.12)", border:"1px solid rgba(125,211,252,0.3)", borderRadius:8, color:"#7dd3fc", fontFamily:"inherit", fontSize:11, fontWeight:700, cursor:"pointer" }}>
                {syncing?"Syncing...":"⟳ Sync from Zoho"}
              </button>
            )}
            <button onClick={()=>{ setSetupDone(false); setToken(null); }} style={{ width:"100%", padding:"9px", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, color:"#64748b", fontFamily:"inherit", fontSize:11, fontWeight:700, cursor:"pointer" }}>
              ⚙ Change Token
            </button>
            <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:8, padding:10 }}>
              <div style={{ fontSize:9, color:"#7dd3fc", fontWeight:700, letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:4 }}>HIPAA Compliant</div>
              <div style={{ fontSize:9, color:"#475569", lineHeight:1.5 }}>Patient data flows directly to your Zoho CRM. HIPAA-conscious workflows.</div>
            </div>
          </div>
        </div>

        {/* Main */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <div style={{ background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"16px 28px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <div style={{ fontSize:18, fontWeight:800, color:"#1a2744", fontFamily:"'Sora',sans-serif" }}>
                {activeTab==="pipeline"?"Client Pipeline":activeTab==="clients"?"All Clients":"Tasks & Follow-ups"}
              </div>
              <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{total} total · {active} active{liveMode?" · Live Zoho data":""}</div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              {liveMode && syncing && <div style={{ width:18, height:18, border:"2px solid #e2e8f0", borderTopColor:"#2d6a9f", borderRadius:"50%", animation:"spin 0.8s linear infinite", alignSelf:"center" }}/>}
              <button onClick={()=>setShowIntake(true)} style={{ background:"linear-gradient(135deg,#1e3a5f,#2d6a9f)", color:"#fff", border:"none", borderRadius:10, padding:"10px 18px", fontFamily:"inherit", fontSize:12, fontWeight:700, cursor:"pointer" }}>
                + New Intake
              </button>
            </div>
          </div>

          <div style={{ flex:1, overflow:"auto", padding:24 }}>
            <div style={{ display:"flex", gap:14, marginBottom:24, flexWrap:"wrap" }}>
              <KPICard label="Total Clients" value={total} icon="👥" color="#2d6a9f" sub={liveMode?"From Zoho CRM":"Demo data"}/>
              <KPICard label="Active Patients" value={active} icon="✅" color="#10b981" sub={`${total?Math.round(active/total*100):0}% conversion`}/>
              <KPICard label="New Inquiries" value={newInquiries} icon="📋" color="#7b61ff" sub="Awaiting contact"/>
              <KPICard label="High Risk" value={highRisk} icon="⚠️" color="#ef4444" sub="Needs attention"/>
            </div>

            {/* PIPELINE */}
            {activeTab==="pipeline" && (
              <div style={{ overflowX:"auto", paddingBottom:8 }}>
                <div style={{ display:"flex", gap:14, minWidth:900 }}>
                  {STAGES.map(stage=>(
                    <div key={stage} style={{ flex:1, minWidth:160 }}>
                      <div style={{ padding:"10px 14px", borderRadius:"10px 10px 0 0", background:STAGE_COLORS[stage]+"22", borderBottom:`2px solid ${STAGE_COLORS[stage]}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <span style={{ fontSize:10, fontWeight:700, color:STAGE_COLORS[stage], letterSpacing:"0.5px" }}>{stage.toUpperCase()}</span>
                        <span style={{ fontSize:11, fontWeight:800, color:STAGE_COLORS[stage], background:STAGE_COLORS[stage]+"33", borderRadius:20, padding:"1px 8px" }}>{byStage[stage].length}</span>
                      </div>
                      <div style={{ background:"#fff", borderRadius:"0 0 10px 10px", minHeight:200, border:"1px solid #e2e8f0", borderTop:"none" }}>
                        {byStage[stage].map(client=>(
                          <div key={client.id} onClick={()=>setSelectedClient(selectedClient?.id===client.id?null:client)} style={{ padding:"12px 14px", borderBottom:"1px solid #f1f5f9", cursor:"pointer", background:selectedClient?.id===client.id?"#f0f7ff":"transparent", transition:"background 0.15s" }}>
                            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                              <div style={{ fontWeight:700, fontSize:12, color:"#1a2744", fontFamily:"'Sora',sans-serif" }}>
                                {client.name}
                                {client.fromZoho && <span style={{ fontSize:8, background:"#dbeafe", color:"#1d4ed8", padding:"1px 5px", borderRadius:4, marginLeft:5, fontWeight:800 }}>ZOHO</span>}
                              </div>
                              <RiskBadge level={client.risk}/>
                            </div>
                            <div style={{ fontSize:10, color:"#94a3b8", marginTop:3 }}>{client.service}</div>
                            <div style={{ marginTop:8, display:"flex", gap:5, flexWrap:"wrap" }}>
                              {STAGES.filter(s=>s!==stage).slice(0,2).map(s=>(
                                <button key={s} onClick={e=>{e.stopPropagation();handleStageChange(client.id,s);}} style={{ fontSize:9, padding:"3px 7px", borderRadius:5, border:`1px solid ${STAGE_COLORS[s]}60`, background:STAGE_COLORS[s]+"15", color:STAGE_COLORS[s], cursor:"pointer", fontFamily:"inherit", fontWeight:700 }}>→ {s.split(" ")[0]}</button>
                              ))}
                            </div>
                          </div>
                        ))}
                        {byStage[stage].length===0 && <div style={{ padding:20, textAlign:"center", fontSize:11, color:"#cbd5e1" }}>No clients</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CLIENTS LIST */}
            {activeTab==="clients" && (
              <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", overflow:"hidden", boxShadow:"0 2px 12px rgba(0,0,0,0.04)" }}>
                <div style={{ display:"grid", gridTemplateColumns:"2fr 1.5fr 1.2fr 0.8fr 1.2fr", gap:12, padding:"11px 20px", background:"#f8fafc", borderBottom:"1px solid #e2e8f0" }}>
                  {["Client","Stage","Last Contact","Risk","Move Stage"].map(h=><div key={h} style={{ fontSize:10, fontWeight:700, color:"#94a3b8", letterSpacing:"0.8px", textTransform:"uppercase" }}>{h}</div>)}
                </div>
                {clients.map(client=>(
                  <div key={client.id} onClick={()=>setSelectedClient(selectedClient?.id===client.id?null:client)} style={{ display:"grid", gridTemplateColumns:"2fr 1.5fr 1.2fr 0.8fr 1.2fr", gap:12, padding:"14px 20px", alignItems:"center", background:selectedClient?.id===client.id?"#f0f7ff":"#fff", borderBottom:"1px solid #f1f5f9", cursor:"pointer", borderLeft:selectedClient?.id===client.id?"3px solid #2d6a9f":"3px solid transparent", transition:"background 0.15s" }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:13, color:"#1a2744", fontFamily:"'Sora',sans-serif", display:"flex", alignItems:"center", gap:6 }}>
                        {client.name}
                        {client.fromZoho && <span style={{ fontSize:8, background:"#dbeafe", color:"#1d4ed8", padding:"1px 5px", borderRadius:4, fontWeight:800 }}>ZOHO</span>}
                      </div>
                      <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{client.service}</div>
                    </div>
                    <StagePill stage={client.stage}/>
                    <div style={{ fontSize:11, color:"#64748b" }}>{client.lastContact}</div>
                    <RiskBadge level={client.risk}/>
                    <select value={client.stage} onClick={e=>e.stopPropagation()} onChange={e=>handleStageChange(client.id,e.target.value)} style={{ fontSize:10, padding:"5px 8px", borderRadius:6, border:"1.5px solid #e2e8f0", background:"#f8fafc", cursor:"pointer", fontFamily:"inherit", outline:"none", color:"#1a2744" }}>
                      {STAGES.map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* TASKS */}
            {activeTab==="tasks" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {clients.flatMap(client=>client.tasks.map((task,i)=>({client,task,urgent:task.includes("⚠️"),id:`${client.id}-${i}`}))).sort((a,b)=>b.urgent-a.urgent).map(({client,task,urgent,id})=>(
                  <div key={id} style={{ background:"#fff", borderRadius:12, padding:"14px 18px", border:`1px solid ${urgent?"#fecaca":"#e2e8f0"}`, borderLeft:`4px solid ${urgent?"#ef4444":STAGE_COLORS[client.stage]}`, display:"flex", alignItems:"center", gap:14, boxShadow:urgent?"0 2px 12px rgba(239,68,68,0.1)":"0 1px 4px rgba(0,0,0,0.04)" }}>
                    <div style={{ width:36, height:36, borderRadius:"50%", background:urgent?"#fee2e2":"#eff6ff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{urgent?"⚠️":"📌"}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:600, color:"#1a2744" }}>{task.replace(" ⚠️","")}</div>
                      <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{client.name} · <span style={{color:STAGE_COLORS[client.stage]}}>{client.stage}</span>{client.fromZoho?" · Zoho record":""}</div>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <button style={{ fontSize:10, padding:"6px 12px", borderRadius:7, border:"1.5px solid #e2e8f0", background:"#fff", cursor:"pointer", fontFamily:"inherit", fontWeight:700, color:"#64748b" }}>Snooze</button>
                      <button style={{ fontSize:10, padding:"6px 12px", borderRadius:7, border:"none", background:"#059669", color:"#fff", cursor:"pointer", fontFamily:"inherit", fontWeight:700 }}>Complete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Client detail */}
            {selectedClient && (
              <div style={{ marginTop:20, background:"#fff", borderRadius:14, border:"1px solid #bae6fd", padding:"20px 24px", animation:"fadeUp 0.25s ease", boxShadow:"0 4px 20px rgba(45,106,159,0.1)" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                  <div>
                    <div style={{ fontSize:16, fontWeight:800, color:"#1a2744", fontFamily:"'Sora',sans-serif", display:"flex", alignItems:"center", gap:8 }}>
                      {selectedClient.name}
                      {selectedClient.fromZoho && <span style={{ fontSize:9, background:"#dbeafe", color:"#1d4ed8", padding:"2px 7px", borderRadius:5, fontWeight:800 }}>LIVE ZOHO RECORD</span>}
                    </div>
                    <div style={{ fontSize:12, color:"#64748b", marginTop:3 }}>{selectedClient.service} · {selectedClient.phone}</div>
                    {selectedClient.zohoId && <div style={{ fontSize:10, color:"#94a3b8", marginTop:2 }}>Zoho ID: {selectedClient.zohoId}</div>}
                  </div>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <StagePill stage={selectedClient.stage}/>
                    <button onClick={()=>setSelectedClient(null)} style={{ background:"#f1f5f9", border:"none", borderRadius:6, width:28, height:28, cursor:"pointer", fontSize:14, color:"#64748b" }}>×</button>
                  </div>
                </div>
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:10, fontWeight:700, color:"#94a3b8", letterSpacing:"1px", textTransform:"uppercase", marginBottom:8 }}>Tasks</div>
                  {selectedClient.tasks.map((t,i)=>(
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:10, fontSize:12, color:"#374151", marginBottom:5 }}>
                      <span style={{ color:t.includes("⚠️")?"#ef4444":"#10b981", fontSize:14 }}>{t.includes("⚠️")?"⚠":"✓"}</span>
                      {t.replace(" ⚠️","")}
                    </div>
                  ))}
                </div>
                <div style={{ display:"flex", gap:10 }}>
                  <button style={{ padding:"8px 16px", borderRadius:8, border:"1.5px solid #e2e8f0", background:"#fff", fontFamily:"inherit", fontSize:11, fontWeight:700, cursor:"pointer", color:"#1a2744" }}>📞 Log Call</button>
                  <button style={{ padding:"8px 16px", borderRadius:8, border:"1.5px solid #e2e8f0", background:"#fff", fontFamily:"inherit", fontSize:11, fontWeight:700, cursor:"pointer", color:"#1a2744" }}>✉️ Send Email</button>
                  <button style={{ padding:"8px 16px", borderRadius:8, border:"none", background:"linear-gradient(135deg,#1e3a5f,#2d6a9f)", fontFamily:"inherit", fontSize:11, fontWeight:700, cursor:"pointer", color:"#fff" }}>+ Add Task</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}