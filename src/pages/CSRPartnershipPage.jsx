import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, FileText, GraduationCap, HeartPulse, Users, Sprout, BookOpenCheck, Handshake, Mail, Phone, Download, CheckCircle2, AlertTriangle } from "lucide-react";
import CSRProposalForm from "../components/CSRProposalForm";
import orgProfilePdf from "../assets/Swastik-Srijan-Profile-2026.pdf";

const focusAreas = [
  { icon: GraduationCap, title: "Education & knowledge", detail: "School education, adult and continuing education, literacy, digital learning, libraries, educational access, scholarships and learning resources." },
  { icon: HeartPulse, title: "Medical relief & public health", detail: "Healthcare access, preventive and community health, health awareness, nutrition, sanitation, disability support and medical relief for people in need." },
  { icon: Users, title: "Poverty relief & social protection", detail: "Relief of poverty, support for disadvantaged communities, essential needs, inclusion, rehabilitation and access to public welfare services." },
  { icon: Sprout, title: "Environment, water & biodiversity", detail: "Environmental protection, water conservation, watershed development, forests, wildlife, biodiversity, climate resilience and sustainable practices." },
  { icon: BookOpenCheck, title: "Women, children & family well-being", detail: "Women’s empowerment, child welfare, safety, nutrition, equal opportunity, family support and community-based development." },
  { icon: Handshake, title: "Skills, livelihoods & employment", detail: "Vocational and life skills, entrepreneurship, employability, financial and digital literacy, livelihood development and economic participation." },
  { icon: Building2, title: "Rural & urban community development", detail: "Village and urban-neighbourhood development, community infrastructure, access to essential services and participatory local development." },
  { icon: HeartPulse, title: "Yoga, wellness & healthy living", detail: "Yoga, physical activity, mental well-being awareness and community programmes that promote healthy lifestyles." },
  { icon: Sprout, title: "Agriculture & animal welfare", detail: "Sustainable agriculture, farmer and rural livelihood support, animal health awareness and allied community initiatives, subject to applicable objects and permissions." },
  { icon: Users, title: "Youth, sports & civic awareness", detail: "Youth development, sports and recreation, responsible citizenship, public awareness, community participation and leadership." },
  { icon: BookOpenCheck, title: "Disaster relief & humanitarian support", detail: "Relief, rehabilitation, preparedness and community support during natural or other disasters, subject to lawful approvals." },
  { icon: FileText, title: "Research, innovation & public utility", detail: "Surveys, needs assessments, pilot models, documentation, public-interest research and other charitable objects of general public utility." },
];

const proposalItems = [
  ["01", "Organisation profile", "Legal identity, governance, registration history, operating geography and verified organisational background."],
  ["02", "Legal & due-diligence documents", "Society registration, PAN, NGO Darpan, CSR-1 record, current 12AB/80G orders and other documents as applicable."],
  ["03", "Need assessment", "Location-specific problem statement, baseline, consultation record and evidence of the need."],
  ["04", "Project design", "Objectives, beneficiary definition, activities, implementation method, roles and safeguards."],
  ["05", "Timeline & milestones", "Month-wise activity calendar, deliverables, dependencies and review points."],
  ["06", "Item-wise budget", "Staff, materials, equipment, travel, training, monitoring and administrative costs with assumptions/quotations."],
  ["07", "Outcomes & measurement", "Output and outcome indicators, baseline/target methodology, data collection and verification."],
  ["08", "Monitoring & reporting", "Progress reports, utilisation documentation, photographs with consent, financial records and closure report."],
];

const process = [
  "Company shares its CSR themes, geography, application route and due-diligence checklist.",
  "SSF and the company discuss alignment; no project or funding is treated as approved at this stage.",
  "Local need assessment and stakeholder permissions are completed for the proposed location.",
  "A project-specific concept note, DPR, item-wise budget and measurable indicators are prepared.",
  "The company completes legal, financial, technical and CSR Committee/Board review.",
  "A written agreement defines scope, milestones, fund flow, procurement, safeguarding and reporting.",
  "Implementation starts only after approvals, permissions and resources are in place.",
  "Progress, utilisation and outcomes are documented and reported against the agreed plan.",
];

function SectionTitle({ eyebrow, title, text, dark = false }) {
  return <div className="mx-auto mb-10 max-w-3xl text-center">
    <p className={"text-xs font-black uppercase tracking-[.22em] " + (dark ? "text-[#ffb347]" : "text-[#2d6a4f]")}>{eyebrow}</p>
    <h2 className={"mt-3 font-serif text-3xl font-bold md:text-4xl " + (dark ? "text-white" : "text-[#002344]")}>{title}</h2>
    {text && <p className={"mt-4 text-base leading-7 " + (dark ? "text-white/75" : "text-slate-600")}>{text}</p>}
  </div>;
}

export default function CSRPartnershipPage() {
  return <main className="min-h-screen bg-[#F7F9FC] text-[#26343D]">
    <section className="relative overflow-hidden bg-[#002344] text-white">
      <div className="absolute inset-0 opacity-20" style={{backgroundImage:"radial-gradient(circle at 12% 20%, #2d6a4f 0, transparent 34%), radial-gradient(circle at 88% 82%, #fb8500 0, transparent 30%)"}} />
      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-36 md:px-8 md:pb-24 md:pt-44">
        <p className="text-xs font-black uppercase tracking-[.25em] text-[#ffb347]">Swastik Srijan Foundation Samiti · CSR & Institutional Partnerships</p>
        <div className="mt-5 grid gap-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div>
            <h1 className="max-w-4xl font-serif text-4xl font-bold leading-tight md:text-6xl">CSR partnerships built on clear projects, evidence and accountability.</h1>
            <p className="mt-5 text-xl font-semibold text-white/90">कंपनियों के साथ मिलकर, मापने योग्य सामाजिक कार्य</p>
            <p className="mt-5 max-w-3xl text-base leading-8 text-white/80 md:text-lg">We invite CSR teams, corporate foundations, public-sector enterprises and institutional partners across India to explore projects aligned with their CSR priorities and our registered charitable objects. Our work is not restricted to one theme or one state: project proposals may be developed for suitable locations anywhere in India, subject to need assessment, resources, local permissions, due diligence and applicable law.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#csr-enquiry" className="inline-flex items-center gap-2 rounded-full bg-[#fb8500] px-6 py-3 font-bold text-[#17212b]">Discuss a CSR project <ArrowRight size={18}/></a>
              <a href="#proposal-pack" className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3 font-bold text-white">What a company receives <FileText size={18}/></a>
            </div>
            <p className="mt-5 text-sm text-white/65">Headquartered in Rewa, Madhya Pradesh · Working scope across India · Foundation journey since 2013 · Projects may be considered in any Indian state, subject to project-specific feasibility, approvals and applicable law.</p>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm md:p-8">
            <p className="text-xs font-black uppercase tracking-[.2em] text-[#ffb347]">Our partnership commitment</p>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-white/90">
              {["A defined problem and project geography", "A transparent, item-wise budget", "Clear roles, timeline and milestones", "Outcome indicators and verification", "Project-wise financial and utilisation records", "No unsupported beneficiary or impact claims"].map(x=><li key={x} className="flex gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-[#9bd0ad]" size={19}/><span>{x}</span></li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section className="bg-white px-5 py-8 md:px-8">
      <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Legal name","Swastik Srijan Foundation Samiti"],["Registered","30 December 2013"],["Registration no.","05/22/03/11448/13"],["Base location","Rewa, Madhya Pradesh"]].map(([k,v])=><div key={k} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">{k}</p><p className="mt-2 font-extrabold text-[#002344]">{v}</p></div>)}
      </div>
    </section>

    <section className="px-5 py-16 md:px-8 md:py-20">
      <SectionTitle eyebrow="Our registered charitable objects in action" title="Broad objectives & areas of intervention" text="Our objects include relief of the poor, education, medical relief, yoga, preservation of the environment (including watersheds, forests and wildlife), and advancement of other objects of general public utility. The areas below illustrate the breadth of possible work; they are not a restrictive or exhaustive list. Every activity remains subject to our governing documents, applicable law, project feasibility and required approvals."/>
      <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {focusAreas.map(({icon:Icon,title,detail})=><article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><Icon size={30} className="text-[#2d6a4f]"/><h3 className="mt-4 text-lg font-extrabold text-[#002344]">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{detail}</p></article>)}
      </div>
    </section>

    <section className="bg-[#EAF2EE] px-5 py-12 md:px-8">
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#2d6a4f]">Pan-India project scope</p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#002344]">One mission. Projects across India.</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700">Swastik Srijan Foundation Samiti is not limited to Rewa or Madhya Pradesh. We can explore and develop project proposals in any Indian state or Union Territory where a suitable need, institutional/CSR alignment, resources, local coordination and required permissions are in place. The project location and scale will be agreed with the partner before implementation.</p>
        </div>
        <div className="rounded-2xl border border-[#2d6a4f]/20 bg-white px-6 py-5 text-center">
          <p className="text-3xl font-black text-[#002344]">भारत</p>
          <p className="mt-1 text-sm font-bold text-[#2d6a4f]">All-India project consideration</p>
        </div>
      </div>
    </section>

    <section className="bg-white px-5 py-16 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionTitle eyebrow="Illustrative project for discussion" title="Education & Digital Learning — Dadar, Rewa" text="A proposed starting point for a location-based education initiative. This is a concept for assessment, not a claim that a new project is already funded, approved or running."/>
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-3xl bg-[#F1F6F3] p-7 md:p-9">
            <div className="flex items-center gap-3"><BookOpenCheck className="text-[#2d6a4f]" size={30}/><h3 className="text-xl font-extrabold text-[#002344]">Proposed project direction</h3></div>
            <p className="mt-4 text-sm leading-7 text-slate-700">Assess barriers to learning and digital access among children and young people in the Dadar area, then design a practical, permission-based pilot with local schools and community stakeholders.</p>
            <h4 className="mt-6 font-extrabold text-[#002344]">Possible activities after assessment</h4>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">{["Baseline assessment and consultation with school/community stakeholders","Learning materials, reading support and age-appropriate learning sessions","Computer/digital literacy resources and supervised access, where feasible","Parent/community orientation and referral to available public services","Periodic learning checks, attendance records and feedback"].map(x=><li key={x} className="flex gap-2"><CheckCircle2 size={17} className="mt-1 shrink-0 text-[#2d6a4f]"/>{x}</li>)}</ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-7 md:p-9">
            <h3 className="text-xl font-extrabold text-[#002344]">How success would be measured</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">Targets will be set only after a baseline and project scope are agreed with the company and local stakeholders.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[["Reach","Eligible learners enrolled/participating"],["Delivery","Sessions and planned activities completed"],["Learning","Baseline-to-follow-up learning assessment"],["Access","Use and uptime of supported learning resources"],["Safeguarding","Consent, attendance and issue/referral records"],["Stewardship","Budget utilisation and asset register"]].map(([a,b])=><div key={a} className="rounded-xl bg-[#F8FAFC] p-4"><p className="font-extrabold text-[#2d6a4f]">{a}</p><p className="mt-1 text-sm text-slate-600">{b}</p></div>)}
            </div>
            <p className="mt-5 text-xs leading-5 text-slate-500">The Foundation has a historical newspaper record of an earlier computer set and printer contribution to Government High School, Dadar. This historical contribution is not presented as evidence of a current school partnership or of current project outcomes.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="px-5 py-16 md:px-8 md:py-20">
      <SectionTitle eyebrow="A complete proposal, not a generic appeal" title="What the company will receive" text="For each suitable opportunity, SSF will prepare one consolidated, project-specific proposal pack covering the following sections. Figures and targets will be added only after assessment and quotations."/>
      <div id="proposal-pack" className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
        {proposalItems.map(([n,t,d])=><article key={n} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EE] font-black text-[#2d6a4f]">{n}</span><div><h3 className="font-extrabold text-[#002344]">{t}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{d}</p></div></article>)}
      </div>
    </section>

    <section className="bg-[#002344] px-5 py-16 text-white md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionTitle dark eyebrow="Project governance" title="From first discussion to final utilisation report" text="A documented process helps the company assess the proposal and track delivery. No activity or fund utilisation begins before the required approvals and written arrangements."/>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p,i)=><div key={i} className="rounded-2xl border border-white/15 bg-white/5 p-5"><span className="text-sm font-black text-[#ffb347]">STEP {i+1}</span><p className="mt-3 text-sm leading-6 text-white/85">{p}</p></div>)}
        </div>
      </div>
    </section>

    <section className="bg-white px-5 py-16 md:px-8 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
        <div>
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#2d6a4f]">Organisation & due diligence</p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-[#002344]">Documents and current status</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">The Foundation can share its organisation profile and available statutory/financial records for review. Sensitive documents will be shared securely with an authorised company representative as part of due diligence.</p>
          <div className="mt-6 space-y-3">
            <a className="flex items-center justify-between rounded-xl border border-slate-200 p-4 font-bold text-[#002344] hover:bg-slate-50" href={orgProfilePdf} target="_blank" rel="noreferrer"><span className="flex items-center gap-3"><FileText className="text-[#2d6a4f]"/>Organisation profile (2026)</span><Download size={18}/></a>
            <a className="flex items-center justify-between rounded-xl border border-slate-200 p-4 font-bold text-[#002344] hover:bg-slate-50" href="/audit-reports/fy-2025-26/SSF-Audit-Report_FY-2025-2026.pdf" target="_blank" rel="noreferrer"><span className="flex items-center gap-3"><FileText className="text-[#2d6a4f]"/>FY 2025–26 audit report</span><Download size={18}/></a>
          </div>
          <ul className="mt-6 space-y-3 text-sm leading-6 text-slate-700">
            <li><strong>12AB:</strong> Provisional approval is on record; final registration status is under process. Current validity and order must be checked.</li>
            <li><strong>80G:</strong> Provisional approval is on record; final approval status is under process. No tax deduction is promised; donor must verify the approval applicable on the contribution date.</li>
            <li><strong>CSR-1:</strong> CSR-1 record is on file. CSR-1 alone does not establish eligibility to act as an implementing agency.</li>
            <li><strong>NGO Darpan:</strong> Registration details are available for due diligence.</li>
            <li><strong>Foreign contribution:</strong> The Foundation does not hold FCRA registration or prior permission and is not inviting foreign contributions.</li>
          </ul>
        </div>
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-7 md:p-8">
          <div className="flex items-center gap-3"><AlertTriangle className="text-amber-700" size={25}/><h3 className="text-xl font-extrabold text-[#002344]">Important CSR eligibility note</h3></div>
          <p className="mt-4 text-sm leading-7 text-slate-700">Under the Companies (CSR Policy) Rules, an ordinary registered society seeking to act as a CSR implementing agency generally needs the required income-tax registrations/approvals and must satisfy the applicable track-record and CSR-1 requirements. The Foundation’s provisional 12AB/80G position must not be represented as final approval. Therefore, SSF welcomes introductory meetings, due-diligence discussions and project co-design, but no CSR fund transfer to SSF as an implementing agency should be proposed until the company independently verifies that all statutory eligibility conditions are met.</p>
          <p className="mt-4 text-xs leading-5 text-slate-600">A company may assess any alternative project structure only on its own legal and CSR Committee advice and in compliance with the CSR Rules. This website is not a legal opinion or a claim of current CSR implementing-agency eligibility.</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
            <a className="underline underline-offset-4" href="https://www.csrxchange.gov.in/Frontend/faq" target="_blank" rel="noreferrer">National CSR eXchange FAQ</a>
            <a className="underline underline-offset-4" href="https://www.mca.gov.in/Ministry/pdf/FAQ_CSR.pdf" target="_blank" rel="noreferrer">MCA CSR FAQ</a>
          </div>
        </div>
      </div>
    </section>

    <section id="csr-enquiry" className="bg-[#F1F6F3] px-5 py-16 md:px-8 md:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#2d6a4f]">Start a conversation</p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-[#002344] md:text-4xl">Let’s understand your CSR priorities.</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">Share your company’s focus area, preferred geography and application process. Our team can respond with an introductory note and available organisational documents. Submission is an enquiry only—not a funding application or confirmation of eligibility.</p>
          <div className="mt-7 space-y-4 text-sm text-slate-700">
            <p className="flex items-center gap-3"><Mail className="text-[#2d6a4f]"/>info@swastiksrijan.org</p>
            <p className="flex items-center gap-3"><Phone className="text-[#2d6a4f]"/>+91 97183 46691</p>
            <p className="flex items-center gap-3"><Building2 className="text-[#2d6a4f]"/>Rewa, Madhya Pradesh, India</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/FundingPartnerships" className="font-bold text-[#2d6a4f] underline underline-offset-4">All funding & partnership routes</Link>
            <Link to="/PartnerOutreach" className="font-bold text-[#2d6a4f] underline underline-offset-4">Outreach desk</Link>
            <Link to="/BharatVikasModel" className="font-bold text-[#2d6a4f] underline underline-offset-4">Explore the Bharat Vikas Model</Link>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3"><Handshake className="text-[#2d6a4f]" size={28}/><div><h3 className="text-xl font-extrabold text-[#002344]">CSR / Corporate Enquiry</h3><p className="text-sm text-slate-500">Company, contact person and project interest</p></div></div>
          <CSRProposalForm/>
        </div>
      </div>
    </section>
  </main>;
}
