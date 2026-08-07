/**
 * src/data/techCatalog.js
 *
 * Single source of truth for the training catalog — used by both the
 * mega-menu (TrainingSubNav) and the full catalog page (FullCatalogPage).
 * Previously duplicated as TECH_CATALOG and CATALOG in App.jsx with two
 * different shapes; merged here after confirming byte-identical topic
 * lists across all 22 categories.
 */

export const TECH_CATALOG = [
  {
    id: "artificial-intelligence-and-generative-ai",
    name: "Artificial Intelligence & Generative AI",
    isNew: false,
    items: ["Generative AI","Agentic AI","Machine Learning","Deep Learning","Prompt Engineering","Large Language Models (LLMs)","AI Agents","Retrieval Augmented Generation (RAG)","AI Automation","AI in SDLC","AI for Testing","AI Security","Responsible AI","AI Governance","Computer Vision","Natural Language Processing (NLP)","MLOps","AI for Business Users","Microsoft Copilot","GitHub Copilot","Google Gemini","Azure AI","OpenAI APIs","LangChain","LangGraph","Vector Databases"],
  },
  {
    id: "cloud-computing",
    name: "Cloud Computing",
    isNew: false,
    items: ["Amazon Web Services (AWS)","Microsoft Azure","Google Cloud Platform (GCP)","Oracle Cloud Infrastructure (OCI)","IBM Cloud","Alibaba Cloud","Hybrid Cloud","Multi Cloud","Cloud Security","Cloud Migration","Cloud Architecture","Containers","Serverless Computing","Cloud Networking","Cloud Storage"],
  },
  {
    id: "cyber-security",
    name: "Cyber Security",
    isNew: false,
    items: ["Ethical Hacking","Penetration Testing","SOC Analyst","SIEM","Incident Response","Threat Hunting","Vulnerability Assessment","Digital Forensics","Identity & Access Management (IAM)","Zero Trust","Network Security","Cloud Security","Endpoint Security","Application Security","Secure Coding","Governance Risk & Compliance (GRC)","ISO 27001","PCI DSS","CEH","CISSP","CompTIA Security+","EC-Council"],
  },
  {
    id: "data-engineering",
    name: "Data Engineering",
    isNew: false,
    items: ["Apache Spark","Hadoop","Kafka","Databricks","Snowflake","Data Warehouse","Data Lake","Data Lakehouse","ETL","ELT","Data Integration","Data Modeling","Data Pipelines","Airflow","dbt","Data Fabric","Data Mesh","Azure Data Factory","AWS Glue","BigQuery"],
  },
  {
    id: "data-science-and-analytics",
    name: "Data Science & Analytics",
    isNew: false,
    items: ["Python for Data Science","R Programming","Statistics","Predictive Analytics","Data Visualization","Power BI","Tableau","Qlik Sense","Excel Analytics","SQL Analytics","Machine Learning","Deep Learning","Time Series Forecasting","Business Analytics","Data Mining"],
  },
  {
    id: "devops",
    name: "DevOps",
    isNew: false,
    items: ["CI/CD","Jenkins","Git","GitHub Actions","GitLab CI","Azure DevOps","Docker","Kubernetes","Helm","Terraform","Ansible","Puppet","Chef","ArgoCD","OpenShift","Infrastructure as Code (IaC)","DevSecOps","Monitoring & Logging","Prometheus","Grafana"],
  },
  {
    id: "software-development",
    name: "Software Development",
    isNew: false,
    items: ["Java",".NET","Python","C#","C++","JavaScript","TypeScript","Node.js","React","Angular","Vue.js","Spring Boot","ASP.NET Core","Microservices","REST APIs","GraphQL","Full Stack Development","Mobile App Development","Flutter","React Native"],
  },
  {
    id: "software-testing-and-qa",
    name: "Software Testing & QA",
    isNew: false,
    items: ["Manual Testing","Automation Testing","Selenium","Playwright","Cypress","Appium","TestNG","JUnit","Cucumber","BDD","API Testing","Postman","Rest Assured","Performance Testing","JMeter","LoadRunner","Security Testing","Mobile Testing","Test Management"],
  },
  {
    id: "microsoft-technologies",
    name: "Microsoft Technologies",
    isNew: false,
    items: ["Windows Server","Active Directory","Microsoft Entra ID","Microsoft Intune","Microsoft 365","Exchange Online","SharePoint","Teams Administration","Power Platform","Power Apps","Power Automate","Power BI","Azure Administration","Azure Security","AVD","SCCM","Microsoft Defender"],
  },
  {
    id: "vmware-and-virtualization",
    name: "VMware & Virtualization",
    isNew: false,
    items: ["VMware vSphere","ESXi","vCenter","vSAN","NSX","VMware Aria","Horizon VDI","VMware Cloud Foundation","Hyper-V","Citrix Virtual Apps & Desktops","Virtual Desktop Infrastructure (VDI)","Disaster Recovery"],
  },
  {
    id: "networking",
    name: "Networking",
    isNew: false,
    items: ["Cisco CCNA","CCNP","CCIE","Juniper","Palo Alto","Fortinet","SD-WAN","Routing & Switching","Wireless Networking","Network Automation","DNS","DHCP","TCP/IP","VPN","Firewalls","Load Balancers"],
  },
  {
    id: "linux-and-open-source",
    name: "Linux & Open Source",
    isNew: false,
    items: ["Linux Administration","Red Hat Enterprise Linux (RHEL)","RHCSA","RHCE","Ubuntu","SUSE Linux","Shell Scripting","Bash","Linux Security","OpenShift","Apache","Nginx","Ansible","Open Source Tools"],
  },
  {
    id: "database-technologies",
    name: "Database Technologies",
    isNew: false,
    items: ["Oracle Database","SQL Server","MySQL","PostgreSQL","MongoDB","Cassandra","Redis","MariaDB","DynamoDB","Cosmos DB","NoSQL","PL/SQL","Database Administration","Performance Tuning","Backup & Recovery"],
  },
  {
    id: "erp-and-sap",
    name: "ERP & SAP",
    isNew: false,
    items: ["SAP S/4HANA","SAP BTP","SAP ABAP","SAP Fiori","SAP Basis","SAP MM","SAP SD","SAP FICO","SAP PP","SAP HCM","SAP SuccessFactors","SAP Ariba","SAP Analytics Cloud","Oracle ERP","Oracle Fusion"],
  },
  {
    id: "salesforce-and-crm",
    name: "Salesforce & CRM",
    isNew: false,
    items: ["Salesforce Administration","Salesforce Development","Apex","Lightning Web Components (LWC)","Salesforce Integration","Sales Cloud","Service Cloud","Marketing Cloud","Experience Cloud","MuleSoft","CRM Fundamentals","Dynamics 365 CRM"],
  },
  {
    id: "service-management-itsm",
    name: "Service Management (ITSM)",
    isNew: false,
    items: ["ServiceNow Administration","ServiceNow Development","ITIL Foundation","ITSM Processes","Incident Management","Change Management","Problem Management","CMDB","Asset Management","Discovery","HRSD","CSM","Jira Service Management","BMC Remedy"],
  },
  {
    id: "project-management-and-agile",
    name: "Project Management & Agile",
    isNew: false,
    items: ["PMP","PRINCE2","Agile Fundamentals","Scrum Master","Product Owner","SAFe","Kanban","Lean","Jira","Confluence","Risk Management","Program Management","Portfolio Management","Change Management"],
  },
  {
    id: "business-intelligence",
    name: "Business Intelligence",
    isNew: false,
    items: ["Power BI","Tableau","Qlik Sense","SAP BusinessObjects","SSRS","SSIS","SSAS","Microsoft Fabric","Data Visualization","Dashboard Design","DAX","Power Query","Excel BI"],
  },
  {
    id: "low-code-no-code",
    name: "Low Code / No Code",
    isNew: false,
    items: ["Microsoft Power Apps","Power Automate","Power Pages","Mendix","OutSystems","Appian","ServiceNow App Engine","Salesforce Flow","Zoho Creator","Bubble","Retool","UiPath Apps"],
  },
  {
    id: "emerging-technologies",
    name: "Emerging Technologies",
    isNew: false,
    items: ["Blockchain","Web3","Internet of Things (IoT)","Edge Computing","Digital Twin","Quantum Computing","Post Quantum Cryptography","Augmented Reality (AR)","Virtual Reality (VR)","Mixed Reality (MR)","Robotics Process Automation (RPA)","Industry 4.0","5G","Green IT","Sustainable Computing"],
  },
  {
    id: "soft-skill",
    name: "Soft Skill",
    isNew: false,
    items: ["Communication Skills","Leadership & Management","Teamwork & Collaboration","Influencing","Personal Skills","Professional Skills","Creativity","Interpersonal Skills"],
  },
  {
    id: "niche",
    name: "Niche",
    isNew: false,
    items: ["APIGEE","Sales Force PSA Certinia","Blue Yonder","Ranorex","Revit","informatica-IICS","Saas Informatica MDM","Okta","DLMS","IBM Sterling","Icefaces","Kapow","Dynatrace","Snaplogic","Panzure","Axiom","Kotlin","US GAAP","Semarchy MDM"],
  },
];

export const topicCount = (cat) => cat.items.length;
