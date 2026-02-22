import { useState, useEffect } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// DB LAYER
// ─────────────────────────────────────────────────────────────────────────────
function useDB(key, init) {
  const [val, setVal] = useState(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : init; } catch { return init; }
  });
  const set = (v) => {
    const n = typeof v === "function" ? v(val) : v;
    setVal(n);
    try { localStorage.setItem(key, JSON.stringify(n)); } catch {}
  };
  return [val, set];
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS & HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const ADMIN = { username: "admin", password: "Admin@123", name: "Super Admin" };

const SEED_MM = [
  { id: "mm1", name: "Raju Yadav",  phone: "9876543210", password: "raju@123", upiId: "raju@upi",   active: true },
  { id: "mm2", name: "Suresh Milk", phone: "9123456789", password: "suresh@123", upiId: "suresh@upi", active: true },
];
const SEED_C = [
  { id: "c1", milkmanId: "mm1", name: "Ramesh Kumar", phone: "9001001001", password: "ram@123",  address: "House 12, Sector 4",   pricePerLitre: 60, active: true },
  { id: "c2", milkmanId: "mm1", name: "Sunita Devi",  phone: "9001001002", password: "sun@123",  address: "Flat 5, Green Colony", pricePerLitre: 65, active: true },
  { id: "c3", milkmanId: "mm2", name: "Manoj Singh",  phone: "9001001003", password: "man@123",  address: "Plot 7, Nehru Nagar",  pricePerLitre: 60, active: true },
];

const today = () => new Date().toISOString().slice(0,10);
const uid   = () => Math.random().toString(36).slice(2,9);
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtDate = (d) => { const [y,m,day]=d.split("-"); return `${day} ${months[+m-1]} ${y}`; };
const getLast = (n) => Array.from({length:n},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(n-1-i)); return d.toISOString().slice(0,10); });

// ─────────────────────────────────────────────────────────────────────────────
// SHARED UI
// ─────────────────────────────────────────────────────────────────────────────
const S = {
  input: { width:"100%", padding:"11px 14px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:14, boxSizing:"border-box", marginBottom:10, background:"#fafafa" },
  label: { fontSize:11, fontWeight:700, color:"#94a3b8", letterSpacing:1, textTransform:"uppercase", display:"block", marginBottom:5 },
  card:  { background:"#fff", borderRadius:16, padding:16, marginBottom:12, boxShadow:"0 2px 12px rgba(0,0,0,.07)" },
  row:   { display:"flex", justifyContent:"space-between", alignItems:"center" },
};

function badge(color) {
  const map = { green:["#dcfce7","#166534"], red:["#fee2e2","#991b1b"], yellow:["#fef9c3","#854d0e"], blue:["#dbeafe","#1e40af"], gray:["#f1f5f9","#475569"] };
  const [bg,tc] = map[color] || map.gray;
  return { padding:"4px 12px", borderRadius:20, fontSize:11, fontWeight:700, background:bg, color:tc, whiteSpace:"nowrap" };
}

function Btn({ children, onClick, color="#3b82f6", small, full, outline, style={} }) {
  return (
    <button onClick={onClick} style={{ padding:small?"7px 14px":"11px 20px", borderRadius:10, border:outline?`2px solid ${color}`:"none", background:outline?"transparent":color, color:outline?color:"#fff", fontWeight:700, fontSize:small?12:14, cursor:"pointer", width:full?"100%":undefined, ...style }}>
      {children}
    </button>
  );
}

function Input({ label, ...p }) {
  return <div><label style={S.label}>{label}</label><input style={S.input} {...p} /></div>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:100, display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
      <div style={{ background:"#fff", borderRadius:"20px 20px 0 0", width:"100%", maxWidth:480, maxHeight:"90vh", overflowY:"auto", padding:24 }}>
        <div style={{ ...S.row, marginBottom:16 }}>
          <h3 style={{ fontWeight:800, fontSize:17 }}>{title}</h3>
          <button onClick={onClose} style={{ background:"#f1f5f9", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontWeight:700, fontSize:16 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ msg, onDone }) {
  useEffect(() => { const t=setTimeout(onDone,2500); return ()=>clearTimeout(t); }, []);
  return <div style={{ position:"fixed", top:20, left:"50%", transform:"translateX(-50%)", background:"#1e293b", color:"#fff", padding:"12px 24px", borderRadius:12, zIndex:200, fontWeight:600, fontSize:14, boxShadow:"0 8px 24px rgba(0,0,0,.3)" }}>{msg}</div>;
}

function AppShell({ role, title, name, nav, page, setPage, logout, children }) {
  const themes = {
    admin:    { grad:"linear-gradient(135deg,#0f172a,#1e3a5f)", accent:"#38bdf8", active:"#0ea5e9" },
    milkman:  { grad:"linear-gradient(135deg,#064e3b,#065f46)", accent:"#34d399", active:"#10b981" },
    customer: { grad:"linear-gradient(135deg,#4c1d95,#6d28d9)", accent:"#a78bfa", active:"#7c3aed" },
  };
  const th = themes[role];
  return (
    <div style={{ display:"flex", flexDirection:"column", minHeight:"100vh" }}>
      <header style={{ background:th.grad, padding:"13px 18px", display:"flex", justifyContent:"space-between", alignItems:"center", position:"sticky", top:0, zIndex:10, boxShadow:"0 2px 16px rgba(0,0,0,.25)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:24 }}>🥛</span>
          <div><div style={{ color:"#fff", fontWeight:800, fontSize:16 }}>MilkMate</div><div style={{ color:th.accent, fontSize:11, fontWeight:600 }}>{title}</div></div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <span style={{ color:"rgba(255,255,255,.75)", fontSize:12, maxWidth:100, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{name}</span>
          <button onClick={logout} style={{ background:"rgba(255,255,255,.15)", border:"none", color:"#fff", padding:"6px 12px", borderRadius:8, cursor:"pointer", fontSize:11, fontWeight:700 }}>Logout</button>
        </div>
      </header>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:72 }}>{children}</div>
      <nav style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:"#fff", borderTop:"1px solid #e2e8f0", display:"flex", zIndex:10 }}>
        {nav.map(n => (
          <button key={n.id} onClick={()=>setPage(n.id)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", padding:"9px 0 6px", border:"none", background:"transparent", cursor:"pointer", color:page===n.id?th.active:"#94a3b8", gap:2, transition:"color .2s" }}>
            <span style={{ fontSize:20 }}>{n.icon}</span>
            <span style={{ fontSize:9, fontWeight:700 }}>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [milkmen,   setMilkmen]   = useDB("mm2_milkmen",   SEED_MM);
  const [customers, setCustomers] = useDB("mm2_customers", SEED_C);
  const [deliveries,setDeliveries]= useDB("mm2_deliveries",{});
  const [payments,  setPayments]  = useDB("mm2_payments",  []);
  const [user,  setUser]  = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (m) => setToast(m);
  const logout    = () => setUser(null);

  if (!user) return <LoginPage milkmen={milkmen} customers={customers} onLogin={setUser} />;

  const shared = { milkmen, setMilkmen, customers, setCustomers, deliveries, setDeliveries, payments, setPayments, showToast, logout };

  return (
    <div style={{ maxWidth:480, margin:"0 auto", minHeight:"100vh", background:"#f8fafc", fontFamily:"'Segoe UI',system-ui,sans-serif" }}>
      {toast && <Toast msg={toast} onDone={()=>setToast("")} />}
      {user.role==="admin"    && <AdminApp    {...shared} />}
      {user.role==="milkman"  && <MilkmanApp  {...shared} milkmanId={user.id} />}
      {user.role==="customer" && <CustomerApp {...shared} customerId={user.id} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────────────
function LoginPage({ milkmen, customers, onLogin }) {
  const [tab,setTab]=useState("admin");
  const [un,setUn]=useState(""); const [pw,setPw]=useState("");
  const [err,setErr]=useState(""); const [show,setShow]=useState(false);

  const tabs=[{id:"admin",label:"👑 Admin"},{id:"milkman",label:"🛵 Milkman"},{id:"customer",label:"🏠 Customer"}];
  const hints={admin:"admin / Admin@123",milkman:"9876543210 / raju@123",customer:"9001001001 / ram@123"};

  const doLogin=()=>{
    setErr("");
    if(tab==="admin"){
      if(un===ADMIN.username && pw===ADMIN.password) onLogin({role:"admin",id:"admin"});
      else setErr("Invalid credentials");
    } else if(tab==="milkman"){
      const m=milkmen.find(x=>x.phone===un&&x.password===pw&&x.active);
      if(m) onLogin({role:"milkman",id:m.id}); else setErr("Invalid phone or password");
    } else {
      const c=customers.find(x=>x.phone===un&&x.password===pw&&x.active);
      if(c) onLogin({role:"customer",id:c.id}); else setErr("Invalid phone or password");
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(160deg,#0f172a 0%,#1e3a5f 55%,#0369a1 100%)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ marginBottom:32, textAlign:"center" }}>
        <div style={{ fontSize:60 }}>🥛</div>
        <h1 style={{ color:"#fff", fontSize:36, fontWeight:900, letterSpacing:-1, margin:0 }}>MilkMate</h1>
        <p style={{ color:"#94a3b8", fontSize:14, margin:"6px 0 0" }}>Smart Milk Delivery Platform</p>
      </div>
      <div style={{ background:"#fff", borderRadius:24, padding:28, width:"100%", maxWidth:380, boxShadow:"0 24px 64px rgba(0,0,0,.35)" }}>
        <div style={{ display:"flex", gap:4, background:"#f1f5f9", borderRadius:12, padding:4, marginBottom:22 }}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>{setTab(t.id);setErr("");setUn("");setPw("");}}
              style={{ flex:1, padding:"8px 0", borderRadius:9, border:"none", background:tab===t.id?"#fff":"transparent", fontWeight:700, fontSize:11, cursor:"pointer", color:tab===t.id?"#1e293b":"#94a3b8", boxShadow:tab===t.id?"0 1px 4px rgba(0,0,0,.12)":"none", transition:"all .2s" }}>
              {t.label}
            </button>
          ))}
        </div>
        <Input label={tab==="admin"?"Username":"Phone Number"} value={un} onChange={e=>setUn(e.target.value)} placeholder={tab==="admin"?"admin":"10-digit phone"} />
        <div style={{ position:"relative" }}>
          <Input label="Password" type={show?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doLogin()} placeholder="••••••••" />
          <button onClick={()=>setShow(!show)} style={{ position:"absolute", right:12, top:26, background:"none", border:"none", cursor:"pointer", color:"#94a3b8", fontSize:16 }}>{show?"🙈":"👁"}</button>
        </div>
        {err && <div style={{ color:"#ef4444", fontSize:13, marginBottom:10, background:"#fef2f2", padding:"8px 12px", borderRadius:8 }}>⚠ {err}</div>}
        <Btn full onClick={doLogin} color="#0ea5e9" style={{ marginTop:4 }}>Login →</Btn>
        <p style={{ textAlign:"center", fontSize:11, color:"#94a3b8", marginTop:14, background:"#f8fafc", padding:"8px 12px", borderRadius:8 }}>Demo: {hints[tab]}</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────────────────────────────────────
function AdminApp(props) {
  const [page,setPage]=useState("dashboard");
  const nav=[{id:"dashboard",icon:"📊",label:"Overview"},{id:"milkmen",icon:"🛵",label:"Milkmen"},{id:"customers",icon:"👥",label:"Customers"},{id:"pricing",icon:"💰",label:"Pricing"},{id:"reports",icon:"📋",label:"Reports"}];
  return (
    <AppShell role="admin" title="Admin Panel" name={ADMIN.name} nav={nav} page={page} setPage={setPage} logout={props.logout}>
      {page==="dashboard" && <AdminDash    {...props} />}
      {page==="milkmen"   && <AdminMilkmen {...props} />}
      {page==="customers" && <AdminCusts   {...props} />}
      {page==="pricing"   && <AdminPricing {...props} />}
      {page==="reports"   && <AdminReports {...props} />}
    </AppShell>
  );
}

function AdminDash({ milkmen, customers, deliveries, payments }) {
  const t=today();
  const delivered=Object.values(deliveries).filter(d=>d.date===t&&d.status==="delivered");
  const litres=delivered.reduce((s,d)=>s+d.qty,0);
  const revenue=payments.filter(p=>p.status==="paid").reduce((s,p)=>s+p.amount,0);
  const pending=payments.filter(p=>p.status==="pending").reduce((s,p)=>s+p.amount,0);
  const stats=[
    ["🛵","Milkmen",milkmen.filter(m=>m.active).length,"#0ea5e9"],
    ["👥","Customers",customers.filter(c=>c.active).length,"#10b981"],
    ["🥛","Litres Today",`${litres}L`,"#8b5cf6"],
    ["✅","Deliveries",delivered.length,"#06b6d4"],
    ["💰","Revenue",`₹${revenue}`,"#f59e0b"],
    ["⏳","Pending",`₹${pending}`,"#ef4444"],
  ];
  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <div style={{ ...S.card, background:"linear-gradient(135deg,#0f172a,#1e3a5f)", marginBottom:16 }}>
        <div style={{ color:"#38bdf8", fontSize:11, fontWeight:700 }}>ADMIN DASHBOARD</div>
        <div style={{ color:"#fff", fontSize:22, fontWeight:900, margin:"4px 0" }}>Good {new Date().getHours()<12?"Morning":"Afternoon"}, Admin 👋</div>
        <div style={{ color:"#94a3b8", fontSize:13 }}>{fmtDate(t)}</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:20 }}>
        {stats.map(([icon,label,val,color])=>(
          <div key={label} style={{ background:"#fff", borderRadius:14, padding:12, textAlign:"center", boxShadow:"0 2px 8px rgba(0,0,0,.07)", borderTop:`3px solid ${color}` }}>
            <div style={{ fontSize:22 }}>{icon}</div>
            <div style={{ fontSize:16, fontWeight:800, color }}>{val}</div>
            <div style={{ fontSize:10, color:"#94a3b8", fontWeight:600 }}>{label}</div>
          </div>
        ))}
      </div>
      <h3 style={{ fontWeight:700, marginBottom:10 }}>Milkmen Today</h3>
      {milkmen.map(m=>{
        const mc=customers.filter(c=>c.milkmanId===m.id&&c.active).length;
        const md=Object.values(deliveries).filter(d=>{const c=customers.find(x=>x.id===d.customerId);return c?.milkmanId===m.id&&d.date===t&&d.status==="delivered";}).length;
        return (
          <div key={m.id} style={{ ...S.card, borderLeft:`4px solid ${m.active?"#10b981":"#ef4444"}` }}>
            <div style={S.row}>
              <div>
                <div style={{ fontWeight:700 }}>{m.name}</div>
                <div style={{ fontSize:12, color:"#64748b" }}>📞 {m.phone}</div>
                <div style={{ fontSize:12, color:"#64748b" }}>{mc} customers | {md} delivered today</div>
              </div>
              <span style={badge(m.active?"green":"red")}>{m.active?"Active":"Off"}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminMilkmen({ milkmen, setMilkmen, customers, showToast }) {
  const [modal,setModal]=useState(null);
  const [form,setForm]=useState({name:"",phone:"",password:"",upiId:""});
  const [pwFor,setPwFor]=useState(null); const [newPw,setNewPw]=useState("");
  const F=(k)=>e=>setForm(p=>({...p,[k]:e.target.value}));

  const save=()=>{
    if(!form.name||!form.phone||!form.password||!form.upiId) return showToast("Fill all fields");
    if(modal==="add") setMilkmen(p=>[...p,{...form,id:uid(),active:true}]);
    else setMilkmen(p=>p.map(m=>m.id===modal?{...m,...form}:m));
    setModal(null); showToast(modal==="add"?"Milkman added!":"Updated!");
  };
  const toggle=(id)=>{ setMilkmen(p=>p.map(m=>m.id===id?{...m,active:!m.active}:m)); showToast("Status updated"); };
  const changePw=()=>{
    if(!newPw||newPw.length<6) return showToast("Min 6 characters");
    setMilkmen(p=>p.map(m=>m.id===pwFor?{...m,password:newPw}:m));
    setPwFor(null); setNewPw(""); showToast("Password changed!");
  };

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <div style={{ ...S.row, marginBottom:16 }}>
        <h2 style={{ fontSize:20, fontWeight:800 }}>Milkmen Management</h2>
        <Btn small color="#0ea5e9" onClick={()=>{setModal("add");setForm({name:"",phone:"",password:"",upiId:""});}}>+ Add</Btn>
      </div>
      {milkmen.map(m=>(
        <div key={m.id} style={{ ...S.card, opacity:m.active?1:.65 }}>
          <div style={{ ...S.row, marginBottom:10 }}>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{m.name}</div>
              <div style={{ fontSize:12, color:"#64748b" }}>📞 {m.phone}</div>
              <div style={{ fontSize:12, color:"#64748b" }}>UPI: {m.upiId}</div>
              <div style={{ fontSize:12, color:"#0ea5e9", fontWeight:600 }}>👥 {customers.filter(c=>c.milkmanId===m.id&&c.active).length} customers</div>
            </div>
            <span style={badge(m.active?"green":"red")}>{m.active?"Active":"Inactive"}</span>
          </div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            <Btn small color="#0ea5e9" onClick={()=>{setModal(m.id);setForm({name:m.name,phone:m.phone,password:m.password,upiId:m.upiId});}}>✏ Edit</Btn>
            <Btn small color="#8b5cf6" onClick={()=>{setPwFor(m.id);setNewPw("");}}>🔑 Password</Btn>
            <Btn small color={m.active?"#ef4444":"#10b981"} onClick={()=>toggle(m.id)}>{m.active?"Deactivate":"Activate"}</Btn>
          </div>
        </div>
      ))}
      {modal && (
        <Modal title={modal==="add"?"Add Milkman":"Edit Milkman"} onClose={()=>setModal(null)}>
          <Input label="Full Name" value={form.name} onChange={F("name")} />
          <Input label="Phone Number" value={form.phone} onChange={F("phone")} />
          <Input label="Password" value={form.password} onChange={F("password")} />
          <Input label="UPI ID" value={form.upiId} onChange={F("upiId")} />
          <Btn full color="#0ea5e9" onClick={save}>Save Milkman</Btn>
        </Modal>
      )}
      {pwFor && (
        <Modal title="Change Password" onClose={()=>setPwFor(null)}>
          <Input label="New Password (min 6 chars)" type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} />
          <Btn full color="#8b5cf6" onClick={changePw}>Update Password</Btn>
        </Modal>
      )}
    </div>
  );
}

function AdminCusts({ customers, setCustomers, milkmen, showToast }) {
  const [filter,setFilter]=useState("all");
  const [pwFor,setPwFor]=useState(null); const [newPw,setNewPw]=useState("");
  const list=filter==="all"?customers:customers.filter(c=>c.milkmanId===filter);

  const toggle=(id)=>{ setCustomers(p=>p.map(c=>c.id===id?{...c,active:!c.active}:c)); showToast("Updated"); };
  const changePw=()=>{
    if(!newPw||newPw.length<6) return showToast("Min 6 chars");
    setCustomers(p=>p.map(c=>c.id===pwFor?{...c,password:newPw}:c));
    setPwFor(null); setNewPw(""); showToast("Password changed!");
  };

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:12 }}>All Customers</h2>
      <select style={{ ...S.input, marginBottom:16 }} value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="all">All Milkmen</option>
        {milkmen.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      {list.map(c=>{
        const mm=milkmen.find(m=>m.id===c.milkmanId);
        return (
          <div key={c.id} style={{ ...S.card, opacity:c.active?1:.65 }}>
            <div style={{ ...S.row, marginBottom:8 }}>
              <div>
                <div style={{ fontWeight:700 }}>{c.name}</div>
                <div style={{ fontSize:12, color:"#64748b" }}>📞 {c.phone} | {c.address}</div>
                <div style={{ fontSize:12, color:"#0ea5e9" }}>🛵 {mm?.name} | ₹{c.pricePerLitre}/L</div>
              </div>
              <span style={badge(c.active?"green":"red")}>{c.active?"Active":"Off"}</span>
            </div>
            <div style={{ display:"flex", gap:6 }}>
              <Btn small color="#8b5cf6" onClick={()=>{setPwFor(c.id);setNewPw("");}}>🔑 Password</Btn>
              <Btn small color={c.active?"#ef4444":"#10b981"} onClick={()=>toggle(c.id)}>{c.active?"Deactivate":"Activate"}</Btn>
            </div>
          </div>
        );
      })}
      {pwFor && (
        <Modal title="Change Customer Password" onClose={()=>setPwFor(null)}>
          <Input label="New Password (min 6 chars)" type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} />
          <Btn full color="#8b5cf6" onClick={changePw}>Update Password</Btn>
        </Modal>
      )}
    </div>
  );
}

function AdminPricing({ customers, setCustomers, milkmen, showToast }) {
  const [filter,setFilter]=useState("all");
  const [bulk,setBulk]=useState("");
  const [editId,setEditId]=useState(null); const [editPr,setEditPr]=useState("");
  const list=(filter==="all"?customers:customers.filter(c=>c.milkmanId===filter)).filter(c=>c.active);

  const applyBulk=()=>{
    const p=+bulk; if(!p||p<1) return showToast("Enter valid price");
    setCustomers(prev=>prev.map(c=>list.find(x=>x.id===c.id)?{...c,pricePerLitre:p}:c));
    showToast(`₹${p}/L applied to ${list.length} customers`); setBulk("");
  };
  const saveOne=(id)=>{
    const p=+editPr; if(!p||p<1) return showToast("Invalid");
    setCustomers(prev=>prev.map(c=>c.id===id?{...c,pricePerLitre:p}:c));
    setEditId(null); showToast("Price updated!");
  };

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16 }}>Cost Management</h2>
      <div style={{ ...S.card, background:"linear-gradient(135deg,#fefce8,#fef3c7)", border:"1px solid #fde68a" }}>
        <h3 style={{ fontWeight:700, marginBottom:12 }}>⚡ Bulk Price Update</h3>
        <select style={{ ...S.input }} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="all">All Customers</option>
          {milkmen.map(m=><option key={m.id} value={m.id}>{m.name}'s customers</option>)}
        </select>
        <div style={{ display:"flex", gap:8 }}>
          <input style={{ ...S.input, marginBottom:0, flex:1 }} placeholder="New ₹/Litre" type="number" value={bulk} onChange={e=>setBulk(e.target.value)} />
          <Btn color="#f59e0b" onClick={applyBulk}>Apply to {list.length}</Btn>
        </div>
      </div>
      <h3 style={{ fontWeight:700, margin:"16px 0 10px" }}>Individual Pricing</h3>
      {list.map(c=>{
        const mm=milkmen.find(m=>m.id===c.milkmanId);
        return (
          <div key={c.id} style={S.card}>
            <div style={S.row}>
              <div>
                <div style={{ fontWeight:700 }}>{c.name}</div>
                <div style={{ fontSize:12, color:"#64748b" }}>{mm?.name}</div>
              </div>
              {editId===c.id ? (
                <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                  <input style={{ ...S.input, marginBottom:0, width:80, padding:"7px 10px" }} type="number" value={editPr} onChange={e=>setEditPr(e.target.value)} />
                  <Btn small color="#10b981" onClick={()=>saveOne(c.id)}>✓</Btn>
                  <Btn small color="#94a3b8" onClick={()=>setEditId(null)}>✕</Btn>
                </div>
              ) : (
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <span style={{ fontWeight:800, color:"#f59e0b", fontSize:16 }}>₹{c.pricePerLitre}/L</span>
                  <Btn small color="#0ea5e9" onClick={()=>{setEditId(c.id);setEditPr(c.pricePerLitre);}}>✏</Btn>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminReports({ milkmen, customers, deliveries, payments }) {
  const [f,setF]=useState("all");
  const filtC=f==="all"?customers:customers.filter(c=>c.milkmanId===f);
  const filtDels=Object.values(deliveries).filter(d=>{const c=customers.find(x=>x.id===d.customerId);return f==="all"||c?.milkmanId===f;});
  const litres=filtDels.filter(d=>d.status==="delivered").reduce((s,d)=>s+d.qty,0);
  const revenue=payments.filter(p=>{const c=customers.find(x=>x.id===p.customerId);return p.status==="paid"&&(f==="all"||c?.milkmanId===f);}).reduce((s,p)=>s+p.amount,0);
  const pend=payments.filter(p=>{const c=customers.find(x=>x.id===p.customerId);return p.status==="pending"&&(f==="all"||c?.milkmanId===f);}).reduce((s,p)=>s+p.amount,0);

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:12 }}>Reports</h2>
      <select style={{ ...S.input, marginBottom:16 }} value={f} onChange={e=>setF(e.target.value)}>
        <option value="all">All Milkmen</option>
        {milkmen.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20 }}>
        {[[`${litres}L`,"Total Litres","#8b5cf6"],[`₹${revenue}`,"Revenue","#10b981"],[`₹${pend}`,"Pending","#f59e0b"],[filtC.filter(c=>c.active).length,"Customers","#0ea5e9"]].map(([v,l,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:14, padding:14, textAlign:"center", boxShadow:"0 2px 8px rgba(0,0,0,.07)" }}>
            <div style={{ fontSize:22, fontWeight:800, color:c }}>{v}</div>
            <div style={{ fontSize:11, color:"#94a3b8", fontWeight:600 }}>{l}</div>
          </div>
        ))}
      </div>
      <h3 style={{ fontWeight:700, marginBottom:10 }}>Per Milkman</h3>
      {milkmen.filter(m=>f==="all"||m.id===f).map(m=>{
        const mc=customers.filter(c=>c.milkmanId===m.id&&c.active).length;
        const ml=Object.values(deliveries).filter(d=>{const c=customers.find(x=>x.id===d.customerId);return c?.milkmanId===m.id&&d.status==="delivered";}).reduce((s,d)=>s+d.qty,0);
        const mr=payments.filter(p=>{const c=customers.find(x=>x.id===p.customerId);return c?.milkmanId===m.id&&p.status==="paid";}).reduce((s,p)=>s+p.amount,0);
        return (
          <div key={m.id} style={S.card}>
            <div style={{ fontWeight:700, marginBottom:10 }}>{m.name}</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, fontSize:12, textAlign:"center" }}>
              <div><div style={{ fontWeight:800, color:"#0ea5e9" }}>{mc}</div><div style={{ color:"#94a3b8" }}>Customers</div></div>
              <div><div style={{ fontWeight:800, color:"#8b5cf6" }}>{ml}L</div><div style={{ color:"#94a3b8" }}>Litres</div></div>
              <div><div style={{ fontWeight:800, color:"#10b981" }}>₹{mr}</div><div style={{ color:"#94a3b8" }}>Revenue</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MILKMAN
// ─────────────────────────────────────────────────────────────────────────────
function MilkmanApp(props) {
  const [page,setPage]=useState("dashboard");
  const mm=props.milkmen.find(m=>m.id===props.milkmanId);
  const nav=[{id:"dashboard",icon:"📊",label:"Dashboard"},{id:"delivery",icon:"🥛",label:"Delivery"},{id:"customers",icon:"👥",label:"Customers"},{id:"payments",icon:"💳",label:"Payments"},{id:"reports",icon:"📋",label:"Reports"}];
  return (
    <AppShell role="milkman" title="Milkman" name={mm?.name} nav={nav} page={page} setPage={setPage} logout={props.logout}>
      {page==="dashboard" && <MMDash      {...props} mm={mm} />}
      {page==="delivery"  && <MMDelivery  {...props} mm={mm} />}
      {page==="customers" && <MMCustomers {...props} mm={mm} />}
      {page==="payments"  && <MMPayments  {...props} mm={mm} />}
      {page==="reports"   && <MMReports   {...props} mm={mm} />}
    </AppShell>
  );
}

function MMDash({ milkmanId, customers, deliveries, payments, mm }) {
  const t=today();
  const myCusts=customers.filter(c=>c.milkmanId===milkmanId&&c.active);
  const todayDels=myCusts.map(c=>deliveries[`${c.id}_${t}`]).filter(Boolean);
  const delivered=todayDels.filter(d=>d.status==="delivered");
  const litres=delivered.reduce((s,d)=>s+d.qty,0);
  const pend=payments.filter(p=>p.milkmanId===milkmanId&&p.status==="pending").reduce((s,p)=>s+p.amount,0);
  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <div style={{ ...S.card, background:"linear-gradient(135deg,#064e3b,#065f46)" }}>
        <div style={{ color:"#6ee7b7", fontSize:11, fontWeight:700 }}>TODAY — {fmtDate(t)}</div>
        <div style={{ color:"#fff", fontSize:26, fontWeight:900, margin:"4px 0" }}>{delivered.length}/{myCusts.length} Delivered</div>
        <div style={{ color:"#34d399", fontSize:14 }}>🥛 {litres}L out | ⏳ ₹{pend} pending</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, margin:"12px 0" }}>
        {[["👥",myCusts.length,"Customers","#0ea5e9"],["✅",delivered.length,"Delivered","#10b981"],["🥛",`${litres}L`,"Litres","#8b5cf6"],["⏳",`₹${pend}`,"Pending","#f59e0b"]].map(([i,v,l,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:14, padding:14, boxShadow:"0 2px 8px rgba(0,0,0,.07)", textAlign:"center" }}>
            <div style={{ fontSize:22 }}>{i}</div>
            <div style={{ fontSize:20, fontWeight:800, color:c }}>{v}</div>
            <div style={{ fontSize:11, color:"#94a3b8" }}>{l}</div>
          </div>
        ))}
      </div>
      <h3 style={{ fontWeight:700, marginBottom:10 }}>Today's Delivery Status</h3>
      {myCusts.map(c=>{
        const d=deliveries[`${c.id}_${t}`];
        return (
          <div key={c.id} style={{ ...S.card, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div><div style={{ fontWeight:600 }}>{c.name}</div><div style={{ fontSize:12, color:"#64748b" }}>{c.address}</div></div>
            <span style={badge(d?.status==="delivered"?"green":d?.status==="absent"?"red":"gray")}>
              {d?.status==="delivered"?`✅ ${d.qty}L`:d?.status==="absent"?"❌ Absent":"⏳"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function MMDelivery({ milkmanId, customers, deliveries, setDeliveries, showToast }) {
  const [date,setDate]=useState(today());
  const myCusts=customers.filter(c=>c.milkmanId===milkmanId&&c.active);
  const allDone=myCusts.length>0&&myCusts.every(c=>deliveries[`${c.id}_${date}`]);
  const mark=(cId,status,qty)=>{
    setDeliveries(p=>({...p,[`${cId}_${date}`]:{customerId:cId,milkmanId,date,status,qty:status==="delivered"?qty:0}}));
    showToast(status==="delivered"?`✅ ${qty}L marked`:"❌ Marked absent");
  };
  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16 }}>Mark Delivery</h2>
      <div style={{ ...S.card, background:"#f0fdf4", marginBottom:16 }}>
        <label style={S.label}>Date</label>
        <input type="date" style={S.input} value={date} max={today()} onChange={e=>setDate(e.target.value)} />
        {allDone&&<span style={badge("green")}>✅ All {myCusts.length} customers marked</span>}
      </div>
      {myCusts.map(c=>(
        <DeliveryCard key={c.id} customer={c} delivery={deliveries[`${c.id}_${date}`]} onMark={mark} />
      ))}
    </div>
  );
}

function DeliveryCard({ customer, delivery, onMark }) {
  const [qty,setQty]=useState(delivery?.qty||1);
  return (
    <div style={{ ...S.card, marginBottom:10 }}>
      <div style={{ ...S.row, marginBottom:10 }}>
        <div>
          <div style={{ fontWeight:700, fontSize:15 }}>{customer.name}</div>
          <div style={{ fontSize:12, color:"#64748b" }}>{customer.address}</div>
          <div style={{ fontSize:13, color:"#10b981", fontWeight:600 }}>₹{customer.pricePerLitre}/L</div>
        </div>
        {delivery&&<span style={badge(delivery.status==="delivered"?"green":"red")}>{delivery.status==="delivered"?`✅ ${delivery.qty}L`:"❌ Absent"}</span>}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, background:"#f8fafc", padding:"6px 10px", borderRadius:10, border:"1px solid #e2e8f0", flex:1 }}>
          <button onClick={()=>setQty(q=>Math.max(0.5,+(q-0.5).toFixed(1)))} style={{ width:28, height:28, borderRadius:6, border:"1px solid #e2e8f0", background:"#fff", cursor:"pointer", fontSize:18 }}>−</button>
          <span style={{ fontWeight:800, minWidth:40, textAlign:"center" }}>{qty}L</span>
          <button onClick={()=>setQty(q=>+(q+0.5).toFixed(1))} style={{ width:28, height:28, borderRadius:6, border:"1px solid #e2e8f0", background:"#fff", cursor:"pointer", fontSize:18 }}>+</button>
        </div>
        <Btn small color="#10b981" onClick={()=>onMark(customer.id,"delivered",qty)}>✅</Btn>
        <Btn small color="#ef4444" onClick={()=>onMark(customer.id,"absent",0)}>❌</Btn>
      </div>
    </div>
  );
}

function MMCustomers({ milkmanId, customers, setCustomers, showToast }) {
  const [modal,setModal]=useState(null);
  const [form,setForm]=useState({name:"",phone:"",address:"",password:"",pricePerLitre:60});
  const [pwFor,setPwFor]=useState(null); const [newPw,setNewPw]=useState("");
  const myCusts=customers.filter(c=>c.milkmanId===milkmanId);
  const F=(k)=>e=>setForm(p=>({...p,[k]:e.target.value}));

  const save=()=>{
    if(!form.name||!form.phone||!form.password) return showToast("Fill required fields");
    if(modal==="add") setCustomers(p=>[...p,{...form,id:uid(),milkmanId,active:true,pricePerLitre:+form.pricePerLitre}]);
    else setCustomers(p=>p.map(c=>c.id===modal?{...c,...form,pricePerLitre:+form.pricePerLitre}:c));
    setModal(null); showToast(modal==="add"?"Customer added!":"Updated!");
  };
  const toggle=(id)=>{ setCustomers(p=>p.map(c=>c.id===id?{...c,active:!c.active}:c)); showToast("Updated"); };
  const changePw=()=>{
    if(!newPw||newPw.length<6) return showToast("Min 6 chars");
    setCustomers(p=>p.map(c=>c.id===pwFor?{...c,password:newPw}:c));
    setPwFor(null); setNewPw(""); showToast("Password changed!");
  };

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <div style={{ ...S.row, marginBottom:16 }}>
        <h2 style={{ fontSize:20, fontWeight:800 }}>My Customers</h2>
        <Btn small color="#10b981" onClick={()=>{setModal("add");setForm({name:"",phone:"",address:"",password:"",pricePerLitre:60});}}>+ Add</Btn>
      </div>
      {myCusts.map(c=>(
        <div key={c.id} style={{ ...S.card, opacity:c.active?1:.65 }}>
          <div style={{ ...S.row, marginBottom:8 }}>
            <div>
              <div style={{ fontWeight:700 }}>{c.name}</div>
              <div style={{ fontSize:12, color:"#64748b" }}>📞 {c.phone}</div>
              <div style={{ fontSize:12, color:"#64748b" }}>{c.address}</div>
              <div style={{ fontSize:12, color:"#10b981", fontWeight:600 }}>₹{c.pricePerLitre}/L</div>
            </div>
            <span style={badge(c.active?"green":"red")}>{c.active?"Active":"Off"}</span>
          </div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            <Btn small color="#10b981" onClick={()=>{setModal(c.id);setForm({name:c.name,phone:c.phone,address:c.address,password:c.password,pricePerLitre:c.pricePerLitre});}}>✏ Edit</Btn>
            <Btn small color="#8b5cf6" onClick={()=>{setPwFor(c.id);setNewPw("");}}>🔑 Password</Btn>
            <Btn small color={c.active?"#ef4444":"#10b981"} onClick={()=>toggle(c.id)}>{c.active?"Deactivate":"Activate"}</Btn>
          </div>
        </div>
      ))}
      {modal&&(
        <Modal title={modal==="add"?"Add Customer":"Edit Customer"} onClose={()=>setModal(null)}>
          <Input label="Full Name *" value={form.name} onChange={F("name")} />
          <Input label="Phone *" value={form.phone} onChange={F("phone")} />
          <Input label="Address" value={form.address} onChange={F("address")} />
          <Input label="Password *" value={form.password} onChange={F("password")} />
          <Input label="Price per Litre ₹" type="number" value={form.pricePerLitre} onChange={F("pricePerLitre")} />
          <Btn full color="#10b981" onClick={save}>Save Customer</Btn>
        </Modal>
      )}
      {pwFor&&(
        <Modal title="Change Password" onClose={()=>setPwFor(null)}>
          <Input label="New Password" type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} />
          <Btn full color="#8b5cf6" onClick={changePw}>Update Password</Btn>
        </Modal>
      )}
    </div>
  );
}

function MMPayments({ milkmanId, customers, deliveries, payments, setPayments, mm, showToast }) {
  const [selC,setSelC]=useState(""); const [from,setFrom]=useState(""); const [to,setTo]=useState(today());
  const [preview,setPreview]=useState(null);
  const myCusts=customers.filter(c=>c.milkmanId===milkmanId&&c.active);

  const calc=()=>{
    const c=myCusts.find(x=>x.id===selC); if(!c) return showToast("Select customer");
    const dels=Object.values(deliveries).filter(d=>d.customerId===c.id&&d.status==="delivered"&&(!from||d.date>=from)&&d.date<=to);
    const litres=dels.reduce((s,d)=>s+d.qty,0);
    setPreview({customer:c,dels,litres,total:litres*c.pricePerLitre});
  };
  const send=()=>{
    if(!preview) return;
    setPayments(p=>[{id:uid(),customerId:preview.customer.id,milkmanId,customerName:preview.customer.name,amount:preview.total,litres:preview.litres,upiId:mm?.upiId,status:"pending",requestedAt:new Date().toISOString()},...p]);
    setPreview(null); setSelC(""); showToast("Payment request sent!");
  };

  const myPay=payments.filter(p=>p.milkmanId===milkmanId);

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16 }}>Payments</h2>
      <div style={S.card}>
        <h3 style={{ fontWeight:700, marginBottom:12 }}>Request Payment</h3>
        <label style={S.label}>Customer</label>
        <select style={S.input} value={selC} onChange={e=>setSelC(e.target.value)}>
          <option value="">-- Select --</option>
          {myCusts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          <div><label style={S.label}>From</label><input type="date" style={S.input} value={from} onChange={e=>setFrom(e.target.value)} /></div>
          <div><label style={S.label}>To</label><input type="date" style={S.input} value={to} max={today()} onChange={e=>setTo(e.target.value)} /></div>
        </div>
        <Btn full color="#10b981" onClick={calc}>Calculate Bill</Btn>
      </div>
      {preview&&(
        <div style={{ ...S.card, background:"linear-gradient(135deg,#fefce8,#fef3c7)", border:"2px solid #fbbf24" }}>
          <div style={{ fontWeight:800, fontSize:16 }}>Bill — {preview.customer.name}</div>
          <div style={{ fontSize:13, color:"#64748b", margin:"4px 0" }}>{preview.dels.length} deliveries | {preview.litres}L</div>
          <div style={{ fontSize:28, fontWeight:900, color:"#d97706" }}>₹{preview.total}</div>
          <div style={{ fontSize:12, color:"#92400e", marginBottom:12 }}>UPI: {mm?.upiId}</div>
          <Btn full color="#d97706" onClick={send}>📤 Send to Customer</Btn>
        </div>
      )}
      <h3 style={{ fontWeight:700, margin:"16px 0 10px" }}>Payment History</h3>
      {myPay.length===0&&<p style={{ textAlign:"center", color:"#94a3b8", padding:24 }}>No payments yet</p>}
      {myPay.map(p=>(
        <div key={p.id} style={{ ...S.card, borderLeft:`4px solid ${p.status==="paid"?"#10b981":"#f59e0b"}` }}>
          <div style={S.row}>
            <div>
              <div style={{ fontWeight:700 }}>{p.customerName}</div>
              <div style={{ fontSize:13 }}>₹{p.amount} | {p.litres}L</div>
              <div style={{ fontSize:11, color:"#94a3b8" }}>{new Date(p.requestedAt).toLocaleDateString()}</div>
            </div>
            <span style={badge(p.status==="paid"?"green":"yellow")}>{p.status==="paid"?"✅ Paid":"⏳ Pending"}</span>
          </div>
          {p.screenshot&&<img src={p.screenshot} alt="proof" style={{ width:"100%", borderRadius:8, marginTop:10 }} />}
        </div>
      ))}
    </div>
  );
}

function MMReports({ milkmanId, customers, deliveries, payments }) {
  const myCusts=customers.filter(c=>c.milkmanId===milkmanId);
  const litres=Object.values(deliveries).filter(d=>myCusts.find(c=>c.id===d.customerId)&&d.status==="delivered").reduce((s,d)=>s+d.qty,0);
  const rev=payments.filter(p=>p.milkmanId===milkmanId&&p.status==="paid").reduce((s,p)=>s+p.amount,0);
  const pend=payments.filter(p=>p.milkmanId===milkmanId&&p.status==="pending").reduce((s,p)=>s+p.amount,0);
  const rows=getLast(30).map(date=>{
    const dels=myCusts.map(c=>deliveries[`${c.id}_${date}`]).filter(d=>d?.status==="delivered");
    return {date,litres:dels.reduce((s,d)=>s+d.qty,0),count:dels.length};
  }).filter(r=>r.count>0).reverse();

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16 }}>My Reports (30 Days)</h2>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:16 }}>
        {[[`${litres}L`,"Litres","#8b5cf6"],[`₹${rev}`,"Collected","#10b981"],[`₹${pend}`,"Pending","#f59e0b"]].map(([v,l,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:12, padding:12, textAlign:"center", boxShadow:"0 2px 8px rgba(0,0,0,.07)" }}>
            <div style={{ fontSize:18, fontWeight:800, color:c }}>{v}</div>
            <div style={{ fontSize:10, color:"#94a3b8" }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ background:"#fff", borderRadius:14, overflow:"hidden", boxShadow:"0 2px 8px rgba(0,0,0,.07)" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:"#f8fafc" }}>
            {["Date","Deliveries","Litres"].map(h=><th key={h} style={{ padding:"10px 12px", textAlign:"left", fontWeight:700, color:"#475569", fontSize:11 }}>{h}</th>)}
          </tr></thead>
          <tbody>{rows.map(r=>(
            <tr key={r.date} style={{ borderTop:"1px solid #f1f5f9" }}>
              <td style={{ padding:"9px 12px" }}>{fmtDate(r.date)}</td>
              <td style={{ padding:"9px 12px", color:"#10b981", fontWeight:600 }}>{r.count}</td>
              <td style={{ padding:"9px 12px", fontWeight:700 }}>{r.litres}L</td>
            </tr>
          ))}</tbody>
        </table>
        {rows.length===0&&<p style={{ textAlign:"center", color:"#94a3b8", padding:24 }}>No data yet</p>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOMER
// ─────────────────────────────────────────────────────────────────────────────
function CustomerApp({ customerId, customers, milkmen, deliveries, payments, setPayments, showToast, logout }) {
  const [page,setPage]=useState("home");
  const customer=customers.find(c=>c.id===customerId);
  const mm=milkmen.find(m=>m.id===customer?.milkmanId);
  const nav=[{id:"home",icon:"🏠",label:"Home"},{id:"history",icon:"📅",label:"History"},{id:"pay",icon:"💳",label:"Pay"}];
  return (
    <AppShell role="customer" title="My Account" name={customer?.name} nav={nav} page={page} setPage={setPage} logout={logout}>
      {page==="home"    && <CustHome    customer={customer} deliveries={deliveries} mm={mm} />}
      {page==="history" && <CustHistory customer={customer} deliveries={deliveries} />}
      {page==="pay"     && <CustPay     customer={customer} payments={payments} setPayments={setPayments} mm={mm} showToast={showToast} />}
    </AppShell>
  );
}

function CustHome({ customer, deliveries, mm }) {
  const t=today();
  const d=deliveries[`${customer?.id}_${t}`];
  const week=getLast(7);
  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <div style={{ ...S.card, background:"linear-gradient(135deg,#4c1d95,#6d28d9)" }}>
        <div style={{ color:"#c4b5fd", fontSize:11, fontWeight:700 }}>{fmtDate(t)}</div>
        <div style={{ color:"#fff", fontSize:24, fontWeight:900, margin:"4px 0" }}>
          {d?.status==="delivered"?`🥛 ${d.qty}L Delivered`:d?.status==="absent"?"❌ No Delivery Today":"⏳ Awaiting Delivery"}
        </div>
        {d?.status==="delivered"&&<div style={{ color:"#a78bfa" }}>Amount: ₹{d.qty*(customer?.pricePerLitre||60)}</div>}
      </div>
      <h3 style={{ fontWeight:700, margin:"16px 0 10px", fontSize:14 }}>Last 7 Days</h3>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:16 }}>
        {week.map(date=>{
          const del=deliveries[`${customer?.id}_${date}`];
          const [,,day]=date.split("-");
          return (
            <div key={date} style={{ background:del?.status==="delivered"?"#dcfce7":del?.status==="absent"?"#fee2e2":"#f1f5f9", borderRadius:10, padding:"6px 2px", textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#64748b", fontWeight:600 }}>{day}</div>
              <div style={{ fontSize:16 }}>{del?.status==="delivered"?"🥛":del?.status==="absent"?"❌":"·"}</div>
              <div style={{ fontSize:9, fontWeight:700 }}>{del?.qty?`${del.qty}L`:""}</div>
            </div>
          );
        })}
      </div>
      <div style={S.card}>
        <div style={{ fontSize:11, color:"#94a3b8", fontWeight:700, marginBottom:8 }}>YOUR MILKMAN</div>
        <div style={{ fontWeight:700, fontSize:16 }}>{mm?.name}</div>
        <div style={{ fontSize:13, color:"#64748b" }}>📞 {mm?.phone}</div>
        <div style={{ fontSize:13, color:"#64748b", marginTop:4 }}>Rate: <b style={{ color:"#7c3aed" }}>₹{customer?.pricePerLitre}/litre</b></div>
        <div style={{ fontSize:13, color:"#7c3aed", fontWeight:600 }}>UPI: {mm?.upiId}</div>
      </div>
    </div>
  );
}

function CustHistory({ customer, deliveries }) {
  const days=getLast(30);
  const rows=days.map(date=>({date,d:deliveries[`${customer?.id}_${date}`]})).filter(r=>r.d).reverse();
  const litres=rows.filter(r=>r.d.status==="delivered").reduce((s,r)=>s+r.d.qty,0);
  const amt=litres*(customer?.pricePerLitre||60);
  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16 }}>Delivery History</h2>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
        <div style={{ ...S.card, textAlign:"center" }}><div style={{ fontSize:22, fontWeight:800, color:"#8b5cf6" }}>{litres}L</div><div style={{ fontSize:11, color:"#94a3b8" }}>Last 30 Days</div></div>
        <div style={{ ...S.card, textAlign:"center" }}><div style={{ fontSize:22, fontWeight:800, color:"#f59e0b" }}>₹{amt}</div><div style={{ fontSize:11, color:"#94a3b8" }}>Total Amount</div></div>
      </div>
      {rows.map(({date,d})=>(
        <div key={date} style={{ ...S.card, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ fontWeight:600, fontSize:13 }}>{fmtDate(date)}</div>
          <span style={badge(d.status==="delivered"?"green":"red")}>
            {d.status==="delivered"?`🥛 ${d.qty}L — ₹${d.qty*(customer?.pricePerLitre||60)}`:"❌ Absent"}
          </span>
        </div>
      ))}
      {rows.length===0&&<p style={{ textAlign:"center", color:"#94a3b8", padding:32 }}>No records yet</p>}
    </div>
  );
}

function CustPay({ customer, payments, setPayments, mm, showToast }) {
  const myReqs=payments.filter(p=>p.customerId===customer?.id);
  const [uploadFor,setUploadFor]=useState(null); const [ss,setSs]=useState("");
  const handleFile=e=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>setSs(ev.target.result); r.readAsDataURL(f); };
  const submit=(id)=>{
    if(!ss) return showToast("Upload screenshot first");
    setPayments(p=>p.map(x=>x.id===id?{...x,status:"paid",screenshot:ss,paidAt:new Date().toISOString()}:x));
    setUploadFor(null); setSs(""); showToast("✅ Payment submitted!");
  };

  return (
    <div style={{ padding:16, paddingBottom:80 }}>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16 }}>Payments</h2>
      {myReqs.length===0&&(
        <div style={{ textAlign:"center", padding:60, color:"#94a3b8" }}>
          <div style={{ fontSize:48 }}>💳</div>
          <div style={{ marginTop:8 }}>No payment requests yet</div>
        </div>
      )}
      {myReqs.map(req=>(
        <div key={req.id} style={{ ...S.card, borderLeft:`4px solid ${req.status==="paid"?"#10b981":"#f59e0b"}` }}>
          <div style={{ ...S.row, marginBottom:10 }}>
            <div>
              <div style={{ fontWeight:700 }}>Payment Request</div>
              <div style={{ fontSize:26, fontWeight:900, color:"#d97706" }}>₹{req.amount}</div>
              <div style={{ fontSize:12, color:"#64748b" }}>{req.litres}L | {new Date(req.requestedAt).toLocaleDateString()}</div>
            </div>
            <span style={badge(req.status==="paid"?"green":"yellow")}>{req.status==="paid"?"✅ Paid":"⏳ Pending"}</span>
          </div>
          {req.status==="pending"&&(
            <>
              <div style={{ background:"#fef9c3", borderRadius:10, padding:14, marginBottom:12, border:"1px solid #fde047" }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#92400e", marginBottom:6 }}>PAY VIA UPI</div>
                <div style={{ fontSize:20, fontWeight:900, color:"#7c3aed", letterSpacing:1 }}>{req.upiId}</div>
                <div style={{ fontSize:12, color:"#92400e", marginTop:6 }}>Send ₹{req.amount} → upload screenshot below</div>
              </div>
              {uploadFor===req.id ? (
                <div>
                  <label style={{ ...S.label, marginBottom:8 }}>Upload Payment Screenshot</label>
                  <input type="file" accept="image/*" onChange={handleFile} style={{ fontSize:13, marginBottom:10, width:"100%" }} />
                  {ss&&<img src={ss} alt="preview" style={{ width:"100%", borderRadius:8, marginBottom:10 }} />}
                  <div style={{ display:"flex", gap:8 }}>
                    <Btn full color="#10b981" onClick={()=>submit(req.id)}>✅ Confirm Payment</Btn>
                    <Btn color="#94a3b8" onClick={()=>{setUploadFor(null);setSs("");}}>Cancel</Btn>
                  </div>
                </div>
              ) : (
                <Btn full color="#7c3aed" onClick={()=>setUploadFor(req.id)}>📸 Upload Payment Screenshot</Btn>
              )}
            </>
          )}
          {req.status==="paid"&&req.screenshot&&(
            <div style={{ marginTop:10 }}>
              <div style={{ fontSize:11, color:"#64748b", fontWeight:700, marginBottom:6 }}>PAYMENT PROOF</div>
              <img src={req.screenshot} alt="proof" style={{ width:"100%", borderRadius:8 }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}