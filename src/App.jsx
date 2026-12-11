
import { useState, useEffect, useRef, useCallback, useMemo, useId } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { GraduationCap, Presentation, CloudSync, ClipboardCheck, TaskList, GitBranch } from "iconoir-react";
import "./styles/index.css";
import FloatingActions from "./components/FloatingActions";
import { routes, routePatterns } from "./config/routes";
import { asset } from "./config/env";
import CategoryPage from "./features/gifting/pages/CategoryPage";
import ProductDetailPage from "./features/gifting/pages/ProductDetailPage";
import BrandingMethodsPage from "./features/gifting/pages/BrandingMethodsPage";
import { GiftNav } from "./features/gifting/components/GiftNav";
import { GiftFooter } from "./features/gifting/components/GiftFooter";
import { getCourse, listCourses, routeSlugFor, REMOVED_COURSE_SLUGS } from "./data/courses";
import { TECH_CATALOG, topicCount } from "./data/techCatalog";
import GiftImage from "./features/gifting/GiftImage";
import { categoryImageCandidates } from "./features/gifting/giftImages";
import { useLeadForm } from "./hooks/useLeadForm";
import FormStatus from "./components/ui/FormStatus";
import Testimonials from "./components/Testimonials";
import { SiteFooter } from "./components/SiteFooter";
import { TRAINING_FOOTER } from "./config/footer";
import {
  CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, CONTACT_EMAIL, GIFTING_PHONE,
  TRAINING_PHONE, CONTACT_EMAIL_GIFTING_CORPORATE, CONTACT_EMAIL_GENERAL,
  CONTACT_EMAIL_SUPPORT, COMPANY_ADDRESS, COMPANY_ADDRESS_MAPS_URL,
} from "./config/contact";
import ContactForm from "./components/ContactForm";
import { HeroBackground } from "./components/HeroBackground";
import { site } from "./config/site";
import { JsonLd } from "./components/JsonLd";
import Breadcrumb from "./components/ui/Breadcrumb";
import { CalendarIcon } from "./components/ui/icons";
import { BLOG_SECTIONS, getBlogSection } from "./config/blog";
import { usePostBySlug } from "./hooks/usePosts";
import { getPosts } from "./lib/posts";
import CategorySection from "./components/blog/CategorySection";
import PostCard from "./components/blog/PostCard";
import NewsletterCta from "./components/blog/NewsletterCta";
import { LinkedInIcon as BlogLinkedInIcon, LinkIcon, ClockIcon as BlogClockIcon, WhatsAppIcon } from "./components/ui/icons";
import { useDocumentMeta } from "./hooks/useDocumentMeta";
import { FaqAccordion } from "./components/FaqAccordion";
import { LegalLayout } from "./components/LegalLayout";
import { COMPANY_SECTIONS } from "./data/company";
import { faqTraining } from "./data/faqTraining";
import { faqGifting } from "./data/faqGifting";

const SITE_ORIGIN = "https://www.protechsavvy.com";

/** "3 Days" / "1 Day" -> "P3D" / "P1D" (ISO 8601, what schema.org Course
 *  duration expects). courses.json only ever uses this "N Day(s)" shape
 *  (checked all 251 records), so a full duration parser isn't needed. */
const isoDuration = (duration) => {
  const n = parseInt(duration, 10);
  return Number.isFinite(n) ? `P${n}D` : undefined;
};

const breadcrumbJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(({ name, path }, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE_ORIGIN}${path}`,
  })),
});

/* ─── SVG ICONS (reusable) ────────────────────────────────────────────────── */
const Ic = ({ d, size = 16, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {d}
  </svg>
);
const IcPhone = ({ s = 14 }) => <Ic size={s} d={<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3-8.6A2 2 0 014.2 2h3a2 2 0 012 1.7c.1 1 .4 2 .7 2.8a2 2 0 01-.4 2.1L7 11.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.8.3 1.7.6 2.8.7A2 2 0 0122 16.9z"/>} />;
const IcGlobe = ({ s = 14 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/></>} />;
const IcChevD = ({ s = 14, className = "", ...rest }) => <Ic size={s} className={className} {...rest} d={<path d="M6 9l6 6 6-6"/>} />;
const IcChevR = ({ s = 14 }) => <Ic size={s} d={<path d="M9 18l6-6-6-6"/>} />;
const IcArrow = ({ s = 16 }) => <Ic size={s} d={<path d="M5 12h14M12 5l7 7-7 7"/>} />;
const IcX = ({ s = 18 }) => <Ic size={s} d={<path d="M18 6L6 18M6 6l12 12"/>} />;
const IcCheck = ({ s = 20 }) => <Ic size={s} d={<path d="M20 6L9 17l-5-5"/>} />;
const IcCloud = ({ s = 22 }) => <Ic size={s} d={<path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z"/>} />;
const IcClip = ({ s = 22 }) => <Ic size={s} d={<><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2h-2"/><path d="M9 12h6M9 16h4"/></>} />;
const IcAward = ({ s = 22 }) => <Ic size={s} d={<><circle cx="12" cy="9" r="6"/><path d="M8.56 14.44L7 22l5-2.5L17 22l-1.56-7.56"/></>} />;
const IcTarget = ({ s = 22 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1" fill="white" stroke="none"/></>} />;
const IcLock = ({ s = 16 }) => <Ic size={s} d={<><rect x="5" y="11" width="14" height="11" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></>} />;
const IcTrend = ({ s = 14 }) => <Ic size={s} d={<><path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></>} />;
const IcFlask = ({ s = 18 }) => <Ic size={s} d={<><path d="M9 3h6M7 3l-1.5 9h13L17 3"/><path d="M5.5 12l-1.5 7a1 1 0 001 1h14a1 1 0 001-1l-1.5-7"/></>} />;
const IcMon = ({ s = 18 }) => <Ic size={s} d={<><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></>} />;
const IcZap = ({ s = 16 }) => <Ic size={s} d={<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>} />;
const IcEdit = ({ s = 20 }) => <Ic size={s} d={<><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>} />;
const IcHeart = ({ s = 20 }) => <Ic size={s} d={<><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></>} />;
const IcCalendar = ({ s = 14 }) => <Ic size={s} d={<><rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></>} />;
const IcUserSmall = ({ s = 14 }) => <Ic size={s} d={<><circle cx="12" cy="8" r="4"/><path d="M4 21v-1.5c0-3 3.6-5 8-5s8 2 8 5V21"/></>} />;

/* ─── TRAINING SUB-NAV + SKILLSTREAM STYLES ──────────────────────────────── */

/* ─── ABOUT NAV DROPDOWN ──────────────────────────────────────────────────── */
/* Page name -> URL, for navigate() and for the real hrefs on nav links
   (so "open in new tab", hover previews and crawlers all see the route). */
const PAGE_PATHS = { home: "/", gifting: "/gifting", careers: "/careers", training: "/training", catalog: "/catalog", skillstream: "/skillstream", testimonials: "/testimonials", "printing-methods": "/printing-methods", terms: "/terms", privacy: "/privacy", contact: routes.contact(), blog: "/blog", company: "/company", "faq-training": "/faq/training", "faq-gifting": "/faq/gifting" };

/* Plain left-clicks navigate in-app; modified clicks (new tab/window) fall
   through to the browser and use the href. */
const spaClick = (fn) => (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  fn();
};

/* Lead forms submit through a real <form>, so the browser's own constraint
   validation (required, type="email") flags and focuses the first bad field
   and Enter submits. */
const onFormSubmit = (fn) => (e) => {
  e.preventDefault();
  fn();
};

const ABOUT_NAV_ITEMS = [
  { label: "Company", go: "company" },
  { label: "Testimonials", go: "testimonials" },
  { label: "Contact Us", go: "contact" },
  { label: "Careers", go: "careers" },
  { label: "Blog", go: "blog" },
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
        onClick={e => {
          // Hover already opened it, so a pointer click (detail > 0) must not
          // toggle it shut again. Keyboard activation (detail 0) toggles.
          if (e.detail > 0) setOpen(true);
          else setOpen(o => !o);
        }}
      >
        About <IcChevD s={14} className="chev" />
      </button>
      {open && (
        <div className="nav-drop-menu">
          {ABOUT_NAV_ITEMS.map(({ label, go }) => (
            <a
              key={label}
              href={PAGE_PATHS[go]}
              className="nav-drop-link"
              onClick={spaClick(() => {
                setOpen(false);
                onNavigate?.(go);
              })}
            >
              {label}
            </a>
          ))}
        </div>
      )}
    </li>
  );
};

/* ─── MOBILE NAV ──────────────────────────────────────────────────────────── */
const IcMenu = ({ s = 22 }) => <Ic size={s} d={<path d="M4 7h16M4 12h16M4 17h16" />} />;

const MOBILE_NAV_ID = "mobile-nav-panel";

const MobileNav = ({ onNavigate, scrollToForm }) => {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();
  const lastPathname = useRef(pathname);

  const close = useCallback(() => setOpen(false), []);

  const go = (target) => {
    close();
    onNavigate(target);
  };

  // Close on route change (covers navigation triggered from outside the
  // panel too, e.g. browser back/forward) rather than only on link click.
  // Guarded on both "the route actually changed" and "the panel is open"
  // so this doesn't call setState on mount or on every unrelated render.
  useEffect(() => {
    if (lastPathname.current !== pathname) {
      lastPathname.current = pathname;
      if (open) close();
    }
  }, [pathname, open, close]);

  // Lock body scroll while open so the panel doesn't scroll-jump the page
  // behind it, and restore whatever the prior value was on close/unmount.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prevOverflow; };
  }, [open]);

  // Escape to close, plus a focus trap while open: Tab/Shift+Tab cycle
  // within the panel instead of escaping to the page behind it.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusable = () =>
      panel
        ? [...panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        : [];

    focusable()[0]?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        close();
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  return (
    <>
      <button
        ref={toggleRef}
        className="nav-burger"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls={MOBILE_NAV_ID}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <IcX s={22} /> : <IcMenu s={22} />}
      </button>
      {open && (
        <>
          <div className="nav-mobile-overlay" onClick={close} />
          <div id={MOBILE_NAV_ID} className="nav-mobile-panel" ref={panelRef} role="dialog" aria-modal="true" aria-label="Site navigation">
            <ul className="nav-mobile-links">
              <li><a href={PAGE_PATHS.home} onClick={spaClick(() => go("home"))}>Home</a></li>
              <li><a href={PAGE_PATHS.training} onClick={spaClick(() => go("training"))}>Training</a></li>
              <li><a href={PAGE_PATHS.gifting} onClick={spaClick(() => go("gifting"))}>Gifting</a></li>
              {ABOUT_NAV_ITEMS.map(({ label, go: target }) => (
                <li key={label}><a href={PAGE_PATHS[target]} onClick={spaClick(() => go(target))}>{label}</a></li>
              ))}
            </ul>
            <button
              className="nav-cta nav-mobile-cta"
              onClick={() => { close(); scrollToForm(); }}
            >
              Request a Proposal
            </button>
          </div>
        </>
      )}
    </>
  );
};

/* ─── NAV ─────────────────────────────────────────────────────────────────── */
const Nav = ({ onNavigate, scrollToForm }) => {
  return (
    <nav className="main-nav">
      <a className="nav-logo" href={PAGE_PATHS.home} onClick={spaClick(() => onNavigate("home"))} aria-label="ProTechSavvy home">
        <img src={asset("logo.svg")} alt="" className="nav-logo-img" />
      </a>
      <ul className="nav-links">
        <li><a href={PAGE_PATHS.home} onClick={spaClick(() => onNavigate("home"))}>Home</a></li>
        <li><a href={PAGE_PATHS.training} onClick={spaClick(() => onNavigate("training"))}>Training</a></li>
        <li><a href={PAGE_PATHS.gifting} onClick={spaClick(() => onNavigate("gifting"))}>Gifting</a></li>
        <AboutNavDropdown onNavigate={onNavigate} />
      </ul>
      <button className="nav-cta" onClick={scrollToForm}>Request a Proposal</button>
      <MobileNav onNavigate={onNavigate} scrollToForm={scrollToForm} />
    </nav>
  );
};

/* ─── HERO ────────────────────────────────────────────────────────────────── */
const Hero = ({ scrollToForm }) => (
  <section className="hero">
    <HeroBackground variant="training" />
    <div style={{ position: "relative", zIndex: 1 }}>
      <div className="hero-badge">
        <span className="hero-badge-dot" />
        <span>B2B Corporate Training Specialists</span>
      </div>
      <h1 className="hero-title">Building <em>Future-Ready</em><br />Teams for Global<br />Organisations</h1>
      <p className="hero-sub">ProTechSavvy delivers customised induction programs, project-based training, and new-age technology learning.</p>
      <div className="hero-btns">
        <button className="btn-primary" onClick={scrollToForm}>Request a Training Proposal <IcArrow s={15} /></button>
        <button className="btn-outline-w" onClick={() => document.getElementById("tr-skillstream")?.scrollIntoView({ behavior: "smooth" })}>Explore Programs</button>
      </div>
    </div>
  </section>
);

/* ─── STATS BAR ───────────────────────────────────────────────────────────── */
const StatsBar = () => (
  <div className="stats-bar">
    {[["50", "+", "Corporate Clients"], ["5", "K+", "Professionals Trained"], ["8", "hr", "Turnaround Time"]].map(([n, s, l]) => (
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
        <div className="sec-tag">Why ProTechSavvy</div>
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
  const uid = useId();
  const fid = (k) => `${uid}-${k}`;
  const { submit, isSubmitting, isSuccess, isError, error } = useLeadForm("training");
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
                <p className="fi-eyebrow">Why ProTechSavvy</p>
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
                <form onSubmit={onFormSubmit(handleSubmit)}>
                  {isError && <FormStatus type="error">{error?.message}</FormStatus>}
                  <div className="form-group"><label htmlFor={fid("name")}>Name <span className="req">*</span></label><input id={fid("name")} type="text" autoComplete="name" placeholder="Full Name" required value={fields.name} onChange={set("name")} /></div>
                  <div className="form-group"><label htmlFor={fid("email")}>Business Email <span className="req">*</span></label><input id={fid("email")} type="email" autoComplete="email" placeholder="Business Email" required value={fields.email} onChange={set("email")} /></div>
                  <div className="form-group"><label htmlFor={fid("company")}>Organisation <span className="req">*</span></label><input id={fid("company")} type="text" autoComplete="organization" placeholder="Organisation Name" required value={fields.company} onChange={set("company")} /></div>
                  <div className="form-group"><label htmlFor={fid("region")}>Region</label><input id={fid("region")} type="text" autoComplete="address-level2" placeholder="e.g. Your city or country" value={fields.region} onChange={set("region")} /></div>
                  <div className="form-group">
                    <label htmlFor={fid("interests")}>Training Areas of Interest</label>
                    <textarea id={fid("interests")} placeholder="e.g. Induction Training, Project-Based Training, New-Age Technology, AWS Training, Custom / Bespoke..." value={fields.interests} onChange={set("interests")} />
                  </div>
                  <button type="submit" className="form-submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit Training Request"}</button>
                  <p className="form-note"><IcLock s={13} /> We respect your privacy. Never shared with third parties.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ─── FOOTER ──────────────────────────────────────────────────────────────── */
const Footer = ({ onNavigate, config = TRAINING_FOOTER }) => (
  <SiteFooter navigate={onNavigate} config={config} />
);

const HOME_FOOTER = {
  ...TRAINING_FOOTER,
  email: "info@protechsavvy.com",
  quickLinks: [
    { label: "Training Catalog", go: "catalog" },
    { label: "Gifting", go: "gifting" },
    { label: "Company", go: "company" },
    { label: "Testimonials", go: "testimonials" },
    { label: "Careers", go: "careers" },
    { label: "Contact Us", go: "contact" },
    { label: "Blog", go: "blog" },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
   HOME PAGE V2 — structure modeled on 4syz.com, rebuilt in the navy/gold/blue
   design system (Cormorant Garamond · DM Sans).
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
    <HeroBackground variant="home" />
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
        <span className="hv-trust-item"><b>50+</b> Corporate Clients</span>
        <span className="hv-trust-sep" />
        <span className="hv-trust-item"><b>5k+</b> Professionals Trained</span>
      </div>
    </div>

    <div className="hv-rail">
      <div className="hv-rail-lbl"><span>ProTechSavvy Platform</span><em>End-to-End</em></div>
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
        <p className="sec-sub">ProTechSavvy unifies enterprise learning and corporate gifting under one leadership — every engagement handled to the same premium standard, with zero accountability gaps.</p>
      </div>
      <div className="hv-brand-grid">
        <div className="hv-bcard parent">
          <div className="hv-bcard-tag">✦ One Partner · Multiple Solutions</div>
          <h3>ProTechSavvy</h3>
          <div className="hv-bcard-sub">Unified Learning &amp; Gifting</div>
          <p>The brand that orchestrates it all. Professional, reliable and outcome-driven — one contract, one SLA, one team answerable for everything.</p>
          <span className="hv-bcard-mono">PS</span>
        </div>
        <div className="hv-bcard train">
          <h3>Training</h3>
          <div className="hv-bcard-sub">Programs · Workshops</div>
          <p>Customised induction, project-based and new-age technology programs, delivered by expert industry practitioners.</p>
          <span className="hv-bcard-mono">T</span>
        </div>
        <div className="hv-bcard gift">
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
      { t: "Direct-from-Manufacturer", d: "Bulk pricing backed by direct brand tie-ups" },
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
  { num: "50+", lbl: "Corporate Clients" },
  { num: "5k+", lbl: "Professionals Trained" },
  { num: "8hr", lbl: "Proposal Turnaround" },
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
        <div className="sec-tag">Why ProTechSavvy</div>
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
        <p>"ProTechSavvy took our L&D calendar from scattered vendors to one accountable partner. Programs land on time, and our teams actually rate the trainers."</p>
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

const GiftingSpotlight = ({ navigate }) => (
  <section className="hv-gift">
    <div className="sec-wrap">
      <div className="hv-gift-grid">
        <div>
          <div className="sec-tag">ProTechSavvy Gifting</div>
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
            <button className="hv-gift-btn ghost" onClick={() => navigate("gifting", { anchor: "gift-bulk" })}>Request Bulk Quote</button>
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
            <div className="hv-step-num" aria-hidden="true">{s.n}</div>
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
      <GiftingSpotlight navigate={navigate} />
      <HowItWorks />
      <Testimonials limit={6} />
      <ProposalForm formRef={formRef} />
      <Footer onNavigate={navigate} config={HOME_FOOTER} />
    </>
  );
};

/* ─── COURSE DETAIL PAGE ──────────────────────────────────────────────────── */
const EnquiryCard = ({ courseName }) => {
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
        <form onSubmit={onFormSubmit(handleSubmit)}>
          {isError && <FormStatus type="error">{error?.message}</FormStatus>}
          <div className="enq-field"><input type="text" aria-label="Full name" autoComplete="name" placeholder="Full Name *" required value={fields.name} onChange={set("name")} /></div>
          <div className="enq-field"><input type="email" aria-label="Business email" autoComplete="email" placeholder="Business Email *" required value={fields.email} onChange={set("email")} /></div>
          <div className="enq-field"><input type="text" aria-label="Organisation" autoComplete="organization" placeholder="Organisation *" required value={fields.company} onChange={set("company")} /></div>
          <div className="enq-field"><input type="text" aria-label="Region" autoComplete="address-level2" placeholder="Region" value={fields.region} onChange={set("region")} /></div>
          <div className="enq-field"><select aria-label="Preferred delivery mode" value={fields.mode} onChange={set("mode")}><option value="">Preferred Mode</option>{["Virtual ILT", "Classroom (In-Person)", "Blended"].map(o => <option key={o}>{o}</option>)}</select></div>
          <button type="submit" className="enq-submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Enquire Now"}</button>
          <p className="enq-note"><IcLock s={12} /> Response within 24 hours</p>
        </form>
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
   These describe how ProTechSavvy delivers, so reuse is honest.             */
const CD_VALUE_CARDS = [
  ["Hands-on Labs", "Guided exercises in a live environment reinforce every concept covered."],
  ["Expert Instructors", "Delivered by practitioners working in the field, not career trainers."],
  ["Corporate Delivery", "Private batches scheduled around your team's availability."],
  ["Flexible Formats", "Virtual instructor-led, classroom, or on-site at your premises."],
  ["Group Pricing", "Discounted rates and dedicated batches for teams of five or more."],
  ["Completion Certificate", "Every participant receives a certificate on finishing the course."],
];

const CdCurriculum = ({ modules }) => {
  const [open, setOpen] = useState(0);
  if (!modules?.length) return null;

  return (
    <div style={{ border: "1px solid rgba(var(--midnight-rgb),.12)", borderRadius: 8, overflow: "hidden" }}>
      {modules.map((m, i) => {
        const isOpen = open === i;
        return (
          <div key={m.module + i} style={{ borderTop: i ? "1px solid rgba(var(--midnight-rgb),.10)" : "none" }}>
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 14,
                padding: "16px 18px", background: isOpen ? "var(--ivory)" : "transparent",
                border: "none", cursor: "pointer", textAlign: "left", font: "inherit",
              }}
            >
              <span style={{
                fontFamily: "var(--font-body)", fontSize: 11, letterSpacing: ".06em",
                color: "var(--gold3)", flexShrink: 0, minWidth: 62, textTransform: "uppercase",
              }}>
                {m.module}
              </span>
              <span style={{ flex: 1, color: "var(--navy)", fontWeight: 500, fontSize: 15 }}>
                {m.title}
              </span>
              <span style={{
                fontFamily: "var(--font-body)", fontSize: 11,
                color: "var(--muted)", flexShrink: 0,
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
                    fontSize: 14, color: "rgba(var(--midnight-rgb),.78)", lineHeight: 1.5,
                  }}>
                    <span style={{ color: "var(--gold)", flexShrink: 0 }}>—</span>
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

/* Shared chrome for CourseDetailPage, used by both the found and not-found
   states. Hoisted to module scope — declaring it inside CourseDetailPage's
   render body gave it a new identity every render, so React remounted the
   whole subtree (including EnquiryCard) on every parent re-render. */
const Chrome = ({ children, crumbDomain, crumbName, onBack, navigate, scrollToEnq }) => (
  <>
    <nav className="cd-nav">
      <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={onBack}>
        <img src={asset("logo.svg")} alt="ProTechSavvy" className="nav-logo-img" />
      </button>
      <div className="cd-nav-right">
        <button className="cd-back" onClick={() => navigate?.("catalog")} aria-label="All Programs">
          <IcChevD s={16} style={{ transform: "rotate(90deg)" }} /> <span>All Programs</span>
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
    <SiteFooter navigate={navigate} config={TRAINING_FOOTER} />
  </>
);

const CourseDetailPage = ({ onBack, navigate }) => {
  const { slug } = useParams();
  const enqRef = useRef(null);
  const scrollToEnq = () => enqRef.current?.scrollIntoView({ behavior: "smooth" });

  const course = getCourse(slug);
  useDocumentMeta({
    title: course ? `${course.meta_title || course.name} — ProTechSavvy` : "Course Not Found — ProTechSavvy",
    description: course?.meta_description,
  });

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

  /* ---- Not found -------------------------------------------------------
     The catalog lists ~353 topics but only the parsed courses have content.
     A blank page reads as broken; this reads as "not published yet".      */
  if (!course) {
    const pretty = (slug || "")
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    return (
      <Chrome crumbName={pretty || "Course"} onBack={onBack} navigate={navigate} scrollToEnq={scrollToEnq}>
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
            <div ref={enqRef}><EnquiryCard courseName={pretty || slug} /></div>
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

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.hero_summary || course.name,
    provider: {
      "@type": "Organization",
      name: site.name,
      sameAs: SITE_ORIGIN,
    },
    ...(isoDuration(course.duration) && {
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: course.delivery_mode || undefined,
        courseWorkload: isoDuration(course.duration),
      },
    }),
  };

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Training Catalog", path: "/catalog" },
    { name: course.name, path: `/course/${course.slug}` },
  ]);

  return (
    <Chrome crumbDomain={domainRoot} crumbName={course.name} onBack={onBack} navigate={navigate} scrollToEnq={scrollToEnq}>
      <JsonLd data={courseJsonLd} />
      <JsonLd data={breadcrumbs} />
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
          <div ref={enqRef}><EnquiryCard courseName={course.name} /></div>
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
   GIFTING — CorporateGyft-style marketplace, ProTechSavvy theme
   ════════════════════════════════════════════════════════════════════════════ */

/* ─── GIFT ICONS (new) ─── */
const IcImageSlot = ({ s = 24 }) => <Ic size={s} d={<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></>} />;
const IcSearch = ({ s = 18 }) => <Ic size={s} d={<><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>} />;
const IcTruck = ({ s = 20 }) => <Ic size={s} d={<><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></>} />;

/* gift-box hero illustration */
const GiftHeroArt = () => (
  <svg viewBox="0 0 300 280" fill="none" xmlns="http://www.w3.org/2000/svg">
    {[[40, 70], [250, 40], [220, 200], [60, 220], [150, 30]].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} fill={i % 2 ? "var(--violet-200)" : "var(--gold2)"} opacity=".8" />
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
      <rect x="-7" y="0" width="14" height="66" fill="rgba(var(--midnight-rgb),.18)" />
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
    <HeroBackground variant="gifting" />
    <div className="gh-inner">
      <div>
        <div className="gh-badge"><span className="gh-badge-dot" /><span>Corporate Gifting Specialists</span></div>
        <h1 className="gh-title">Corporate Gifting<br />Company</h1>
        <div className="gh-pill">Delivering Globally</div>
        <div className="gh-trust">Trusted by over <strong>50+</strong> Enterprises</div>
        <div className="gh-actions">
          <button className="gh-cta" onClick={talkToSales}>Connect With Us <IcArrow s={15} /></button>
          <a className="gh-tel" href={GIFTING_PHONE.india.href}><IcPhone s={16} /> {GIFTING_PHONE.india.display}</a>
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

const PopularCats = ({ onPick }) => (
  <section className="pcat" id="gift-categories">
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
              <form onSubmit={onFormSubmit(handleSubmit)}>
                {isError && <FormStatus type="error">{error?.message}</FormStatus>}
                <div className="bulk-row">
                  <div className="bulk-field"><input aria-label="Name" autoComplete="name" placeholder="Name *" required value={fields.name} onChange={set("name")} /></div>
                  <div className="bulk-field"><input aria-label="Company" autoComplete="organization" placeholder="Company *" required value={fields.company} onChange={set("company")} /></div>
                </div>
                <div className="bulk-row">
                  <div className="bulk-field"><input type="tel" aria-label="Phone" autoComplete="tel" placeholder="Phone *" required value={fields.phone} onChange={set("phone")} /></div>
                  <div className="bulk-field"><input type="email" aria-label="Email" autoComplete="email" placeholder="Email *" required value={fields.email} onChange={set("email")} /></div>
                </div>
                <div className="bulk-row">
                  <div className="bulk-field"><input aria-label="Delivery city" autoComplete="address-level2" placeholder="Delivery City" value={fields.city} onChange={set("city")} /></div>
                </div>
                <div className="bulk-field"><textarea aria-label="Message" placeholder="Message — products, branding, occasion, deadline..." value={fields.message} onChange={set("message")} /></div>
                <button type="submit" className="bulk-submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit"}</button>
                <p className="bulk-legal">By submitting this form, you confirm that you've read ProTechSavvy's <a href={PAGE_PATHS.privacy}>Privacy Policy</a> and accept its <a href={PAGE_PATHS.terms}>Terms &amp; Conditions</a>.</p>
              </form>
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
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(var(--midnight-rgb),.6)", backdropFilter: "blur(4px)", zIndex: 300 }} />
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 301, background: "#fff", borderRadius: 20, width: "min(540px,92vw)", overflow: "hidden", boxShadow: "0 24px 80px rgba(0,0,0,.3)" }}>
        <div style={{ height: 132, position: "relative", overflow: "hidden", background: "linear-gradient(135deg,var(--navy),var(--navy2))" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px" }}>
            <div>
              <div style={{ fontFamily: "var(--font-body)", fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--gold2)", marginBottom: 6 }}>Enquire About</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 30, fontWeight: "var(--display-weight)", letterSpacing: "var(--display-tracking)", color: "#fff" }}>{cat.name}</div>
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
            <form onSubmit={onFormSubmit(handleSubmit)}>
              {isError && <FormStatus type="error">{error?.message}</FormStatus>}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "var(--font-body)", outline: "none" }} aria-label="Full name" autoComplete="name" placeholder="Full Name *" required value={fields.name} onChange={set("name")} />
                <input type="email" style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "var(--font-body)", outline: "none" }} aria-label="Business email" autoComplete="email" placeholder="Business Email *" required value={fields.email} onChange={set("email")} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "var(--font-body)", outline: "none" }} aria-label="Organisation" autoComplete="organization" placeholder="Organisation *" required value={fields.company} onChange={set("company")} />
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "var(--font-body)", outline: "none" }} aria-label="Approximate quantity" inputMode="numeric" placeholder="Approximate Quantity" value={fields.quantity} onChange={set("quantity")} />
              </div>
              <textarea style={{ width: "100%", padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "var(--font-body)", outline: "none", resize: "vertical", minHeight: 70, marginBottom: 14 }} aria-label="Requirements" placeholder="Any specific requirements, branding details, deadline, or delivery region..." value={fields.details} onChange={set("details")} />
              <button type="submit" disabled={isSubmitting} style={{ width: "100%", background: "linear-gradient(135deg,var(--blue),var(--blue2))", color: "#fff", border: "none", borderRadius: 10, padding: 13, fontSize: 15, fontWeight: 600, fontFamily: "var(--font-body)", cursor: "pointer", boxShadow: "0 4px 18px rgba(var(--violet-rgb),.25)" }}>{isSubmitting ? "Submitting…" : "Send Enquiry"}</button>
              <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}><IcLock s={12} /> Response within 24 hours · Fully confidential</p>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

/* ─── GIFTING PAGE ─── */
const GiftingPage = ({ navigate }) => {
  const [modalCat, setModalCat] = useState(null);
  const bulkRef = useRef(null);
  const talkToSales = () => bulkRef.current?.scrollIntoView({ behavior: "smooth" });
  useDocumentMeta({
    title: "Corporate Gifting — Custom-Branded Bulk Gifts — ProTechSavvy",
    description: "Bulk corporate gifting with custom branding, sourced and delivered by ProTechSavvy — one team, one point of contact from design to doorstep.",
    canonical: `${SITE_ORIGIN}${routes.gifting()}`,
  });

  return (
    <>
      <GiftNav navigate={navigate} talkToSales={talkToSales} />
      <GiftHero talkToSales={talkToSales} />
      <GiftBanner />
      <PopularCats onPick={setModalCat} />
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
const IcCloudLab = ({ s = 26 }) => <Ic size={s} d={<><path d="M18 10.5h-1.26A8 8 0 109 20.5h9a5 5 0 000-10z"/><path d="M9.5 14.5l2 2 3.6-4"/></>} />;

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
        cat.items
          .filter(it => it.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q))
          .map(it => ({ cat: cat.name, item: it }))
      )
    : [];

  const cat = TECH_CATALOG.find(c => c.id === activeCat) || TECH_CATALOG[0];

  return (
    <div className="tsn" onMouseLeave={closeAll}>
      <div className="tsn-inner">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => { closeAll(); onNavigate("home"); }}>
          <img src={asset("logo.svg")} alt="ProTechSavvy" className="nav-logo-img" />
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
            Careers
          </button>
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
                        <span className="nm2-result-path">{r.cat}</span>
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
                    <span className="nm2-cat-count">{topicCount(c)}</span>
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
                  <div className="nm2-group">
                    <ul className="nm2-group-list">
                      {cat.items.map(it => (
                        <li key={it}>
                          <button className="nm2-tech" onClick={() => { onNavigate("course", { name: it }); closeAll(); }}>
                            {it}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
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
    name: "Corporate Training", ic: <GraduationCap strokeWidth={1.5} />,
    desc: "Empower your workforce with customized, instructor-led training designed for today's business needs. We deliver practical, industry-focused programs that improve skills, productivity, and performance.",
  },
  {
    name: "Professional Upskilling", ic: <Presentation strokeWidth={1.5} />,
    desc: "Help experienced professionals stay ahead with advanced technical training and emerging technologies. Build expertise, enhance capabilities, and accelerate career growth.",
  },
  {
    name: "Cloud Labs", ic: <CloudSync strokeWidth={1.5} />,
    desc: "Gain hands-on experience through secure cloud-based lab environments that simulate real-world scenarios. Learn by doing with guided exercises and practical projects.",
  },
  {
    name: "Skill Assessments", ic: <ClipboardCheck strokeWidth={1.5} />,
    desc: "Measure technical proficiency with comprehensive assessments tailored to your organization's requirements. Identify skill gaps and make data-driven training decisions.",
  },
  {
    name: "Project-Based Training", ic: <TaskList strokeWidth={1.5} />,
    desc: "Bridge the gap between learning and implementation through real-world projects and industry use cases. Develop practical experience while working on business-relevant solutions.",
  },
  {
    name: "Train & Transition", ic: <GitBranch strokeWidth={1.5} />,
    desc: "Prepare talent for seamless workplace integration through structured training aligned with industry expectations. Enable professionals to contribute confidently from day one.",
  },
];

const TSV_TAB_ID = (i) => `tsv-tab-${i}`;
const TSV_PANEL_ID = (i) => `tsv-panel-${i}`;

const TrainingServices = ({ scrollToForm }) => {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const reduceMotion = useReducedMotion();

  const focusTab = (i) => tabRefs.current[i]?.focus();

  const onTabKeyDown = (e, i) => {
    const last = TSV_ITEMS.length - 1;
    let next = null;
    if (e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    else if (e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    focusTab(next);
  };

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
      <div className="tsv-grid" role="tablist" aria-label="Training services">
        {TSV_ITEMS.map((s, i) => (
          <button
            key={s.name}
            ref={(el) => { tabRefs.current[i] = el; }}
            id={TSV_TAB_ID(i)}
            role="tab"
            aria-selected={i === active}
            aria-controls={TSV_PANEL_ID(i)}
            tabIndex={i === active ? 0 : -1}
            className={`tsv-card ${i === active ? "active" : ""}`}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onTabKeyDown(e, i)}
          >
            <span className="tsv-ic-wrap">
              {i === active && (
                <motion.span
                  className="tsv-ic-bg"
                  layoutId={reduceMotion ? undefined : "tsv-ic-bg"}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <motion.span
                className="tsv-ic"
                whileHover={reduceMotion ? undefined : { scale: 1.06, y: -2 }}
                whileFocus={reduceMotion ? undefined : { scale: 1.06, y: -2 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {s.ic}
              </motion.span>
            </span>
            <span className="tsv-name">{s.name}</span>
          </button>
        ))}
      </div>
      <div className="tsv-detail-stack">
        {TSV_ITEMS.map((s, i) => (
          <div
            key={s.name}
            id={TSV_PANEL_ID(i)}
            role="tabpanel"
            aria-labelledby={TSV_TAB_ID(i)}
            hidden={i !== active}
            aria-hidden={i !== active}
            className={`tsv-detail ${i === active ? "active" : ""}`}
          >
            {i === active ? (
              <motion.div
                key={active}
                className="tsv-detail-ic"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.04, duration: 0.18, ease: "easeOut" }}
              >
                {s.ic}
              </motion.div>
            ) : (
              <div className="tsv-detail-ic">{s.ic}</div>
            )}
            <div>
              <h3 className="tsv-detail-title">{s.name}</h3>
              <p className="tsv-detail-desc">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

/* Training's own header, mirroring GiftNav's role for GiftingPage: a single
   dedicated nav for this page, separate from the shared Nav used by other
   pages. Only TrainingSubNav's bar is shown; its label links home. */
const TrainingHeader = ({ navigate }) => (
  <TrainingSubNav onNavigate={navigate} />
);

const TrainingPage = ({ navigate }) => {
  const formRef = useRef(null);
  const scrollToForm = useCallback(() => { formRef.current?.scrollIntoView({ behavior: "smooth" }); }, []);
  useDocumentMeta({
    title: "Corporate Training — AI, Cloud & DevOps — ProTechSavvy",
    description: "Corporate training programs in AI, Cloud and DevOps for enterprise teams, delivered by ProTechSavvy with one point of contact from proposal to rollout.",
    canonical: `${SITE_ORIGIN}${routes.training()}`,
  });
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
      <Footer onNavigate={navigate} />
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
  const uid = useId();
  const fid = (k) => `${uid}-${k}`;
  const { submit: submitLeadForm, isSubmitting, isSuccess, isError, error } = useLeadForm("career");
  const [form, setForm] = useState({
    fullName: "", email: "", mobile: "", linkedin: "",
    position: "", remarks: "", consent: false,
  });
  const [activeTab, setActiveTab] = useState("internship");
  const [expandedJob, setExpandedJob] = useState(null);
  const applyRef = useRef(null);

  useDocumentMeta({
    title: "Careers — ProTechSavvy",
    description: "Internship and full-time openings at ProTechSavvy, a Bengaluru-based corporate training and bulk gifting company.",
    canonical: `${SITE_ORIGIN}${routes.careers()}`,
  });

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
      <Nav onNavigate={navigate} scrollToForm={() => scrollToApply(null)} />

      <section className="cr-hero">
        <div className="cr-hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            <span>We're Hiring</span>
          </div>
          <h1>Build the Future of <em>Corporate Learning</em><br />and Gifting With Us</h1>
          <p>We're one of the fastest-growing B2B training and gifting platforms. We're always looking for talented, committed trainers, consultants, and operators to join us — full-time, freelance, or project-based.</p>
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
          <p className="cr-open-note">
            Trainers and subject-matter experts — select <strong>Trainer / Freelance Instructor</strong> above and tell us your specialisms in the remarks.
          </p>
        </div>
      </section>

      <section className="cr-why">
        <div className="cr-why-hdr">
          <div className="sec-tag">Why ProTechSavvy</div>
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
                <p>Thank you for applying{form.position ? <> for <strong>{form.position}</strong></> : ""}. Our team will review your profile and reach out within 3–5 business days.<br /><br />Questions in the meantime? Email us at <a href={`mailto:${CONTACT_EMAIL_GENERAL}`} style={{ color: "var(--blue)" }}>{CONTACT_EMAIL_GENERAL}</a></p>
              </div>
            ) : (
              <form onSubmit={onFormSubmit(submit)}>
                {isError && <FormStatus type="error">{error?.message}</FormStatus>}
                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Position</div>
                  <div className="form-group">
                    <label htmlFor={fid("position")}>Applying For</label>
                    <select id={fid("position")} value={form.position} onChange={set("position")}>
                      <option value="">General Application</option>
                      <option>Trainer / Freelance Instructor</option>
                      {JOB_OPENINGS.map(j => <option key={j.title}>{j.title}</option>)}
                    </select>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Your Information</div>
                  <div className="form-row">
                    <div className="form-group"><label htmlFor={fid("fullName")}>Full Name <span className="req">*</span></label><input id={fid("fullName")} type="text" autoComplete="name" required value={form.fullName} onChange={set("fullName")} placeholder="Your full name" /></div>
                    <div className="form-group"><label htmlFor={fid("mobile")}>Phone Number <span className="req">*</span></label><input id={fid("mobile")} type="tel" autoComplete="tel" required value={form.mobile} onChange={set("mobile")} placeholder="+91 XXXXX XXXXX" /></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label htmlFor={fid("email")}>Email <span className="req">*</span></label><input id={fid("email")} type="email" autoComplete="email" required value={form.email} onChange={set("email")} placeholder="you@email.com" /></div>
                    <div className="form-group"><label htmlFor={fid("linkedin")}>LinkedIn Profile <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span></label><input id={fid("linkedin")} type="url" autoComplete="url" value={form.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/in/yourprofile" /></div>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Documents</div>
                  <div className="form-group">
                    <label>Resume / CV</label>
                    <p className="cr-file-hint">Please email your CV to <a href={`mailto:${CONTACT_EMAIL_GENERAL}?subject=Job%20Application%20-%20CV`}>{CONTACT_EMAIL_GENERAL}</a> — we'll match it to your application below using the name and email you provide.</p>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Remarks</div>
                  <div className="form-group"><label htmlFor={fid("remarks")}>Anything else you'd like us to know?</label><textarea id={fid("remarks")} value={form.remarks} onChange={set("remarks")} placeholder="Tell us about your experience, availability, or anything relevant..." /></div>
                </div>

                <label className="cr-consent">
                  <input type="checkbox" required checked={form.consent} onChange={set("consent")} />
                  I confirm the information provided is accurate and consent to ProTechSavvy storing and using it for hiring evaluation purposes.
                </label>
                <button type="submit" className="form-submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit Application"}</button>
                <p className="form-note"><IcLock s={13} /> We respect your privacy. Never shared with third parties.</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   SKILLSTREAM PAGE  ·  /skillstream
   Webinars, workshops, and curated course lists — matches protech-savvy.com/skillstream
   ════════════════════════════════════════════════════════════════════════════ */

// Each session's `date`/`endDate` are ISO strings (date only, no time — the
// old posters never printed a timezone, so we don't invent one) compared
// against Date.now() at render time to decide upcoming vs. past; nothing
// here is a static "status" flag. `registerUrl` is present only where the
// old site gave us a verified form link — never guessed.
const SS_WEBINARS = [
  {
    id: "master-emotional-intelligence-women",
    tag: "Webinar", title: "Master Emotional Intelligence", sub: "An Exclusive Webinar for Women",
    desc: "A focused session on building emotional intelligence for growth, leadership, and innovation in the workplace.",
    icon: <IcHeart s={30} />, grad: "linear-gradient(135deg,var(--violet-400),var(--violet-600))",
    date: "2025-03-06", startTime: "11:00 AM", endTime: "12:30 PM",
    speaker: { name: "Ammita", role: null },
    posterImage: "/assets/skillstream/emotional-intelligence-women.jpg",
    posterCardImage: "/assets/skillstream/card/emotional-intelligence-women.jpg",
    posterAlt: "Event poster: Master Emotional Intelligence for Growth & Resilience, an exclusive Women's Day webinar with speaker Ammita, Thursday 6th March 2025, 11:00am–12:30pm.",
    whatsInStore: [
      "Understand the 5 key elements of Emotional Intelligence",
      "Engage in interactive discussions, case studies, and self-assessments",
      "Discover how to use EQ for better communication, leadership, and decision-making",
      "Get practical strategies to strengthen self-awareness, empathy, and influence",
    ],
    targetAudience: "Women professionals across all levels looking to grow, lead, and thrive in today's dynamic workplace",
    registerUrl: "https://forms.office.com/Pages/ResponsePage.aspx?id=B8PAPH5w10CCVn1H8MLzYDwMUo__JphJnUJ4QM7yfYxUMzdHWkRCUVNGSUVDVzBJUTA5TkRTTFcyRi4u",
    videoUrl: null,
  },
  {
    id: "automating-kubernetes-terraform",
    tag: "Workshop", title: "Automating Kubernetes Infrastructure", sub: "with Terraform",
    desc: "Hands-on session for professionals looking to upskill or reskill in cloud-native infrastructure automation.",
    icon: <IcCloudLab s={30} />, grad: "linear-gradient(135deg,var(--blue),var(--navy2))",
    date: "2025-03-07", startTime: "11:00 AM", endTime: "12:30 PM",
    speaker: { name: "Chaitanya", role: null },
    posterImage: "/assets/skillstream/kubernetes-terraform.jpg",
    posterCardImage: "/assets/skillstream/card/kubernetes-terraform.jpg",
    posterAlt: "Event poster: Live Webinar, Automating Kubernetes Infrastructure with Terraform, with speaker Chaitanya, 7th March 2025, 11:00am–12:30pm.",
    whatsInStore: [
      "Implement Terraform scripts to create, modify, and scale Kubernetes resources",
      "Master best practices for managing state files, remote storage (e.g., S3), and team collaboration",
      "Modularize Terraform configurations for better reusability and maintainability",
      "Enhance security with best practices for managing Kubernetes using Terraform",
      "Leverage Helm to automate application deployments on Kubernetes via Terraform",
      "Gain confidence in extending Terraform for real-world use cases",
    ],
    targetAudience: null,
    registerUrl: "https://forms.office.com/r/mMxMN8F2Cj",
    videoUrl: null,
  },
  {
    id: "power-bi-data-visualization",
    tag: "Recording", title: "The Power of Data Visualization", sub: "with Power BI",
    desc: "Explore how Power BI turns raw data into decisions — for analysts and business teams exploring its potential.",
    icon: <IcMon s={30} />, grad: "linear-gradient(135deg,var(--navy2),var(--navy))",
    date: "2025-02-20", startTime: "11:00 AM", endTime: null,
    speaker: { name: "Karthik", role: "Power BI" },
    posterImage: "/assets/skillstream/power-bi-data-visualization.jpg",
    posterCardImage: "/assets/skillstream/card/power-bi-data-visualization.jpg",
    posterAlt: "Event poster: Live SkillStream, Power of Data Visualization with Power BI, with speaker Karthik, Thursday 20 Feb 2025, 11:00am.",
    whatsInStore: [],
    targetAudience: null,
    registerUrl: undefined,
    videoUrl: "https://youtu.be/DyEuxMyhgpU?si=_PlwehJsrAYbqA1q",
  },
  {
    id: "generative-ai-business",
    tag: "Recording", title: "Leveraging Generative AI", sub: "to Enhance Your Business",
    desc: "A look at GenAI's transformative potential and a practical path to adoption inside your organisation.",
    icon: <IcZap s={30} />, grad: "linear-gradient(135deg,var(--blue2),var(--blue))",
    date: "2025-01-22", startTime: "11:00 AM", endTime: null,
    // Name read off the poster graphic only (old site has no page-text
    // source for it) — unverified against any other record. Also unknown
    // whether this is the same person as "Chaitanya" on the
    // automating-kubernetes-terraform session above: that poster gives only
    // a first name, so identity can't be confirmed either way.
    speaker: { name: "Chaitanya Bailey", role: null },
    posterImage: "/assets/skillstream/generative-ai-business.jpg",
    posterCardImage: "/assets/skillstream/card/generative-ai-business.jpg",
    posterAlt: "Event poster: SkillStream, Leveraging Generative AI to Enhance Your Business, with speaker Chaitanya Bailey, 22nd Jan 2025, 11:00am.",
    whatsInStore: [],
    targetAudience: null,
    registerUrl: undefined,
    videoUrl: "https://youtu.be/vya_ov5KnHQ",
  },
];

/** Session dates are ISO date-only strings (no time/timezone — the old
 *  posters never printed one), so "future" just means later than today. */
const isSessionFuture = (w) => Boolean(w.date) && new Date(w.date).getTime() > Date.now();

/** Given a session, decide which single CTA it gets: a recording link
 *  always wins if present, then a future date offers registration,
 *  otherwise it's a past session with no video — "Know More" only, no
 *  register/recording link to show. */
const sessionCta = (w) => {
  if (w.videoUrl) return "recording";
  if (isSessionFuture(w) && w.registerUrl) return "register";
  return "info";
};
const SS_CTA_LABEL = { recording: "View Recording", register: "Register Now", info: "Know More" };

const SS_USEFUL_COURSES = ["Cloud Computing", "Snowflake", "Google Cloud Architect", "Google Cloud Data Engineer", "OpenStack", "Terraform", "Serverless"];
const SS_POPULAR_COURSES = ["Big Data / Hadoop", "Apache Spark & Kafka", "Power BI", "Tableau", "Business Analytics", "Kubernetes"];

/** "https://youtu.be/ID?si=..." / "https://www.youtube.com/watch?v=ID" ->
 *  privacy-enhanced embed src on youtube-nocookie.com, or null if the URL
 *  isn't a recognizable YouTube link (so callers can fall back to a plain
 *  "watch on YouTube" link instead of a broken embed). */
const youtubeEmbedSrc = (url) => {
  if (!url) return null;
  try {
    const u = new URL(url);
    let id = null;
    if (u.hostname === "youtu.be") id = u.pathname.slice(1);
    else if (u.hostname.includes("youtube.com")) id = u.searchParams.get("v");
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
};

const SS_DATE_FMT = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const SessionDetailModal = ({ session: w, onClose, triggerRef }) => {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const cta = sessionCta(w);
  const isFuture = isSessionFuture(w);
  const embedSrc = youtubeEmbedSrc(w.videoUrl);

  // Body scroll lock while open, matching MobileNav's pattern.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prevOverflow; };
  }, []);

  // Escape to close + focus trap, matching MobileNav's pattern. Returns
  // focus to whatever card opened the modal on close/unmount.
  useEffect(() => {
    const panel = panelRef.current;
    const focusable = () =>
      panel
        ? [...panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        : [];

    (closeBtnRef.current ?? focusable()[0])?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      triggerRef?.current?.focus();
    };
  }, [onClose, triggerRef]);

  const titleId = `ss-modal-title-${w.id}`;

  return (
    <>
      <div className="ss-modal-overlay" onClick={onClose} />
      <div
        className="ss-modal"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="ss-modal-hdr" style={{ background: w.grad }}>
          <span className="ss-wcard-badge ss-modal-badge">{w.tag}</span>
          <button ref={closeBtnRef} className="ss-modal-close" onClick={onClose} aria-label="Close">
            <IcX s={16} />
          </button>
          <h3 id={titleId}>{w.title}<br />{w.sub}</h3>
        </div>

        <div className="ss-modal-body">
          <div className="ss-modal-meta">
            {w.date && (
              <span className="ss-modal-meta-item"><IcCalendar s={14} /> {SS_DATE_FMT.format(new Date(w.date))}{w.startTime ? ` · ${w.startTime}${w.endTime ? `–${w.endTime}` : ""}` : ""}</span>
            )}
            {w.speaker?.name && (
              <span className="ss-modal-meta-item"><IcUserSmall s={14} /> {w.speaker.name}{w.speaker.role ? ` · ${w.speaker.role}` : ""}</span>
            )}
          </div>

          <p className="ss-modal-desc">{w.desc}</p>

          {w.whatsInStore?.length > 0 && (
            <div className="ss-modal-block">
              <h4>What's in Store</h4>
              <ul className="ss-modal-list">
                {w.whatsInStore.map((li, i) => <li key={i}>{li}</li>)}
              </ul>
            </div>
          )}

          {w.targetAudience && (
            <div className="ss-modal-block">
              <h4>Who Should Attend</h4>
              <p>{w.targetAudience}</p>
            </div>
          )}

          {!isFuture && (
            <p className="ss-modal-past-note">This session has already taken place.</p>
          )}

          {embedSrc ? (
            <div className="ss-modal-video">
              <iframe
                src={embedSrc}
                title={`Recording: ${w.title} ${w.sub}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : w.posterImage && (
            <img className="ss-modal-poster" src={w.posterImage} alt={w.posterAlt} />
          )}

          {cta === "recording" && !embedSrc && (
            <a className="ss-modal-cta" href={w.videoUrl} target="_blank" rel="noopener noreferrer">
              Watch on YouTube <IcArrow s={13} />
            </a>
          )}
          {cta === "register" && (
            <a className="ss-modal-cta" href={w.registerUrl} target="_blank" rel="noopener noreferrer">
              Register Now <IcArrow s={13} />
            </a>
          )}
        </div>
      </div>
    </>
  );
};

/** One SkillStream card. Shows the session's poster in the card art,
 *  letterboxed to a fixed aspect-ratio so every card in the row lines up
 *  regardless of each poster's own aspect ratio — falling back to the
 *  original gradient+icon treatment if there's no poster or the image
 *  fails to load. The poster is decorative here (alt=""); its real,
 *  descriptive alt text lives on the modal's copy of the same image, which
 *  is what a screen reader user actually wants read out — announcing it
 *  twice (once per card, again on open) would be redundant. Keeps its own
 *  trigger ref so the modal can return focus here. */
const SessionCard = ({ session: w, onOpen }) => {
  const triggerRef = useRef(null);
  const cta = sessionCta(w);
  const open = () => onOpen({ session: w, triggerRef });
  const [imgFailed, setImgFailed] = useState(false);
  const showPoster = Boolean(w.posterCardImage) && !imgFailed;

  return (
    <div
      ref={triggerRef}
      className="ss-wcard"
      onClick={open}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }}
      role="button"
      tabIndex={0}
    >
      <div className="ss-wcard-art" style={showPoster ? undefined : { background: w.grad }}>
        {showPoster && (
          <img
            className="ss-wcard-poster"
            src={w.posterCardImage}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        )}
        <span className="ss-wcard-badge">{w.tag}</span>
        {!showPoster && w.icon}
      </div>
      <div className="ss-wcard-body">
        <div className="ss-wcard-title">{w.title}<br />{w.sub}</div>
        <p className="ss-wcard-desc">{w.desc}</p>
        <span className="ss-wcard-cta">{SS_CTA_LABEL[cta]} <IcArrow s={13} /></span>
      </div>
    </div>
  );
};

const SkillStreamPage = ({ navigate }) => {
  useDocumentMeta({ title: "SkillStream — ProTechSavvy" });
  const formRef = useRef(null);
  const goCourse = name => navigate("course", { name });
  const [activeSession, setActiveSession] = useState(null);

  return (
    <div className="ss-page">
      <TrainingHeader navigate={navigate} />

      <section className="ss-hero">
        <div className="ss-hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            <span>SkillStream</span>
          </div>
          <h1>Live Webinars, Workshops &<br /><em>On-Demand Learning</em></h1>
          <p>Free sessions, expert-led workshops, and recordings on the tools and technologies shaping the workplace — curated by ProTechSavvy.</p>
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
              <SessionCard key={w.id} session={w} onOpen={setActiveSession} />
            ))}
          </div>
        </div>
      </section>

      {activeSession && (
        <SessionDetailModal
          session={activeSession.session}
          triggerRef={activeSession.triggerRef}
          onClose={() => setActiveSession(null)}
        />
      )}

      <section className="ss-about">
        <div className="ss-about-inner">
          <div className="ss-about-lead">
            <div className="sec-tag">About ProTechSavvy</div>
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

      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   FULL CATALOG PAGE · /catalog  —  v2 (continuous scroll)
   ════════════════════════════════════════════════════════════════════════════ */

/* helpers */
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
  useDocumentMeta({
    title: "Training Catalog — AI, Cloud, DevOps & Enterprise Courses — ProTechSavvy",
    description: "Every technology and skill ProTechSavvy delivers for enterprise teams, from AI, cloud and security to data, enterprise platforms and soft skills.",
  });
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
    TECH_CATALOG.forEach((cat) => {
      cat.items.forEach((it) => {
        if (it.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q))
          out.push({ item: it, path: cat.name });
      });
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
      <TrainingHeader navigate={navigate} />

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
                {TECH_CATALOG.map((c, i) => (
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
            {TECH_CATALOG.map((cat, i) => (
              <section
                key={cat.name}
                id={`cat-${catSlug(cat.name)}`}
                className="cat-section"
                ref={(el) => { sectionRefs.current[i] = el; }}
              >
                <aside className="cat-left">
                  <div className="cat-idx">{catPad2(i + 1)} / {catPad2(TECH_CATALOG.length)}</div>
                  <h2 className="cat-sec-title">{cat.name}</h2>
                  <div className="cat-count">{topicCount(cat)} Topics</div>
                </aside>

                <div className="cat-card">
                  <div className="cat-pills">
                    {cat.items.map((it) => (
                      <button key={it} className="cat-pill" onClick={() => onSelectTopic(it)}>{it}</button>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ─── TESTIMONIALS PAGE ───────────────────────────────────────────────────── */
const TestimonialsPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Testimonials — ProTechSavvy",
    description: "What learners and L&D teams say about ProTechSavvy's corporate training programs.",
  });
  return (
  <div className="ab-page">
    <TrainingHeader navigate={navigate} />
    <section className="ab-hero">
      <div className="ab-hero-inner">
        <h1>What Our <em>Learners Say</em></h1>
        <p>Feedback from participants at Hexaware, Anunta Technology, Luxoft, MP Birla, and other organisations we've trained.</p>
      </div>
    </section>
    <Testimonials title="Learner Feedback" />
    <Footer onNavigate={navigate} />
  </div>
  );
};

/* ─── COMPANY PAGE ────────────────────────────────────────────────────────── */
const CompanySection = ({ section, navigate }) => (
  <section className="company-section" id={section.id}>
    <div className="company-eyebrow">{section.eyebrow}</div>
    <h2>{section.title}</h2>
    <p className="company-intro">{section.intro}</p>
    <div className="company-body">
      {section.body.map((p, i) => <p key={i}>{p}</p>)}
    </div>
    {section.list && (
      <>
        <div className="company-list-title">{section.listTitle}</div>
        <ul className="company-list">
          {section.list.map((li, i) => <li key={i}>{li}</li>)}
        </ul>
      </>
    )}
    {section.closingLead && <p style={{ fontSize: 15, lineHeight: 1.8, color: "var(--ink)", maxWidth: 760, marginBottom: 16 }}>{section.closingLead}</p>}
    {section.proofQuote && (
      <div className="company-proof">
        <div className="company-proof-quote">{section.proofQuote}</div>
        <p>{section.proofBody}</p>
      </div>
    )}
    {section.extraBody && (
      <div className="company-body">
        {section.extraBody.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    )}
    {section.closingQuote && <div className="company-proof-quote" style={{ maxWidth: 760 }}>{section.closingQuote}</div>}
    <p className="company-closing">{section.closingLine}</p>
    <button
      className="company-cta"
      onClick={() => navigate("home", { anchor: "form-section" })}
    >
      {section.ctaLabel} <IcArrow s={15} />
    </button>
  </section>
);

const CompanyPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Company — ProTechSavvy",
    description: "ProTechSavvy runs two B2B lines — corporate training and corporate gifting — for enterprise clients across India, the Middle East, the UK and Europe.",
  });

  return (
    <div className="ab-page">
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home", { anchor: "form-section" })} />
      <section className="ab-hero">
        <div className="ab-hero-inner">
          <h1>The Company <em>Behind Both Lines</em></h1>
          <p>ProTechSavvy runs two B2B businesses — corporate training and corporate gifting — each built the same way: no off-the-shelf catalogue, no generic delivery.</p>
        </div>
      </section>
      {COMPANY_SECTIONS.map((section) => (
        <CompanySection key={section.id} section={section} navigate={navigate} />
      ))}
      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ─── CONTACT US ──────────────────────────────────────────────────────────── */
const IcPin = ({ s = 15 }) => <Ic size={s} d={<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z"/><circle cx="12" cy="10" r="3"/></>} />;

const ContactPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Contact Us — ProTechSavvy",
    description: "Get in touch with ProTechSavvy for training, corporate gifting, general enquiries or support — phone, email and office address.",
  });

  return (
    <div className="ab-page">
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home", { anchor: "form-section" })} />
      <section className="ab-hero">
        <div className="ab-hero-inner">
          <Breadcrumb items={[{ label: "Home", href: routes.home() }, { label: "Contact Us" }]} />
          <h1>Get in <em>Touch</em></h1>
          <p>Training, corporate gifting, or something else entirely — tell us what you need and we'll route it to the right team.</p>
        </div>
      </section>

      <section className="contact-sec">
        <div className="contact-card">
          <div className="contact-info">
            <div className="contact-info-inner">
              <h2>Contact Details</h2>
              <p>We reply within 24 business hours.</p>

              <div className="contact-block">
                <div className="contact-block-label">Office</div>
                <div className="contact-line">
                  <span className="contact-line-ic"><IcPin s={15} /></span>
                  <span className="contact-line-text contact-line-addr">
                    <a href={COMPANY_ADDRESS_MAPS_URL} target="_blank" rel="noopener noreferrer">
                      {COMPANY_ADDRESS}
                    </a>
                  </span>
                </div>
              </div>

              <div className="contact-block">
                <div className="contact-block-label">Phone</div>
                <div className="contact-line">
                  <span className="contact-line-ic"><IcPhone s={14} /></span>
                  <span className="contact-line-text">
                    <span className="contact-line-lbl">India</span>
                    <a href={TRAINING_PHONE.india.href}>{TRAINING_PHONE.india.display}</a>
                  </span>
                </div>
                <div className="contact-line">
                  <span className="contact-line-ic"><IcGlobe s={14} /></span>
                  <span className="contact-line-text">
                    <span className="contact-line-lbl">International</span>
                    <a href={TRAINING_PHONE.international.href}>{TRAINING_PHONE.international.display}</a>
                  </span>
                </div>
              </div>

              <div className="contact-block">
                <div className="contact-block-label">Email</div>
                <div className="contact-line">
                  <span className="contact-line-ic"><Ic size={14} d={<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>} /></span>
                  <span className="contact-line-text">
                    <span className="contact-line-lbl">Training / Courses</span>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                  </span>
                </div>
                <div className="contact-line">
                  <span className="contact-line-ic"><IcGift s={14} /></span>
                  <span className="contact-line-text">
                    <span className="contact-line-lbl">Corporate Gifting</span>
                    <a href={`mailto:${CONTACT_EMAIL_GIFTING_CORPORATE}`}>{CONTACT_EMAIL_GIFTING_CORPORATE}</a>
                  </span>
                </div>
                <div className="contact-line">
                  <span className="contact-line-ic"><Ic size={14} d={<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>} /></span>
                  <span className="contact-line-text">
                    <span className="contact-line-lbl">General Enquiries</span>
                    <a href={`mailto:${CONTACT_EMAIL_GENERAL}`}>{CONTACT_EMAIL_GENERAL}</a>
                  </span>
                </div>
                <div className="contact-line">
                  <span className="contact-line-ic"><IcLock s={14} /></span>
                  <span className="contact-line-text">
                    <span className="contact-line-lbl">Grievances / Legal / Support</span>
                    <a href={`mailto:${CONTACT_EMAIL_SUPPORT}`}>{CONTACT_EMAIL_SUPPORT}</a>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-panel">
            <h3>Send Us a Message</h3>
            <ContactForm />
          </div>
        </div>
      </section>

      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ─── FAQ PAGES ───────────────────────────────────────────────────────────── */
const faqPageJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});

const TrainingFaqPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Training FAQs — ProTechSavvy",
    description: "Answers to common questions about ProTechSavvy's corporate training programs — industries, delivery formats, proposals, and how we measure impact.",
  });

  return (
    <div className="ab-page">
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home", { anchor: "form-section" })} />
      <JsonLd data={faqPageJsonLd(faqTraining)} />
      <section className="ab-hero">
        <div className="ab-hero-inner">
          <h1>Training <em>FAQs</em></h1>
          <p>Questions about our corporate training programs, answered.</p>
        </div>
      </section>
      <div className="faq-page-body">
        <FaqAccordion items={faqTraining} grouped />
      </div>
      <Footer onNavigate={navigate} />
    </div>
  );
};

const GiftingFaqPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Gifting FAQs — ProTechSavvy",
    description: "Answers to common questions about ProTechSavvy's corporate gifting service — order minimums, branding, delivery timelines, and pricing.",
  });

  return (
    <div className="ab-page">
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home", { anchor: "form-section" })} />
      <JsonLd data={faqPageJsonLd(faqGifting)} />
      <section className="ab-hero">
        <div className="ab-hero-inner">
          <h1>Gifting <em>FAQs</em></h1>
          <p>Questions about our corporate gifting service, answered.</p>
        </div>
      </section>
      <div className="faq-page-body">
        <FaqAccordion items={faqGifting} />
      </div>
      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ─── TERMS & PRIVACY ─────────────────────────────────────────────────────── */
const LAST_UPDATED = "August 15, 2026";

const TERMS_SECTIONS = [
  { id: "terms-1", title: "1. About Us" },
  { id: "terms-2", title: "2. Services" },
  { id: "terms-3", title: "3. Enquiries & Proposals" },
  { id: "terms-4", title: "4. Payment Terms" },
  { id: "terms-5", title: "5. Intellectual Property" },
  { id: "terms-6", title: "6. Cancellations & Rescheduling" },
  { id: "terms-7", title: "7. Limitation of Liability" },
  { id: "terms-8", title: "8. Third-Party Vendors" },
  { id: "terms-9", title: "9. Governing Law" },
  { id: "terms-10", title: "10. Changes to These Terms" },
  { id: "terms-11", title: "11. Contact" },
];

const TermsPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Terms & Conditions — ProTechSavvy",
    description: "Terms & Conditions governing use of the ProTechSavvy website and engagement with our Training and Corporate Gifting services.",
  });

  return (
    <div className="ab-page">
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home", { anchor: "form-section" })} />
      <section className="ab-hero legal-hero">
        <div className="ab-hero-inner">
          <Breadcrumb items={[{ label: "Home", href: routes.home() }, { label: "Terms & Conditions" }]} />
          <h1>Terms & <em>Conditions</em></h1>
        </div>
      </section>
      <LegalLayout title="Terms & Conditions — ProTech Savvy" lastUpdated={LAST_UPDATED} sections={TERMS_SECTIONS}>
        <p>These Terms &amp; Conditions ("Terms") govern your use of the ProTech Savvy website (protechsavvy.com) and engagement with our Training and Corporate Gifting services. By accessing this website or engaging our services, you agree to be bound by these Terms.</p>

        <h2 id="terms-1">1. About Us</h2>
        <p>ProTech Savvy is a registered MSME B2B company based in Bangalore, India, offering corporate training and corporate gifting services to enterprise clients in India and internationally.</p>

        <h2 id="terms-2">2. Services</h2>
        <p>2.1 Training: Customised corporate training programs, certifications, and skilling solutions delivered virtually, in-person, or in hybrid format.</p>
        <p>2.2 Gifting: Curated, branded, and bulk corporate gifting solutions including sourcing, customisation, and delivery/logistics.</p>

        <h2 id="terms-3">3. Enquiries & Proposals</h2>
        <p>Enquiries submitted via this website do not constitute a binding contract. A formal agreement, quotation, or purchase order signed by both parties is required before any service commences.</p>

        <h2 id="terms-4">4. Payment Terms</h2>
        <p>Payment terms, invoicing schedules, and applicable taxes (GST) will be specified in the individual client agreement/proposal. ProTech Savvy operates under the MSME Development Act, 2006, and reserves all statutory rights available thereunder regarding timely payment.</p>

        <h2 id="terms-5">5. Intellectual Property</h2>
        <p>All website content, training materials, and branded assets remain the intellectual property of ProTech Savvy unless otherwise licensed in writing. Client logos/branding used in gifting execution remain the property of the respective client.</p>

        <h2 id="terms-6">6. Cancellations & Rescheduling</h2>
        <h3>Training Program Cancellations & Rescheduling</h3>
        <ul>
          <li><strong>Rescheduling:</strong> Training programs may be rescheduled with a minimum of 1 week's notice, subject to trainer/slot availability.</li>
          <li><strong>Cancellation:</strong>
            <ul>
              <li>Cancelled 2 weeks or more before the scheduled start date: 50% of the total billing amount is payable.</li>
              <li>Cancelled between 1–2 weeks before the scheduled start date: 75% of the total billing amount is payable.</li>
              <li><em>If cancelled with less than 1 week's notice — full 100% billing.</em></li>
            </ul>
          </li>
        </ul>
        <h3>Gifting Order Cancellations & Rescheduling</h3>
        <ul>
          <li><strong>Rescheduling:</strong> Delivery dates for gifting orders may be rescheduled with a minimum of 2–3 days' notice.</li>
          <li><strong>Cancellation:</strong> Once an order is confirmed, any cancellation will be billed at actuals — i.e., costs already incurred at the time of cancellation, regardless of order size or value.</li>
          <li><strong>Production status governs refunds:</strong> If the order has not yet entered production, cancellation is possible (billed at actuals incurred to that point). Once an order has entered production, it cannot be cancelled or refunded.</li>
          <li><strong>Bulk production safeguard:</strong> No order proceeds to bulk production without prior client approval — this protects clients from being billed for unapproved production runs.</li>
        </ul>

        <h2 id="terms-7">7. Limitation of Liability</h2>
        <p>ProTech Savvy will exercise reasonable skill and care in delivering services but shall not be liable for indirect, incidental, or consequential damages arising from service delivery, except where such exclusion is not permitted by law.</p>

        <h2 id="terms-8">8. Third-Party Vendors</h2>
        <p>Where services involve third-party trainers, certification bodies, or gifting vendors, ProTech Savvy will make reasonable efforts to ensure quality but is not liable for the independent actions of third parties.</p>

        <h2 id="terms-9">9. Governing Law</h2>
        <p>These Terms are governed by the laws of India, with courts in Bangalore, Karnataka having exclusive jurisdiction.</p>

        <h2 id="terms-10">10. Changes to These Terms</h2>
        <p>ProTech Savvy may update these Terms periodically. Continued use of the website after changes constitutes acceptance of the revised Terms.</p>

        <h2 id="terms-11">11. Contact</h2>
        <p>For questions regarding these Terms, contact <a href={`mailto:${CONTACT_EMAIL_GENERAL}`}>{CONTACT_EMAIL_GENERAL}</a>. For grievances or legal notices, contact <a href={`mailto:${CONTACT_EMAIL_SUPPORT}`}>{CONTACT_EMAIL_SUPPORT}</a>.</p>
      </LegalLayout>
      <Footer onNavigate={navigate} />
    </div>
  );
};

const PRIVACY_SECTIONS = [
  { id: "privacy-1", title: "1. Information We Collect" },
  { id: "privacy-2", title: "2. How We Use Your Information" },
  { id: "privacy-3", title: "3. Legal Basis for Processing" },
  { id: "privacy-4", title: "4. Data Sharing" },
  { id: "privacy-5", title: "5. Data Retention" },
  { id: "privacy-6", title: "6. Your Rights" },
  { id: "privacy-7", title: "7. Data Security" },
  { id: "privacy-8", title: "8. Cookies" },
  { id: "privacy-9", title: "9. International Data Transfers" },
  { id: "privacy-10", title: "10. Changes to This Policy" },
  { id: "privacy-11", title: "11. Contact Us" },
];

const PrivacyPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Privacy Policy — ProTechSavvy",
    description: "How ProTech Savvy collects, uses, stores, and protects personal data in accordance with the Digital Personal Data Protection Act, 2023.",
  });

  return (
    <div className="ab-page">
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home", { anchor: "form-section" })} />
      <section className="ab-hero legal-hero">
        <div className="ab-hero-inner">
          <Breadcrumb items={[{ label: "Home", href: routes.home() }, { label: "Privacy Policy" }]} />
          <h1>Privacy <em>Policy</em></h1>
        </div>
      </section>
      <LegalLayout title="Privacy Policy — ProTech Savvy" lastUpdated={LAST_UPDATED} sections={PRIVACY_SECTIONS}>
        <p>This Privacy Policy explains how ProTech Savvy ("we", "us", "our") collects, uses, stores, and protects personal data in accordance with the Digital Personal Data Protection Act, 2023 and applicable Indian law.</p>

        <h2 id="privacy-1">1. Information We Collect</h2>
        <ul>
          <li>Contact details submitted via enquiry/contact forms (name, email, phone, company)</li>
          <li>Information provided during training or gifting engagements (billing details, delivery addresses, participant lists)</li>
          <li>Website usage data (cookies, analytics)</li>
        </ul>

        <h2 id="privacy-2">2. How We Use Your Information</h2>
        <ul>
          <li>To respond to enquiries and prepare proposals</li>
          <li>To deliver contracted training and gifting services</li>
          <li>To send relevant updates (only with consent, where required)</li>
          <li>To comply with legal and tax obligations</li>
        </ul>

        <h2 id="privacy-3">3. Legal Basis for Processing</h2>
        <p>We process personal data based on your consent, and/or as necessary to perform a contract with you, and/or to comply with legal obligations under Indian law.</p>

        <h2 id="privacy-4">4. Data Sharing</h2>
        <p>We do not sell personal data. We may share data with:</p>
        <ul>
          <li>Certification bodies/training partners, if required to deliver certified programs by 3rd party.</li>
          <li>Logistics/gifting fulfilment vendors, as required to deliver gifting orders</li>
          <li>Regulatory authorities, where legally required</li>
        </ul>

        <h2 id="privacy-5">5. Data Retention</h2>
        <p>We retain personal data only as long as necessary for the purposes outlined above, or as required by law.</p>

        <h2 id="privacy-6">6. Your Rights (under DPDP Act, 2023)</h2>
        <p>You have the right to access, correct, and request erasure of your personal data, and to withdraw consent at any time. To exercise these rights, contact <a href={`mailto:${CONTACT_EMAIL_SUPPORT}`}>{CONTACT_EMAIL_SUPPORT}</a>.</p>

        <h2 id="privacy-7">7. Data Security</h2>
        <p>We implement reasonable technical and organisational measures to protect personal data, though no method of transmission over the internet is 100% secure.</p>

        <h2 id="privacy-8">8. Cookies</h2>
        <p>This website may use cookies for analytics and functionality. You can control cookie preferences via your browser settings.</p>

        <h2 id="privacy-9">9. International Data Transfers</h2>
        <p>As we operate across India, the Middle East, and Europe, personal data may be processed in jurisdictions outside India. We take reasonable steps to ensure adequate protection in such transfers.</p>

        <h2 id="privacy-10">10. Changes to This Policy</h2>
        <p>We may update this Privacy Policy periodically. The "last updated" date will reflect the most recent revision.</p>

        <h2 id="privacy-11">11. Contact Us</h2>
        <p>For privacy-related questions or to exercise your rights, contact <a href={`mailto:${CONTACT_EMAIL_SUPPORT}`}>{CONTACT_EMAIL_SUPPORT}</a>. For general enquiries, contact <a href={`mailto:${CONTACT_EMAIL_GENERAL}`}>{CONTACT_EMAIL_GENERAL}</a>.</p>
      </LegalLayout>
      <Footer onNavigate={navigate} />
    </div>
  );
};

/* ─── BLOG ────────────────────────────────────────────────────────────────── */
const BLOG_POST_DATE_FMT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

const articleJsonLd = (post, section) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: post.title,
  description: post.excerpt,
  image: post.image ? [post.image] : undefined,
  datePublished: post.date,
  dateModified: post.date,
  author: post.author ? { "@type": "Person", name: post.author.name } : { "@type": "Organization", name: site.name },
  publisher: { "@type": "Organization", name: site.name },
  mainEntityOfPage: `${SITE_ORIGIN}${routes.blogPost(section.slug, post.slug)}`,
});

const scrollToForm = (navigate) => () => navigate("home", { anchor: "form-section" });

/**
 * Shared blog hub/index used on /blog directly, and appended to the
 * bottom of /training (single-category, via the `only` prop) — both call
 * sites render the exact same <CategorySection> component, no duplicated
 * markup. /blog with no `only` renders every BLOG_SECTIONS entry stacked
 * (training, then gifting), each fetching and paging independently.
 * There's no category-tab UI to switch between them -- that was removed
 * when gifting last had no content, and hasn't been reintroduced now that
 * it does; sections just render as stacked, always-visible blocks.
 */
const BlogHub = ({ navigate, only, onRequestProposal }) => {
  const sections = only ? BLOG_SECTIONS.filter((s) => s.slug === only) : BLOG_SECTIONS;
  const requestProposal = onRequestProposal ?? scrollToForm(navigate);

  return (
    <>
      {sections.map((section) => (
        <CategorySection
          key={section.slug}
          slug={section.slug}
          eyebrow={section.eyebrow}
          title={section.label}
          description={section.description}
          onRequestProposal={requestProposal}
          showCategoryChip={!only}
        />
      ))}
    </>
  );
};

const BlogIndexPage = ({ navigate }) => {
  useDocumentMeta({
    title: "Insights — ProTechSavvy Blog",
    description: "Practical training and corporate gifting know-how from the ProTechSavvy team.",
    canonical: `${SITE_ORIGIN}${routes.blog()}`,
  });

  return (
    <div className="ab-page blog-page">
      <Nav onNavigate={navigate} scrollToForm={scrollToForm(navigate)} />
      <header className="blog-header">
        <Breadcrumb items={[{ label: "Home", href: routes.home() }, { label: "Blog" }]} />
        <h1>Insights</h1>
        <p>Practical training and corporate gifting know-how from the ProTechSavvy team.</p>
      </header>
      <BlogHub navigate={navigate} />
      <NewsletterCta onRequestProposal={scrollToForm(navigate)} />
      <Footer onNavigate={navigate} />
    </div>
  );
};

const ShareRow = ({ title, url }) => {
  const [copied, setCopied] = useState(false);
  const waMessage = `${title} — ${url}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard permission denied — silently no-op, link is still visible in the address bar */
    }
  };

  return (
    <div className="share-row" aria-label="Share this post">
      <a
        className="share-btn"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
      >
        <BlogLinkedInIcon size={17} />
      </a>
      <a
        className="share-btn"
        href={`https://wa.me/?text=${encodeURIComponent(waMessage)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
      >
        <WhatsAppIcon size={17} />
      </a>
      <button type="button" className="share-btn" onClick={copyLink} aria-label="Copy link">
        {copied ? <IcCheck s={16} /> : <LinkIcon size={17} />}
      </button>
    </div>
  );
};

const RelatedPosts = ({ category, excludeSlug }) => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    let active = true;
    getPosts({ category, limit: 4 })
      .then(({ posts: fetched }) => {
        if (active) setPosts(fetched.filter((p) => p.slug !== excludeSlug).slice(0, 3));
      })
      .catch((err) => console.error("[RelatedPosts] fetch failed", err));
    return () => { active = false; };
  }, [category, excludeSlug]);

  if (posts.length === 0) return null;

  return (
    <section className="related-posts">
      <h3>Related Posts</h3>
      <div className="post-grid">
        {posts.map((post) => <PostCard key={post.id} post={post} variant="compact" />)}
      </div>
    </section>
  );
};

const BlogPostPage = ({ navigate }) => {
  const { section: sectionSlug, postSlug: slug } = useParams();
  const section = getBlogSection(sectionSlug);
  const { post, isLoading, isError, isNotFound } = usePostBySlug(sectionSlug, slug);
  const postUrl = section ? `${SITE_ORIGIN}${routes.blogPost(section.slug, slug)}` : SITE_ORIGIN;

  useDocumentMeta({
    title: post ? `${post.title} — ProTechSavvy` : "Blog — ProTechSavvy",
    description: post?.excerpt,
    canonical: post ? postUrl : undefined,
    ogImage: post?.image ?? undefined,
  });

  const crumbs = [
    { label: "Home", href: routes.home() },
    { label: "Blog", href: routes.blog() },
    ...(section ? [{ label: section.label, href: `${routes.blog()}?category=${section.slug}` }] : []),
    { label: post?.title || "…" },
  ];

  const notFound = (isError || isNotFound || !section) && !isLoading;

  return (
    <div className="ab-page blog-page">
      <Nav onNavigate={navigate} scrollToForm={scrollToForm(navigate)} />
      {post && section && <JsonLd data={articleJsonLd(post, section)} />}
      <div className="blog-post-crumbs">
        <Breadcrumb items={crumbs} />
      </div>

      {isLoading && (
        <section className="ab-hero blog-post-hero"><div className="ab-hero-inner"><h1>Loading…</h1></div></section>
      )}

      {notFound && (
        <section className="ab-hero blog-post-hero">
          <div className="ab-hero-inner">
            <h1>Post Not Found</h1>
            <p>This post may have been moved or unpublished. <Link to={routes.blog()}>Back to the blog</Link>.</p>
          </div>
        </section>
      )}

      {post && section && !isLoading && (
        <>
          <section className="ab-hero blog-post-hero">
            <div className="ab-hero-inner">
              <span className="post-card-chip" style={{ position: "static", display: "inline-block", marginBottom: 14 }}>{section.label}</span>
              <h1>{post.title}</h1>
              <div className="blog-post-meta">
                {post.author && <span>{post.author.name}</span>}
                <span><CalendarIcon size={13} />{BLOG_POST_DATE_FMT.format(new Date(post.date))}</span>
                <span><BlogClockIcon size={13} />{post.readTimeMinutes} min read</span>
              </div>
            </div>
          </section>

          <div className="blog-post-body sec-wrap">
            <div className="blog-post-layout">
              <ShareRow title={post.title} url={postUrl} />
              <div style={{ flex: 1, minWidth: 0 }}>
                {post.image && <img className="blog-post-hero-img" src={post.image} alt={post.imageAlt || post.title} />}
                <div className="blog-post-content" dangerouslySetInnerHTML={{ __html: post.content }} />
              </div>
            </div>
          </div>

          <RelatedPosts category={section.slug} excludeSlug={post.slug} />

          <div className="blog-post-end-cta">
            {section.slug === "gifting" ? (
              <button className="btn-primary" onClick={() => navigate("gifting", { anchor: "gift-bulk" })}>Talk to Sales <IcArrow s={15} /></button>
            ) : (
              <button className="btn-primary" onClick={scrollToForm(navigate)}>Request a Proposal <IcArrow s={15} /></button>
            )}
          </div>
        </>
      )}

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
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      setPendingAnchor(null);
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  const navigate = useCallback((p, extra) => {
    if (extra?.anchor) setPendingAnchor(extra.anchor);

    if (p === "course") {
      const slug = routeSlugFor(extra);
      routerNavigate(slug ? `/course/${slug}` : "/catalog");
      return;
    }

    if (p === "blog-post") {
      routerNavigate(extra?.section && extra?.slug ? routes.blogPost(extra.section, extra.slug) : routes.blog());
      return;
    }

    routerNavigate(PAGE_PATHS[p] ?? "/");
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
        {REMOVED_COURSE_SLUGS.map((slug) => (
          <Route key={slug} path={`/course/${slug}`} element={<Navigate to="/catalog" replace />} />
        ))}
        <Route path="/course/:slug" element={<CourseDetailPage navigate={navigate} onBack={() => navigate("home")} />} />
        <Route path="/course" element={<Navigate to="/catalog" replace />} />
        <Route path={routePatterns.printingMethods} element={<BrandingMethodsPage navigate={navigate} />} />
        <Route path="/company" element={<CompanyPage navigate={navigate} />} />
        <Route path="/faq" element={<Navigate to="/faq/training" replace />} />
        <Route path="/faq/training" element={<TrainingFaqPage navigate={navigate} />} />
        <Route path="/faq/gifting" element={<GiftingFaqPage navigate={navigate} />} />
        <Route path="/terms" element={<TermsPage navigate={navigate} />} />
        <Route path="/privacy" element={<PrivacyPage navigate={navigate} />} />
        <Route path={routePatterns.contact} element={<ContactPage navigate={navigate} />} />
        <Route path={routePatterns.blog} element={<BlogIndexPage navigate={navigate} />} />
        <Route path={routePatterns.blogPost} element={<BlogPostPage navigate={navigate} />} />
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
