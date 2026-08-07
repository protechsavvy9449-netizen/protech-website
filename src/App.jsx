
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation, useParams } from "react-router-dom";
import "./styles/index.css";
import FloatingActions from "./components/FloatingActions";
import { routes, routePatterns } from "./config/routes";
import CategoryPage from "./features/gifting/pages/CategoryPage";
import ProductDetailPage from "./features/gifting/pages/ProductDetailPage";
import { GiftNav } from "./features/gifting/components/GiftNav";
import { GiftFooter } from "./features/gifting/components/GiftFooter";
import { getCourse, listCourses, routeSlugFor } from "./data/courses";
import GiftImage from "./features/gifting/GiftImage";
import { categoryImageCandidates } from "./features/gifting/giftImages";
import { useLeadForm } from "./hooks/useLeadForm";
import FormStatus from "./components/ui/FormStatus";
import Testimonials from "./components/Testimonials";

// Bengaluru landlines have 8 digits after the STD code; this number only has
// 7, so it's likely missing a digit. Single source so it's a one-line fix
// once the real number is confirmed. E.164 also drops the trunk "0" after +91.
const CONTACT_PHONE_DISPLAY = "080-3153534";
const CONTACT_PHONE_TEL = "+918031535534";
const CONTACT_EMAIL = "training@protechsavvy.com";

/* ─── FONT LOADER ─────────────────────────────────────────────────────────── */
function FontLoader() {
  useEffect(() => {
    const el = document.createElement("link");
    el.rel = "stylesheet";
    el.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";
    document.head.appendChild(el);
    return () => { try { document.head.removeChild(el); } catch {} };
  }, []);
  return null;
}

/* ─── GLOBAL CSS ──────────────────────────────────────────────────────────── */

/* ─── DATA ────────────────────────────────────────────────────────────────── */
const INDUSTRIES = [
  { name: "IT & Technology", icon: <path d="M9 4v3M12 4v3M15 4v3M9 17v3M12 17v3M15 17v3M4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3"/>, box: <rect x="7" y="7" width="10" height="10" rx="1"/> },
  { name: "Banking & BFSI", bars: true },
  { name: "Manufacturing & Engineering", cog: true },
  { name: "Healthcare & Pharma", heart: true },
  { name: "Retail & FMCG", shop: true },
  { name: "Government & Public Sector", building: true },
  { name: "Global Capability Centres", globe: true },
  { name: "Aviation & Logistics", plane: true },
  { name: "Construction & Infrastructure", layers: true },
];

const CURRICULUM = [
  { num: "1", title: "Reviewing Architecting Concepts", count: 4, topics: ["AWS Well-Architected Framework review", "Design patterns refresher", "Single vs. multi-account considerations", "Key principles at scale"] },
  { num: "2", title: "AWS Accounts and Organizations", count: 5, topics: ["AWS Organizations and service control policies", "AWS Control Tower", "Landing zone design", "Cross-account access patterns", "Account vending automation"] },
  { num: "3", title: "Advanced Networking", count: 6, topics: ["Transit Gateway design and routing", "AWS PrivateLink and VPC endpoints", "Hybrid connectivity patterns", "Direct Connect and Site-to-Site VPN", "Network segmentation strategies", "DNS resolution in hybrid environments"] },
  { num: "4", title: "Deployment & Infrastructure Management", count: 5, topics: ["CloudFormation advanced patterns", "AWS CDK fundamentals", "AWS Service Catalog", "Deployment strategies (Blue/Green, Canary)", "AWS Config and compliance automation"] },
  { num: "5", title: "Storage Management at Scale", count: 4, topics: ["S3 advanced features and lifecycle policies", "Data lake architecture patterns", "Cross-region replication strategies", "Storage performance optimisation"] },
  { num: "6", title: "Designing for Large Scale Applications", count: 5, topics: ["Event-driven architecture patterns", "Serverless at scale", "Caching strategies (ElastiCache, CloudFront)", "Database scaling and sharding", "Microservices design on AWS"] },
  { num: "7", title: "Optimising for Cost", count: 4, topics: ["AWS Cost Explorer and budgeting tools", "Reserved Instances and Savings Plans", "Spot Instance architecture patterns", "Right-sizing and Compute Optimiser"] },
  { num: "8", title: "Advanced Security", count: 6, topics: ["IAM advanced policies and permission boundaries", "Encryption at rest and in transit", "AWS Key Management Service (KMS)", "Amazon GuardDuty and Security Hub", "AWS WAF and Shield Advanced", "Zero-trust architecture patterns"] },
  { num: "9", title: "Design Patterns & Best Practices", count: 5, topics: ["Well-Architected Framework deep dive", "Reliability and fault tolerance patterns", "Disaster recovery strategies (RTO/RPO)", "Operational excellence at scale", "Architecture review and case study"] },
];

const BATCHES = [
  { dates: "16 – 18 Jun 2026", mode: "Virtual ILT", location: "Online", seats: "4 left", low: true },
  { dates: "7 – 9 Jul 2026", mode: "Classroom", location: "Bengaluru", seats: "12 available", low: false },
  { dates: "21 – 23 Jul 2026", mode: "Virtual ILT", location: "Online", seats: "Available", low: false },
  { dates: "4 – 6 Aug 2026", mode: "Classroom", location: "Dubai, UAE", seats: "Available", low: false },
  { dates: "18 – 20 Aug 2026", mode: "Virtual ILT", location: "Online", seats: "Available", low: false },
];

/* ─── SVG ICONS (reusable) ────────────────────────────────────────────────── */
const Ic = ({ d, size = 16, extra = "", ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {d}
  </svg>
);
const IcMail = ({ s = 14 }) => <Ic size={s} d={<><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 4l10 9 10-9"/></>} />;
const IcPhone = ({ s = 14 }) => <Ic size={s} d={<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3-8.6A2 2 0 014.2 2h3a2 2 0 012 1.7c.1 1 .4 2 .7 2.8a2 2 0 01-.4 2.1L7 11.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.8.3 1.7.6 2.8.7A2 2 0 0122 16.9z"/>} />;
const IcGlobe = ({ s = 14 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/></>} />;
const IcChevD = ({ s = 14, className = "", ...rest }) => <Ic size={s} className={className} {...rest} d={<path d="M6 9l6 6 6-6"/>} />;
const IcChevR = ({ s = 14 }) => <Ic size={s} d={<path d="M9 18l6-6-6-6"/>} />;
const IcArrow = ({ s = 16 }) => <Ic size={s} d={<path d="M5 12h14M12 5l7 7-7 7"/>} />;
const IcX = ({ s = 18 }) => <Ic size={s} d={<path d="M18 6L6 18M6 6l12 12"/>} />;
const IcCheck = ({ s = 20 }) => <Ic size={s} d={<path d="M20 6L9 17l-5-5"/>} />;
const IcClock = ({ s = 26 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></>} />;
const IcCloud = ({ s = 22 }) => <Ic size={s} d={<path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z"/>} />;
const IcClip = ({ s = 22 }) => <Ic size={s} d={<><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2h-2"/><path d="M9 12h6M9 16h4"/></>} />;
const IcAward = ({ s = 22 }) => <Ic size={s} d={<><circle cx="12" cy="9" r="6"/><path d="M8.56 14.44L7 22l5-2.5L17 22l-1.56-7.56"/></>} />;
const IcTarget = ({ s = 22 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1" fill="white" stroke="none"/></>} />;
const IcLock = ({ s = 16 }) => <Ic size={s} d={<><rect x="5" y="11" width="14" height="11" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></>} />;
const IcPin = ({ s = 16 }) => <Ic size={s} d={<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></>} />;
const IcTrend = ({ s = 14 }) => <Ic size={s} d={<><path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></>} />;
const IcFlask = ({ s = 18 }) => <Ic size={s} d={<><path d="M9 3h6M7 3l-1.5 9h13L17 3"/><path d="M5.5 12l-1.5 7a1 1 0 001 1h14a1 1 0 001-1l-1.5-7"/></>} />;
const IcMon = ({ s = 18 }) => <Ic size={s} d={<><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></>} />;
const IcZap = ({ s = 16 }) => <Ic size={s} d={<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>} />;
const IcEdit = ({ s = 20 }) => <Ic size={s} d={<><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>} />;
const IcHeart = ({ s = 20 }) => <Ic size={s} d={<><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></>} />;
const IcCalendar = ({ s = 14 }) => <Ic size={s} d={<><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></>} />;
const IcPlay = ({ s = 14 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z" fill="currentColor" stroke="none"/></>} />;

/* ─── TOPBAR ──────────────────────────────────────────────────────────────── */
const TopBar = () => (
  <div className="topbar">
    <span className="tb-item"><IcMail /> {CONTACT_EMAIL}</span>
    <span className="tb-sep" />
    <span className="tb-item"><IcPhone /> {CONTACT_PHONE_DISPLAY}</span>
  </div>
);

/* ─── TECH CATALOG (full mega-menu data: 22 categories, 22 sub-groups, 353 techs — source: Technology_Categories_Matrix.pdf) ── */
const TECH_CATALOG = [
  {
    id: "artificial-intelligence-and-generative-ai", name: "Artificial Intelligence & Generative AI", isNew: false,
    groups: [
    { group: "", items: ["Generative AI", "Agentic AI", "Machine Learning", "Deep Learning", "Prompt Engineering", "Large Language Models (LLMs)", "AI Agents", "Retrieval Augmented Generation (RAG)", "AI Automation", "AI in SDLC", "AI for Testing", "AI Security", "Responsible AI", "AI Governance", "Computer Vision", "Natural Language Processing (NLP)", "MLOps", "AI for Business Users", "Microsoft Copilot", "GitHub Copilot", "Google Gemini", "Azure AI", "OpenAI APIs", "LangChain", "LangGraph", "Vector Databases"] },
    ],
  },
  {
    id: "cloud-computing", name: "Cloud Computing", isNew: false,
    groups: [
    { group: "", items: ["Amazon Web Services (AWS)", "Microsoft Azure", "Google Cloud Platform (GCP)", "Oracle Cloud Infrastructure (OCI)", "IBM Cloud", "Alibaba Cloud", "Hybrid Cloud", "Multi Cloud", "Cloud Security", "Cloud Migration", "Cloud Architecture", "Containers", "Serverless Computing", "Cloud Networking", "Cloud Storage"] },
    ],
  },
  {
    id: "cyber-security", name: "Cyber Security", isNew: false,
    groups: [
    { group: "", items: ["Ethical Hacking", "Penetration Testing", "SOC Analyst", "SIEM", "Incident Response", "Threat Hunting", "Vulnerability Assessment", "Digital Forensics", "Identity & Access Management (IAM)", "Zero Trust", "Network Security", "Cloud Security", "Endpoint Security", "Application Security", "Secure Coding", "Governance Risk & Compliance (GRC)", "ISO 27001", "PCI DSS", "CEH", "CISSP", "CompTIA Security+", "EC-Council"] },
    ],
  },
  {
    id: "data-engineering", name: "Data Engineering", isNew: false,
    groups: [
    { group: "", items: ["Apache Spark", "Hadoop", "Kafka", "Databricks", "Snowflake", "Data Warehouse", "Data Lake", "Data Lakehouse", "ETL", "ELT", "Data Integration", "Data Modeling", "Data Pipelines", "Airflow", "dbt", "Data Fabric", "Data Mesh", "Azure Data Factory", "AWS Glue", "BigQuery"] },
    ],
  },
  {
    id: "data-science-and-analytics", name: "Data Science & Analytics", isNew: false,
    groups: [
    { group: "", items: ["Python for Data Science", "R Programming", "Statistics", "Predictive Analytics", "Data Visualization", "Power BI", "Tableau", "Qlik Sense", "Excel Analytics", "SQL Analytics", "Machine Learning", "Deep Learning", "Time Series Forecasting", "Business Analytics", "Data Mining"] },
    ],
  },
  {
    id: "devops", name: "DevOps", isNew: false,
    groups: [
    { group: "", items: ["CI/CD", "Jenkins", "Git", "GitHub Actions", "GitLab CI", "Azure DevOps", "Docker", "Kubernetes", "Helm", "Terraform", "Ansible", "Puppet", "Chef", "ArgoCD", "OpenShift", "Infrastructure as Code (IaC)", "DevSecOps", "Monitoring & Logging", "Prometheus", "Grafana"] },
    ],
  },
  {
    id: "software-development", name: "Software Development", isNew: false,
    groups: [
    { group: "", items: ["Java", ".NET", "Python", "C#", "C++", "JavaScript", "TypeScript", "Node.js", "React", "Angular", "Vue.js", "Spring Boot", "ASP.NET Core", "Microservices", "REST APIs", "GraphQL", "Full Stack Development", "Mobile App Development", "Flutter", "React Native"] },
    ],
  },
  {
    id: "software-testing-and-qa", name: "Software Testing & QA", isNew: false,
    groups: [
    { group: "", items: ["Manual Testing", "Automation Testing", "Selenium", "Playwright", "Cypress", "Appium", "TestNG", "JUnit", "Cucumber", "BDD", "API Testing", "Postman", "Rest Assured", "Performance Testing", "JMeter", "LoadRunner", "Security Testing", "Mobile Testing", "Test Management"] },
    ],
  },
  {
    id: "microsoft-technologies", name: "Microsoft Technologies", isNew: false,
    groups: [
    { group: "", items: ["Windows Server", "Active Directory", "Microsoft Entra ID", "Microsoft Intune", "Microsoft 365", "Exchange Online", "SharePoint", "Teams Administration", "Power Platform", "Power Apps", "Power Automate", "Power BI", "Azure Administration", "Azure Security", "AVD", "SCCM", "Microsoft Defender"] },
    ],
  },
  {
    id: "vmware-and-virtualization", name: "VMware & Virtualization", isNew: false,
    groups: [
    { group: "", items: ["VMware vSphere", "ESXi", "vCenter", "vSAN", "NSX", "VMware Aria", "Horizon VDI", "VMware Cloud Foundation", "Hyper-V", "Citrix Virtual Apps & Desktops", "Virtual Desktop Infrastructure (VDI)", "Disaster Recovery"] },
    ],
  },
  {
    id: "networking", name: "Networking", isNew: false,
    groups: [
    { group: "", items: ["Cisco CCNA", "CCNP", "CCIE", "Juniper", "Palo Alto", "Fortinet", "SD-WAN", "Routing & Switching", "Wireless Networking", "Network Automation", "DNS", "DHCP", "TCP/IP", "VPN", "Firewalls", "Load Balancers"] },
    ],
  },
  {
    id: "linux-and-open-source", name: "Linux & Open Source", isNew: false,
    groups: [
    { group: "", items: ["Linux Administration", "Red Hat Enterprise Linux (RHEL)", "RHCSA", "RHCE", "Ubuntu", "SUSE Linux", "Shell Scripting", "Bash", "Linux Security", "OpenShift", "Apache", "Nginx", "Ansible", "Open Source Tools"] },
    ],
  },
  {
    id: "database-technologies", name: "Database Technologies", isNew: false,
    groups: [
    { group: "", items: ["Oracle Database", "SQL Server", "MySQL", "PostgreSQL", "MongoDB", "Cassandra", "Redis", "MariaDB", "DynamoDB", "Cosmos DB", "NoSQL", "PL/SQL", "Database Administration", "Performance Tuning", "Backup & Recovery"] },
    ],
  },
  {
    id: "erp-and-sap", name: "ERP & SAP", isNew: false,
    groups: [
    { group: "", items: ["SAP S/4HANA", "SAP BTP", "SAP ABAP", "SAP Fiori", "SAP Basis", "SAP MM", "SAP SD", "SAP FICO", "SAP PP", "SAP HCM", "SAP SuccessFactors", "SAP Ariba", "SAP Analytics Cloud", "Oracle ERP", "Oracle Fusion"] },
    ],
  },
  {
    id: "salesforce-and-crm", name: "Salesforce & CRM", isNew: false,
    groups: [
    { group: "", items: ["Salesforce Administration", "Salesforce Development", "Apex", "Lightning Web Components (LWC)", "Salesforce Integration", "Sales Cloud", "Service Cloud", "Marketing Cloud", "Experience Cloud", "MuleSoft", "CRM Fundamentals", "Dynamics 365 CRM"] },
    ],
  },
  {
    id: "service-management-itsm", name: "Service Management (ITSM)", isNew: false,
    groups: [
    { group: "", items: ["ServiceNow Administration", "ServiceNow Development", "ITIL Foundation", "ITSM Processes", "Incident Management", "Change Management", "Problem Management", "CMDB", "Asset Management", "Discovery", "HRSD", "CSM", "Jira Service Management", "BMC Remedy"] },
    ],
  },
  {
    id: "project-management-and-agile", name: "Project Management & Agile", isNew: false,
    groups: [
    { group: "", items: ["PMP", "PRINCE2", "Agile Fundamentals", "Scrum Master", "Product Owner", "SAFe", "Kanban", "Lean", "Jira", "Confluence", "Risk Management", "Program Management", "Portfolio Management", "Change Management"] },
    ],
  },
  {
    id: "business-intelligence", name: "Business Intelligence", isNew: false,
    groups: [
    { group: "", items: ["Power BI", "Tableau", "Qlik Sense", "SAP BusinessObjects", "SSRS", "SSIS", "SSAS", "Microsoft Fabric", "Data Visualization", "Dashboard Design", "DAX", "Power Query", "Excel BI"] },
    ],
  },
  {
    id: "low-code-no-code", name: "Low Code / No Code", isNew: false,
    groups: [
    { group: "", items: ["Microsoft Power Apps", "Power Automate", "Power Pages", "Mendix", "OutSystems", "Appian", "ServiceNow App Engine", "Salesforce Flow", "Zoho Creator", "Bubble", "Retool", "UiPath Apps"] },
    ],
  },
  {
    id: "emerging-technologies", name: "Emerging Technologies", isNew: false,
    groups: [
    { group: "", items: ["Blockchain", "Web3", "Internet of Things (IoT)", "Edge Computing", "Digital Twin", "Quantum Computing", "Post Quantum Cryptography", "Augmented Reality (AR)", "Virtual Reality (VR)", "Mixed Reality (MR)", "Robotics Process Automation (RPA)", "Industry 4.0", "5G", "Green IT", "Sustainable Computing"] },
    ],
  },
  {
    id: "soft-skill", name: "Soft Skill", isNew: false,
    groups: [
    { group: "", items: ["Communication Skills", "Leadership & Management", "Teamwork & Collaboration", "Influencing", "Personal Skills", "Professional Skills", "Creativity", "Interpersonal Skills"] },
    ],
  },
  {
    id: "niche", name: "Niche", isNew: false,
    groups: [
    { group: "", items: ["APIGEE", "Sales Force PSA Certinia", "Blue Yonder", "Ranorex", "Revit", "informatica-IICS", "Saas Informatica MDM", "Okta", "DLMS", "IBM Sterling", "Icefaces", "Kapow", "Dynatrace", "Snaplogic", "Panzure", "Axiom", "Kotlin", "US GAAP", "Semarchy MDM"] },
    ],
  },
];

/* ─── TRAINING MEGA MENU (nav bar — every category, every sub-group, every tech) ── */
const TrainingNavMenu = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [activeCat, setActiveCat] = useState(TECH_CATALOG[0].id);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const closeAll = () => { setOpen(false); setPinned(false); setQuery(""); };

  useEffect(() => {
    if (!open) return;
    const fn = e => { if (e.key === "Escape") closeAll(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open]);

  const trainingHref = `${import.meta.env.BASE_URL}training`;
  const catalogHref = `${import.meta.env.BASE_URL}catalog`;

  const results = q
    ? TECH_CATALOG.flatMap(cat =>
        cat.groups.flatMap(g =>
          g.items
            .filter(it =>
              it.toLowerCase().includes(q) ||
              g.group.toLowerCase().includes(q) ||
              cat.name.toLowerCase().includes(q)
            )
            .map(it => ({ cat: cat.name, group: g.group, item: it }))
        )
      )
    : [];

  const cat = TECH_CATALOG.find(c => c.id === activeCat) || TECH_CATALOG[0];
  const countOf = c => c.groups.reduce((a, g) => a + g.items.length, 0);

  return (
    <li
      className="nav-item-drop nm2-item"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => { if (!pinned) closeAll(); }}
    >
      <a
        className={`nav-drop-btn ${open ? "open" : ""}`}
        href={trainingHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={e => { e.preventDefault(); setOpen(true); setPinned(true); }}
      >
        Training <IcChevD s={14} className="chev" />
      </a>

      {open && (
        <div className="nm2-menu">
          <div className="nm2-searchrow">
            <div className="nm2-search">
              <IcSearch s={16} />
              <input
                autoFocus
                type="text"
                placeholder="Search all technologies — Kubernetes, SAP, Playwright, Bedrock…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                aria-label="Search technologies"
              />
              {query && (
                <button className="nm2-search-clear" onClick={() => setQuery("")} aria-label="Clear">
                  <IcX s={13} />
                </button>
              )}
            </div>
            <a
              className="nm2-openall"
              href={catalogHref}
              onClick={e => { e.preventDefault(); onNavigate("catalog"); closeAll(); }}
            >
              Open full catalog <IcArrow s={13} />
            </a>
          </div>

          {q ? (
            <div className="nm2-results">
              {results.length === 0 ? (
                <div className="nm2-empty">No technologies match "{query}".</div>
              ) : (
                <>
                  <div className="nm2-results-count">
                    {results.length} result{results.length > 1 ? "s" : ""}
                  </div>
                  <div className="nm2-results-grid">
                    {results.slice(0, 60).map((r, i) => (
                      <button
                        key={`${r.item}-${i}`}
                        className="nm2-result"
                        onClick={() => { onNavigate("course", { name: r.item }); closeAll(); }}
                      >
                        <span className="nm2-result-name">{r.item}</span>
                        <span className="nm2-result-path">{r.group ? `${r.cat} · ${r.group}` : r.cat}</span>
                      </button>
                    ))}
                  </div>
                  {results.length > 60 && (
                    <div className="nm2-more">
                      +{results.length - 60} more — open the full catalog to see everything
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="nm2-inner">
              <div className="nm2-sidebar">
                <div className="nm2-sidebar-label">Browse by Category</div>
                {TECH_CATALOG.map(c => (
                  <button
                    key={c.id}
                    className={`nm2-cat ${activeCat === c.id ? "active" : ""}`}
                    onMouseEnter={() => setActiveCat(c.id)}
                    onClick={() => setActiveCat(c.id)}
                  >
                    <span className="nm2-cat-name">
                      {c.name}{c.isNew && <em className="nm2-new">NEW</em>}
                    </span>
                    <span className="nm2-cat-count">{countOf(c)}</span>
                  </button>
                ))}
              </div>

              <div className="nm2-panel">
                <div className="nm2-panel-hdr">
                  <span>{cat.name}{cat.isNew && <em className="nm2-new">NEW</em>}</span>
                  <a
                    className="nm2-panel-all"
                    href={catalogHref}
                    onClick={e => { e.preventDefault(); onNavigate("catalog"); closeAll(); }}
                  >
                    View in catalog <IcArrow s={12} />
                  </a>
                </div>
                <div className="nm2-cols">
                  {cat.groups.map(g => (
                    <div key={g.group} className="nm2-group">
                      {g.group && <div className="nm2-group-title">{g.group}</div>}
                      <ul className="nm2-group-list">
                        {g.items.map(it => (
                          <li key={it}>
                            <button
                              className="nm2-tech"
                              onClick={() => { onNavigate("course", { name: it }); closeAll(); }}
                            >
                              {it}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </li>
  );
};

/* ─── TRAINING NAV MEGA MENU STYLES ───────────────────────────────────────── */

/* ─── TRAINING SUB-NAV + SKILLSTREAM STYLES ──────────────────────────────── */

/* ─── ABOUT NAV DROPDOWN ──────────────────────────────────────────────────── */
const ABOUT_NAV_ITEMS = [
  { label: "Company", go: "careers" },
  { label: "Testimonials", go: "testimonials" },
  { label: "Gallery", go: "careers" },
  { label: "Contact Us", go: "careers" },
];

const AboutNavDropdown = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(null);
  const rootRef = useRef(null);

  const cancelClose = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(() => setOpen(false), 120); };

  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === "Escape") setOpen(false); };
    const onClickOutside = e => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  useEffect(() => () => cancelClose(), []);

  return (
    <li
      className="nav-item-drop"
      ref={rootRef}
      onMouseEnter={() => { cancelClose(); setOpen(true); }}
      onMouseLeave={scheduleClose}
    >
      <button
        className={`nav-drop-btn ${open ? "open" : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(o => !o)}
      >
        About <IcChevD s={14} className="chev" />
      </button>
      {open && (
        <div className="nav-drop-menu">
          {ABOUT_NAV_ITEMS.map(({ label, go }) => (
            <a
              key={label}
              href="#"
              className="nav-drop-link"
              onClick={e => {
                e.preventDefault();
                setOpen(false);
                onNavigate?.(go);
              }}
            >
              {label}
            </a>
          ))}
        </div>
      )}
    </li>
  );
};

/* ─── NAV ─────────────────────────────────────────────────────────────────── */
const Nav = ({ onNavigate, scrollToForm }) => {
  return (
    <nav className="main-nav">
      <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => onNavigate("home")}>
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
        ProTech<span>savvy</span>
      </button>
      <ul className="nav-links">
        <li><a href="#" onClick={e => { e.preventDefault(); onNavigate("home"); }}>Home</a></li>
        <li><a href="#" onClick={e => { e.preventDefault(); onNavigate("training"); }}>Training</a></li>
        <li><a href="#" onClick={e => { e.preventDefault(); onNavigate("gifting"); }}>Gifting</a></li>
        <AboutNavDropdown onNavigate={onNavigate} />
      </ul>
      <button className="nav-cta" onClick={scrollToForm}>Request a Proposal</button>
    </nav>
  );
};

/* ─── HERO ────────────────────────────────────────────────────────────────── */
const HERO_STATS = [
  { num: "100+", label: "Corporate Clients" },
  { num: "10K+", label: "Professionals Trained" },
  { num: "5+",   label: "Certified Programs" },
  { num: "96%",  label: "Client Satisfaction" },
];
const HERO_PILLS = ["PMP Certified", "AWS Partner", "ISO Aligned", "AI & Cloud", "Blended Learning", "Custom LMS"];

const Hero = ({ scrollToForm }) => (
  <section className="hero">
    <div style={{ position: "relative", zIndex: 1 }}>
      <div className="hero-badge">
        <span className="hero-badge-dot" />
        <span>B2B Corporate Training Specialists</span>
      </div>
      <h1 className="hero-title">Building <em>Future-Ready</em><br />Teams for Global<br />Organisations</h1>
      <p className="hero-sub">ProTechsavvy delivers customised induction programs, project-based training, and new-age technology learning.</p>
      <div className="hero-btns">
        <button className="btn-primary" onClick={scrollToForm}>Request a Training Proposal <IcArrow s={15} /></button>
        <button className="btn-outline-w" onClick={() => document.getElementById("tr-skillstream")?.scrollIntoView({ behavior: "smooth" })}>Explore Programs</button>
      </div>
    </div>
    <div className="hero-visual">
      <div className="hero-card-main">
        <div className="hc-label">Our Impact at a Glance</div>
        <div className="hs-grid">
          {HERO_STATS.map(({ num, label }) => (
            <div key={label} className="hs-item">
              <div className="hs-num" style={{ color: "var(--gold2)" }}>{num}</div>
              <div className="hs-label">{label}</div>
            </div>
          ))}
        </div>
        <div className="hero-tags">
          {HERO_PILLS.map(p => <span key={p} className="hero-tag">{p}</span>)}
        </div>
      </div>
    </div>
  </section>
);

/* ─── STATS BAR ───────────────────────────────────────────────────────────── */
const StatsBar = () => (
  <div className="stats-bar">
    {[["100", "+", "Corporate Clients"], ["10", "K+", "Professionals Trained"], ["5", "+", "Certified Programs"], ["96", "%", "Satisfaction Rate"]].map(([n, s, l]) => (
      <div key={l} className="stat-item">
        <div className="stat-num">{n}<span>{s}</span></div>
        <div className="stat-label">{l}</div>
      </div>
    ))}
  </div>
);

/* ─── INDUSTRIES ──────────────────────────────────────────────────────────── */
const IND_ICONS = [
  <><rect x="7" y="7" width="10" height="10" rx="1"/><path d="M9 4v3M12 4v3M15 4v3M9 17v3M12 17v3M15 17v3M4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3"/></>,
  <><rect x="3" y="12" width="4" height="9"/><rect x="10" y="7" width="4" height="14"/><rect x="17" y="3" width="4" height="18"/><path d="M3 22h18"/></>,
  <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></>,
  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>,
  <><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 01-8 0"/></>,
  <><rect x="3" y="3" width="18" height="19" rx="1"/><path d="M3 9h18M9 9v13M15 9v13M7 5h1M11 5h1M15 5h1"/></>,
  <><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/></>,
  <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 19-7z"/>,
  <><path d="M21 10V6a1 1 0 00-.55-.89l-8-4a1 1 0 00-.9 0l-8 4A1 1 0 003 6v12a1 1 0 00.55.89l8 4a1 1 0 00.9 0l8-4A1 1 0 0021 18v-4"/><path d="M3.27 6.96L12 12l8.73-5.04M12 22V12"/></>,
];
const IND_NAMES = ["IT & Technology", "Banking & BFSI", "Manufacturing & Engineering", "Healthcare & Pharma", "Retail & FMCG", "Government & Public Sector", "Global Capability Centres", "Aviation & Logistics", "Construction & Infrastructure"];

const Industries = () => (
  <section className="industries sec" id="industries">
    <div className="sec-wrap">
      <div style={{ maxWidth: 560 }}>
        <div className="sec-tag">Industry Expertise</div>
        <h2 className="sec-title">We Speak Your<br /><em>Industry's Language</em></h2>
        <p className="sec-sub">Our trainers come from the industries they train — ensuring every program is immediately relevant and practically applicable.</p>
      </div>
      <div className="ind-grid">
        {IND_NAMES.map((name, i) => (
          <div key={name} className="ind-card">
            <span className="ind-icon">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IND_ICONS[i]}</svg>
            </span>
            <span className="ind-name">{name}</span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── PILLARS ─────────────────────────────────────────────────────────────── */
const PILLARS = [
  { icon: <IcCloud s={22} />, title: "New-Age Technology Training", desc: "Prepare your workforce for the digital era — AI, Cloud, RPA, Cybersecurity, and DevOps programs designed for enterprise teams who need hands-on readiness, not just theory.", tags: ["Artificial Intelligence", "Cloud (AWS / Azure / GCP)", "DevOps", "Cybersecurity"] },
  { icon: <IcClip s={22} />, title: "Project-Based Training", desc: "Equip your project teams with the frameworks to deliver on time and within budget — aligned to PMI, PRINCE2, Agile, and Scrum with real-world industry simulations.", tags: ["PMP / CAPM", "Agile / Scrum", "PRINCE2", "PMO Development"] },
  { icon: <IcTarget s={22} />, title: "Induction Training", desc: "Accelerate new-hire productivity from Day 1 with structured, role-based induction programs that embed culture, compliance, and functional knowledge.", tags: ["New-Hire Onboarding", "Culture Integration", "Compliance Training", "LMS Integration"] },
];

const Pillars = ({ scrollToForm }) => (
  <section className="sec pillars" id="pillars">
    <div className="sec-wrap">
      <div className="pillars-hdr">
        <div>
          <div className="sec-tag">Our Programs</div>
          <h2 className="sec-title">Three Pillars of<br /><em>Corporate Training</em></h2>
          <p className="sec-sub">Every program is built around your organisation's goals, culture, and workforce level — not a generic template.</p>
        </div>
        <button className="pillar-link" style={{ background: "none", border: "none" }} onClick={scrollToForm}>Request custom program →</button>
      </div>
      <div className="pillars-grid">
        {PILLARS.map(p => (
          <div key={p.title} className="pillar-card">
            <div className="pillar-icon">{p.icon}</div>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <div className="pillar-tags">{p.tags.map(t => <span key={t} className="ptag">{t}</span>)}</div>
            <button className="pillar-cta" onClick={scrollToForm}>Explore Program Details <IcArrow s={14} /></button>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── WHY US ──────────────────────────────────────────────────────────────── */
const WHY = [
  { icon: <IcEdit s={20} />, title: "100% Customised Programs", desc: "No two organisations are the same. Every training program is designed from scratch around your team's skill gaps, objectives, and culture." },
  { icon: <IcGlobe s={20} />, title: "Multi-Market Expertise", desc: "Deep experience across multiple markets — with cultural adaptation, language support, and local compliance knowledge." },
  { icon: <IcTrend s={20} />, title: "Measurable ROI", desc: "Every program includes pre/post assessments, skill gap reporting, and business impact metrics so L&D leaders can demonstrate training value." },
  { icon: <IcMon s={20} />, title: "Flexible Delivery Modes", desc: "Instructor-led classroom, live virtual, blended learning, or self-paced e-learning. We work with your LMS or provide our own platform." },
  { icon: <IcAward s={20} />, title: "Expert Trainers", desc: "Our faculty are industry practitioners with an average of 15+ years of real-world corporate experience each." },
  { icon: <IcHeart s={20} />, title: "End-to-End Partnership", desc: "From needs analysis through delivery and post-training reinforcement — we manage the complete learning journey as your strategic L&D partner." },
];

const WhyUs = () => (
  <section className="why-sec">
    <div className="sec-wrap">
      <div className="why-hdr">
        <div className="sec-tag">Why ProTechsavvy</div>
        <h2 className="sec-title">What Makes<br /><em>Us Different</em></h2>
        <p className="sec-sub">Companies with formalised training programs see a 218% increase in income per employee. We make that outcome our responsibility.</p>
      </div>
      <div className="why-grid">
        {WHY.map(w => (
          <div key={w.title} className="why-card">
            <div className="why-icon">{w.icon}</div>
            <div className="why-title">{w.title}</div>
            <div className="why-desc">{w.desc}</div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── MARKETS ─────────────────────────────────────────────────────────────── */
const Markets = () => (
  <section className="markets sec" id="markets">
    <div className="sec-wrap">
      <div className="sec-tag">Global Presence</div>
      <h2 className="sec-title">Serving Three<br /><em>Key Markets</em></h2>
      <p className="sec-sub">Tailored strategies, local knowledge, and on-ground delivery capability across three of the world's fastest-growing training markets.</p>
      <div className="markets-grid">
        {[
          { cls: "m-india", title: "India", items: ["IT, BFSI, Manufacturing & GCC focus", "Bengaluru, Mumbai, Hyderabad, Pune, Delhi NCR", "NASSCOM-aligned programs", "Hindi & English delivery available", "CAGR 16.3% — fastest growing market"], stat: { icon: <IcTrend s={13} />, text: <><strong>16.3% CAGR</strong> — Fastest growing L&D market globally</> } },
          { cls: "m-me", title: "Middle East", items: ["UAE, Saudi Arabia, Qatar coverage", "Vision 2030 & National Talent Strategy aligned", "Arabic & English delivery available", "KHDA-recognised programs", "$9.4B market projected by 2030"], stat: { icon: <IcTrend s={13} />, text: <><strong>9.5% CAGR</strong> — $9.4B market by 2030</> } },
          { cls: "m-eu", title: "Europe", items: ["UK, Netherlands, Germany focus", "GDPR & Compliance training specialists", "Fully virtual delivery available", "Microsoft & PMI accredited programs", "Growing fastest alongside APAC"], stat: { icon: <IcGlobe s={13} />, text: <><strong>Virtual-first delivery</strong> — Full coverage remotely</> } },
        ].map(m => (
          <div key={m.title} className={`market-card ${m.cls}`}>
            <div className="market-hdr">
              <span className="mh-icon"><IcPin s={15} /></span>
              {m.title}
            </div>
            <div className="market-body">
              <ul>{m.items.map(it => <li key={it}>{it}</li>)}</ul>
              <div className="market-stat">{m.stat.icon}<span>{m.stat.text}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── CTA BANNER ──────────────────────────────────────────────────────────── */
const CtaBanner = ({ scrollToForm }) => (
  <div className="cta-banner">
    <div className="cta-text">
      <h2>Ready to build a<br /><em>future-ready team?</em></h2>
      <p>Tell us your training needs and we'll craft a customised program proposal within 24 hours.</p>
    </div>
    <div className="cta-actions">
      <button className="btn-cta" onClick={scrollToForm}>Request a Training Proposal</button>
      <span className="cta-tel">or call us at <a href={`tel:${CONTACT_PHONE_TEL}`} style={{ color: "inherit", textDecoration: "underline" }}>{CONTACT_PHONE_DISPLAY}</a></span>
    </div>
  </div>
);

/* ─── PROPOSAL FORM ───────────────────────────────────────────────────────── */
const ProposalForm = ({ formRef }) => {
  const { submit, reset, isSubmitting, isSuccess, isError, error } = useLeadForm("training");
  const [fields, setFields] = useState({
    name: "", email: "", company: "", region: "", interests: "",
  });

  const set = k => e => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = () => {
    if (!fields.name.trim() || !fields.email.trim() || !fields.company.trim()) return;

    const messageParts = [
      fields.region && `Region: ${fields.region}`,
      fields.interests && `Areas of Interest: ${fields.interests}`,
    ].filter(Boolean);

    submit({
      name: fields.name.trim(),
      email: fields.email.trim(),
      company: fields.company.trim(),
      message: messageParts.join("\n"),
    });
  };

  return (
    <section className="form-sec" id="form-section" ref={formRef}>
      <div className="sec-wrap">
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div className="sec-tag" style={{ justifyContent: "center" }}>Get Started</div>
          <h2 className="sec-title" style={{ marginTop: 10 }}>Request a Corporate<br /><em>Training Proposal</em></h2>
          <p className="sec-sub" style={{ margin: "0 auto", textAlign: "center", maxWidth: 480 }}>Tell us about your needs and we'll respond within 24 hours with a tailored program outline.</p>
        </div>
        <div className="form-card">
          <div className="form-grid">
            <div className="form-info">
              <div className="fi-inner">
                <p className="fi-eyebrow">Why ProTechsavvy</p>
                <h2>Everything Handled.<br />End to End.</h2>
                <p>We respond within 24 hours with a program outline tailored to your organisation's goals, team size, and industry.</p>
                {[
                  [<IcZap s={15} />, "24-Hour Response Guarantee", "Training consultants respond within one business day"],
                  [<span style={{stroke:"rgba(255,255,255,.8)"}}><Ic size={15} d={<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></>} /></span>, "Custom Proposal Included", "Detailed program outline and investment range at no cost"],
                  [<IcLock s={15} />, "100% Confidential", "All enquiries handled with complete discretion. No spam."],
                ].map(([icon, strong, text]) => (
                  <div key={strong} className="form-perk">
                    <div className="fp-icon">{icon}</div>
                    <div className="fp-text"><strong>{strong}</strong><span>{text}</span></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="prop-form">
              <h3>Tell Us About Your Training Need</h3>
              {isSuccess ? (
                <div className="form-success">
                  <div className="suc-ico"><IcCheck s={22} /></div>
                  <h4>Your Request Is Submitted</h4>
                  <p>One of our training consultants will reach out within <strong>24 business hours</strong>.<br /><br />Email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
                </div>
              ) : (
                <div>
                  {isError && <FormStatus type="error">{error?.message}</FormStatus>}
                  <div className="form-group"><label>Name <span className="req">*</span></label><input type="text" placeholder="Full Name" required value={fields.name} onChange={set("name")} /></div>
                  <div className="form-group"><label>Business Email <span className="req">*</span></label><input type="email" placeholder="Business Email" required value={fields.email} onChange={set("email")} /></div>
                  <div className="form-group"><label>Organisation <span className="req">*</span></label><input type="text" placeholder="Organisation Name" required value={fields.company} onChange={set("company")} /></div>
                  <div className="form-group"><label>Region</label><input type="text" placeholder="e.g. Your city or country" value={fields.region} onChange={set("region")} /></div>
                  <div className="form-group">
                    <label>Training Areas of Interest</label>
                    <textarea placeholder="e.g. Induction Training, Project-Based Training, New-Age Technology, AWS Training, Custom / Bespoke..." value={fields.interests} onChange={set("interests")} />
                  </div>
                  <button type="button" className="form-submit" disabled={isSubmitting} onClick={handleSubmit}>{isSubmitting ? "Submitting…" : "Submit Training Request"}</button>
                  <p className="form-note"><IcLock s={13} /> We respect your privacy. Never shared with third parties.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ─── FOOTER ──────────────────────────────────────────────────────────────── */
const FOOTER_COLS = [
  {
    h: "About Us",
    links: [
      { l: "Company", go: "careers" },
      { l: "Testimonials", go: "testimonials" },
      { l: "Gallery", go: "careers" },
      { l: "Contact Us", go: "careers" },
    ],
  },
  {
    h: "Training",
    links: [
      { l: "Catalog", go: "catalog" },
      { l: "Become a Trainer", go: "careers" },
    ],
  },
  {
    h: "Gifting",
    links: [
      { l: "Printing Methods", go: "printing-methods" },
    ],
  },
  {
    h: "Work With Us",
    links: [
      { l: "Careers", go: "careers" },
    ],
  },
];

const Footer = ({ onNavigate }) => (
  <footer className="footer">
    <div className="sec-wrap">
      <div className="footer-grid">
        <div className="footer-brand">
          <button className="footer-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => onNavigate("home")}>
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
            ProTech<span>savvy</span>
          </button>
          <p className="footer-tagline">B2B corporate training specialists helping organisations build future-ready, high-performing teams.</p>
        </div>
        {FOOTER_COLS.map(col => (
          <div key={col.h} className="footer-col">
            <h4>{col.h}</h4>
            <ul>
              {col.links.map(({ l, go, section }) => (
                <li key={l}>
                  <a href="#" onClick={e => { e.preventDefault(); onNavigate(go, section ? { section } : undefined); }}>{l}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="footer-col">
          <h4>Connect With Us</h4>
          <ul>
            <li><a href={`tel:${CONTACT_PHONE_TEL}`} className="footer-contact-link"><span className="footer-flag">🇮🇳</span> {CONTACT_PHONE_DISPLAY}</a></li>
            <li><a href="mailto:info@protechsavvy.com" className="footer-contact-link">info@protechsavvy.com</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span className="footer-copy">© 2026 ProTechsavvy. All rights reserved.</span>
        <div className="footer-legal">
          <a href="#" onClick={e => { e.preventDefault(); onNavigate("terms"); }}>Terms of Use</a>
          <a href="#" onClick={e => { e.preventDefault(); onNavigate("privacy"); }}>Privacy Policy</a>
        </div>
      </div>
    </div>
  </footer>
);

/* ════════════════════════════════════════════════════════════════════════════
   HOME PAGE V2 — structure modeled on 4syz.com, rebuilt in the navy/gold/blue
   design system (Cormorant Garamond · DM Sans · JetBrains Mono).
   ════════════════════════════════════════════════════════════════════════════ */


/* ─── EXTRA ICONS (Home V2 only) ───────────────────────────────────────────── */
const IcGift = ({ s = 18 }) => <Ic size={s} d={<><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8M12 8v13"/><path d="M12 8c-2-4-7-3-6 0 .6 1.8 4 1.5 6 0zm0 0c2-4 7-3 6 0-.6 1.8-4 1.5-6 0z"/></>} />;
const IcSteps = ({ s = 14 }) => <Ic size={s} d={<path d="M5 12h14M12 5l7 7-7 7"/>} />;
const IcLeaf = ({ s = 16 }) => <Ic size={s} d={<><path d="M11 20A7 7 0 019.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/></>} />;
const IcBox = ({ s = 16 }) => <Ic size={s} d={<><path d="M21 8V6a1 1 0 00-.55-.89l-8-4a1 1 0 00-.9 0l-8 4A1 1 0 003 6v12a1 1 0 00.55.89l8 4a1 1 0 00.9 0l8-4A1 1 0 0021 18v-4"/><path d="M3.27 6.96L12 12l8.73-5.04M12 22V12"/></>} />;
const IcSpark = ({ s = 16 }) => <Ic size={s} d={<path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1z"/>} />;
const IcTag = ({ s = 16 }) => <Ic size={s} d={<><path d="M20.6 13.4L11 3.8A2 2 0 009.6 3H4a1 1 0 00-1 1v5.6c0 .53.21 1.04.59 1.41l9.6 9.6a2 2 0 002.82 0l4.6-4.6a2 2 0 000-2.6z"/><circle cx="7.5" cy="7.5" r="1.2"/></>} />;

/* ─── 1. TICKER ────────────────────────────────────────────────────────────── */
const TickerSeg = ({ scrollToForm }) => (
  <span className="hv-ticker-seg">
    <em>✦</em> One Partner for Corporate Training &amp; Gifting
    <em>·</em> Trusted by 100+ enterprises
    <button className="hv-ticker-btn" onClick={scrollToForm}>Request Now →</button>
  </span>
);
const Ticker = ({ scrollToForm }) => (
  <div className="hv-ticker">
    <div className="hv-ticker-track">
      <TickerSeg scrollToForm={scrollToForm} />
      <TickerSeg scrollToForm={scrollToForm} />
      <TickerSeg scrollToForm={scrollToForm} />
    </div>
  </div>
);

/* ─── 3. HERO V2 ───────────────────────────────────────────────────────────── */
const HV_RAIL = [
  { ic: <IcCloud s={19} />,  name: "Technology Training",     meta: "AI · Cloud · DevOps ",   go: "training" },
  { ic: <IcGift s={19} />,   name: "Corporate Gifting",       meta: "Bulk Orders · Custom Branding",       go: "gifting" },
];

const HeroV2 = ({ navigate, scrollToForm }) => (
  <section className="hv-hero">
    <div className="hv-hero-left">
      <div className="hero-badge">
        <span className="hero-badge-dot" />
        <span>Bengaluru-Based</span>
      </div>
      <h1 className="hv-hero-title">Unified <em>Learning</em><br />&amp; Gifting Solutions.</h1>
      <p className="hv-hero-sub">Corporate training and premium bulk gifting — one team, one point of accountability, zero vendor juggling.</p>
      <div className="hv-hero-btns">
        <button className="btn-primary" onClick={scrollToForm}>Get a Custom Proposal <IcArrow s={15} /></button>
        <button className="btn-outline-w" onClick={() => document.getElementById("hv-services")?.scrollIntoView({ behavior: "smooth" })}>Explore Services</button>
      </div>
      <div className="hv-trust">
        <span className="hv-trust-lbl">Trusted by</span>
        <span className="hv-trust-item"><b>100+</b> Corporate Clients</span>
        <span className="hv-trust-sep" />
        <span className="hv-trust-item"><b>10K+</b> Professionals Trained</span>
        <span className="hv-trust-sep" />
        <span className="hv-trust-item"><b>96%</b> Satisfaction</span>
      </div>
    </div>

    <div className="hv-rail">
      <div className="hv-rail-lbl"><span>ProTechsavvy Platform</span><em>End-to-End</em></div>
      <div className="hv-vcards">
        {HV_RAIL.map(v => (
          <button key={v.name} className="hv-vcard" onClick={() => navigate(v.go)}>
            <span className="hv-vcard-ic">{v.ic}</span>
            <span>
              <span className="hv-vcard-name">{v.name}</span>
              <div className="hv-vcard-meta">{v.meta}</div>
            </span>
            <IcChevR s={16} />
          </button>
        ))}
      </div>
      <button className="hv-rail-cta" onClick={scrollToForm}>Get a Custom Proposal →</button>
    </div>
  </section>
);

/* ─── 5. LOGO MARQUEE ──────────────────────────────────────────────────────── */
const LogoMarquee = () => (
  <section className="hv-logos">
    <div className="hv-logos-lbl">Trusted By</div>
    <div className="hv-logos-wrap">
      <div className="hv-logos-track">
        {[...GIFT_CLIENTS, ...GIFT_CLIENTS].map((c, i) => (
          <div key={i} className="hv-logo-badge"><img src={c.logo} alt={c.name} /></div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── 6. BRAND ARCHITECTURE ────────────────────────────────────────────────── */
const BrandArch = () => (
  <section className="hv-brand">
    <div className="sec-wrap">
      <div style={{ maxWidth: 580 }}>
        <div className="sec-tag">Brand Architecture</div>
        <h2 className="sec-title">Two verticals.<br /><em>One partner.</em></h2>
        <p className="sec-sub">ProTechsavvy unifies enterprise learning and corporate gifting under one leadership — every engagement handled to the same premium standard, with zero accountability gaps.</p>
      </div>
      <div className="hv-brand-grid">
        <div className="hv-bcard parent">
          <div className="hv-bcard-tag">✦ Parent Brand · Single Point of Accountability</div>
          <h3>ProTechsavvy</h3>
          <div className="hv-bcard-sub">Unified Learning &amp; Gifting</div>
          <p>The brand that orchestrates it all. Professional, reliable and outcome-driven — one contract, one SLA, one team answerable for everything.</p>
          <span className="hv-bcard-mono">PS</span>
        </div>
        <div className="hv-bcard train">
          <div className="hv-bcard-tag">Vertical 01 · Learning</div>
          <h3>Training</h3>
          <div className="hv-bcard-sub">Programs · Workshops</div>
          <p>Customised induction, project-based and new-age technology programs, delivered by expert industry practitioners.</p>
          <span className="hv-bcard-mono">T</span>
        </div>
        <div className="hv-bcard gift">
          <div className="hv-bcard-tag">Vertical 02 · Gifting</div>
          <h3>Gifting</h3>
          <div className="hv-bcard-sub">Hampers · Merchandise · Festive</div>
          <p>Premium bulk corporate gifting — curated hampers, branded merchandise and festive collections, sourced direct from manufacturers.</p>
          <span className="hv-bcard-mono">G</span>
        </div>
      </div>
    </div>
  </section>
);

/* ─── 7. SERVICES TABS ─────────────────────────────────────────────────────── */
const HV_SERVICES = [
  {
    id: "training", num: "01", name: "Training",
    eyebrow: "Corporate Training",
    title: <>Future-ready teams,<br /><em>built to order.</em></>,
    desc: "Induction, project-based and new-age technology programs — designed from scratch around your organisation's skill gaps, not a generic template.",
    features: [
      { t: "Technology Topics", d: "AI, Cloud, DevOps, Security, Data — the full modern enterprise stack." },
      { t: "Expert Trainers", d: "Industry practitioners with 15+ years of real-world experience each." },
      { t: "Flexible Delivery Modes", d: "Classroom, live virtual, blended or self-paced — your LMS or ours." },
      { t: "Measurable ROI", d: "Pre/post assessments and skill-gap reporting on every program." },
    ],
    cta: { label: "Explore the Full Training Catalog", go: "training" },
    tiersLabel: "Engagement Models", tiersBrand: "PTS Training",
    tiers: [
      { ic: <IcZap s={16} />,    name: "Program",    desc: "A single customised program for one team.",                        meta: "< 25 Pax" },
      { ic: <IcClip s={16} />,   name: "Track",      desc: "Multi-program learning paths with progress assessments.",         meta: "25–100" },
      { ic: <IcTarget s={16} />, name: "Enterprise", desc: "Annual L&D calendar, dedicated manager and quarterly reviews.",     meta: "100+ Pax" },
    ],
  },
  {
    id: "gifting", num: "02", name: "Gifting",
    eyebrow: "Corporate & Bulk Gifting",
    title: <>Gifts that carry<br /><em>your brand.</em></>,
    desc: "Curated hampers, branded merchandise and festive collections for clients, employees and partners — customised, quality-checked and delivered on time, every time.",
    features: [
      { t: "50,000+ Products Curated", d: "Apparel, tech, drinkware, bags and stationery from trusted brands." },
      { t: "Full Custom Branding", d: "Logo and message customisation on every item, at any volume." },
      { t: "Direct-from-Manufacturer", d: "Bulk pricing backed by direct brand tie-ups — save up to 70%." },
      { t: "100% On-Time Delivery", d: "Reliable dispatch, every time." },
    ],
    cta: { label: "Browse the Gifting Marketplace", go: "gifting" },
    tiersLabel: "Gifting Tiers", tiersBrand: "PTS Gifting",
    tiers: [
      { ic: <IcTag s={16} />,   name: "Classic", desc: "Budget-friendly branded merchandise and utility gifting.",        meta: "Bulk" },
      { ic: <IcBox s={16} />,   name: "Premium", desc: "Curated hampers and onboarding kits with premium packaging.",     meta: "Curated" },
      { ic: <IcSpark s={16} />, name: "Bespoke", desc: "Fully custom collections designed around your brand and occasion.", meta: "Custom" },
    ],
  },
];

const ServicesTabs = ({ navigate, scrollToForm }) => {
  const [active, setActive] = useState(0);
  const svc = HV_SERVICES[active];
  return (
    <section className="hv-svc" id="hv-services">
      <div className="sec-wrap">
        <div style={{ maxWidth: 580 }}>
          <div className="sec-tag">What We Do</div>
          <h2 className="sec-title">Everything your<br /><em>organisation needs.</em></h2>
          <p className="sec-sub">Two integrated service lines covering the full spectrum — from your team's first training day to the festive gift that closes the year.</p>
        </div>

        <div className="hv-svc-tabs">
          {HV_SERVICES.map((s, i) => (
            <button key={s.id} className={`hv-svc-tab ${i === active ? "active" : ""}`} onClick={() => setActive(i)}>
              <span className="hv-svc-tab-num">{s.num}</span>
              <span className="hv-svc-tab-name">{s.name}</span>
            </button>
          ))}
        </div>

        <div className="hv-svc-panel" key={svc.id}>
          <div className="hv-svc-main">
            <div className="hv-svc-eyebrow">{svc.eyebrow}</div>
            <h3>{svc.title}</h3>
            <p className="hv-svc-desc">{svc.desc}</p>
            <div className="hv-feat-grid">
              {svc.features.map(f => (
                <div key={f.t} className="hv-feat">
                  <span className="hv-feat-dot" />
                  <div><strong>{f.t}</strong><span>{f.d}</span></div>
                </div>
              ))}
            </div>
            <button className="hv-svc-link" onClick={() => navigate(svc.cta.go)}>{svc.cta.label} <IcArrow s={14} /></button>
          </div>

          <div className="hv-tiers">
            <div className="hv-tiers-lbl"><span>{svc.tiersLabel}</span><em>{svc.tiersBrand}</em></div>
            {svc.tiers.map(t => (
              <div key={t.name} className="hv-tier">
                <span className="hv-tier-ic">{t.ic}</span>
                <div>
                  <div className="hv-tier-name">{t.name}</div>
                  <div className="hv-tier-desc">{t.desc}</div>
                </div>
                <span className="hv-tier-meta">{t.meta}</span>
              </div>
            ))}
            <button className="hv-tiers-cta" onClick={scrollToForm}>Get a Tailored Quote →</button>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ─── 8. WHY V2 ────────────────────────────────────────────────────────────── */
const HV_WHY_STATS = [
  { num: "100+", lbl: "Corporate Clients" },
  { num: "10K+", lbl: "Professionals Trained" },
  { num: "24hr", lbl: "Proposal Turnaround" },
  { num: "96%",  lbl: "Client Satisfaction" },
];
const HV_WHY_POINTS = [
  { t: "One Partner, Zero Juggling", d: "Training and gifting — one team, one SLA. No more vendor chaos across your L&D and admin calendar." },
  { t: "Multi-Market Delivery", d: "On-ground and virtual delivery across multiple markets — with local compliance knowledge." },
  { t: "Proactive, Not Reactive", d: "Batches pre-planned, assessments scheduled, gifting deadlines tracked — we flag things before you have to ask." },
  { t: "Enterprise & GCC Ready", d: "MSAs, SLAs, compliance documentation and reporting standards built for large organisations and capability centres." },
];

const WhyV2 = () => (
  <section className="hv-why">
    <div className="sec-wrap">
      <div style={{ maxWidth: 560 }}>
        <div className="sec-tag">Why ProTechsavvy</div>
        <h2 className="sec-title">The partner your<br /><em>teams deserve.</em></h2>
      </div>
      <div className="hv-why-stats">
        {HV_WHY_STATS.map(s => (
          <div key={s.lbl} className="hv-why-stat">
            <div className="hv-why-stat-num">{s.num}</div>
            <div className="hv-why-stat-lbl">{s.lbl}</div>
          </div>
        ))}
      </div>
      <div className="hv-quote">
        <p>"ProTechsavvy took our L&D calendar from scattered vendors to one accountable partner. Programs land on time, and our teams actually rate the trainers."</p>
        <span>— L&amp;D Head, Global Capability Centre · Bengaluru</span>
      </div>
      <div className="hv-why-points">
        {HV_WHY_POINTS.map((p, i) => (
          <div key={p.t} className="hv-why-point">
            <div className="hv-why-point-num">0{i + 1}</div>
            <h4>{p.t}</h4>
            <p>{p.d}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── 9. GIFTING SPOTLIGHT ─────────────────────────────────────────────────── */
const hvGiftCats = () => [
  { ic: <IcBox s={17} />,   t: "Corporate Gifting",       d: "For clients, employees & business partners" },
  { ic: <IcSpark s={17} />, t: "Festive Collections",     d: "Diwali, Christmas, Women's Day & more" },
  { ic: <IcTag s={17} />,   t: "Branded Merchandise",     d: "Apparel, tech, drinkware & bags with your logo" },
  { ic: <IcLeaf s={17} />,  t: "Sustainable Gifting",     d: "Eco-conscious choices for mindful brands" },
];
const hvGiftMinis = () => [
  { ic: <IcHeart s={17} />, t: "Employee Recognition", d: "Anniversaries, onboarding kits and milestones." },
  { ic: <IcTrend s={17} />, t: "Client Gifting",       d: "Lasting impressions on prospects and partners." },
  { ic: <IcEdit s={17} />,  t: "Custom Branding",      d: "Full logo and message customisation on every item." },
  { ic: <IcTruck s={17} />, t: "Pan-Region Delivery",  d: "On-time dispatch, every time." },
];

const GiftingSpotlight = ({ navigate, scrollToForm }) => (
  <section className="hv-gift">
    <div className="sec-wrap">
      <div className="hv-gift-grid">
        <div>
          <div className="sec-tag">ProTechsavvy Gifting</div>
          <h2 className="sec-title">Every gift tells<br />a story. <em>Make it yours.</em></h2>
          <div className="hv-gift-cats">
            {hvGiftCats().map(c => (
              <button key={c.t} className="hv-gift-cat" onClick={() => navigate("gifting")}>
                <span className="hv-gift-cat-ic">{c.ic}</span>
                <span><strong>{c.t}</strong><span>{c.d}</span></span>
              </button>
            ))}
          </div>
          <div className="hv-gift-btns">
            <button className="hv-gift-btn" onClick={() => navigate("gifting")}>Explore Catalogue <IcArrow s={14} /></button>
            <button className="hv-gift-btn ghost" onClick={scrollToForm}>Request Bulk Quote</button>
          </div>
        </div>
        <div className="hv-gift-visual">
          {hvGiftMinis().map(m => (
            <div key={m.t} className="hv-gift-mini">
              <div className="hv-gift-mini-ic">{m.ic}</div>
              <h4>{m.t}</h4>
              <p>{m.d}</p>
            </div>
          ))}
          <div className="hv-gift-mini wide">
            <div className="hv-gift-mini-ic"><IcGift s={18} /></div>
            <div>
              <h4>Save big on bulk orders</h4>
              <p>Direct brand tie-ups and high-volume sourcing — price-match guaranteed.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ─── 10. HOW IT WORKS ─────────────────────────────────────────────────────── */
const HV_STEPS = [
  { n: "01", t: "Discovery Call",    d: "A 30-minute conversation about your teams, goals, timelines and budget. We listen first, then propose." },
  { n: "02", t: "Custom Proposal",   d: "A tailored plan for training, gifting or both — transparent pricing, clear deliverables, no generic packages." },
  { n: "03", t: "Onboarding & Delivery", d: "Batches scheduled, trainers assigned, gifting sourced and branded — with zero disruption to your calendar." },
  { n: "04", t: "Measure & Grow",    d: "Assessment reports shared, feedback reviewed, and the next quarter planned. Your partnership, ongoing." },
];

const HowItWorks = () => (
  <section className="hv-how">
    <div className="sec-wrap">
      <div style={{ maxWidth: 560 }}>
        <div className="sec-tag">How It Works</div>
        <h2 className="sec-title">Up &amp; running in<br /><em>four steps.</em></h2>
        <p className="sec-sub">From first call to seamless delivery — no complexity, no delays, no vendor juggling.</p>
      </div>
      <div className="hv-how-grid">
        {HV_STEPS.map((s, i) => (
          <div key={s.n} className="hv-step">
            <div className="hv-step-num">{s.n}</div>
            <h4>{s.t}</h4>
            <p>{s.d}</p>
            {i < HV_STEPS.length - 1 && <span className="hv-step-arrow"><IcSteps s={22} /></span>}
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── HOME PAGE V2 — full composition ──────────────────────────────────────── */
const HomePage = ({ navigate }) => {
  const formRef = useRef(null);
  const scrollToForm = useCallback(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), []);
  return (
    <>
      <Ticker scrollToForm={scrollToForm} />
      <Nav onNavigate={navigate} scrollToForm={scrollToForm} />
      <HeroV2 navigate={navigate} scrollToForm={scrollToForm} />
      <StatsBar />
      <LogoMarquee />
      <BrandArch />
      <ServicesTabs navigate={navigate} scrollToForm={scrollToForm} />
      <WhyV2 />
      <GiftingSpotlight navigate={navigate} scrollToForm={scrollToForm} />
      <HowItWorks />
      <Testimonials limit={6} />
      <ProposalForm formRef={formRef} />
      <Footer onNavigate={navigate} scrollToForm={scrollToForm} />
    </>
  );
};

/* ─── COURSE DETAIL PAGE ──────────────────────────────────────────────────── */
const Accordion = ({ items }) => {
  const [open, setOpen] = useState(0);
  return (
    <div className="curriculum">
      {items.map((item, i) => (
        <div key={item.num} className="acc-item">
          <button className={`acc-hdr ${open === i ? "open" : ""}`} onClick={() => setOpen(open === i ? -1 : i)}>
            <div className="acc-hl">
              <span className="acc-num">{item.num}</span>
              <span className="acc-title">{item.title}</span>
            </div>
            <div className="acc-hr">
              <span className="acc-count">{item.count} topics</span>
              <span className={`acc-chev ${open === i ? "open" : ""}`}><IcChevD s={16} /></span>
            </div>
          </button>
          <div className={`acc-body ${open === i ? "open" : ""}`}>
            <div className="topic-grid">
              {item.topics.map(t => <div key={t} className="topic-item">{t}</div>)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const EnquiryCard = ({ scrollTo, courseName }) => {
  const { submit, isSubmitting, isSuccess, isError, error } = useLeadForm("training");
  const [fields, setFields] = useState({ name: "", email: "", company: "", region: "", mode: "" });

  const set = k => e => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = () => {
    if (!fields.name.trim() || !fields.email.trim() || !fields.company.trim()) return;

    const messageParts = [
      fields.region && `Region: ${fields.region}`,
      fields.mode && `Preferred Mode: ${fields.mode}`,
    ].filter(Boolean);

    submit({
      name: fields.name.trim(),
      email: fields.email.trim(),
      company: fields.company.trim(),
      message: messageParts.join("\n"),
      item: courseName ?? "",
    });
  };

  return (
    <div className="enq-card">
      <div className="enq-card-label">Quick Enquiry</div>
      <h3>Get Course Details &amp; Pricing</h3>
      {isSuccess ? (
        <div className="enq-suc">
          <div className="enq-suc-ico"><IcCheck s={20} /></div>
          <p style={{ fontWeight: 500, color: "var(--navy)", marginBottom: 4 }}>Enquiry Received!</p>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>We'll reach out within 24 hours.</p>
        </div>
      ) : (
        <div>
          {isError && <FormStatus type="error">{error?.message}</FormStatus>}
          <div className="enq-field"><input type="text" placeholder="Full Name *" required value={fields.name} onChange={set("name")} /></div>
          <div className="enq-field"><input type="email" placeholder="Business Email *" required value={fields.email} onChange={set("email")} /></div>
          <div className="enq-field"><input type="text" placeholder="Organisation *" required value={fields.company} onChange={set("company")} /></div>
          <div className="enq-field"><input type="text" placeholder="Region" value={fields.region} onChange={set("region")} /></div>
          <div className="enq-field"><select value={fields.mode} onChange={set("mode")}><option value="">Preferred Mode</option>{["Virtual ILT", "Classroom (In-Person)", "Blended"].map(o => <option key={o}>{o}</option>)}</select></div>
          <button type="button" className="enq-submit" disabled={isSubmitting} onClick={handleSubmit}>{isSubmitting ? "Submitting…" : "Enquire Now"}</button>
          <p className="enq-note"><IcLock s={12} /> Response within 24 hours</p>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   COURSE DETAIL PAGE  —  data-driven
   Reads the course from the URL (/course/:slug) via src/data/courses.js.
   ========================================================================== */

/* Site-wide value props. Deliberately NOT per-course: the catalog docs carry
   no descriptions for these, and inventing 54 sets of them would be fiction.
   These describe how ProtechSavvy delivers, so reuse is honest.             */
const CD_VALUE_CARDS = [
  ["Hands-on Labs", "Guided exercises in a live environment reinforce every concept covered."],
  ["Expert Instructors", "Delivered by practitioners working in the field, not career trainers."],
  ["Corporate Delivery", "Private batches scheduled around your team's availability."],
  ["Flexible Formats", "Virtual instructor-led, classroom, or on-site at your premises."],
  ["Group Pricing", "Discounted rates and dedicated batches for teams of five or more."],
  ["Completion Certificate", "Every participant receives a certificate on finishing the course."],
];

/* Curriculum accordion. Self-contained so it does not depend on the existing
   <Accordion /> component or the global CURRICULUM constant.                */
const CdCurriculum = ({ modules }) => {
  const [open, setOpen] = useState(0);
  if (!modules?.length) return null;

  return (
    <div style={{ border: "1px solid rgba(11,30,61,.12)", borderRadius: 8, overflow: "hidden" }}>
      {modules.map((m, i) => {
        const isOpen = open === i;
        return (
          <div key={m.module + i} style={{ borderTop: i ? "1px solid rgba(11,30,61,.10)" : "none" }}>
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 14,
                padding: "16px 18px", background: isOpen ? "#FAF8F5" : "transparent",
                border: "none", cursor: "pointer", textAlign: "left", font: "inherit",
              }}
            >
              <span style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: ".06em",
                color: "#B8924A", flexShrink: 0, minWidth: 62, textTransform: "uppercase",
              }}>
                {m.module}
              </span>
              <span style={{ flex: 1, color: "#0B1E3D", fontWeight: 500, fontSize: 15 }}>
                {m.title}
              </span>
              <span style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
                color: "rgba(11,30,61,.45)", flexShrink: 0,
              }}>
                {m.topics.length} topics
              </span>
              <IcChevD s={16} style={{
                flexShrink: 0, transition: "transform .2s",
                transform: isOpen ? "rotate(180deg)" : "none",
              }} />
            </button>
            {isOpen && (
              <ul style={{ margin: 0, padding: "4px 18px 18px 76px", listStyle: "none" }}>
                {m.topics.map((t) => (
                  <li key={t} style={{
                    display: "flex", gap: 10, padding: "5px 0",
                    fontSize: 14, color: "rgba(11,30,61,.78)", lineHeight: 1.5,
                  }}>
                    <span style={{ color: "#B8924A", flexShrink: 0 }}>—</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
};

const CourseDetailPage = ({ onBack, navigate }) => {
  const { slug } = useParams();
  const enqRef = useRef(null);
  const scrollToEnq = () => enqRef.current?.scrollIntoView({ behavior: "smooth" });

  const course = getCourse(slug);

  /* Root domain: the data uses "Artificial Intelligence / Security" style
     values, so split to group sensibly. */
  const domainRoot = (course?.domain || "").split("/")[0].trim();

  const related = useMemo(() => {
    if (!course) return [];
    return listCourses()
      .filter(
        (c) =>
          c.slug !== course.slug &&
          (c.domain || "").split("/")[0].trim() === domainRoot
      )
      .slice(0, 6);
  }, [course, domainRoot]);

  const goToCourse = (c) => navigate?.("course", c);

  /* ---- Shared chrome, used by both the found and not-found states ------- */
  const Chrome = ({ children, crumbDomain, crumbName }) => (
    <>
      <div className="cd-topbar">
        <span className="tb-item"><IcMail /> {CONTACT_EMAIL}</span>
        <span className="tb-sep" />
        <span className="tb-item"><IcPhone /> {CONTACT_PHONE_DISPLAY}</span>
      </div>
      <nav className="cd-nav">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={onBack}>
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
          ProTech<span>savvy</span>
        </button>
        <div className="cd-nav-right">
          <button className="cd-back" onClick={() => navigate?.("catalog")}>
            <IcChevD s={16} style={{ transform: "rotate(90deg)" }} /> All Programs
          </button>
          <button className="cd-enq-btn" onClick={scrollToEnq}>Enquire Now</button>
        </div>
      </nav>
      <div className="breadcrumb">
        <button onClick={onBack}>Home</button>
        <span className="bc-sep"><IcChevR s={12} /></span>
        <button onClick={() => navigate?.("catalog")}>Training Catalog</button>
        {crumbDomain && (
          <>
            <span className="bc-sep"><IcChevR s={12} /></span>
            <button onClick={() => navigate?.("catalog")}>{crumbDomain}</button>
          </>
        )}
        <span className="bc-sep"><IcChevR s={12} /></span>
        <span style={{ color: "var(--ink)" }}>{crumbName}</span>
      </div>
      {children}
      <footer className="footer">
        <div className="sec-wrap">
          <div className="footer-bottom">
            <button className="footer-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={onBack}>
              <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
              ProTech<span>savvy</span>
            </button>
            <div className="footer-legal">
              <a href="#" onClick={(e) => { e.preventDefault(); navigate?.("catalog"); }}>Training Catalog</a>
              <a href="#" onClick={(e) => e.preventDefault()}>Contact</a>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate?.("privacy"); }}>Privacy Policy</a>
            </div>
            <span className="footer-copy">© 2026 ProTechsavvy</span>
          </div>
        </div>
      </footer>
    </>
  );

  /* ---- Not found -------------------------------------------------------
     The catalog lists ~353 topics but only the parsed courses have content.
     A blank page reads as broken; this reads as "not published yet".      */
  if (!course) {
    const pretty = (slug || "")
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    return (
      <Chrome crumbName={pretty || "Course"}>
        <section className="cd-hero">
          <div className="cd-hero-inner">
            <div>
              <div className="aws-badge">Course Detail</div>
              <h1>{pretty || "Course"}</h1>
              <p className="cd-desc">
                Full details for this programme are being finalised. Our team can
                share the complete outline, schedule and pricing directly — send
                an enquiry and we will get back to you within one working day.
              </p>
              <div className="feat-chips">
                <span className="feat-chip">Corporate Delivery</span>
                <span className="feat-chip">Virtual or Classroom</span>
              </div>
            </div>
            <div ref={enqRef}><EnquiryCard scrollTo={scrollToEnq} courseName={pretty || slug} /></div>
          </div>
        </section>
        <div className="cd-content">
          <div className="cd-main">
            <div className="cd-block">
              <div className="sec-lbl">Available Now</div>
              <h2 className="cd-sec-title">Browse Published <em>Programmes</em></h2>
              <div className="related-grid">
                {listCourses().slice(0, 6).map((c) => (
                  <button key={c.slug} className="rel-card" onClick={() => goToCourse(c)}>
                    <div>
                      <div className="rel-name">{c.name}</div>
                      <div className="rel-meta">{c.duration} · {c.level}</div>
                    </div>
                    <IcArrow s={17} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Chrome>
    );
  }

  /* ---- Found ----------------------------------------------------------- */
  const overviewParas = (course.overview_body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const metaItems = [
    [course.duration, <Ic size={15} d={<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18M8 2v4M16 2v4" /></>} />],
    [course.level, <IcTrend s={15} />],
    [course.delivery_mode, <IcMon s={15} />],
  ].filter(([label]) => label);

  const cardIcons = [
    <IcFlask s={18} />,
    <IcAward s={18} />,
    <Ic size={18} d={<><circle cx="9" cy="8" r="3" /><path d="M3 21v-2a5 5 0 0110 0v2" /><path d="M16 6a3 3 0 110 6M21 21v-2a5 5 0 00-4-4.9" /></>} />,
    <IcMon s={18} />,
    <IcZap s={18} />,
    <Ic size={18} d={<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>} />,
  ];

  const roleIcons = [
    <IcCloud s={16} />,
    <IcTarget s={16} />,
    <Ic size={16} d={<path d="M16 18l6-6-6-6M8 6L2 12l6 6" />} />,
    <Ic size={16} d={<><circle cx="9" cy="8" r="3" /><path d="M3 21v-2a5 5 0 0110 0v2" /><path d="M16 6a3 3 0 110 6M21 21v-2a5 5 0 00-4-4.9" /></>} />,
    <Ic size={16} d={<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />} />,
    <IcTrend s={16} />,
  ];

  const totalTopics = (course.curriculum || []).reduce(
    (n, m) => n + (m.topics?.length || 0),
    0
  );

  return (
    <Chrome crumbDomain={domainRoot} crumbName={course.name}>
      <section className="cd-hero">
        <div className="cd-hero-inner">
          <div>
            <div className="aws-badge">
              <IcCloud s={12} /> {course.vendor || domainRoot}
            </div>
            <h1>{course.name}</h1>
            {course.hero_summary && <p className="cd-desc">{course.hero_summary}</p>}
            <div className="cd-meta-row">
              {metaItems.map(([label, icon]) => (
                <span key={label} className="cd-meta">{icon}<strong>{label}</strong></span>
              ))}
            </div>
            <div className="feat-chips">
              {(course.hero_badges || []).map((b) => (
                <span key={b} className="feat-chip">{b}</span>
              ))}
            </div>
          </div>
          <div ref={enqRef}><EnquiryCard scrollTo={scrollToEnq} courseName={course.name} /></div>
        </div>
      </section>

      <div className="cd-content">
        <div className="cd-main">

          {/* Overview + learning objectives */}
          <div className="cd-block">
            <div className="sec-lbl">Course Overview</div>
            <h2 className="cd-sec-title">What You'll <em>Learn</em></h2>
            {overviewParas.map((p, i) => <p key={i}>{p}</p>)}

            {!!course.learning_objectives?.length && (
              <div className="prereq-list" style={{ marginTop: 22 }}>
                {course.learning_objectives.map((o) => (
                  <div key={o} className="prereq-item"><IcCheck s={16} />{o}</div>
                ))}
              </div>
            )}

            <div className="feats-grid">
              {CD_VALUE_CARDS.map(([h, p], i) => (
                <div key={h} className="feat-card">
                  <div className="fc-icon">{cardIcons[i % cardIcons.length]}</div>
                  <h4>{h}</h4>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Audience */}
          {!!course.audience_roles?.length && (
            <div className="cd-block">
              <div className="sec-lbl">Audience</div>
              <h2 className="cd-sec-title">Who Should <em>Attend</em></h2>
              <div className="who-grid">
                {course.audience_roles.map((r, i) => (
                  <div key={r} className="who-chip">
                    <div className="wc-ico">{roleIcons[i % roleIcons.length]}</div>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prerequisites */}
          {!!course.prerequisites?.length && (
            <div className="cd-block">
              <div className="sec-lbl">Requirements</div>
              <h2 className="cd-sec-title">Prerequisites</h2>
              <p>Participants should have the following before attending:</p>
              <div className="prereq-list">
                {course.prerequisites.map((p) => (
                  <div key={p} className="prereq-item"><IcCheck s={16} />{p}</div>
                ))}
              </div>
            </div>
          )}

          {/* Curriculum */}
          {!!course.curriculum?.length && (
            <div className="cd-block">
              <div className="sec-lbl">Course Curriculum</div>
              <h2 className="cd-sec-title">What's <em>Covered</em></h2>
              <p>
                {course.curriculum.length} modules and {totalTopics} topics
                {course.duration ? ` across ${course.duration.toLowerCase()}` : ""},
                combining instructor-led sessions with hands-on exercises.
              </p>
              <CdCurriculum modules={course.curriculum} />
            </div>
          )}

          {/* Lab exercises */}
          {!!course.lab_exercises?.length && (
            <div className="cd-block">
              <div className="sec-lbl">Practical Work</div>
              <h2 className="cd-sec-title">Lab <em>Exercises</em></h2>
              <div className="prereq-list">
                {course.lab_exercises.map((l) => (
                  <div key={l} className="prereq-item"><IcFlask s={16} />{l}</div>
                ))}
              </div>
            </div>
          )}

          {/* Outcomes */}
          {!!course.course_outcomes?.length && (
            <div className="cd-block">
              <div className="sec-lbl">Outcomes</div>
              <h2 className="cd-sec-title">After This <em>Course</em></h2>
              <div className="prereq-list">
                {course.course_outcomes.map((o) => (
                  <div key={o} className="prereq-item"><IcCheck s={16} />{o}</div>
                ))}
              </div>
            </div>
          )}

          {/* FAQs */}
          {!!course.faqs?.length && (
            <div className="cd-block">
              <div className="sec-lbl">Questions</div>
              <h2 className="cd-sec-title">Frequently <em>Asked</em></h2>
              <CdCurriculum
                modules={course.faqs.map((f, i) => ({
                  module: `Q${i + 1}`,
                  title: f.q,
                  topics: [f.a],
                }))}
              />
            </div>
          )}

          {/* Related */}
          {!!related.length && (
            <div className="cd-block">
              <div className="sec-lbl">Related Programs</div>
              <h2 className="cd-sec-title">You May Also <em>Like</em></h2>
              <div className="related-grid">
                {related.slice(0, 4).map((c) => (
                  <button key={c.slug} className="rel-card" onClick={() => goToCourse(c)}>
                    <div>
                      <div className="rel-name">{c.name}</div>
                      <div className="rel-meta">{c.duration} · {c.level}</div>
                    </div>
                    <IcArrow s={17} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="cd-sticky">
          {!!related.length && (
            <div className="side-card">
              <h4>Other {domainRoot} Programs</h4>
              {related.map((c) => (
                <button key={c.slug} className="side-link" onClick={() => goToCourse(c)}>
                  {c.name}<IcArrow s={14} />
                </button>
              ))}
            </div>
          )}

          {!!course.included?.length && (
            <div className="side-card">
              <h4>Included With The Course</h4>
              {course.included.map((it) => (
                <div key={it} className="prereq-item" style={{ padding: "7px 0" }}>
                  <IcCheck s={15} />{it}
                </div>
              ))}
            </div>
          )}

          <div className="group-card">
            <p>Group Training</p>
            <h4>Training a team of 5 or more?</h4>
            <p className="sub">Get bulk pricing, dedicated batches, and custom scheduling for your team.</p>
            <button className="group-btn" onClick={scrollToEnq}>Request Group Pricing</button>
          </div>
        </div>
      </div>
    </Chrome>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   GIFTING — CorporateGyft-style marketplace, ProTechsavvy theme
   ════════════════════════════════════════════════════════════════════════════ */

/* ─── GIFT ICONS (new) ─── */
const IcImageSlot = ({ s = 24 }) => <Ic size={s} d={<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></>} />;
const IcSearch = ({ s = 18 }) => <Ic size={s} d={<><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>} />;
const IcCart = ({ s = 22 }) => <Ic size={s} d={<><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 01-8 0"/></>} />;
const IcTruck = ({ s = 20 }) => <Ic size={s} d={<><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></>} />;
const IcInsta = ({ s = 17 }) => <Ic size={s} d={<><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></>} />;
const IcFb = ({ s = 17 }) => <Ic size={s} d={<path d="M15 3h-3a4 4 0 00-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 011-1h3z"/>} />;
const IcTw = ({ s = 17 }) => <Ic size={s} d={<path d="M4 4l7 9m0 0l7-9M11 13l-7 7m16-16l-9 9m0 0l-3 0 0-3"/>} />;
const IcLi = ({ s = 17 }) => <Ic size={s} d={<><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 014 0v4"/></>} />;
const IcYt = ({ s = 17 }) => <Ic size={s} d={<><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/></>} />;
const IcPinSm = ({ s = 17 }) => <Ic size={s} d={<><path d="M9 18s-1-4-1-7a4 4 0 118 0c0 3-3 5-3 5"/><path d="M12 11v9"/></>} />;

/* stamp badges for Our Promise */
const StampAuthentic = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
    <circle cx="60" cy="60" r="56" stroke="var(--blue)" strokeWidth="2" strokeDasharray="3 4" />
    <circle cx="60" cy="60" r="44" stroke="var(--blue)" strokeWidth="1.5" />
    <circle cx="60" cy="60" r="32" fill="var(--bp)" stroke="var(--blue)" strokeWidth="1.5" />
    <path d="M50 60l7 7 14-15" stroke="var(--blue)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = (i / 8) * Math.PI * 2, x = 60 + Math.cos(a) * 38, y = 60 + Math.sin(a) * 38;
      return <circle key={i} cx={x} cy={y} r="1.6" fill="var(--gold)" />;
    })}
  </svg>
);
const StampPrice = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
    <circle cx="60" cy="60" r="56" stroke="var(--gold)" strokeWidth="2" strokeDasharray="3 4" />
    <circle cx="60" cy="60" r="44" stroke="var(--gold)" strokeWidth="1.5" />
    <circle cx="60" cy="60" r="32" fill="rgba(184,146,74,.08)" stroke="var(--gold)" strokeWidth="1.5" />
    <path d="M60 46v24M60 70l-7-7M60 70l7-7" stroke="var(--gold3)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M48 50h24" stroke="var(--gold3)" strokeWidth="3" strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = (i / 8) * Math.PI * 2 + 0.4, x = 60 + Math.cos(a) * 38, y = 60 + Math.sin(a) * 38;
      return <circle key={i} cx={x} cy={y} r="1.6" fill="var(--gold)" />;
    })}
  </svg>
);
const StampDelivery = () => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
    <circle cx="60" cy="60" r="56" stroke="var(--navy)" strokeWidth="2" strokeDasharray="3 4" />
    <circle cx="60" cy="60" r="44" fill="var(--navy)" />
    <g stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(38,46)">
      <rect x="0" y="4" width="26" height="18" rx="1.5" />
      <path d="M26 10h9l6 6v6H26z" />
      <circle cx="9" cy="26" r="3.5" fill="var(--navy)" />
      <circle cx="33" cy="26" r="3.5" fill="var(--navy)" />
      <path d="M-8 9h8M-6 15h6" stroke="var(--blue2)" />
    </g>
  </svg>
);

/* gift-box hero illustration */
const GiftHeroArt = () => (
  <svg viewBox="0 0 300 280" fill="none" xmlns="http://www.w3.org/2000/svg">
    {[[40, 70], [250, 40], [220, 200], [60, 220], [150, 30]].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} fill={i % 2 ? "#80C4FF" : "var(--gold2)"} opacity=".8" />
    ))}
    {/* back box */}
    <g transform="translate(150 96)">
      <rect x="-58" y="0" width="116" height="92" rx="6" fill="var(--blue)" />
      <rect x="-58" y="0" width="116" height="30" rx="6" fill="var(--blue2)" />
      <rect x="-10" y="0" width="20" height="92" fill="rgba(255,255,255,.22)" />
      <path d="M0 0c-14-24-44-10-30 6 6 7 22 4 30-6 8 10 24 13 30 6 14-16-16-30-30-6z" fill="#fff" opacity=".95" />
    </g>
    {/* front small box */}
    <g transform="translate(80 150)">
      <rect x="-42" y="0" width="84" height="66" rx="5" fill="var(--gold)" />
      <rect x="-42" y="0" width="84" height="22" rx="5" fill="var(--gold2)" />
      <rect x="-7" y="0" width="14" height="66" fill="rgba(11,30,61,.18)" />
      <path d="M0 0c-10-17-31-7-21 4 4 5 16 3 21-4 5 7 17 9 21 4 10-11-11-21-21-4z" fill="var(--ivory)" />
    </g>
  </svg>
);

/* ─── GIFT DATA ─── */
// img:"" → paste a real photo URL here later, e.g. img:"https://yoursite.com/tshirt.jpg"
// categorySlug maps each shortcut to a real GIFT_CATEGORIES slug (see
// features/gifting/data/categories.ts) so the card can link straight to a
// product grid. Left undefined where no category fits yet (falls back to
// the enquiry modal instead of a dead link).
const POPULAR_CATS = [
  { id: "tshirts",   name: "Custom T-shirts",          img: "", categorySlug: "apparel" },
  { id: "backpacks", name: "Backpacks",                img: "", categorySlug: "bags-and-more" },
  { id: "diaries",   name: "Diaries",                  img: "", categorySlug: "stationery-and-office-accessories" },
  { id: "chargers",  name: "Wireless Chargers",        img: "", categorySlug: "electronics-and-gadgets" },
  { id: "bottles",   name: "Custom Bottles",           img: "", categorySlug: "drinkware-and-utility" },
  { id: "trophies",  name: "Trophies & Awards",        img: "" },
  { id: "powerbank", name: "Power Bank",               img: "", categorySlug: "electronics-and-gadgets" },
  { id: "speakers",  name: "Speakers",                 img: "", categorySlug: "electronics-and-gadgets" },
  { id: "mugs",      name: "Mugs",                     img: "", categorySlug: "drinkware-and-utility" },
];

const BASE = import.meta.env.BASE_URL;
const GIFT_CLIENTS = [
  { name: "Nutanix",   logo: `${import.meta.env.BASE_URL}nutanix.png` },
  { name: "Wayfair",   logo: `${import.meta.env.BASE_URL}wayfair.png` },
  { name: "Hexaware",  logo: `${import.meta.env.BASE_URL}hexaware.png` },
  { name: "Andortech", logo: `${import.meta.env.BASE_URL}andortech.png` },
  { name: "GBTICIA",   logo: `${import.meta.env.BASE_URL}gbitcia.png`, big: true },
  { name: "JLL",       logo: `${import.meta.env.BASE_URL}jll.png` },
  { name: "LinkedIn",  logo: `${import.meta.env.BASE_URL}linkdin.png` },
  { name: "Nineleaps", logo: `${import.meta.env.BASE_URL}nineleaps.png` },
  { name: "Target",    logo: `${import.meta.env.BASE_URL}target.png` },
];

const GIFT_HERO_BADGES = [
  { ic: <IcTruck s={20} />, t: "100%", s: "On-Time Delivery", cls: "gh-fc1" },
  { ic: <IcTrend s={20} />, t: "Unmatched", s: "Pricing Guarantee", cls: "gh-fc2" },
  { ic: <IcAward s={20} />, t: "50,000+", s: "Products Curated", cls: "gh-fc3" },
];

/* ─── GIFT SUB-COMPONENTS ─── */
const ImgSlot = () => (
  <div className="imgslot"><IcImageSlot s={24} /></div>
);

const GiftHero = ({ talkToSales }) => (
  <section className="gh">
    <div className="gh-inner">
      <div>
        <div className="gh-badge"><span className="gh-badge-dot" /><span>Corporate Gifting Specialists</span></div>
        <h1 className="gh-title">Corporate Gifting<br />Company</h1>
        <div className="gh-pill">Delivering Globally</div>
        <div className="gh-trust">Trusted by over <strong>50+</strong> Enterprises</div>
        <div className="gh-actions">
          <button className="gh-cta" onClick={talkToSales}>Connect With Us <IcArrow s={15} /></button>
          <a className="gh-tel" href={`tel:${CONTACT_PHONE_TEL}`}><IcPhone s={16} /> {CONTACT_PHONE_DISPLAY}</a>
        </div>
      </div>
      <div className="gh-visual">
        <div className="gh-gift"><GiftHeroArt /></div>
        {GIFT_HERO_BADGES.map(b => (
          <div key={b.s} className={`gh-fcard ${b.cls}`}>
            {b.ic}
            <div><div className="gh-fcard-t">{b.t}</div><div className="gh-fcard-s">{b.s}</div></div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const GiftBanner = () => (
  <div className="gban"><span>Enjoy transparent pricing, curated collections, and direct-from-manufacturer rates.</span></div>
);

const PopularCats = ({ refEl, onPick }) => (
  <section className="pcat" ref={refEl} id="gift-categories">
    <div className="pcat-inner">
      <div className="pcat-hdr"><h2>Popular Categories<br />for <em>Custom Corporate Gifts</em></h2></div>
      <div className="pcat-grid">
        {POPULAR_CATS.map(c => {
          const imgEl = <div className="pcat-img"><GiftImage src={c.img} srcList={c.img ? undefined : categoryImageCandidates(c.name)} alt={c.name} fallback={<ImgSlot />} /></div>;
          return c.categorySlug ? (
            <Link key={c.id} className="pcat-card" to={routes.giftCategory(c.categorySlug)}>
              {imgEl}
              <span className="pcat-name">{c.name}</span>
            </Link>
          ) : (
            <button key={c.id} className="pcat-card" onClick={() => onPick(c)}>
              {imgEl}
              <span className="pcat-name">{c.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  </section>
);

/* ── CATEGORY CAROUSEL DATA ── */
const CAT_CAROUSELS = [
  {
    id: "stationery",
    title: "Stationery Office Supplies",
    items: [
      { label: "Diaries & Organizers", img: "" },
      { label: "Pens", img: "" },
      { label: "Keychains", img: "" },
      { label: "Card Holders", img: "" },
      { label: "Stationary & Pen Holder", img: "" },
      { label: "Mobile Stand & Holders", img: "" },
      { label: "Desk Mat", img: "" },
      { label: "Notebooks", img: "" },
    ],
  },
  {
    id: "gadgets",
    title: "Gadgets and Appliances",
    items: [
      { label: "Smart Watches", img: "" },
      { label: "Power Bank", img: "" },
      { label: "Headphones & Headsets", img: "" },
      { label: "Earphones & Earpods", img: "" },
      { label: "Cables & Chargers", img: "" },
      { label: "Wireless Chargers", img: "" },
      { label: "Speakers", img: "" },
      { label: "Pen Drive", img: "" },
    ],
  },
];

/* ── BRAND SHOWCASE DATA ── */
const BRAND_SHOWCASES = [
  {
    id: "tech",
    tag: "Electronics & Gadgets",
    title: <>Tech Gadgets for<br /><strong>Employees & Clients</strong></>,
    desc: "Customize premium tech products from the world's most popular brands by adding your company's logo. From power banks to smart watches — we source directly from top manufacturers.",
    brands: ["Philips", "Noise", "Sony", "Xiaomi", "boAt", "Zebronics", "Portronics", "JBL"],
    reverse: false,
  },
  {
    id: "apparel",
    tag: "Apparel",
    title: <>Apparel for<br /><strong>Employees & Clients</strong></>,
    desc: "Custom-branded corporate apparel tailored to your team's identity. T-shirts, jackets, uniforms, and more — with bulk pricing and guaranteed quality on every order.",
    brands: ["Allen Solly", "Van Heusen", "Peter England", "Raymond", "Rare Rabbit", "Reebok", "Nike", "Puma"],
    reverse: true,
  },
  {
    id: "bags",
    tag: "Bags & More",
    title: <>Suitcases & Bags for<br /><strong>Employees & Clients</strong></>,
    desc: "Branded bags, backpacks, and travel accessories for your corporate gifting needs. Sourced from leading manufacturers with full customisation support.",
    brands: ["Skybags", "American Tourister", "Safari", "Wildcraft", "F Gear", "Aristocrat", "VIP", "Samsonite"],
    reverse: false,
  },
];

const brandSlug = (name) =>
  name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Actual filenames dropped into public/brands/ don't all follow the slug
// convention (mixed casing, underscores, spaces, alternate spellings) — list
// the exact names here rather than asking for a rename.
const BRAND_FILE_ALIASES = {
  philips: ["phillips.png"],
  "peter-england": ["Peter_England.webp"],
  "rare-rabbit": ["rare rabbit.jpg"],
  "f-gear": ["fgear.png"],
  "american-tourister": ["American-Tourister.png"],
  aristocrat: ["Aristocrat.jpg"],
  boat: ["Boat.webp"],
  jbl: ["JBL.webp"],
  nike: ["Nike.png"],
  samsonite: ["Samsonite.png"],
  zebronics: ["Zebronics.webp"],
};

const brandLogoCandidates = (name) => {
  const slug = brandSlug(name);
  const aliases = (BRAND_FILE_ALIASES[slug] || []).map(
    (file) => `${import.meta.env.BASE_URL}brands/${encodeURIComponent(file)}`
  );
  const standard = ["png", "svg", "webp", "jpg"].map(
    (ext) => `${import.meta.env.BASE_URL}brands/${slug}.${ext}`
  );
  return [...aliases, ...standard];
};

/* ── COMPONENTS ── */
const CatCarousels = ({ talkToSales }) => (
  <>
    {CAT_CAROUSELS.map(car => (
      <section key={car.id} className="ccar">
        <div className="ccar-inner">
          <div className="ccar-hdr">
            <h2>{car.title}</h2>
            <button className="ccar-viewall" onClick={talkToSales}>View All <IcArrow s={14} /></button>
          </div>
          <div className="ccar-track">
            {car.items.map(it => (
              <div key={it.label} className="ccar-item" onClick={talkToSales}>
                <div className="ccar-img">
                  <GiftImage src={it.img} srcList={it.img ? undefined : categoryImageCandidates(it.label)} alt={it.label} fallback={<ImgSlot />} />
                </div>
                <span className="ccar-label">{it.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    ))}
  </>
);

const BrandShowcase = ({ talkToSales }) => (
  <>
    {BRAND_SHOWCASES.map(s => (
      <section key={s.id} className="bshow">
        <div className={`bshow-inner ${s.reverse ? "rev" : ""}`}>
          <div className="bshow-text">
            <div className="bshow-tag">{s.tag}</div>
            <h2 className="bshow-title">{s.title}</h2>
            <p className="bshow-desc">{s.desc}</p>
            <button className="bshow-cta" onClick={talkToSales}>Talk to Sales <IcArrow s={14} /></button>
          </div>
          <div className="bshow-brands">
            {s.brands.map(b => (
              <div key={b} className="bshow-brand">
                <GiftImage srcList={brandLogoCandidates(b)} alt={b} fallback={<span className="bshow-brand-name">{b}</span>} />
              </div>
            ))}
          </div>
        </div>
      </section>
    ))}
  </>
);

/* ── TRUST BAR ── */
const IcHeadset = ({ s = 22 }) => <Ic size={s} d={<><path d="M3 14v-3a9 9 0 0118 0v3"/><path d="M21 15.5a2.5 2.5 0 01-2.5 2.5H17v-6h1.5a2.5 2.5 0 012.5 2.5v1zM3 15.5A2.5 2.5 0 005.5 18H7v-6H5.5A2.5 2.5 0 003 14.5v1z"/><path d="M17 18v1a2 2 0 01-2 2h-3"/></>} />;
const IcSparkStar = ({ s = 22 }) => <Ic size={s} d={<path d="M12 2.5l2.6 6.6 6.9.5-5.3 4.5 1.7 6.8L12 17.2l-5.9 3.7 1.7-6.8-5.3-4.5 6.9-.5z"/>} />;

const TRUST_ITEMS = [
  { ic: <IcSparkStar s={21} />, t: "Premium Products", d: "Curated high-quality tech solutions from leading brands." },
  { ic: <IcGift s={21} />, t: "Utility-Based Gifting", d: "Practical corporate gifts your clients and employees will actually use." },
  { ic: <IcHeart s={21} />, t: "10,000+ Happy Customers", d: "Trusted by businesses across India." },
  { ic: <IcHeadset s={21} />, t: "Dedicated Support", d: "Fast and reliable customer support for all orders and inquiries." },
];

const TrustBar = () => (
  <section className="tbar">
    <div className="promise-hdr">
      <h2>Our <em>Promise</em></h2>
    </div>
    <div className="tbar-inner">
      {TRUST_ITEMS.map(item => (
        <div key={item.t} className="tbar-card">
          <span className="tbar-ic">{item.ic}</span>
          <div>
            <h4>{item.t}</h4>
            <p>{item.d}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

const OurClients = () => (
  <section className="clients">
    <div className="clients-inner">
      <div className="clients-hdr"><h2>Our Clients</h2></div>
      <p className="clients-sub">Top brands across diverse industries trust us for premium quality, assured on-time delivery, and meticulously crafted corporate gifting that resonates with their brand identity.</p>
    </div>
    <div className="clients-ticker-wrap">
      <div className="clients-ticker">
        {[...GIFT_CLIENTS, ...GIFT_CLIENTS].map((c, i) => (
          <div key={i} className="client-badge">
            <img src={c.logo} alt={c.name} className={c.big ? "client-logo-big" : undefined} />
          </div>
        ))}
      </div>
    </div>
  </section>
);

const BulkForm = ({ refEl }) => {
  const { submit, isSubmitting, isSuccess, isError, error } = useLeadForm("gifting");
  const [fields, setFields] = useState({ name: "", company: "", phone: "", email: "", city: "", message: "" });

  const set = k => e => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = () => {
    if (!fields.name.trim() || !fields.company.trim() || !fields.phone.trim() || !fields.email.trim()) return;

    const messageParts = [
      fields.city && `Delivery City: ${fields.city}`,
      fields.message,
    ].filter(Boolean);

    submit({
      name: fields.name.trim(),
      email: fields.email.trim(),
      company: fields.company.trim(),
      phone: fields.phone.trim(),
      message: messageParts.join("\n"),
    });
  };

  return (
    <section className="bulk" ref={refEl} id="gift-bulk">
      <div className="bulk-card">
        <div className="bulk-left">
          <div className="bulk-left-in">
            <div className="bulk-eyebrow">Bulk Corporate Orders</div>
            <div className="bulk-h bulk-h-1">Save <b>Big</b> on <b>Bulk</b> Gift Orders</div>
            <p className="bulk-copy">Corporate gifts for clients, employees, and businesses. Customise premium-quality products with your logo and message to create branded gifts that leave a lasting impression.</p>
            <p className="bulk-tagline">Make Every Gift a Reflection of Your Brand</p>
          </div>
        </div>
        <div className="bulk-right">
          {isSuccess ? (
            <div className="bulk-suc">
              <div className="bulk-suc-ico"><IcCheck s={22} /></div>
              <h4>Request Submitted</h4>
              <p>Our gifting team will reach out within <strong>24 hours</strong> with a curated proposal and bulk pricing.</p>
            </div>
          ) : (
            <>
              <h3>Request a Bulk Quote</h3>
              <p className="bulk-rs">Tell us what you need — we respond within 24 hours.</p>
              <div>
                {isError && <FormStatus type="error">{error?.message}</FormStatus>}
                <div className="bulk-row">
                  <div className="bulk-field"><input placeholder="Name *" required value={fields.name} onChange={set("name")} /></div>
                  <div className="bulk-field"><input placeholder="Company *" required value={fields.company} onChange={set("company")} /></div>
                </div>
                <div className="bulk-row">
                  <div className="bulk-field"><input placeholder="Phone *" required value={fields.phone} onChange={set("phone")} /></div>
                  <div className="bulk-field"><input type="email" placeholder="Email *" required value={fields.email} onChange={set("email")} /></div>
                </div>
                <div className="bulk-row">
                  <div className="bulk-field"><input placeholder="Delivery City" value={fields.city} onChange={set("city")} /></div>
                </div>
                <div className="bulk-field"><textarea placeholder="Message — products, branding, occasion, deadline..." value={fields.message} onChange={set("message")} /></div>
                <button type="button" className="bulk-submit" disabled={isSubmitting} onClick={handleSubmit}>{isSubmitting ? "Submitting…" : "Submit"}</button>
                <p className="bulk-legal">By submitting this form, you confirm that you've read ProTechsavvy's <a href="#">Privacy Policy</a> and accept its <a href="#">Terms &amp; Conditions</a>.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

/* category enquiry modal */
const CatEnquiryModal = ({ cat, onClose }) => {
  const { submit, isSubmitting, isSuccess, isError, error } = useLeadForm("gifting");
  const [fields, setFields] = useState({ name: "", email: "", company: "", quantity: "", details: "" });

  const set = k => e => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = () => {
    if (!fields.name.trim() || !fields.email.trim() || !fields.company.trim()) return;

    const messageParts = [
      fields.quantity && `Quantity: ${fields.quantity}`,
      `Category: ${cat.name}`,
      fields.details,
    ].filter(Boolean);

    submit({
      name: fields.name.trim(),
      email: fields.email.trim(),
      company: fields.company.trim(),
      message: messageParts.join("\n"),
      item: cat.name,
    });
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(11,30,61,.6)", backdropFilter: "blur(4px)", zIndex: 300 }} />
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 301, background: "#fff", borderRadius: 20, width: "min(540px,92vw)", overflow: "hidden", boxShadow: "0 24px 80px rgba(0,0,0,.3)" }}>
        <div style={{ height: 132, position: "relative", overflow: "hidden", background: "linear-gradient(135deg,var(--navy),var(--navy2))" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px" }}>
            <div>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--gold2)", marginBottom: 6 }}>Enquire About</div>
              <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 30, fontWeight: 300, color: "#fff" }}>{cat.name}</div>
            </div>
            <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", cursor: "pointer", flexShrink: 0 }}><IcX s={16} /></button>
          </div>
        </div>
        <div style={{ padding: "28px 32px" }}>
          {isSuccess ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 48, height: 48, background: "linear-gradient(135deg,#16A34A,#22C55E)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", boxShadow: "0 4px 14px rgba(22,163,74,.3)" }}><IcCheck s={22} /></div>
              <p style={{ fontWeight: 500, color: "var(--navy)", marginBottom: 4, fontSize: 16 }}>Enquiry Received!</p>
              <p style={{ fontSize: 13.5, color: "var(--muted)" }}>We'll reach out within 24 hours with products, customisation options, and bulk pricing.</p>
            </div>
          ) : (
            <div>
              {isError && <FormStatus type="error">{error?.message}</FormStatus>}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Full Name *" required value={fields.name} onChange={set("name")} />
                <input type="email" style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Business Email *" required value={fields.email} onChange={set("email")} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Organisation *" required value={fields.company} onChange={set("company")} />
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Approximate Quantity" value={fields.quantity} onChange={set("quantity")} />
              </div>
              <textarea style={{ width: "100%", padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none", resize: "vertical", minHeight: 70, marginBottom: 14 }} placeholder="Any specific requirements, branding details, deadline, or delivery region..." value={fields.details} onChange={set("details")} />
              <button type="button" disabled={isSubmitting} onClick={handleSubmit} style={{ width: "100%", background: "linear-gradient(135deg,var(--blue),var(--blue2))", color: "#fff", border: "none", borderRadius: 10, padding: 13, fontSize: 15, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", cursor: "pointer", boxShadow: "0 4px 18px rgba(0,82,255,.25)" }}>{isSubmitting ? "Submitting…" : "Send Enquiry"}</button>
              <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}><IcLock s={12} /> Response within 24 hours · Fully confidential</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

/* ─── GIFTING PAGE ─── */
const GiftingPage = ({ navigate }) => {
  const [modalCat, setModalCat] = useState(null);
  const catsRef = useRef(null);
  const bulkRef = useRef(null);
  const talkToSales = () => bulkRef.current?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <GiftNav navigate={navigate} talkToSales={talkToSales} />
      <GiftHero talkToSales={talkToSales} />
      <GiftBanner />
      <PopularCats refEl={catsRef} onPick={setModalCat} />
      <CatCarousels talkToSales={talkToSales} />
      <BrandShowcase talkToSales={talkToSales} />
      <TrustBar />
      <OurClients />
      <BulkForm refEl={bulkRef} />
      <GiftFooter navigate={navigate} />
      {modalCat && <CatEnquiryModal cat={modalCat} onClose={() => setModalCat(null)} />}
    </>
  );
};

/* ─── TRAINING SUB-NAV + SKILLSTREAM ─────────────────────────────────────── */
const IcLateral  = ({ s = 26 }) => <Ic size={s} d={<><path d="M2.5 3.5h19"/><rect x="4.5" y="3.5" width="15" height="10.5" rx="1"/><path d="M8.5 8h7M8.5 10.5h4.5"/><path d="M12 14v2M8.5 21l3.5-5 3.5 5"/></>} />;
const IcAssess   = ({ s = 26 }) => <Ic size={s} d={<><rect x="8" y="2.5" width="8" height="3.4" rx="1"/><path d="M8 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h12a2 2 0 002-2v-15a2 2 0 00-2-2h-2"/><path d="M8.5 11.5l2 2 4-4.5M9 17.5h6"/></>} />;
const IcCloudLab = ({ s = 26 }) => <Ic size={s} d={<><path d="M18 10.5h-1.26A8 8 0 109 20.5h9a5 5 0 000-10z"/><path d="M9.5 14.5l2 2 3.6-4"/></>} />;
const IcCorpTrain = ({ s = 26 }) => <Ic size={s} d={<><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 10v6"/></>} />;
const IcProjectTr = ({ s = 26 }) => <Ic size={s} d={<><rect x="3" y="4" width="18" height="14" rx="1.6"/><path d="M3 9h18"/><path d="M8 13.5l2 2 4-4.5"/></>} />;
const IcTransition = ({ s = 26 }) => <Ic size={s} d={<><circle cx="7" cy="7" r="3.2"/><circle cx="17" cy="17" r="3.2"/><path d="M9.8 9l4.4 4M17 9.5V7M7 15v2.5"/></>} />;

const TrainingSubNav = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(TECH_CATALOG[0].id);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const coursesBtnRef = useRef(null);
  const searchInputRef = useRef(null);
  const closeAll = () => { setOpen(false); setQuery(""); };

  useEffect(() => {
    if (!open) return;
    const fn = e => { if (e.key === "Escape") { closeAll(); coursesBtnRef.current?.focus(); } };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open]);

  const results = q
    ? TECH_CATALOG.flatMap(cat =>
        cat.groups.flatMap(g =>
          g.items
            .filter(it => it.toLowerCase().includes(q) || g.group.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q))
            .map(it => ({ cat: cat.name, group: g.group, item: it }))
        )
      )
    : [];

  const cat = TECH_CATALOG.find(c => c.id === activeCat) || TECH_CATALOG[0];
  const countOf = c => c.groups.reduce((a, g) => a + g.items.length, 0);

  return (
    <div className="tsn" onMouseLeave={closeAll}>
      <div className="tsn-inner">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => { closeAll(); onNavigate("home"); }}>
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProTechsavvy" className="nav-logo-img" />
          ProTech<span>savvy</span>
        </button>
        <div className="tsn-links">
          <button
            ref={coursesBtnRef}
            className={`tsn-link ${open ? "open" : ""}`}
            onMouseEnter={() => setOpen(true)}
            onFocus={() => setOpen(true)}
            onClick={() => {
              setOpen(true);
              requestAnimationFrame(() => searchInputRef.current?.focus());
            }}
            aria-expanded={open}
          >
            Courses <IcChevD s={13} className="chev" />
          </button>
          <button
            className="tsn-link"
            onClick={() => { closeAll(); onNavigate("skillstream"); }}
          >
            SkillStream
          </button>
          <button className="tsn-link" onClick={() => { closeAll(); onNavigate("careers"); }}>
            Become a Trainer
          </button>
        </div>
        <div className="tsn-contact">
          <a href={`tel:${CONTACT_PHONE_TEL}`} aria-label={`Call ${CONTACT_PHONE_DISPLAY}`}><IcPhone s={14} /><span>{CONTACT_PHONE_DISPLAY}</span></a>
          <a href={`mailto:${CONTACT_EMAIL}`} aria-label={`Email ${CONTACT_EMAIL}`}><IcMail s={14} /><span>{CONTACT_EMAIL}</span></a>
        </div>
      </div>

      {open && (
        <div className="nm2-menu nm2-menu--sub">
          <div className="nm2-searchrow">
            <div className="nm2-search">
              <IcSearch s={16} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search all courses — Kubernetes, SAP, Playwright, Bedrock…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                aria-label="Search courses"
              />
              {query && (
                <button className="nm2-search-clear" onClick={() => setQuery("")} aria-label="Clear">
                  <IcX s={13} />
                </button>
              )}
            </div>
            <a
              className="nm2-openall"
              href={`${import.meta.env.BASE_URL}catalog`}
              onClick={e => { e.preventDefault(); onNavigate("catalog"); closeAll(); }}
            >
              Open full catalog <IcArrow s={13} />
            </a>
          </div>

          {q ? (
            <div className="nm2-results">
              {results.length === 0 ? (
                <div className="nm2-empty">No courses match "{query}".</div>
              ) : (
                <>
                  <div className="nm2-results-count">{results.length} result{results.length > 1 ? "s" : ""}</div>
                  <div className="nm2-results-grid">
                    {results.slice(0, 60).map((r, i) => (
                      <button key={`${r.item}-${i}`} className="nm2-result" onClick={() => { onNavigate("course", { name: r.item }); closeAll(); }}>
                        <span className="nm2-result-name">{r.item}</span>
                        <span className="nm2-result-path">{r.group ? `${r.cat} · ${r.group}` : r.cat}</span>
                      </button>
                    ))}
                  </div>
                  {results.length > 60 && (
                    <div className="nm2-more">+{results.length - 60} more — open the full catalog to see everything</div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="nm2-inner">
              <div className="nm2-sidebar">
                <div className="nm2-sidebar-label">Browse by Category</div>
                {TECH_CATALOG.map(c => (
                  <button
                    key={c.id}
                    className={`nm2-cat ${activeCat === c.id ? "active" : ""}`}
                    onMouseEnter={() => setActiveCat(c.id)}
                    onClick={() => setActiveCat(c.id)}
                  >
                    <span className="nm2-cat-name">{c.name}{c.isNew && <em className="nm2-new">NEW</em>}</span>
                    <span className="nm2-cat-count">{countOf(c)}</span>
                  </button>
                ))}
              </div>
              <div className="nm2-panel">
                <div className="nm2-panel-hdr">
                  <span>{cat.name}{cat.isNew && <em className="nm2-new">NEW</em>}</span>
                  <a
                    className="nm2-panel-all"
                    href={`${import.meta.env.BASE_URL}catalog`}
                    onClick={e => { e.preventDefault(); onNavigate("catalog"); closeAll(); }}
                  >
                    View in catalog <IcArrow s={12} />
                  </a>
                </div>
                <div className="nm2-cols">
                  {cat.groups.map(g => (
                    <div key={g.group} className="nm2-group">
                      {g.group && <div className="nm2-group-title">{g.group}</div>}
                      <ul className="nm2-group-list">
                        {g.items.map(it => (
                          <li key={it}>
                            <button className="nm2-tech" onClick={() => { onNavigate("course", { name: it }); closeAll(); }}>
                              {it}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TSV_ITEMS = [
  {
    name: "Corporate Training", ic: <IcCorpTrain />,
    desc: "Empower your workforce with customized, instructor-led training designed for today's business needs. We deliver practical, industry-focused programs that improve skills, productivity, and performance.",
  },
  {
    name: "Professional Upskilling", ic: <IcLateral />,
    desc: "Help experienced professionals stay ahead with advanced technical training and emerging technologies. Build expertise, enhance capabilities, and accelerate career growth.",
  },
  {
    name: "Cloud Labs", ic: <IcCloudLab />,
    desc: "Gain hands-on experience through secure cloud-based lab environments that simulate real-world scenarios. Learn by doing with guided exercises and practical projects.",
  },
  {
    name: "Skill Assessments", ic: <IcAssess />,
    desc: "Measure technical proficiency with comprehensive assessments tailored to your organization's requirements. Identify skill gaps and make data-driven training decisions.",
  },
  {
    name: "Project-Based Training", ic: <IcProjectTr />,
    desc: "Bridge the gap between learning and implementation through real-world projects and industry use cases. Develop practical experience while working on business-relevant solutions.",
  },
  {
    name: "Train & Transition", ic: <IcTransition />,
    desc: "Prepare talent for seamless workplace integration through structured training aligned with industry expectations. Enable professionals to contribute confidently from day one.",
  },
];

const TrainingServices = ({ scrollToForm }) => {
  const [active, setActive] = useState(0);
  const svc = TSV_ITEMS[active];
  return (
    <section className="tsv" id="tr-skillstream">
      <div className="tsv-hdr">
        <div className="sec-tag">SkillStream</div>
        <h2 className="sec-title">One Platform.<br /><em>Every Upskilling Need.</em></h2>
        <p className="sec-sub">From day-one onboarding to deployment — six integrated services that cover the full workforce learning lifecycle.</p>
        <div className="tsv-cta-row">
          <button className="btn-primary" onClick={scrollToForm}>Begin Upskilling Now <IcArrow s={15} /></button>
        </div>
      </div>
      <div className="tsv-grid">
        {TSV_ITEMS.map((s, i) => (
          <button
            key={s.name}
            className={`tsv-card ${i === active ? "active" : ""}`}
            onClick={() => setActive(i)}
            aria-pressed={i === active}
          >
            <span className="tsv-ic">{s.ic}</span>
            <span className="tsv-name">{s.name}</span>
          </button>
        ))}
      </div>
      <div className="tsv-detail" key={svc.name}>
        <div className="tsv-detail-ic">{svc.ic}</div>
        <div>
          <h3 className="tsv-detail-title">{svc.name}</h3>
          <p className="tsv-detail-desc">{svc.desc}</p>
        </div>
      </div>
    </section>
  );
};

/* Training's own header, mirroring GiftNav's role for GiftingPage: a single
   dedicated nav for this page, separate from the shared TopBar/Nav used by
   other pages. Only TrainingSubNav's bar is shown; its label links home. */
const TrainingHeader = ({ navigate }) => (
  <TrainingSubNav onNavigate={navigate} />
);

const TrainingPage = ({ navigate }) => {
  const formRef = useRef(null);
  const scrollToForm = useCallback(() => { formRef.current?.scrollIntoView({ behavior: "smooth" }); }, []);
  return (
    <>
      <TrainingHeader navigate={navigate} />
      <Hero scrollToForm={scrollToForm} />
      <StatsBar />
      <TrainingServices scrollToForm={scrollToForm} />
      <Industries />
      <WhyUs />
      <CtaBanner scrollToForm={scrollToForm} />
      <ProposalForm formRef={formRef} />
      <Footer onNavigate={navigate} scrollToForm={scrollToForm} />
    </>
  );
};

/* ─── CAREERS PAGE STYLES ─────────────────────────────────────────────────── */

/* ─── WHY JOIN US DATA ─────────────────────────────────────────────────────── */
const WHY_JOIN = [
  { icon: <IcGlobe s={19} />, title: "Work Across Markets", desc: "Deliver and support programs across multiple markets — not a single-market role." },
  { icon: <IcMon s={19} />, title: "Flexible Engagement", desc: "Full-time, freelance, or project-based — choose the arrangement that fits your practice." },
  { icon: <IcAward s={19} />, title: "Enterprise Clients", desc: "Work with established corporate clients across IT, BFSI, manufacturing, and government." },
  { icon: <IcTrend s={19} />, title: "Competitive Commercials", desc: "Transparent, market-aligned compensation with timely, predictable payouts." },
  { icon: <IcTarget s={19} />, title: "Real Ownership", desc: "Small, senior teams — your work ships fast and your name is on it." },
  { icon: <IcHeart s={19} />, title: "Long-Term Relationship", desc: "We invest in repeat engagements and refer trainers and consultants we trust, again and again." },
];

/* ─── CURRENT OPENINGS DATA — Internships & Full-Time ─────────────────────── */
const JOB_TABS = [
  { id: "internship", label: "Internships" },
  { id: "fulltime", label: "Full-Time" },
];

const JOB_OPENINGS = [
  {
    title: "Learning Operations Intern",
    tab: "internship", type: "Internship", location: "Bengaluru (Work from Office)", duration: "6 Months",
    summary: "Coordinate enterprise training programs end-to-end, from scheduling to reporting.",
    responsibilities: [
      "Coordinate and execute enterprise training programs from planning to delivery",
      "Manage trainer, client, and learner communication and scheduling",
      "Own training MIS, reports, and documentation",
      "Coordinate assessments, feedback, and certification workflows",
      "Work cross-functionally with Sales, Delivery, Finance, and Trainers",
    ],
    requirements: [
      "Sharp communication and organizational instincts",
      "Comfort with Microsoft Office / Google Workspace",
      "An eye for detail and a get-it-done attitude",
      "Pursuing or completed a degree in Business, Commerce, Management, HR, or related fields — freshers welcome",
    ],
    offer: ["Practical exposure to corporate learning and training operations", "Mentorship from industry professionals", "Internship Certificate and Letter of Recommendation", "Pre-Placement Offer (PPO) based on performance"],
    careerPath: "Learning Operations Intern → Learning Operations Specialist → Learning Delivery Manager",
  },
  {
    title: "Growth Marketing Intern",
    tab: "internship", type: "Internship", location: "Bengaluru / Hybrid", duration: "6 Months",
    summary: "Own real marketing initiatives — content, SEO, campaigns, and AI-powered marketing tools.",
    responsibilities: [
      "Create content for LinkedIn, Instagram, YouTube, and Facebook",
      "Design marketing creatives (Canva / Adobe Creative Suite)",
      "Support SEO, website content, and email/lead-gen campaigns",
      "Analyze campaign performance via Google Analytics and social insights",
      "Explore and apply AI tools for content and marketing automation",
      "Support webinars, events, and employer branding",
    ],
    requirements: [
      "A flair for storytelling and sharp written communication",
      "Basic SEO / social media marketing know-how",
      "Design sense (Canva or similar)",
      "Pursuing or completed a degree in Marketing, Mass Communication, Digital Marketing, or related fields",
    ],
    offer: ["Live exposure to B2B marketing", "Experience with AI-powered marketing tools", "Portfolio-building opportunities", "Internship Certificate, Letter of Recommendation, and PPO based on performance"],
    careerPath: "Growth Marketing Intern → Digital Marketing Executive → Marketing Specialist → Growth Marketing Manager",
  },
  {
    title: "Business Development & Enterprise Sales Intern",
    tab: "internship", type: "Internship", location: "Bengaluru (Work from Office) / Hybrid", duration: "6 Months",
    summary: "Get a front-row seat to enterprise B2B sales — pitching to HR leaders and decision-makers.",
    responsibilities: [
      "Research and identify potential enterprise clients across industries",
      "Generate qualified B2B leads through LinkedIn, email, referrals, and market research",
      "Engage HR, L&D, and business leaders to understand their training needs",
      "Schedule meetings and product demonstrations for the sales team",
      "Maintain accurate lead and opportunity data in the CRM",
      "Assist in preparing proposals, quotations, and commercial documents",
      "Conduct competitor and market research",
      "Support outbound campaigns, webinars, and networking events",
    ],
    requirements: [
      "Excellent verbal and written communication",
      "Strong relationship-building instincts",
      "Comfort with Microsoft Office, Google Workspace, and LinkedIn",
      "A self-starter, target-driven mindset",
      "Pursuing or completed a degree in Business, Marketing, Commerce, Management, or related fields — freshers and final-year students welcome",
    ],
    offer: ["Exposure to Fortune 500 clients and corporate decision-makers", "Training in consultative selling, negotiation, and account management", "Mentorship from experienced business leaders", "Internship Certificate, Letter of Recommendation, and PPO based on performance"],
    careerPath: "Business Development Intern → Enterprise Learning Consultant → Senior Enterprise Learning Consultant → Strategic Account Partner → Business Development Manager",
  },
  {
    title: "Learning Operations Executive",
    tab: "fulltime", type: "Full-Time", location: "Bengaluru (Work from Office)",
    summary: "Own the end-to-end delivery of enterprise training programs, from scheduling to reporting.",
    responsibilities: [
      "Plan and run enterprise training programs from kickoff through delivery",
      "Manage trainer, client, and learner communication and scheduling",
      "Own training MIS, reporting, and documentation across active programs",
      "Coordinate assessments, feedback, and certification workflows",
      "Work cross-functionally with Sales, Delivery, Finance, and Trainers",
    ],
    requirements: [
      "1–3 years of experience in training operations, L&D, or program coordination",
      "Sharp communication and organizational instincts",
      "Comfort with Microsoft Office / Google Workspace",
      "Degree in Business, Commerce, Management, HR, or related fields",
    ],
    offer: ["Ownership of live enterprise client programs", "Mentorship from senior leadership", "Clear path to a Learning Delivery Manager role", "Competitive, market-aligned compensation"],
    careerPath: "Learning Operations Executive → Learning Delivery Manager → Head of Learning Operations",
  },
  {
    title: "Strategic Accounts Manager — Learning Solutions",
    tab: "fulltime", type: "Full-Time", location: "Bengaluru",
    summary: "Own strategic enterprise accounts end-to-end — from relationship to renewal.",
    responsibilities: [
      "Manage and grow a portfolio of strategic enterprise learning accounts",
      "Act as the primary point of contact for HR and L&D leadership at key clients",
      "Identify expansion opportunities and lead renewal conversations",
      "Coordinate with Delivery and Training teams to ensure client success",
      "Prepare account plans, proposals, and commercial documents",
      "Track account health, satisfaction, and business outcomes",
    ],
    requirements: [
      "3+ years in account management, enterprise sales, or client success",
      "Strong relationship-building and consultative-selling instincts",
      "Comfort managing multiple stakeholders across large organisations",
      "Degree in Business, Marketing, Management, or related fields",
    ],
    offer: ["Ownership of high-value enterprise relationships", "Direct access to leadership", "Competitive, market-aligned compensation", "Clear path to Business Development Manager"],
    careerPath: "Strategic Accounts Manager → Senior Strategic Accounts Manager → Business Development Manager",
  },
];

/* ─── ICONS for job tags ──────────────────────────────────────────────────── */
const IcBriefcase = ({ s = 13 }) => <Ic size={s} d={<><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></>} />;
const IcPinSmall = ({ s = 13 }) => <Ic size={s} d={<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></>} />;
const IcClockSmall = ({ s = 13 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></>} />;

/* ─── JOB CARD (accordion) ────────────────────────────────────────────────── */
const JobCard = ({ job, expanded, onToggle, onApply }) => (
  <div className={`cr-job ${expanded ? "open" : ""}`}>
    <button className="cr-job-head" onClick={onToggle} aria-expanded={expanded}>
      <div className="cr-job-main">
        <div className="cr-job-title">{job.title}</div>
        <div className="cr-job-tags">
          <span className="cr-job-tag"><IcBriefcase />{job.type}</span>
          <span className="cr-job-tag"><IcPinSmall />{job.location}</span>
          {job.duration && <span className="cr-job-tag"><IcClockSmall />{job.duration}</span>}
        </div>
        <p className="cr-job-desc">{job.summary}</p>
      </div>
      <span className={`cr-job-chev ${expanded ? "open" : ""}`}><IcChevD s={18} /></span>
    </button>
    <div className={`cr-job-body ${expanded ? "open" : ""}`}>
      <div className="cr-job-body-in">
        <div className="cr-job-detail">
          <h5>Key Responsibilities</h5>
          <ul>{job.responsibilities.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
        <div className="cr-job-detail">
          <h5>You're a Great Fit If You Have</h5>
          <ul>{job.requirements.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
        <div className="cr-job-detail">
          <h5>What You'll Gain</h5>
          <ul>{job.offer.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
        <div className="cr-job-path">
          <h5>Career Path</h5>
          <p>{job.careerPath}</p>
        </div>
        <button className="cr-job-apply" onClick={() => onApply(job.title)}>
          Apply Now <IcArrow s={14} />
        </button>
      </div>
    </div>
  </div>
);

/* ─── CAREERS PAGE ─────────────────────────────────────────────────────────── */
const CareersPage = ({ navigate }) => {
  const { submit: submitLeadForm, isSubmitting, isSuccess, isError, error } = useLeadForm("career");
  const [form, setForm] = useState({
    fullName: "", email: "", mobile: "", linkedin: "",
    position: "", remarks: "", consent: false,
  });
  const [activeTab, setActiveTab] = useState("internship");
  const [expandedJob, setExpandedJob] = useState(null);
  const applyRef = useRef(null);

  const set = k => e => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [k]: v }));
  };

  const scrollToApply = (jobTitle) => {
    if (jobTitle) setForm(f => ({ ...f, position: jobTitle }));
    applyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submit = () => {
    if (!form.fullName.trim() || !form.email.trim() || !form.mobile.trim() || !form.consent) return;

    const messageParts = [
      form.position && `Applying For: ${form.position}`,
      form.linkedin && `LinkedIn: ${form.linkedin}`,
      form.remarks,
    ].filter(Boolean);

    submitLeadForm({
      name: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.mobile.trim(),
      company: "",
      message: messageParts.join("\n"),
      item: form.position,
    });
  };

  const visibleJobs = JOB_OPENINGS.filter(j => j.tab === activeTab);

  return (
    <div className="cr-page">
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={() => scrollToApply(null)} />

      <section className="cr-hero">
        <div className="cr-hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            <span>We're Hiring</span>
          </div>
          <h1>Build the Future of <em>Corporate Learning</em><br />and Gifting With Us</h1>
          <p>We're one of the fastest-growing B2B training and gifting platforms. We're always looking for talented, committed trainers, consultants, and operators to join us — full-time, freelance, or project-based.</p>
          <div className="cr-hero-stats">
            <div><div className="cr-hstat-num">100+</div><div className="cr-hstat-label">Corporate Clients</div></div>
            <div><div className="cr-hstat-num">3</div><div className="cr-hstat-label">Markets Served</div></div>
            <div><div className="cr-hstat-num">{JOB_OPENINGS.length}</div><div className="cr-hstat-label">Open Roles</div></div>
          </div>
        </div>
      </section>

      <section className="cr-open">
        <div className="cr-open-inner">
          <div className="cr-open-hdr">
            <div className="sec-tag">Current Openings</div>
            <h2 className="sec-title">Find Your <em>Next Role</em></h2>
          </div>

          <div className="cr-tabs" role="tablist">
            {JOB_TABS.map(t => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                className={`cr-tab ${activeTab === t.id ? "active" : ""}`}
                onClick={() => { setActiveTab(t.id); setExpandedJob(null); }}
              >
                {t.label}
                <span className="cr-tab-count">{JOB_OPENINGS.filter(j => j.tab === t.id).length}</span>
              </button>
            ))}
          </div>

          <div className="cr-open-list">
            {visibleJobs.map(job => (
              <JobCard
                key={job.title}
                job={job}
                expanded={expandedJob === job.title}
                onToggle={() => setExpandedJob(expandedJob === job.title ? null : job.title)}
                onApply={scrollToApply}
              />
            ))}
          </div>
          <p className="cr-open-note">
            Don't see the right fit? <button onClick={() => scrollToApply(null)}>Send a general application</button> — we'll reach out when something opens up.
          </p>
        </div>
      </section>

      <section className="cr-why">
        <div className="cr-why-hdr">
          <div className="sec-tag">Why ProTechsavvy</div>
          <h2 className="sec-title">Why Join <em>Our Team</em></h2>
        </div>
        <div className="cr-why-grid">
          {WHY_JOIN.map(w => (
            <div key={w.title} className="cr-why-card">
              <div className="cr-why-icon">{w.icon}</div>
              <h4>{w.title}</h4>
              <p>{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cr-apply" id="apply" ref={applyRef}>
        <div className="cr-apply-inner">
          <div className="cr-apply-hdr">
            <div className="sec-tag" style={{ justifyContent: "center" }}>Apply Now</div>
            <h2 className="sec-title" style={{ marginTop: 10 }}>Submit Your <em>Application</em></h2>
            <p className="sec-sub" style={{ margin: "0 auto", textAlign: "center", maxWidth: 480 }}>
              Fill out the form below and our team will get back to you within 3–5 business days.
            </p>
          </div>

          <div className="cr-apply-card">
            {isSuccess ? (
              <div className="cr-thanks">
                <div className="suc-ico"><IcCheck s={22} /></div>
                <h4>Application Submitted</h4>
                <p>Thank you for applying{form.position ? <> for <strong>{form.position}</strong></> : ""}. Our team will review your profile and reach out within 3–5 business days.<br /><br />Questions in the meantime? Email us at <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "var(--blue)" }}>{CONTACT_EMAIL}</a></p>
              </div>
            ) : (
              <div>
                {isError && <FormStatus type="error">{error?.message}</FormStatus>}
                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Position</div>
                  <div className="form-group">
                    <label>Applying For</label>
                    <select value={form.position} onChange={set("position")}>
                      <option value="">General Application</option>
                      {JOB_OPENINGS.map(j => <option key={j.title}>{j.title}</option>)}
                    </select>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Your Information</div>
                  <div className="form-row">
                    <div className="form-group"><label>Full Name <span className="req">*</span></label><input type="text" required value={form.fullName} onChange={set("fullName")} placeholder="Your full name" /></div>
                    <div className="form-group"><label>Phone Number <span className="req">*</span></label><input type="tel" required value={form.mobile} onChange={set("mobile")} placeholder="+91 XXXXX XXXXX" /></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label>Email <span className="req">*</span></label><input type="email" required value={form.email} onChange={set("email")} placeholder="you@email.com" /></div>
                    <div className="form-group"><label>LinkedIn Profile <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span></label><input type="url" value={form.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/in/yourprofile" /></div>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Documents</div>
                  <div className="form-group">
                    <label>Resume / CV</label>
                    <p className="cr-file-hint">Please email your CV to <a href="mailto:info@protechsavvy.com?subject=Job%20Application%20-%20CV">info@protechsavvy.com</a> — we'll match it to your application below using the name and email you provide.</p>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Remarks</div>
                  <div className="form-group"><label>Anything else you'd like us to know?</label><textarea value={form.remarks} onChange={set("remarks")} placeholder="Tell us about your experience, availability, or anything relevant..." /></div>
                </div>

                <label className="cr-consent">
                  <input type="checkbox" required checked={form.consent} onChange={set("consent")} />
                  I confirm the information provided is accurate and consent to ProTechsavvy storing and using it for hiring evaluation purposes.
                </label>
                <button type="button" className="form-submit" disabled={isSubmitting} onClick={submit}>{isSubmitting ? "Submitting…" : "Submit Application"}</button>
                <p className="form-note"><IcLock s={13} /> We respect your privacy. Never shared with third parties.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer onNavigate={navigate} scrollToForm={() => scrollToApply(null)} />
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   SKILLSTREAM PAGE  ·  /skillstream
   Webinars, workshops, and curated course lists — matches protech-savvy.com/skillstream
   ════════════════════════════════════════════════════════════════════════════ */

const SS_WEBINARS = [
  {
    tag: "Webinar", title: "Master Emotional Intelligence", sub: "An Exclusive Webinar for Women",
    desc: "A focused session on building emotional intelligence for growth, leadership, and innovation in the workplace.",
    action: "Know More", icon: <IcHeart s={30} />, grad: "linear-gradient(135deg,#B8924A,#8A6A2E)",
  },
  {
    tag: "Workshop", title: "Automating Kubernetes Infrastructure", sub: "with Terraform",
    desc: "Hands-on session for professionals looking to upskill or reskill in cloud-native infrastructure automation.",
    action: "Know More", icon: <IcCloudLab s={30} />, grad: "linear-gradient(135deg,var(--blue),var(--navy2))",
  },
  {
    tag: "Recording", title: "The Power of Data Visualization", sub: "with Power BI",
    desc: "Explore how Power BI turns raw data into decisions — for analysts and business teams exploring its potential.",
    action: "View Recording", icon: <IcMon s={30} />, grad: "linear-gradient(135deg,#1A3560,#0B1E3D)",
  },
  {
    tag: "Recording", title: "Leveraging Generative AI", sub: "to Enhance Your Business",
    desc: "A look at GenAI's transformative potential and a practical path to adoption inside your organisation.",
    action: "View Recording", icon: <IcZap s={30} />, grad: "linear-gradient(135deg,#4D7CFF,#0052FF)",
  },
];

const SS_USEFUL_COURSES = ["Cloud Computing", "Snowflake", "Google Cloud Architect", "Google Cloud Data Engineer", "OpenStack", "Terraform", "Serverless"];
const SS_POPULAR_COURSES = ["Big Data / Hadoop", "Apache Spark & Kafka", "Power BI", "Tableau", "Business Analytics", "Kubernetes"];

const SkillStreamPage = ({ navigate }) => {
  const formRef = useRef(null);
  const scrollToForm = useCallback(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), []);
  const goCourse = name => navigate("course", { name });

  return (
    <div className="ss-page">
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={scrollToForm} />

      <section className="ss-hero">
        <div className="ss-hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            <span>SkillStream</span>
          </div>
          <h1>Live Webinars, Workshops &<br /><em>On-Demand Learning</em></h1>
          <p>Free sessions, expert-led workshops, and recordings on the tools and technologies shaping the workplace — curated by ProTechsavvy.</p>
        </div>
      </section>

      <section className="ss-webinars">
        <div className="ss-webinars-inner">
          <div className="ss-webinars-hdr">
            <div className="sec-tag">Featured Sessions</div>
            <h2 className="sec-title">Webinars &amp; <em>Workshops</em></h2>
          </div>
          <div className="ss-wgrid">
            {SS_WEBINARS.map(w => (
              <div key={w.title} className="ss-wcard" onClick={scrollToForm} role="button" tabIndex={0}>
                <div className="ss-wcard-art" style={{ background: w.grad }}>
                  <span className="ss-wcard-badge">{w.tag}</span>
                  {w.icon}
                </div>
                <div className="ss-wcard-body">
                  <div className="ss-wcard-title">{w.title}<br />{w.sub}</div>
                  <p className="ss-wcard-desc">{w.desc}</p>
                  <span className="ss-wcard-cta">{w.action} <IcArrow s={13} /></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ss-about">
        <div className="ss-about-inner">
          <div className="ss-about-lead">
            <div className="sec-tag">About ProTechsavvy</div>
            <p>We connect organisations with the talent and training they need to grow — delivering staffing and upskilling services across IT, BFSI, manufacturing, healthcare, and government sectors.</p>
          </div>

          <div className="ss-courselist">
            <h3>Useful Courses</h3>
            <ul>
              {SS_USEFUL_COURSES.map(c => (
                <li key={c}><button onClick={() => goCourse(c)}>{c}<IcArrow s={13} /></button></li>
              ))}
            </ul>
          </div>

          <div className="ss-about-divider" />

          <div className="ss-courselist">
            <h3>Popular Courses</h3>
            <ul>
              {SS_POPULAR_COURSES.map(c => (
                <li key={c}><button onClick={() => goCourse(c)}>{c}<IcArrow s={13} /></button></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="ss-cta">
        <ProposalForm formRef={formRef} />
      </section>

      <Footer onNavigate={navigate} scrollToForm={scrollToForm} />
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   FULL CATALOG PAGE · /catalog  —  v2 (continuous scroll)
   ════════════════════════════════════════════════════════════════════════════ */

const CATALOG = [
  { name: "Artificial Intelligence & Generative AI", items: ["Generative AI", "Agentic AI", "Machine Learning", "Deep Learning", "Prompt Engineering", "Large Language Models (LLMs)", "AI Agents", "Retrieval Augmented Generation (RAG)", "AI Automation", "AI in SDLC", "AI for Testing", "AI Security", "Responsible AI", "AI Governance", "Computer Vision", "Natural Language Processing (NLP)", "MLOps", "AI for Business Users", "Microsoft Copilot", "GitHub Copilot", "Google Gemini", "Azure AI", "OpenAI APIs", "LangChain", "LangGraph", "Vector Databases"] },
  { name: "Cloud Computing", items: ["Amazon Web Services (AWS)", "Microsoft Azure", "Google Cloud Platform (GCP)", "Oracle Cloud Infrastructure (OCI)", "IBM Cloud", "Alibaba Cloud", "Hybrid Cloud", "Multi Cloud", "Cloud Security", "Cloud Migration", "Cloud Architecture", "Containers", "Serverless Computing", "Cloud Networking", "Cloud Storage"] },
  { name: "Cyber Security", items: ["Ethical Hacking", "Penetration Testing", "SOC Analyst", "SIEM", "Incident Response", "Threat Hunting", "Vulnerability Assessment", "Digital Forensics", "Identity & Access Management (IAM)", "Zero Trust", "Network Security", "Cloud Security", "Endpoint Security", "Application Security", "Secure Coding", "Governance Risk & Compliance (GRC)", "ISO 27001", "PCI DSS", "CEH", "CISSP", "CompTIA Security+", "EC-Council"] },
  { name: "Data Engineering", items: ["Apache Spark", "Hadoop", "Kafka", "Databricks", "Snowflake", "Data Warehouse", "Data Lake", "Data Lakehouse", "ETL", "ELT", "Data Integration", "Data Modeling", "Data Pipelines", "Airflow", "dbt", "Data Fabric", "Data Mesh", "Azure Data Factory", "AWS Glue", "BigQuery"] },
  { name: "Data Science & Analytics", items: ["Python for Data Science", "R Programming", "Statistics", "Predictive Analytics", "Data Visualization", "Power BI", "Tableau", "Qlik Sense", "Excel Analytics", "SQL Analytics", "Machine Learning", "Deep Learning", "Time Series Forecasting", "Business Analytics", "Data Mining"] },
  { name: "DevOps", items: ["CI/CD", "Jenkins", "Git", "GitHub Actions", "GitLab CI", "Azure DevOps", "Docker", "Kubernetes", "Helm", "Terraform", "Ansible", "Puppet", "Chef", "ArgoCD", "OpenShift", "Infrastructure as Code (IaC)", "DevSecOps", "Monitoring & Logging", "Prometheus", "Grafana"] },
  { name: "Software Development", items: ["Java", ".NET", "Python", "C#", "C++", "JavaScript", "TypeScript", "Node.js", "React", "Angular", "Vue.js", "Spring Boot", "ASP.NET Core", "Microservices", "REST APIs", "GraphQL", "Full Stack Development", "Mobile App Development", "Flutter", "React Native"] },
  { name: "Software Testing & QA", items: ["Manual Testing", "Automation Testing", "Selenium", "Playwright", "Cypress", "Appium", "TestNG", "JUnit", "Cucumber", "BDD", "API Testing", "Postman", "Rest Assured", "Performance Testing", "JMeter", "LoadRunner", "Security Testing", "Mobile Testing", "Test Management"] },
  { name: "Microsoft Technologies", items: ["Windows Server", "Active Directory", "Microsoft Entra ID", "Microsoft Intune", "Microsoft 365", "Exchange Online", "SharePoint", "Teams Administration", "Power Platform", "Power Apps", "Power Automate", "Power BI", "Azure Administration", "Azure Security", "AVD", "SCCM", "Microsoft Defender"] },
  { name: "VMware & Virtualization", items: ["VMware vSphere", "ESXi", "vCenter", "vSAN", "NSX", "VMware Aria", "Horizon VDI", "VMware Cloud Foundation", "Hyper-V", "Citrix Virtual Apps & Desktops", "Virtual Desktop Infrastructure (VDI)", "Disaster Recovery"] },
  { name: "Networking", items: ["Cisco CCNA", "CCNP", "CCIE", "Juniper", "Palo Alto", "Fortinet", "SD-WAN", "Routing & Switching", "Wireless Networking", "Network Automation", "DNS", "DHCP", "TCP/IP", "VPN", "Firewalls", "Load Balancers"] },
  { name: "Linux & Open Source", items: ["Linux Administration", "Red Hat Enterprise Linux (RHEL)", "RHCSA", "RHCE", "Ubuntu", "SUSE Linux", "Shell Scripting", "Bash", "Linux Security", "OpenShift", "Apache", "Nginx", "Ansible", "Open Source Tools"] },
  { name: "Database Technologies", items: ["Oracle Database", "SQL Server", "MySQL", "PostgreSQL", "MongoDB", "Cassandra", "Redis", "MariaDB", "DynamoDB", "Cosmos DB", "NoSQL", "PL/SQL", "Database Administration", "Performance Tuning", "Backup & Recovery"] },
  { name: "ERP & SAP", items: ["SAP S/4HANA", "SAP BTP", "SAP ABAP", "SAP Fiori", "SAP Basis", "SAP MM", "SAP SD", "SAP FICO", "SAP PP", "SAP HCM", "SAP SuccessFactors", "SAP Ariba", "SAP Analytics Cloud", "Oracle ERP", "Oracle Fusion"] },
  { name: "Salesforce & CRM", items: ["Salesforce Administration", "Salesforce Development", "Apex", "Lightning Web Components (LWC)", "Salesforce Integration", "Sales Cloud", "Service Cloud", "Marketing Cloud", "Experience Cloud", "MuleSoft", "CRM Fundamentals", "Dynamics 365 CRM"] },
  { name: "Service Management (ITSM)", items: ["ServiceNow Administration", "ServiceNow Development", "ITIL Foundation", "ITSM Processes", "Incident Management", "Change Management", "Problem Management", "CMDB", "Asset Management", "Discovery", "HRSD", "CSM", "Jira Service Management", "BMC Remedy"] },
  { name: "Project Management & Agile", items: ["PMP", "PRINCE2", "Agile Fundamentals", "Scrum Master", "Product Owner", "SAFe", "Kanban", "Lean", "Jira", "Confluence", "Risk Management", "Program Management", "Portfolio Management", "Change Management"] },
  { name: "Business Intelligence", items: ["Power BI", "Tableau", "Qlik Sense", "SAP BusinessObjects", "SSRS", "SSIS", "SSAS", "Microsoft Fabric", "Data Visualization", "Dashboard Design", "DAX", "Power Query", "Excel BI"] },
  { name: "Low Code / No Code", items: ["Microsoft Power Apps", "Power Automate", "Power Pages", "Mendix", "OutSystems", "Appian", "ServiceNow App Engine", "Salesforce Flow", "Zoho Creator", "Bubble", "Retool", "UiPath Apps"] },
  { name: "Emerging Technologies", items: ["Blockchain", "Web3", "Internet of Things (IoT)", "Edge Computing", "Digital Twin", "Quantum Computing", "Post Quantum Cryptography", "Augmented Reality (AR)", "Virtual Reality (VR)", "Mixed Reality (MR)", "Robotics Process Automation (RPA)", "Industry 4.0", "5G", "Green IT", "Sustainable Computing"] },
  { name: "Soft Skill", items: ["Communication Skills", "Leadership & Management", "Teamwork & Collaboration", "Influencing", "Personal Skills", "Professional Skills", "Creativity", "Interpersonal Skills"] },
  { name: "Niche", items: ["APIGEE", "Sales Force PSA Certinia", "Blue Yonder", "Ranorex", "Revit", "informatica-IICS", "Saas Informatica MDM", "Okta", "DLMS", "IBM Sterling", "Icefaces", "Kapow", "Dynatrace", "Snaplogic", "Panzure", "Axiom", "Kotlin", "US GAAP", "Semarchy MDM"] },
];

/* helpers */
const catTopicCount = (c) => (c.groups ? c.groups.reduce((n, g) => n + g.items.length, 0) : c.items.length);
const catPad2 = (n) => String(n).padStart(2, "0");
const catSlug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/* Small chevron icons */
const FcChevL = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
);
const FcChevR = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
);

/* ─── CATALOG STYLES (navy / gold / blue system) ─────────────────────────── */

/* ─── PAGE ────────────────────────────────────────────────────────────────── */
const FullCatalogPage = ({ navigate }) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const tabsRef = useRef(null);
  const sectionRefs = useRef([]);
  const spyLock = useRef(false);

  const q = query.trim().toLowerCase();
  const onSelectTopic = (name) => navigate("course", { name });

  /* search results across everything */
  const results = useMemo(() => {
    if (!q) return [];
    const out = [];
    CATALOG.forEach((cat) => {
      if (cat.groups) {
        cat.groups.forEach((g) =>
          g.items.forEach((it) => {
            if (it.toLowerCase().includes(q) || g.group.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q))
              out.push({ item: it, path: `${cat.name} · ${g.group}` });
          })
        );
      } else {
        cat.items.forEach((it) => {
          if (it.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q))
            out.push({ item: it, path: cat.name });
        });
      }
    });
    return out;
  }, [q]);

  /* scrollspy — highlight the pill for the section currently in view */
  useEffect(() => {
    if (q) return;
    const onScroll = () => {
      if (spyLock.current) return;
      const marker = 200; // px below viewport top (nav 68 + sticky bar)
      let current = 0;
      sectionRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= marker) current = i;
      });
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [q]);

  /* keep the active pill visible in the sticky bar */
  useEffect(() => {
    const bar = tabsRef.current;
    const btn = bar?.children?.[active];
    if (bar && btn) {
      const left = btn.offsetLeft - bar.clientWidth / 2 + btn.clientWidth / 2;
      bar.scrollTo({ left, behavior: "smooth" });
    }
  }, [active]);

  const jumpTo = (i) => {
    setActive(i);
    spyLock.current = true;
    sectionRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => { spyLock.current = false; }, 800);
  };

  const nudgeTabs = (dir) => tabsRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <div className="cat-root">
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home")} />

      {/* HERO */}
      <section className="cat-hero">
        <div className="cat-hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            <span>Course Outline · 2026</span>
          </div>
          <h1 className="cat-title">A Complete <em>Training Catalog</em> for the Enterprise of Tomorrow.</h1>
          <p className="cat-sub">Explore every technology and skill we deliver — from <b>AI, cloud and security</b> to <b>data, enterprise platforms and soft skills</b>.</p>
          <div className="cat-search">
            <IcSearch s={19} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics, vendors or technologies…"
              aria-label="Search the catalog"
            />
            {query && (
              <button className="cat-search-clr" onClick={() => setQuery("")} aria-label="Clear">
                <IcX s={14} />
              </button>
            )}
          </div>
        </div>
      </section>

      {q ? (
        /* SEARCH RESULTS */
        <div className="cat-results">
          {results.length === 0 ? (
            <div className="cat-empty">
              <h4>No matches for "{query}"</h4>
              <p>Try another keyword, or <button onClick={() => setQuery("")}>browse the full catalog</button>.</p>
            </div>
          ) : (
            <>
              <div className="cat-results-hd">{results.length} result{results.length > 1 ? "s" : ""}</div>
              <div className="cat-results-grid">
                {results.slice(0, 90).map((r, i) => (
                  <button key={`${r.item}-${i}`} className="cat-result" onClick={() => onSelectTopic(r.item)}>
                    <span className="cat-result-name">{r.item}</span>
                    <span className="cat-result-path">{r.path}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          {/* STICKY TOPIC PILL BAR (jump-nav) */}
          <div className="cat-tabs-wrap">
            <div className="cat-tabs-row">
              <button className="cat-tabs-arrow" onClick={() => nudgeTabs(-1)} aria-label="Scroll topics left"><FcChevL /></button>
              <div className="cat-tabs" ref={tabsRef}>
                {CATALOG.map((c, i) => (
                  <button
                    key={c.name}
                    className={`cat-tab ${i === active ? "active" : ""}`}
                    onClick={() => jumpTo(i)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <button className="cat-tabs-arrow" onClick={() => nudgeTabs(1)} aria-label="Scroll topics right"><FcChevR /></button>
            </div>
          </div>

          {/* CONTINUOUS SECTIONS — everything on one scroll */}
          <div className="cat-body">
            {CATALOG.map((cat, i) => (
              <section
                key={cat.name}
                id={`cat-${catSlug(cat.name)}`}
                className="cat-section"
                ref={(el) => { sectionRefs.current[i] = el; }}
              >
                <aside className="cat-left">
                  <div className="cat-idx">{catPad2(i + 1)} / {catPad2(CATALOG.length)}</div>
                  <h2 className="cat-sec-title">{cat.name}</h2>
                  <div className="cat-count">{catTopicCount(cat)} Topics</div>
                </aside>

                {cat.groups ? (
                  <div className="cat-groups">
                    {cat.groups.map((g) => (
                      <div key={g.group} className={`cat-gcard ${cat.bundles ? "bundle" : ""}`}>
                        <div className="cat-gcard-hd">
                          <h3>{g.group}</h3>
                          {g.meta
                            ? <span className="cat-gcard-meta">{g.meta}</span>
                            : <span className="cat-gcard-badge">{g.items.length}</span>}
                        </div>
                        <div className="cat-pills">
                          {g.items.map((it) => (
                            <button key={it} className="cat-pill" onClick={() => onSelectTopic(it)}>{it}</button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="cat-card">
                    <div className="cat-pills">
                      {cat.items.map((it) => (
                        <button key={it} className="cat-pill" onClick={() => onSelectTopic(it)}>{it}</button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      )}

      <Footer onNavigate={navigate} scrollToForm={() => navigate("home")} />
    </div>
  );
};

/* ─── TESTIMONIALS PAGE ───────────────────────────────────────────────────── */
const TestimonialsPage = ({ navigate }) => (
  <div className="ab-page">
    <TopBar />
    <Nav onNavigate={navigate} scrollToForm={() => navigate("home")} />
    <section className="ab-hero">
      <div className="ab-hero-inner">
        <h1>What Our <em>Learners Say</em></h1>
        <p>Feedback from participants at Hexaware, Anunta Technology, Luxoft, MP Birla, and other organisations we've trained.</p>
      </div>
    </section>
    <Testimonials title="Learner Feedback" />
    <Footer onNavigate={navigate} scrollToForm={() => navigate("home")} />
  </div>
);

/* ─── PLACEHOLDER PAGE (footer links with no dedicated page yet) ─────────── */
const PLACEHOLDER_COPY = {
  "printing-methods": { title: "Printing Methods", body: "Details on our branding and printing methods for corporate gifting are coming soon." },
  terms: { title: "Terms of Use", body: "Our full Terms of Use are being finalised and will be published here shortly." },
  privacy: { title: "Privacy Policy", body: "Our full Privacy Policy is being finalised and will be published here shortly." },
};

const PlaceholderPage = ({ navigate, slug }) => {
  const copy = PLACEHOLDER_COPY[slug] ?? { title: "Coming Soon", body: "This page is coming soon." };
  return (
    <div className="ab-page">
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home")} />
      <section className="ab-hero">
        <div className="ab-hero-inner">
          <h1>{copy.title}</h1>
          <p>{copy.body}</p>
        </div>
      </section>
      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ─── INNER APP (needs router context) ───────────────────────────────────── */
function InnerApp() {
  const [pendingAnchor, setPendingAnchor] = useState(null);
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (pendingAnchor) {
      const el = document.getElementById(pendingAnchor);
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); setPendingAnchor(null); return; }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, pendingAnchor]);

  const navigate = useCallback((p, extra) => {
    if (extra?.anchor) setPendingAnchor(`tr-${extra.anchor}`);

    if (p === "course") {
      const slug = routeSlugFor(extra);
      routerNavigate(slug ? `/course/${slug}` : "/catalog");
      return;
    }

    const map = { home: "/", gifting: "/gifting", careers: "/careers", training: "/training", catalog: "/catalog", skillstream: "/skillstream", testimonials: "/testimonials", "printing-methods": "/printing-methods", terms: "/terms", privacy: "/privacy" };
    routerNavigate(map[p] ?? "/");
  }, [routerNavigate]);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage navigate={navigate} />} />
        <Route path="/training" element={<TrainingPage navigate={navigate} />} />
        <Route path="/catalog" element={<FullCatalogPage navigate={navigate} />} />
        <Route path="/gifting" element={<GiftingPage navigate={navigate} />} />
        <Route path={routePatterns.giftCategory} element={<CategoryPage navigate={navigate} />} />
        <Route path={routePatterns.giftProduct} element={<ProductDetailPage navigate={navigate} />} />
        <Route path="/careers" element={<CareersPage navigate={navigate} />} />
        <Route path="/testimonials" element={<TestimonialsPage navigate={navigate} />} />
        <Route path="/skillstream" element={<SkillStreamPage navigate={navigate} />} />
        <Route path="/course/:slug" element={<CourseDetailPage navigate={navigate} onBack={() => navigate("home")} />} />
        <Route path="/course" element={<Navigate to="/catalog" replace />} />
        <Route path="/printing-methods" element={<PlaceholderPage navigate={navigate} slug="printing-methods" />} />
        <Route path="/terms" element={<PlaceholderPage navigate={navigate} slug="terms" />} />
        <Route path="/privacy" element={<PlaceholderPage navigate={navigate} slug="privacy" />} />
        <Route path="*" element={<HomePage navigate={navigate} />} />
      </Routes>
      <FloatingActions />
    </>
  );
}

/* ─── APP ─────────────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <BrowserRouter>
      <InnerApp />
    </BrowserRouter>
  );
}
