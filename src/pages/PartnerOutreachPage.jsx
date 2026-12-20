import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, Share2, Mail, MessageCircle, FileText, Building2, ClipboardCheck, ExternalLink, Plus, Search, Download, Upload, Trash2, CalendarDays, Phone, Save, X, Filter } from "lucide-react";

const SITE = "https://swastiksrijan.org";
const STORAGE_KEY = "ssf-csr-outreach-register-v1";
const STATUSES = ["Research", "To contact", "Contacted", "Proposal sent", "Follow-up due", "In discussion", "Documents requested", "Under review", "Approved", "Not eligible", "Declined", "On hold"];
const starterLeads = [
  {id:"lead-csr-exchange",company:"National CSR eXchange Portal",type:"Government CSR platform",sector:"Multi-sector CSR opportunities",location:"India",contact:"Portal / Implementing Agency desk",email:"",phone:"",website:"https://csrxchange.gov.in/",status:"Research",lastContact:"",nextFollowUp:"",project:"Education & Digital Learning — Dadar, Rewa",notes:"Portal information source. Implementing Agency registration requires a valid CSR Registration Number (CRN); verify SSF eligibility before attempting registration or RFF listing.",owner:"SSF",source:"https://csrxchange.gov.in/Frontend/faq"},
  {id:"lead-ireda",company:"IREDA",type:"Public sector financial institution",sector:"CSR opportunities — verify current focus",location:"India",contact:"CSR portal / official contact",email:"",phone:"",website:"https://www.ireda.in/IredaWebPortal/csr/online-registration",status:"Research",lastContact:"",nextFollowUp:"",project:"To be matched after reading current CSR policy",notes:"Official CSR online registration information page found. Check current call, eligibility, deadlines and application portal before preparing a proposal.",owner:"SSF",source:"https://www.ireda.in/IredaWebPortal/csr/online-registration"}
];
const templates = {
  csr: {title:"CSR / Corporate Partnership",subject:"CSR Partnership Proposal Discussion | Swastik Srijan Foundation Samiti",body:"Dear CSR Team,\n\nGreetings from Swastik Srijan Foundation Samiti, a registered society based in Rewa, Madhya Pradesh, with a social-development journey since 2013. We would welcome an opportunity to understand your CSR priorities, geographic focus and proposal process.\n\nWe are developing project-specific concepts in education and digital learning, health and community well-being, women and youth development, skills, rural development and environment. A detailed proposal can be prepared with a need assessment, activity calendar, item-wise budget, measurable indicators and reporting plan, subject to feasibility, permissions and applicable eligibility requirements.\n\nWe would be grateful if you could guide us to the appropriate CSR contact or current application route.\n\nWebsite: "+SITE+"\nCSR information: "+SITE+"/CSRPartnership\n\nRegards,\nSwastik Srijan Foundation Samiti\nRewa, Madhya Pradesh | +91 97183 46691"},
  donor: {title:"Individual Donor / Philanthropy",subject:"Support grassroots education and community development | SSF",body:"Namaste,\n\nSwastik Srijan Foundation Samiti invites responsible support for clearly defined work in education, digital learning, health, skills, women and youth development, rural communities and the environment. We share project purpose and available details transparently, and record contributions for their stated purpose.\n\nPlease explore our work and official support options: "+SITE+"\nFor discussion: +91 97183 46691\nSwastik Srijan Foundation Samiti"},
  equipment: {title:"Equipment / In-kind Support",subject:"Explore an equipment and in-kind partnership | SSF",body:"Dear Partner,\n\nSwastik Srijan Foundation Samiti, Rewa (Madhya Pradesh), invites discussion with manufacturers and institutions willing to consider computers, learning equipment, tools, machinery, technical training, installation or maintenance support for suitable community initiatives.\n\nAny proposed equipment will first be assessed for actual need, feasibility, safety, installation and recurring costs. We would be glad to discuss a suitable, documented partnership.\n\nWebsite: "+SITE+"\nContact: +91 97183 46691"}
};
const emptyLead = {company:"",type:"Company",sector:"",location:"",contact:"",email:"",phone:"",website:"",status:"Research",lastContact:"",nextFollowUp:"",project:"Education & Digital Learning — Dadar, Rewa",notes:"",owner:"SSF",source:""};
function readLeads(){ if(typeof window==="undefined") return starterLeads; try { const raw=window.localStorage.getItem(STORAGE_KEY); return raw?JSON.parse(raw):starterLeads; } catch { return starterLeads; } }
function csvCell(v){return '"'+String(v??"").replaceAll('"','""')+'"';}
function downloadCsv(rows){const keys=["company","type","sector","location","contact","email","phone","website","status","lastContact","nextFollowUp","project","notes","owner","source"];const csv=[keys.join(","),...rows.map(r=>keys.map(k=>csvCell(r[k])).join(","))].join("\r\n");const blob=new Blob(["\\uFEFF"+csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="SSF-CSR-Outreach-Register.csv";a.click();URL.revokeObjectURL(url);}
function parseCsv(text){const rows=[];let row=[],cell="",quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell="";}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell="";}else cell+=c;}row.push(cell);if(row.some(x=>x.trim()))rows.push(row);const keys=rows.shift()?.map(x=>x.trim())||[];return rows.map(cols=>Object.fromEntries(keys.map((k,i)=>[k,cols[i]||""]))).filter(x=>x.company);}
function Field({label,value,onChange,type="text",placeholder=""}){return <label className="block"><span className="mb-1 block text-xs font-bold text-slate-600">{label}</span><input type={type} value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#2d6a4f]"/></label>}

export default function PartnerOutreachPage() {
  const [kind,setKind]=useState("csr");
  const [copied,setCopied]=useState(false);
  const [leads,setLeads]=useState(readLeads);
  const [query,setQuery]=useState("");
  const [statusFilter,setStatusFilter]=useState("All");
  const [editing,setEditing]=useState(null);
  const [draft,setDraft]=useState(emptyLead);
  const [showForm,setShowForm]=useState(false);
  const item=templates[kind];
  const shareText=useMemo(()=>item.title+"\n\n"+item.body,[item]);
  useEffect(()=>{try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify(leads));}catch{}},[leads]);
  const filtered=useMemo(()=>leads.filter(x=>(statusFilter==="All"||x.status===statusFilter)&&[x.company,x.sector,x.location,x.contact,x.status].join(" ").toLowerCase().includes(query.toLowerCase())),[leads,query,statusFilter]);
  const counts=useMemo(()=>({total:leads.length,active:leads.filter(x=>!["Approved","Declined","Not eligible"].includes(x.status)).length,follow:leads.filter(x=>x.nextFollowUp&&x.nextFollowUp<=new Date().toISOString().slice(0,10)&&!["Approved","Declined","Not eligible"].includes(x.status)).length,approved:leads.filter(x=>x.status==="Approved").length}),[leads]);
  const copy=async()=>{try{await navigator.clipboard.writeText(shareText);setCopied(true);window.setTimeout(()=>setCopied(false),1800);}catch{window.prompt("Copy this message:",shareText);}};
  const mailto="mailto:?subject="+encodeURIComponent(item.subject)+"&body="+encodeURIComponent(item.body);
  const openNew=()=>{setEditing(null);setDraft({...emptyLead});setShowForm(true);};
  const save=()=>{if(!draft.company.trim())return;if(editing)setLeads(old=>old.map(x=>x.id===editing?{...draft,id:editing}:x));else setLeads(old=>[{...draft,id:"lead-"+Date.now()},...old]);setShowForm(false);setEditing(null);};
  const edit=(lead)=>{setEditing(lead.id);setDraft({...lead});setShowForm(true);};
  const remove=(id)=>{if(window.confirm("Remove this company from this browser's outreach register?"))setLeads(old=>old.filter(x=>x.id!==id));};
  const importFile=async(e)=>{const file=e.target.files?.[0];if(!file)return;const text=await file.text();const imported=parseCsv(text);if(imported.length)setLeads(old=>[...old,...imported.map(x=>({...emptyLead,...x,id:"lead-"+Date.now()+"-"+Math.random().toString(36).slice(2)}))]);e.target.value="";};
  return <main className="min-h-screen bg-[#F7F9FC] text-[#26343D]">
    <section className="bg-[#002344] px-5 pb-14 pt-36 text-white md:px-8 md:pb-16 md:pt-44"><div className="mx-auto max-w-7xl">
      <p className="text-xs font-black uppercase tracking-[.25em] text-[#ffb347]">SSF · CSR & Company Outreach Desk</p>
      <h1 className="mt-4 max-w-4xl font-serif text-4xl font-bold leading-tight md:text-6xl">Find the right partner. Build the relationship. Track every follow-up.</h1>
      <p className="mt-5 max-w-3xl text-base leading-8 text-white/80 md:text-lg">A working register for CSR companies, corporate foundations, institutions, donors and in-kind partners. Record the contact, match the project, send a tailored proposal and follow up responsibly.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Link to="/CSRPartnership" className="rounded-full bg-[#fb8500] px-6 py-3 font-bold text-[#17212b]">View CSR proposal framework</Link><Link to="/FundingPartnerships" className="rounded-full border border-white/30 px-6 py-3 font-bold text-white">Funding & partnership routes</Link></div>
    </div></section>

    <section className="mx-auto max-w-7xl px-5 py-8 md:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Companies / leads",counts.total],["Active conversations",counts.active],["Follow-ups due",counts.follow],["Approved",counts.approved]].map(([label,value])=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-[#002344]">{value}</p></div>)}
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 pb-14 md:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wider text-[#2d6a4f]">Company relationship register</p><h2 className="mt-1 text-2xl font-extrabold text-[#002344]">CSR outreach pipeline</h2><p className="mt-2 text-sm text-slate-600">Add a company, record every contact and keep the next action visible.</p></div><button onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-[#002344] px-5 py-3 text-sm font-bold text-white"><Plus size={17}/>Add company / lead</button></div>
        <div className="mt-6 flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search company, sector, contact or location" className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm"/></div>
          <div className="flex items-center gap-2"><Filter size={16} className="text-slate-500"/><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"><option>All</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></div>
          <button onClick={()=>downloadCsv(leads)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold"><Download size={16}/>Export CSV</button>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold"><Upload size={16}/>Import CSV<input type="file" accept=".csv,text/csv" onChange={importFile} className="hidden"/></label>
        </div>
        {showForm&&<div className="mt-6 rounded-2xl border border-[#B8D2C2] bg-[#F5FAF7] p-5">
          <div className="mb-4 flex items-center justify-between"><h3 className="font-extrabold text-[#002344]">{editing?"Update company record":"Add a company / CSR lead"}</h3><button onClick={()=>setShowForm(false)} aria-label="Close form"><X size={19}/></button></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Company / organisation name *" value={draft.company} onChange={v=>setDraft({...draft,company:v})}/>
            <Field label="Organisation type" value={draft.type} onChange={v=>setDraft({...draft,type:v})}/>
            <Field label="CSR focus / sector" value={draft.sector} onChange={v=>setDraft({...draft,sector:v})}/>
            <Field label="Geography / state" value={draft.location} onChange={v=>setDraft({...draft,location:v})}/>
            <Field label="CSR contact person / department" value={draft.contact} onChange={v=>setDraft({...draft,contact:v})}/>
            <Field label="Official email" value={draft.email} onChange={v=>setDraft({...draft,email:v})} type="email"/>
            <Field label="Phone" value={draft.phone} onChange={v=>setDraft({...draft,phone:v})}/>
            <Field label="Website / application portal" value={draft.website} onChange={v=>setDraft({...draft,website:v})}/>
            <label className="block"><span className="mb-1 block text-xs font-bold text-slate-600">Outreach status</span><select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm">{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>
            <Field label="Last contact date" type="date" value={draft.lastContact} onChange={v=>setDraft({...draft,lastContact:v})}/>
            <Field label="Next follow-up date" type="date" value={draft.nextFollowUp} onChange={v=>setDraft({...draft,nextFollowUp:v})}/>
            <Field label="Project / proposal matched" value={draft.project} onChange={v=>setDraft({...draft,project:v})}/>
            <Field label="SSF owner" value={draft.owner} onChange={v=>setDraft({...draft,owner:v})}/>
            <Field label="Source / reference URL" value={draft.source} onChange={v=>setDraft({...draft,source:v})}/>
            <label className="block sm:col-span-2 lg:col-span-3"><span className="mb-1 block text-xs font-bold text-slate-600">Notes, response, eligibility check and next action</span><textarea rows={3} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"/></label>
          </div>
          <div className="mt-4 flex flex-wrap gap-3"><button onClick={save} disabled={!draft.company.trim()} className="inline-flex items-center gap-2 rounded-full bg-[#2d6a4f] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"><Save size={16}/>Save record</button><button onClick={()=>setShowForm(false)} className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold">Cancel</button></div>
        </div>}
        <div className="mt-6 space-y-3">
          {filtered.map(lead=><article key={lead.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-extrabold text-[#002344]">{lead.company}</h3><span className="rounded-full bg-[#EAF2EE] px-3 py-1 text-xs font-bold text-[#2d6a4f]">{lead.status}</span></div><p className="mt-1 text-xs text-slate-500">{lead.type} · {lead.location||"Location not set"} · {lead.sector||"Sector not set"}</p>
              <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-3"><p><strong>Contact:</strong> {lead.contact||"Not added"}</p><p><strong>Email:</strong> {lead.email||"Not added"}</p><p><strong>Phone:</strong> {lead.phone||"Not added"}</p><p><strong>Last contact:</strong> {lead.lastContact||"—"}</p><p className={lead.nextFollowUp&&lead.nextFollowUp<=new Date().toISOString().slice(0,10)?"font-bold text-amber-700":""}><strong>Next follow-up:</strong> {lead.nextFollowUp||"Not scheduled"}</p><p><strong>Project:</strong> {lead.project||"Not matched"}</p></div>
              {lead.notes&&<p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">{lead.notes}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold text-[#2d6a4f]">{lead.website&&<a href={lead.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">Website / portal <ExternalLink size={13}/></a>}{lead.source&&<a href={lead.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">Source <ExternalLink size={13}/></a>}{lead.email&&<a href={"mailto:"+lead.email} className="inline-flex items-center gap-1">Email <Mail size={13}/></a>}{lead.phone&&<a href={"tel:"+lead.phone} className="inline-flex items-center gap-1">Call <Phone size={13}/></a>}</div>
            </div><div className="flex shrink-0 gap-2"><button onClick={()=>edit(lead)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold">Edit</button><button onClick={()=>remove(lead.id)} aria-label="Delete company" className="rounded-lg border border-slate-300 p-2 text-slate-500"><Trash2 size={16}/></button></div></div>
          </article>)}
          {!filtered.length&&<div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No matching company records. Add a company or change the search/filter.</div>}
        </div>
        <p className="mt-5 text-xs leading-5 text-slate-500">Privacy & storage: this first version stores records in this browser on this device only. Export CSV regularly for backup. It does not automatically email companies or sync with other team members. Do not store passwords, bank details or sensitive personal data here.</p>
      </div>
    </section>

    <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 md:px-8 lg:grid-cols-[.8fr_1.2fr]">
      <aside className="space-y-5"><div className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-xl font-extrabold text-[#002344]">Prepare a message</h2><p className="mt-2 text-sm leading-6 text-slate-600">Choose an audience and copy the tailored message into your email. Add the named contact and project-specific attachment before sending.</p><div className="mt-5 space-y-2">{Object.entries(templates).map(([key,value])=><button key={key} onClick={()=>setKind(key)} className={"w-full rounded-xl border p-4 text-left text-sm font-bold "+(kind===key?"border-[#2d6a4f] bg-[#EAF2EE] text-[#002344]":"border-slate-200 bg-white text-slate-700")}>{value.title}</button>)}</div></div>
      <div className="rounded-2xl border border-[#C9DDD1] bg-[#F1F6F3] p-6"><h3 className="font-extrabold text-[#002344]">Before contacting a company</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700"><li>Read its current CSR policy and geography/sector priorities.</li><li>Check eligibility, application route, deadline and required documents.</li><li>Send one tailored concept note and item-wise budget—not a generic bulk appeal.</li><li>Record the date, response, next follow-up and any due-diligence gaps.</li><li>Do not claim tax benefit or CSR implementing-agency eligibility unless verified.</li></ul></div></aside>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"><div><p className="text-xs font-black uppercase tracking-wider text-[#2d6a4f]">Ready-to-use outreach draft</p><h2 className="mt-1 text-2xl font-extrabold text-[#002344]">{item.title}</h2></div>
        <label className="mt-6 block text-xs font-bold uppercase tracking-wider text-slate-500">Email subject</label><div className="mt-2 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-[#002344]">{item.subject}</div>
        <label className="mt-5 block text-xs font-bold uppercase tracking-wider text-slate-500">Message</label><textarea readOnly value={item.body} rows={14} className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700"/>
        <div className="mt-5 flex flex-wrap gap-3"><button onClick={copy} className="inline-flex items-center gap-2 rounded-full bg-[#002344] px-5 py-3 text-sm font-bold text-white"><Copy size={16}/>{copied?"Copied":"Copy message"}</button><a href={mailto} className="inline-flex items-center gap-2 rounded-full bg-[#2d6a4f] px-5 py-3 text-sm font-bold text-white"><Mail size={16}/>Open email</a><a href={"https://wa.me/?text="+encodeURIComponent(shareText)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-[#002344]"><MessageCircle size={16}/>WhatsApp</a></div>
        <p className="mt-5 text-xs leading-6 text-slate-500">These controls prepare a message for your review. They do not send emails or submit grant applications automatically.</p>
      </div>
    </section>

    <section className="bg-white px-5 py-12 md:px-8"><div className="mx-auto max-w-7xl"><h2 className="text-2xl font-extrabold text-[#002344]">Official opportunity sources</h2><p className="mt-2 text-sm leading-6 text-slate-600">Use official portals to verify current opportunities, application requirements and eligibility. A listing or registration does not guarantee funding.</p><div className="mt-5 grid gap-4 md:grid-cols-2">
      <a href="https://csrxchange.gov.in/Frontend/faq" target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 p-5"><p className="font-extrabold text-[#002344]">National CSR eXchange Portal</p><p className="mt-2 text-sm leading-6 text-slate-600">MCA platform for corporates and eligible implementing agencies to discover projects, RFPs and RFFs. Valid CRN is required for implementing-agency registration.</p><span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#2d6a4f]">Read official FAQ <ExternalLink size={15}/></span></a>
      <a href="https://www.ireda.in/IredaWebPortal/csr/online-registration" target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 p-5"><p className="font-extrabold text-[#002344]">IREDA CSR Online Registration</p><p className="mt-2 text-sm leading-6 text-slate-600">Official CSR registration information and proposal submission route. Check current call and eligibility before applying.</p><span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#2d6a4f]">View IREDA portal <ExternalLink size={15}/></span></a>
    </div></div></section>
  </main>;
}
