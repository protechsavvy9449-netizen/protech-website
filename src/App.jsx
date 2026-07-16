import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";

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
const CSS = `
:root {
  --ivory:#FAF8F5; --cream:#F2EDE4;
  --navy:#0B1E3D; --navy2:#1A3560;
  --blue:#0052FF; --blue2:#4D7CFF; --bp:rgba(0,82,255,.06); --bb:rgba(0,82,255,.18);
  --gold:#B8924A; --gold2:#D4AE72; --gold3:#8A6A2E;
  --ink:#0F172A; --muted:#64748B;
  --bdr:rgba(184,146,74,.2); --bdrH:#E2E8F0;
  --r:4px; --rl:14px;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:var(--ivory);color:var(--ink);font-size:15px;line-height:1.6;overflow-x:hidden}
a{text-decoration:none;color:inherit}
button{font-family:'DM Sans',sans-serif;cursor:pointer;background:transparent;border:none;padding:0}
button:focus{outline:none}

@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes floatB{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.4);opacity:.7}}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes tpSlide{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}

/* TOPBAR */
.topbar{background:var(--navy);padding:9px 5%;display:flex;align-items:center;justify-content:center;gap:24px;flex-wrap:wrap}
.tb-item{display:flex;align-items:center;gap:7px;font-size:12px;color:rgba(255,255,255,.55)}
.tb-item svg{color:var(--gold2);stroke:var(--gold2)}
.tb-sep{width:1px;height:13px;background:rgba(255,255,255,.15)}

/* NAV */
.main-nav{position:sticky;top:0;z-index:200;display:flex;align-items:center;justify-content:space-between;padding:0 5%;height:68px;background:rgba(250,248,245,.96);backdrop-filter:blur(14px);border-bottom:1px solid var(--bdr)}
.nav-logo{font-family:'Cormorant Garamond',serif;font-size:23px;font-weight:600;color:var(--navy);letter-spacing:.02em;display:inline-flex;align-items:center;gap:9px}
.nav-logo span{color:var(--blue)}
.nav-logo-img{height:34px;width:auto;display:block}
.nav-links{display:flex;gap:2px;list-style:none;align-items:center}
.nav-links a{font-size:13.5px;color:var(--muted);padding:7px 13px;border-radius:8px;transition:color .18s,background .18s;display:block}
.nav-links a:hover{color:var(--navy);background:var(--cream)}
.nav-train-btn{display:flex;align-items:center;gap:5px;font-size:13.5px;font-weight:400;color:var(--muted);background:none;border:none;padding:7px 13px;border-radius:8px;transition:color .18s,background .18s}
.nav-train-btn:hover,.nav-train-btn.open{color:var(--blue);background:var(--bp)}
.nav-train-btn .chev{transition:transform .22s;stroke:currentColor}
.nav-train-btn.open .chev{transform:rotate(180deg)}
.nav-cta{background:var(--navy);color:#fff;border:none;padding:10px 22px;border-radius:var(--r);font-size:13.5px;font-weight:500;transition:background .2s;cursor:pointer}
.nav-cta:hover{background:var(--blue)}

/* NAV DROPDOWN MENU (Training / About) */
.nav-item-drop{position:relative}
.nav-drop-btn{display:flex;align-items:center;gap:5px;font-size:13.5px;font-weight:400;color:var(--muted);background:none;border:none;padding:7px 13px;border-radius:8px;transition:color .18s,background .18s;cursor:pointer;font-family:'DM Sans',sans-serif}
.nav-drop-btn:hover,.nav-drop-btn.open{color:var(--blue);background:var(--bp)}
.nav-drop-btn .chev{transition:transform .22s;stroke:currentColor}
.nav-drop-btn.open .chev{transform:rotate(180deg)}
.nav-drop-overlay{position:fixed;inset:0;z-index:198;background:transparent}
.nav-drop-menu{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);z-index:199;background:var(--navy);border-radius:14px;box-shadow:0 20px 50px rgba(11,30,61,.35);min-width:230px;padding:8px;animation:tpSlide .18s cubic-bezier(.16,1,.3,1)}
.nav-drop-link{display:block;width:100%;text-align:left;background:transparent;border:none;color:rgba(255,255,255,.72);font-size:14px;font-family:'DM Sans',sans-serif;padding:11px 16px;border-radius:9px;transition:all .14s;cursor:pointer}
.nav-drop-link:hover{background:rgba(0,82,255,.14);color:#fff;padding-left:20px}

/* TRAINING MEGA MENU — all branches + all courses */
.nm-menu{position:fixed;top:68px;left:0;right:0;z-index:199;background:var(--navy);border-bottom:1px solid rgba(255,255,255,.08);box-shadow:0 24px 60px rgba(0,0,0,.45);animation:tpSlide .2s cubic-bezier(.16,1,.3,1)}
.nm-inner{max-width:1280px;margin:0 auto;display:grid;grid-template-columns:250px 1fr;max-height:72vh}
.nm-sidebar{background:#071428;border-right:1px solid rgba(255,255,255,.06);padding:14px 0;overflow-y:auto}
.nm-sidebar-label{font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.3);padding:0 20px 12px;border-bottom:1px solid rgba(255,255,255,.05);margin-bottom:4px}
.nm-branch-btn{display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:13px 20px;background:transparent;border:none;border-left:3px solid transparent;font-size:13px;font-family:'DM Sans',sans-serif;color:rgba(255,255,255,.58);transition:all .14s;gap:10px;cursor:pointer}
.nm-branch-btn:hover{background:rgba(0,82,255,.1);color:rgba(255,255,255,.9)}
.nm-branch-btn.active{background:#0055CC;color:#fff;font-weight:500;border-left-color:#3399FF}
.nm-branch-count{font-size:10.5px;color:rgba(255,255,255,.4);font-family:'JetBrains Mono',monospace}
.nm-branch-btn.active .nm-branch-count{color:rgba(255,255,255,.65)}
.nm-panel{padding:22px 30px;overflow-y:auto}
.nm-panel-hdr{font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:var(--gold2);margin-bottom:16px}
.nm-course-grid{display:grid;grid-template-columns:1fr 1fr;gap:0}
.nm-clink{display:block;padding:10px 0;padding-right:16px;border-bottom:1px solid rgba(255,255,255,.06);background:transparent;border-top:none;border-left:none;border-right:none;color:rgba(255,255,255,.78);font-size:13.5px;font-family:'DM Sans',sans-serif;transition:all .14s;text-align:left;cursor:pointer;width:100%}
.nm-clink:hover{color:#fff;padding-left:6px}
.nm-clink:nth-child(odd){border-right:1px solid rgba(255,255,255,.04)}
.nm-footer{border-top:1px solid rgba(255,255,255,.07);padding-top:16px;margin-top:16px}
.nm-explore-btn{display:inline-flex;align-items:center;gap:7px;background:transparent;border:1.5px solid rgba(184,146,74,.4);color:var(--gold2);padding:9px 20px;border-radius:var(--r);font-size:12.5px;font-weight:500;transition:all .2s}
.nm-explore-btn:hover{background:rgba(184,146,74,.1);border-color:var(--gold2)}
@media(max-width:900px){
  .nm-inner{grid-template-columns:1fr;max-height:80vh}
  .nm-sidebar{flex-direction:row;overflow-x:auto;border-right:none;border-bottom:1px solid rgba(255,255,255,.07);white-space:nowrap;padding:10px 0}
  .nm-branch-btn{white-space:nowrap;border-left:none;border-bottom:3px solid transparent}
  .nm-branch-btn.active{border-left:none!important;border-bottom-color:#3399FF}
  .nm-sidebar-label{display:none}
  .nm-course-grid{grid-template-columns:1fr}
  .nm-clink:nth-child(odd){border-right:none;padding-right:0}
}

/* HERO */
.hero{min-height:100vh;display:grid;grid-template-columns:1.1fr .9fr;align-items:center;padding:0 5%;padding-top:68px;gap:64px;background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 55%,#1E3A7A 100%);position:relative;overflow:hidden}
.hero::before{content:'';position:absolute;top:-80px;right:-80px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.12),transparent 70%);pointer-events:none}
.hero-badge{display:inline-flex;align-items:center;gap:8px;background:rgba(0,82,255,.18);border:1px solid rgba(0,82,255,.4);border-radius:100px;padding:6px 16px;margin-bottom:24px;animation:fadeUp .5s ease both}
.hero-badge-dot{width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,var(--blue2),#80A8FF);animation:pulse 2s ease-in-out infinite;flex-shrink:0}
.hero-badge span{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.85)}
.hero-title{font-family:'Cormorant Garamond',serif;font-size:clamp(42px,5.2vw,68px);font-weight:300;line-height:1.1;color:#fff;margin-bottom:22px;animation:fadeUp .5s ease .1s both}
.hero-title em{font-style:italic;color:#80C4FF}
.hero-sub{color:rgba(255,255,255,.68);font-size:16px;margin-bottom:36px;line-height:1.75;max-width:510px;animation:fadeUp .5s ease .2s both}
.hero-btns{display:flex;gap:14px;flex-wrap:wrap;animation:fadeUp .5s ease .3s both}
.btn-primary{background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;padding:14px 28px;border-radius:var(--r);font-weight:500;font-size:14.5px;border:none;box-shadow:0 4px 20px rgba(0,82,255,.35);transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.btn-primary:hover{transform:translateY(-1px);filter:brightness(1.1)}
.btn-primary svg{stroke:#fff}
.btn-outline-w{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.35);padding:14px 28px;border-radius:var(--r);font-weight:400;font-size:14.5px;transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.btn-outline-w:hover{border-color:rgba(255,255,255,.7);background:rgba(255,255,255,.07)}

/* Hero visual */
.hero-visual{position:relative;height:520px;animation:fadeUp .6s ease .3s both}
.hero-card-main{position:absolute;right:0;top:50%;transform:translateY(-50%);width:320px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);border-radius:20px;padding:32px;backdrop-filter:blur(8px);box-shadow:40px 40px 80px rgba(0,0,0,.3)}
.hc-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:20px}
.hs-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px}
.hs-item{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:15px}
.hs-num{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:300;color:#fff;line-height:1}
.hs-num span{color:#80A8FF}
.hs-label{font-size:11.5px;color:rgba(255,255,255,.48);margin-top:3px}
.hero-tags{display:flex;flex-wrap:wrap;gap:7px}
.hero-tag{background:rgba(255,255,255,.08);color:rgba(255,255,255,.7);font-size:11px;padding:5px 11px;border-radius:20px;border:1px solid rgba(255,255,255,.12);font-family:'JetBrains Mono',monospace;letter-spacing:.04em}
.hero-accent{position:absolute;right:-20px;top:52px;width:158px;height:96px;background:linear-gradient(135deg,var(--blue),var(--blue2));border-radius:14px;padding:17px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:16px 16px 32px rgba(0,82,255,.4);animation:floatB 6s ease-in-out .8s infinite}
.acc-top{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.acc-val{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:300;color:#fff}
.hero-sm{position:absolute;left:-10px;bottom:90px;width:185px;background:var(--ivory);border:1px solid var(--bdr);border-radius:16px;padding:18px;box-shadow:20px 20px 40px rgba(0,0,0,.12);animation:floatB 6s ease-in-out 1.5s infinite;display:flex;flex-direction:column;gap:8px}
.sm-ico{color:var(--blue)}
.sm-ico svg{stroke:var(--blue)}
.sm-label{font-size:11px;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}
.sm-val{font-size:13.5px;font-weight:500;color:var(--navy)}

/* STATS */
.stats-bar{background:#fff;border-bottom:1px solid var(--bdrH);border-top:1px solid var(--bdrH);display:grid;grid-template-columns:repeat(4,1fr)}
.stat-item{padding:22px 24px;text-align:center;position:relative}
.stat-item+.stat-item::before{content:'';position:absolute;left:0;top:50%;transform:translateY(-50%);height:44px;width:1px;background:var(--bdrH)}
.stat-num{font-family:'Cormorant Garamond',serif;font-size:36px;font-weight:300;color:var(--navy);line-height:1;margin-bottom:4px}
.stat-num span{color:var(--blue)}
.stat-label{font-size:12.5px;color:var(--muted)}

/* SECTION COMMONS */
.sec{padding:80px 5%}
.sec-wrap{max-width:1200px;margin:0 auto}
.sec-tag{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin-bottom:14px;font-weight:500;display:flex;align-items:center;gap:7px}
.sec-tag::before{content:'✦';font-size:9px}
.sec-title{font-family:'Cormorant Garamond',serif;font-size:clamp(28px,3.8vw,50px);font-weight:300;line-height:1.15;color:var(--navy);margin-bottom:14px}
.sec-title em{font-style:italic;color:var(--blue)}
.sec-sub{font-size:15px;color:var(--muted);line-height:1.75;max-width:520px}

/* INDUSTRIES */
.industries{background:var(--cream);border-top:1px solid var(--bdr);border-bottom:1px solid var(--bdr)}
.ind-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:40px}
.ind-card{display:flex;align-items:center;gap:13px;padding:15px 17px;background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);transition:all .22s}
.ind-card:hover{border-color:rgba(0,82,255,.3);background:var(--bp);transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,82,255,.07)}
.ind-icon{width:40px;height:40px;background:var(--cream);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid var(--bdr);color:var(--muted);transition:all .22s}
.ind-card:hover .ind-icon{background:var(--bp);color:var(--blue);border-color:var(--bb)}
.ind-icon svg{stroke:currentColor}
.ind-name{font-size:13.5px;font-weight:500;color:var(--navy)}

/* PILLARS */
.pillars{background:var(--ivory)}
.pillars-hdr{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:44px}
.pillar-link{font-size:13px;color:var(--blue);font-weight:500}
.pillar-link:hover{text-decoration:underline}
.pillars-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:22px}
.pillar-card{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:28px;transition:all .25s;position:relative;overflow:hidden;display:flex;flex-direction:column}
.pillar-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(to right,var(--blue),var(--blue2));transform:scaleX(0);transform-origin:left;transition:transform .25s}
.pillar-card:hover{box-shadow:0 10px 40px rgba(0,82,255,.1);border-color:rgba(0,82,255,.25);transform:translateY(-3px)}
.pillar-card:hover::before{transform:scaleX(1)}
.pillar-icon{width:48px;height:48px;background:linear-gradient(135deg,var(--blue),var(--blue2));border-radius:13px;display:flex;align-items:center;justify-content:center;margin-bottom:18px;box-shadow:0 4px 14px rgba(0,82,255,.25);color:#fff;flex-shrink:0}
.pillar-icon svg{stroke:#fff}
.pillar-card h3{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:500;color:var(--navy);margin-bottom:10px}
.pillar-card p{color:var(--muted);font-size:13.5px;line-height:1.65;margin-bottom:14px}
.pillar-tags{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:18px}
.ptag{background:var(--cream);color:var(--muted);font-size:11.5px;padding:4px 11px;border-radius:6px;border:1px solid var(--bdr)}
.pillar-cta{display:inline-flex;align-items:center;gap:6px;color:var(--blue);font-size:13.5px;font-weight:500;margin-top:auto;background:none;border:none;padding:0;transition:gap .18s}
.pillar-cta:hover{gap:10px}
.pillar-cta svg{stroke:var(--blue)}

/* WHY */
.why-sec{background:var(--navy);padding:80px 5%}
.why-sec .sec-title{color:#fff}
.why-sec .sec-sub{color:rgba(255,255,255,.5)}
.why-sec .sec-tag{color:var(--gold2)}
.why-hdr{max-width:560px;margin-bottom:52px}
.why-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.why-card{background:rgba(255,255,255,.04);padding:34px 30px;border:1px solid rgba(255,255,255,.07);transition:background .3s}
.why-card:hover{background:rgba(255,255,255,.08)}
.why-icon{width:46px;height:46px;background:rgba(0,82,255,.18);border-radius:12px;display:flex;align-items:center;justify-content:center;margin-bottom:20px;border:1px solid rgba(0,82,255,.3);color:#80A8FF}
.why-icon svg{stroke:#80A8FF}
.why-title{font-family:'Cormorant Garamond',serif;font-size:21px;font-weight:400;color:#fff;margin-bottom:10px}
.why-desc{font-size:13.5px;color:rgba(255,255,255,.45);line-height:1.7}

/* MARKETS */
.markets{background:var(--ivory)}
.markets-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:44px}
.market-card{border-radius:var(--rl);overflow:hidden;border:1px solid var(--bdr);transition:all .22s;background:#fff}
.market-card:hover{box-shadow:0 12px 40px rgba(0,0,0,.1);transform:translateY(-3px)}
.market-hdr{padding:20px 22px;font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:500;display:flex;align-items:center;gap:10px}
.m-india .market-hdr{background:linear-gradient(135deg,#EEF4FF,#DBE8FF);color:#1E3A8A;border-bottom:2px solid #3B82F6}
.m-india .mh-icon{background:rgba(59,130,246,.15);color:#3B82F6}
.m-india .mh-icon svg{stroke:#3B82F6}
.m-me .market-hdr{background:linear-gradient(135deg,#FFFBEB,#FEF3C7);color:#78350F;border-bottom:2px solid var(--gold)}
.m-me .mh-icon{background:rgba(184,146,74,.15);color:var(--gold)}
.m-me .mh-icon svg{stroke:var(--gold)}
.m-eu .market-hdr{background:linear-gradient(135deg,#ECFDF5,#D1FAE5);color:#064E3B;border-bottom:2px solid #10B981}
.m-eu .mh-icon{background:rgba(16,185,129,.15);color:#10B981}
.m-eu .mh-icon svg{stroke:#10B981}
.mh-icon{width:30px;height:30px;border-radius:7px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.market-body{padding:16px 20px}
.market-body ul{list-style:none;display:flex;flex-direction:column}
.market-body ul li{font-size:13.5px;color:var(--muted);padding:6px 0;border-bottom:1px solid rgba(0,0,0,.05);display:flex;gap:9px;align-items:flex-start;line-height:1.5}
.market-body ul li:last-child{border-bottom:none}
.m-india li::before{content:'';width:7px;height:7px;border-radius:50%;background:#3B82F6;margin-top:5px;flex-shrink:0}
.m-me li::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--gold);margin-top:5px;flex-shrink:0}
.m-eu li::before{content:'';width:7px;height:7px;border-radius:50%;background:#10B981;margin-top:5px;flex-shrink:0}
.market-stat{display:flex;align-items:center;gap:8px;padding:10px 13px;background:var(--cream);border-radius:8px;margin-top:12px;font-size:12.5px;color:var(--muted)}
.market-stat strong{font-weight:600;color:var(--navy)}
.market-stat svg{stroke:var(--blue);flex-shrink:0}

/* CTA BANNER */
.cta-banner{background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 100%);padding:90px 5%;display:flex;align-items:center;justify-content:space-between;gap:48px;flex-wrap:wrap;position:relative;overflow:hidden}
.cta-banner::before{content:'';position:absolute;top:-60px;right:-60px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.15),transparent 70%);pointer-events:none}
.cta-text h2{font-family:'Cormorant Garamond',serif;font-size:clamp(32px,3.8vw,50px);font-weight:300;color:#fff;line-height:1.15;margin-bottom:12px;position:relative;z-index:1}
.cta-text h2 em{font-style:italic;color:#80C4FF}
.cta-text p{font-size:15px;color:rgba(255,255,255,.6);max-width:460px;position:relative;z-index:1}
.cta-actions{display:flex;flex-direction:column;gap:12px;align-items:flex-start;position:relative;z-index:1}
.btn-cta{background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;border:none;padding:15px 36px;border-radius:var(--r);font-size:14.5px;font-weight:500;transition:all .2s;box-shadow:0 4px 20px rgba(0,82,255,.4)}
.btn-cta:hover{filter:brightness(1.1);transform:translateY(-1px)}
.cta-tel{font-size:13px;color:rgba(255,255,255,.45)}

/* FORM */
.form-sec{background:var(--ivory);border-top:1px solid var(--bdr);padding:90px 5%}
.form-card{background:#fff;border:1px solid var(--bdr);border-radius:20px;box-shadow:0 4px 40px rgba(0,82,255,.07);overflow:hidden;max-width:1100px;margin:0 auto}
.form-grid{display:grid;grid-template-columns:1fr 1.6fr}
.form-info{padding:48px 40px;background:linear-gradient(160deg,var(--navy),var(--navy2));position:relative;overflow:hidden}
.form-info::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.15),transparent 70%);pointer-events:none}
.fi-inner{position:relative;z-index:1}
.fi-eyebrow{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:rgba(255,255,255,.38);margin-bottom:14px}
.form-info h2{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:300;color:#fff;margin-bottom:12px;line-height:1.2}
.form-info p{color:rgba(255,255,255,.6);font-size:14.5px;line-height:1.7;margin-bottom:28px}
.form-perk{display:flex;align-items:flex-start;gap:13px;margin-bottom:16px}
.fp-icon{width:37px;height:37px;background:rgba(255,255,255,.1);border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid rgba(255,255,255,.14);color:rgba(255,255,255,.8)}
.fp-icon svg{stroke:rgba(255,255,255,.8)}
.fp-text strong{font-weight:500;color:#fff;display:block;font-size:14px}
.fp-text span{font-size:12.5px;color:rgba(255,255,255,.48)}
.prop-form{padding:40px 44px;background:#fff}
.prop-form h3{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:400;color:var(--navy);margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid var(--bdrH)}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.form-group{margin-bottom:14px}
.form-group label{display:block;font-size:13px;font-weight:500;color:var(--ink);margin-bottom:6px}
.req{color:var(--blue)}
.form-group input,.form-group select,.form-group textarea{width:100%;padding:11px 14px;border:1.5px solid var(--bdrH);border-radius:9px;font-size:14px;font-family:'DM Sans',sans-serif;color:var(--ink);outline:none;transition:border-color .18s,box-shadow .18s;background:#fff;appearance:none}
.form-group input:focus,.form-group select:focus,.form-group textarea:focus{border-color:var(--blue);box-shadow:0 0 0 3px var(--bp)}
.form-group textarea{resize:vertical;min-height:84px}
.cb-group{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:7px}
.cb-label{display:flex;align-items:center;gap:9px;font-size:13px;color:var(--muted);cursor:pointer;background:var(--ivory);border:1.5px solid var(--bdrH);border-radius:9px;padding:10px 13px;transition:all .18s;user-select:none}
.cb-label:hover{border-color:var(--blue);background:var(--bp);color:var(--blue)}
.cb-label input{width:15px;height:15px;accent-color:var(--blue);flex-shrink:0;cursor:pointer}
.form-submit{width:100%;background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;border:none;border-radius:10px;padding:14px 24px;font-size:15px;font-weight:500;font-family:'DM Sans',sans-serif;box-shadow:0 4px 18px rgba(0,82,255,.25);transition:all .2s;margin-top:8px}
.form-submit:hover{transform:translateY(-1px);filter:brightness(1.08)}
.form-note{text-align:center;font-size:12px;color:var(--muted);margin-top:10px;display:flex;align-items:center;justify-content:center;gap:5px}
.form-note svg{stroke:var(--muted)}
.form-success{text-align:center;padding:48px 24px}
.suc-ico{width:54px;height:54px;background:linear-gradient(135deg,#16A34A,#22C55E);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;box-shadow:0 4px 16px rgba(22,163,74,.3)}
.suc-ico svg{stroke:#fff}
.form-success h4{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:400;color:var(--navy);margin-bottom:10px}
.form-success p{color:var(--muted);font-size:15px;line-height:1.7}
.form-success a{color:var(--blue)}

/* FOOTER */
.footer{background:var(--navy);padding:56px 5% 28px;color:rgba(255,255,255,.55)}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px;margin-bottom:44px}
.footer-logo{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600;color:#fff;display:inline-flex;align-items:center;gap:9px;margin-bottom:13px}
.footer-logo span{color:var(--blue2)}
.footer-tagline{font-size:13.5px;line-height:1.75;color:rgba(255,255,255,.38);max-width:260px}
.footer-col h4{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.38);margin-bottom:16px;font-weight:500}
.footer-col ul{list-style:none;display:flex;flex-direction:column;gap:10px}
.footer-col a{font-size:13.5px;color:rgba(255,255,255,.48);transition:color .2s}
.footer-col a:hover{color:#80A8FF}
.footer-bottom{border-top:1px solid rgba(255,255,255,.08);padding-top:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
.footer-copy{font-size:12.5px;color:rgba(255,255,255,.28)}
.footer-legal{display:flex;gap:18px}
.footer-legal a{font-size:12.5px;color:rgba(255,255,255,.28);transition:color .2s}
.footer-legal a:hover{color:#80A8FF}

/* ─── COURSE DETAIL ─────────────────────────────────────────────────────── */
.cd-topbar{background:var(--navy);padding:8px 5%;display:flex;align-items:center;justify-content:center;gap:24px;flex-wrap:wrap}
.cd-nav{position:sticky;top:0;z-index:200;display:flex;align-items:center;justify-content:space-between;padding:0 5%;height:64px;background:rgba(250,248,245,.96);backdrop-filter:blur(14px);border-bottom:1px solid var(--bdr)}
.cd-nav-right{display:flex;align-items:center;gap:16px}
.cd-back{display:flex;align-items:center;gap:7px;font-size:13.5px;color:var(--muted);background:none;border:none;transition:color .2s;cursor:pointer}
.cd-back:hover{color:var(--navy)}
.cd-back svg{stroke:currentColor}
.cd-enq-btn{background:var(--navy);color:#fff;border:none;padding:9px 20px;border-radius:var(--r);font-size:13px;font-weight:500;transition:background .2s}
.cd-enq-btn:hover{background:var(--blue)}
.breadcrumb{background:#fff;border-bottom:1px solid var(--bdrH);padding:11px 5%;font-size:12.5px;color:var(--muted);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.breadcrumb button{background:none;border:none;color:var(--muted);font-size:12.5px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:color .18s}
.breadcrumb button:hover{color:var(--blue)}
.bc-sep svg{stroke:var(--muted)}
.cd-hero{background:linear-gradient(135deg,#232F3E 0%,#2D3F55 100%);padding:52px 5%;position:relative;overflow:hidden}
.cd-hero::before{content:'';position:absolute;top:-60px;right:-60px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(255,153,0,.1),transparent 70%);pointer-events:none}
.cd-hero-inner{max-width:1200px;margin:0 auto;display:grid;grid-template-columns:1fr 340px;gap:48px;align-items:start;position:relative;z-index:1}
.aws-badge{display:inline-flex;align-items:center;gap:7px;background:rgba(255,153,0,.12);border:1px solid rgba(255,153,0,.3);border-radius:50px;padding:5px 14px;margin-bottom:16px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#FF9900}
.cd-hero h1{font-family:'Cormorant Garamond',serif;font-size:clamp(30px,4vw,46px);font-weight:300;color:#fff;line-height:1.15;margin-bottom:18px}
.cd-hero h1 em{font-style:normal;color:#FF9900}
.cd-desc{color:rgba(255,255,255,.65);font-size:15px;line-height:1.75;max-width:580px;margin-bottom:24px}
.cd-meta-row{display:flex;flex-wrap:wrap;gap:18px;margin-bottom:24px}
.cd-meta{display:flex;align-items:center;gap:7px;font-size:12.5px;color:rgba(255,255,255,.52)}
.cd-meta svg{stroke:rgba(255,255,255,.38);flex-shrink:0}
.cd-meta strong{color:#fff;font-weight:500}
.feat-chips{display:flex;flex-wrap:wrap;gap:7px}
.feat-chip{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:7px 13px;font-size:11.5px;color:rgba(255,255,255,.68)}
.feat-chip svg{stroke:rgba(255,255,255,.45);flex-shrink:0}
/* Enquiry card */
.enq-card{background:#fff;border-radius:var(--rl);padding:26px;box-shadow:0 8px 40px rgba(0,0,0,.25);position:sticky;top:84px}
.enq-card-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
.enq-card h3{font-family:'Cormorant Garamond',serif;font-size:21px;font-weight:400;color:var(--navy);margin-bottom:18px}
.enq-field{margin-bottom:12px}
.enq-field input,.enq-field select{width:100%;padding:10px 13px;border:1.5px solid var(--bdrH);border-radius:9px;font-size:13.5px;font-family:'DM Sans',sans-serif;color:var(--ink);outline:none;transition:border-color .18s;appearance:none;background:#fff}
.enq-field input:focus,.enq-field select:focus{border-color:var(--blue);box-shadow:0 0 0 3px var(--bp)}
.enq-submit{width:100%;background:linear-gradient(135deg,#FF9900,#F5A623);color:#232F3E;border:none;border-radius:9px;padding:13px;font-size:14.5px;font-weight:700;font-family:'DM Sans',sans-serif;transition:filter .2s;margin-top:4px}
.enq-submit:hover{filter:brightness(1.08)}
.enq-note{text-align:center;font-size:11.5px;color:var(--muted);margin-top:9px;display:flex;align-items:center;justify-content:center;gap:5px}
.enq-note svg{stroke:var(--muted)}
.enq-suc{text-align:center;padding:20px 0}
.enq-suc-ico{width:44px;height:44px;background:linear-gradient(135deg,#16A34A,#22C55E);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;box-shadow:0 4px 14px rgba(22,163,74,.3)}
.enq-suc-ico svg{stroke:#fff}
/* Content area */
.cd-content{max-width:1200px;margin:0 auto;padding:52px 5%;display:grid;grid-template-columns:1fr 340px;gap:48px;align-items:start}
.cd-main{}
.cd-sticky{position:sticky;top:84px}
.cd-block{margin-bottom:48px;padding-bottom:48px;border-bottom:1px solid var(--bdrH)}
.cd-block:last-child{border-bottom:none;margin-bottom:0;padding-bottom:0}
.sec-lbl{font-family:'JetBrains Mono',monospace;font-size:10.5px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:var(--blue);margin-bottom:10px;display:flex;align-items:center;gap:6px}
.sec-lbl::before{content:'';width:18px;height:2px;background:linear-gradient(to right,var(--blue),var(--blue2));border-radius:2px}
h2.cd-sec-title{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:400;color:var(--navy);margin-bottom:16px;line-height:1.2}
h2.cd-sec-title em{font-style:italic;color:var(--blue)}
.cd-block p{color:var(--muted);font-size:15px;line-height:1.8}
.cd-block p+p{margin-top:10px}
.feats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin-top:22px}
.feat-card{background:#fff;border:1px solid var(--bdrH);border-radius:var(--rl);padding:18px;transition:all .2s}
.feat-card:hover{border-color:var(--bb);box-shadow:0 4px 16px var(--bp);transform:translateY(-2px)}
.fc-icon{width:38px;height:38px;background:var(--bp);border-radius:10px;display:flex;align-items:center;justify-content:center;margin-bottom:10px;border:1px solid var(--bb);color:var(--blue)}
.fc-icon svg{stroke:var(--blue)}
.feat-card h4{font-size:13.5px;font-weight:500;color:var(--navy);margin-bottom:4px}
.feat-card p{font-size:12.5px;color:var(--muted);line-height:1.55}
.who-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:11px;margin-top:18px}
.who-chip{display:flex;align-items:center;gap:10px;padding:12px 15px;background:#fff;border:1px solid var(--bdrH);border-radius:var(--rl);transition:all .2s}
.who-chip:hover{border-color:var(--bb);background:var(--bp)}
.wc-ico{width:32px;height:32px;background:var(--bp);border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid var(--bb)}
.wc-ico svg{stroke:var(--blue)}
.who-chip span{font-size:13px;font-weight:500;color:var(--navy)}
.prereq-list{display:flex;flex-direction:column;gap:9px;margin-top:16px}
.prereq-item{display:flex;align-items:flex-start;gap:11px;padding:13px 16px;background:#fff;border:1px solid var(--bdrH);border-radius:10px;font-size:14px;color:var(--muted)}
.prereq-item svg{stroke:var(--blue);flex-shrink:0;margin-top:2px}
/* Accordion */
.curriculum{margin-top:18px;border:1px solid var(--bdrH);border-radius:var(--rl);overflow:hidden}
.acc-item{border-bottom:1px solid var(--bdrH)}
.acc-item:last-child{border-bottom:none}
.acc-hdr{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;cursor:pointer;background:#fff;transition:background .15s;gap:12px;width:100%;border:none;text-align:left}
.acc-hdr:hover{background:var(--cream)}
.acc-hdr.open{background:var(--bp);border-left:3px solid var(--blue)}
.acc-hl{display:flex;align-items:center;gap:11px}
.acc-num{background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;font-size:10.5px;font-weight:600;width:23px;height:23px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-family:'JetBrains Mono',monospace}
.acc-title{font-size:14px;font-weight:500;color:var(--navy);font-family:'DM Sans',sans-serif}
.acc-hr{display:flex;align-items:center;gap:9px;flex-shrink:0}
.acc-count{font-size:11px;color:var(--muted);font-family:'JetBrains Mono',monospace}
.acc-chev{color:var(--muted);display:inline-flex;transition:transform .2s}
.acc-chev.open{transform:rotate(180deg)}
.acc-chev svg{stroke:currentColor}
.acc-body{padding:4px 18px 16px 52px;background:#fff;display:none}
.acc-body.open{display:block}
.topic-grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 14px;padding-top:8px}
.topic-item{font-size:12.5px;color:var(--muted);display:flex;align-items:flex-start;gap:7px;padding:3px 0}
.topic-item::before{content:'▸';color:var(--blue);flex-shrink:0;font-size:11px;margin-top:3px}
/* Batches */
.batches-wrap{overflow-x:auto;border-radius:var(--rl);border:1px solid var(--bdrH);margin-top:18px}
.batches-table{width:100%;border-collapse:collapse;font-size:13.5px;min-width:540px}
.batches-table th{background:#232F3E;color:rgba(255,255,255,.72);padding:11px 14px;text-align:left;font-size:10.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-family:'JetBrains Mono',monospace}
.batches-table td{padding:12px 14px;border-bottom:1px solid var(--bdrH);vertical-align:middle;background:#fff;transition:background .12s}
.batches-table tr:last-child td{border-bottom:none}
.batches-table tr:hover td{background:var(--cream)}
.mode-badge{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;padding:4px 10px;border-radius:6px;font-family:'JetBrains Mono',monospace}
.mode-vilt{background:#EBF5FB;color:#1A6A9A}
.mode-class{background:#EAFAF1;color:#15803D}
.seats-low{color:#DC2626;font-weight:600}
.seats-ok{color:#16A34A}
.enroll-btn{background:#FF9900;color:#232F3E;border:none;border-radius:6px;padding:7px 15px;font-size:12px;font-weight:700;font-family:'DM Sans',sans-serif;transition:filter .15s}
.enroll-btn:hover{filter:brightness(1.08)}
/* Related */
.related-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin-top:18px}
.rel-card{background:#fff;border:1px solid var(--bdrH);border-radius:var(--rl);padding:18px;display:flex;justify-content:space-between;align-items:center;gap:14px;transition:all .2s;cursor:pointer;width:100%;border:none;text-align:left;border:1px solid var(--bdrH)}
.rel-card:hover{border-color:var(--bb);box-shadow:0 4px 16px var(--bp);transform:translateY(-2px)}
.rel-name{font-size:14px;font-weight:500;color:var(--navy);margin-bottom:3px;font-family:'DM Sans',sans-serif}
.rel-meta{font-size:12px;color:var(--muted);font-family:'JetBrains Mono',monospace}
.rel-card svg{stroke:var(--blue2);flex-shrink:0;transition:transform .18s}
.rel-card:hover svg{transform:translateX(4px)}
/* Side more */
.side-card{background:#fff;border:1px solid var(--bdrH);border-radius:var(--rl);padding:22px;margin-bottom:14px}
.side-card h4{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:400;color:var(--navy);margin-bottom:12px}
.side-link{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--bdrH);font-size:13.5px;color:var(--muted);background:none;border-top:none;border-left:none;border-right:none;width:100%;text-align:left;cursor:pointer;font-family:'DM Sans',sans-serif;transition:color .18s;gap:8px}
.side-link:last-child{border-bottom:none}
.side-link:hover{color:var(--navy)}
.side-link svg{stroke:var(--blue2);flex-shrink:0;transition:transform .18s}
.side-link:hover svg{transform:translateX(3px)}
.group-card{background:linear-gradient(135deg,var(--navy),var(--navy2));border-radius:var(--rl);padding:22px;text-align:center}
.group-card p:first-child{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.38);margin-bottom:8px}
.group-card h4{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:300;color:#fff;margin-bottom:7px;line-height:1.3}
.group-card p.sub{font-size:13px;color:rgba(255,255,255,.48);margin-bottom:16px;line-height:1.6}
.group-btn{display:inline-block;background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;border-radius:var(--r);padding:11px 22px;font-size:13.5px;font-weight:500;font-family:'DM Sans',sans-serif;border:none;cursor:pointer;transition:filter .2s}
.group-btn:hover{filter:brightness(1.1)}

/* IMPACT AT A GLANCE */
.impact-sec{background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 60%,#1E3A7A 100%);padding:64px 5%;position:relative;overflow:hidden}
.impact-sec::before{content:'';position:absolute;top:-80px;right:-80px;width:400px;height:400px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.1),transparent 70%);pointer-events:none}
.impact-inner{max-width:900px;margin:0 auto;position:relative;z-index:1}
.impact-eyebrow{font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:28px}
.impact-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px}
.impact-card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:24px 26px;transition:background .2s,border-color .2s}
.impact-card:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.18)}
.impact-num{font-family:'Cormorant Garamond',serif;font-size:clamp(36px,5vw,54px);font-weight:300;color:var(--gold2);line-height:1;margin-bottom:6px}
.impact-num span{color:var(--gold2)}
.impact-lbl{font-size:13px;color:rgba(255,255,255,.55);letter-spacing:.01em}
.impact-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
.impact-pill{font-size:11.5px;color:rgba(255,255,255,.5);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:100px;padding:5px 14px;font-family:'DM Sans',sans-serif;letter-spacing:.02em;transition:background .18s,color .18s}
.impact-pill:hover{background:rgba(255,255,255,.1);color:rgba(255,255,255,.75)}

/* RESPONSIVE */
@media(max-width:960px){
  .hero{grid-template-columns:1fr}.hero-visual{display:none}
  .cd-hero-inner,.cd-content{grid-template-columns:1fr}.enq-card,.cd-sticky{position:static}
  .why-grid{grid-template-columns:1fr 1fr}.footer-grid{grid-template-columns:1fr 1fr}
  .ind-grid{grid-template-columns:repeat(2,1fr)}.form-grid{grid-template-columns:1fr}
  .markets-grid{grid-template-columns:1fr 1fr}
  .tp-inner{grid-template-columns:1fr}
  .tp-sidebar{flex-direction:row;overflow-x:auto;border-right:none;border-bottom:1px solid rgba(255,255,255,.07);padding:10px 0}
  .tp-cat{white-space:nowrap;padding:11px 18px;border-left:none;border-bottom:3px solid transparent}
  .tp-cat.active{background:rgba(0,85,204,.2)!important;border-left:none!important;border-bottom-color:#3399FF}
  .tp-sidebar-label{display:none}
  .tp-panel{padding:20px}
  .tp-course-grid{grid-template-columns:1fr}
  .tp-clink:nth-child(odd){border-right:none;padding-right:0}
}
@media(max-width:600px){
  .nav-links{display:none}
  .pillars-grid{grid-template-columns:1fr}
  .why-grid{grid-template-columns:1fr}
  .markets-grid{grid-template-columns:1fr}
  .stats-bar{grid-template-columns:1fr 1fr}
  .feats-grid,.who-grid,.related-grid{grid-template-columns:1fr}
  .topic-grid{grid-template-columns:1fr}
  .form-row,.cb-group{grid-template-columns:1fr}
  .prop-form{padding:28px}
  .form-info{padding:32px 26px}
  .footer-grid{grid-template-columns:1fr}
}

`;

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
const IcChevD = ({ s = 14, className = "" }) => <Ic size={s} className={className} d={<path d="M6 9l6 6 6-6"/>} />;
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
    <span className="tb-item"><IcMail /> training@protecht-savvy.com</span>
    <span className="tb-sep" />
    <span className="tb-item"><IcPhone /> 080-31535341 </span>
    <span className="tb-sep" />
    <span className="tb-item"><IcGlobe /> India · Middle East · Europe</span>
  </div>
);

/* ─── ABOUT SECTIONS DATA ─────────────────────────────────────────────────── */
const ABOUT_SECTIONS = [
  { id: "company", name: "Company" },
  { id: "leadership", name: "Leadership" },
  { id: "customers", name: "Customers" },
  { id: "testimonials", name: "Testimonials" },
  { id: "partners", name: "Partners" },
  { id: "gallery", name: "Gallery" },
  { id: "media", name: "Media" },
  { id: "contact", name: "Contact" },
  { id: "careers", name: "Careers", page: "careers" },
];

/* ─── NAV DROPDOWN (generic, used for Training & About) ──────────────────── */
const NavDropdown = ({ label, items, onPick }) => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const fn = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open]);

  return (
    <li className="nav-item-drop">
      <button className={`nav-drop-btn ${open ? "open" : ""}`} onClick={() => setOpen(o => !o)} aria-expanded={open}>
        {label} <IcChevD s={14} className="chev" />
      </button>
      {open && (
        <>
          <div className="nav-drop-overlay" onClick={() => setOpen(false)} />
          <div className="nav-drop-menu">
            {items.map(item => (
              <button key={item.id} className="nav-drop-link" onClick={() => { onPick(item.id); setOpen(false); }}>
                {item.name}
              </button>
            ))}
          </div>
        </>
      )}
    </li>
  );
};

/* ─── TECH CATALOG (full mega-menu data: 21 categories, ~80 sub-groups, 278 techs) ── */
const TECH_CATALOG = [
  {
    id: "virtualization-and-hyperconverged-hci", name: "Virtualization & Hyperconverged (HCI)", isNew: false,
    groups: [
    { group: "VMware (Broadcom)", items: ["vSphere/ESXi", "vCenter", "vSAN", "NSX", "Horizon (VDI)", "Workspace ONE", "Site Recovery Manager"] },
    { group: "Citrix", items: ["Virtual Apps & Desktops", "Citrix ADC (NetScaler)", "Citrix DaaS", "Citrix Cloud", "Citrix Workspace", "Citrix Hypervisor"] },
    { group: "Nutanix", items: ["AHV", "Prism Central/Element", "Nutanix Files", "Nutanix Move", "Nutanix Era/NDB", "Nutanix Cloud Clusters"] },
    { group: "Microsoft", items: ["Hyper-V", "Azure Stack HCI", "Windows Server", "System Center (SCCM/SCOM/SCO)"] },
    { group: "Red Hat", items: ["RHV (Red Hat Virtualization)", "OpenShift Virtualization", "RHEL"] },
    { group: "Scale Computing", items: ["HC3 Platform"] },
    ],
  },
  {
    id: "compute-servers", name: "Compute / Servers", isNew: false,
    groups: [
    { group: "Dell Technologies", items: ["PowerEdge Servers", "VxRail (HCI)", "OpenManage"] },
    { group: "HPE", items: ["ProLiant Servers", "Synergy", "SimpliVity (HCI)", "OneView"] },
    { group: "Cisco", items: ["UCS (Unified Computing System)", "HyperFlex (HCI)", "Intersight"] },
    { group: "Lenovo", items: ["ThinkSystem Servers", "ThinkAgile (HCI)"] },
    { group: "IBM", items: ["Power Systems", "IBM Z (Mainframe)", "LinuxONE"] },
    ],
  },
  {
    id: "storage", name: "Storage", isNew: false,
    groups: [
    { group: "Dell", items: ["PowerStore", "PowerMax", "Unity", "Isilon/PowerScale"] },
    { group: "NetApp", items: ["ONTAP", "FAS/AFF Systems", "StorageGRID"] },
    { group: "Pure Storage", items: ["FlashArray", "FlashBlade"] },
    { group: "HPE", items: ["Nimble Storage", "Alletra", "3PAR"] },
    { group: "IBM", items: ["FlashSystem", "Spectrum family"] },
    { group: "Hitachi Vantara", items: ["VSP Storage"] },
    ],
  },
  {
    id: "networking", name: "Networking", isNew: false,
    groups: [
    { group: "Cisco", items: ["Routing & Switching", "ACI (SDN)", "Cisco DNA"] },
    { group: "Juniper Networks", items: ["Switching", "Routing", "Mist AI"] },
    { group: "F5 Networks", items: ["BIG-IP", "Load Balancer", "Application Delivery"] },
    { group: "Broadcom", items: ["Networking chipsets", "VMware NSX (post-acquisition)", "CA/Symantec enterprise software"] },
    { group: "Aruba (HPE)", items: ["Wireless", "SD-Branch"] },
    ],
  },
  {
    id: "security-network-and-endpoint", name: "Security (Network & Endpoint)", isNew: false,
    groups: [
    { group: "Palo Alto Networks", items: ["Prisma Cloud", "NGFW", "Cortex"] },
    { group: "Fortinet", items: ["FortiGate", "FortiSIEM"] },
    { group: "Check Point", items: ["NGFW", "CloudGuard"] },
    { group: "Zscaler", items: ["ZIA/ZPA (Zero Trust)"] },
    { group: "Okta", items: ["Identity & Access Management (IAM)"] },
    { group: "Tenable", items: ["Vulnerability Management"] },
    ],
  },
  {
    id: "backup-dr-and-data-protection", name: "Backup, DR & Data Protection", isNew: false,
    groups: [
    { group: "Veeam", items: ["Backup & Replication", "Cloud Backup"] },
    { group: "Commvault", items: ["Data Protection Suite"] },
    { group: "Rubrik", items: ["Cloud Data Management"] },
    { group: "Zerto", items: ["Disaster Recovery/Ransomware Resilience"] },
    ],
  },
  {
    id: "enterprise-software-middleware", name: "Enterprise Software / Middleware", isNew: false,
    groups: [
    { group: "IBM", items: ["WebSphere", "DB2", "MQ", "Sterling (B2B Integration)"] },
    { group: "Oracle", items: ["Oracle VM", "Exadata", "WebLogic", "Oracle Cloud Infrastructure (OCI)"] },
    { group: "Broadcom", items: ["CA Technologies suite (mainframe & enterprise software)"] },
    ],
  },
  {
    id: "public-cloud-hyperscalers", name: "Public Cloud (Hyperscalers)", isNew: false,
    groups: [
    { group: "Microsoft Azure", items: ["Azure Administration", "Azure Security (AZ-500)", "Azure Virtual Desktop (AVD)"] },
    { group: "Amazon Web Services (AWS)", items: ["AWS Solutions Architect", "AWS Security"] },
    { group: "Google Cloud Platform (GCP)", items: ["GCP Fundamentals", "GCP Terraform"] },
    ],
  },
  {
    id: "containers-and-kubernetes", name: "Containers & Kubernetes", isNew: false,
    groups: [
    { group: "Orchestration Platforms", items: ["Kubernetes", "Red Hat OpenShift", "VMware Tanzu", "SUSE Rancher"] },
    { group: "Containers & Packaging", items: ["Docker", "Helm", "Kustomize"] },
    { group: "Managed Kubernetes", items: ["Amazon EKS", "Azure AKS", "Google GKE"] },
    ],
  },
  {
    id: "devops-platform-engineering-and-sre", name: "DevOps, Platform Engineering & SRE", isNew: false,
    groups: [
    { group: "Infrastructure as Code", items: ["Terraform", "OpenTofu", "Ansible", "Crossplane"] },
    { group: "CI/CD & GitOps", items: ["GitHub Actions", "GitLab CI", "Jenkins", "Argo CD", "Flux"] },
    { group: "Internal Developer Platforms", items: ["Backstage", "Port", "Cortex"] },
    ],
  },
  {
    id: "observability-and-monitoring", name: "Observability & Monitoring", isNew: false,
    groups: [
    { group: "Monitoring & APM", items: ["Datadog", "Grafana", "Prometheus", "Dynatrace", "New Relic"] },
    { group: "Logs & Incident", items: ["Elastic (ELK)", "Splunk", "PagerDuty"] },
    { group: "Standards", items: ["OpenTelemetry"] },
    ],
  },
  {
    id: "web-and-full-stack-development", name: "Web & Full Stack Development", isNew: false,
    groups: [
    { group: "Frontend Frameworks", items: ["Next.js", "SvelteKit", "Astro", "Remix", "SolidJS"] },
    { group: "Languages & Styling", items: ["TypeScript", "Tailwind CSS"] },
    { group: "Runtimes", items: ["Bun", "Deno"] },
    { group: "Backend Frameworks", items: ["Spring Boot", "ASP.NET Core", "Go", "Rust", "Django", "FastAPI"] },
    { group: "AI-Assisted Development", items: ["Cursor", "Windsurf", "Tabnine", "Sourcegraph Cody"] },
    ],
  },
  {
    id: "database-tools", name: "Database Tools", isNew: false,
    groups: [
    { group: "Vector Databases", items: ["Pinecone", "Milvus", "Weaviate", "Qdrant", "pgvector"] },
    { group: "Lakehouse Formats", items: ["Apache Iceberg", "Delta Lake", "Apache Hudi"] },
    { group: "NoSQL & Graph", items: ["Redis", "Cassandra", "Neo4j", "DuckDB"] },
    { group: "Cloud Warehouses", items: ["Google BigQuery", "Amazon Redshift", "Azure Fabric"] },
    ],
  },
  {
    id: "ai-and-generative-ai", name: "AI & Generative AI", isNew: false,
    groups: [
    { group: "Foundation Models", items: ["OpenAI GPT", "Google Gemini", "Mistral", "Meta Llama", "Amazon Bedrock"] },
    { group: "Agent Frameworks", items: ["LangGraph", "OpenAI Agents SDK", "CrewAI", "AutoGen", "LlamaIndex", "Semantic Kernel"] },
    { group: "Enterprise Agent Platforms", items: ["Microsoft Copilot Studio", "Salesforce Agentforce", "ServiceNow AI Agents", "IBM watsonx Orchestrate"] },
    { group: "RAG & Orchestration", items: ["LangChain", "Haystack"] },
    { group: "MLOps / LLMOps", items: ["MLflow", "LangSmith", "Weights & Biases"] },
    { group: "Model Serving", items: ["Ollama", "vLLM", "Hugging Face"] },
    { group: "AI Governance", items: ["IBM watsonx.governance", "Credo AI", "OneTrust", "NIST AI RMF", "EU AI Act"] },
    ],
  },
  {
    id: "testing-qa-automation", name: "Testing / QA Automation", isNew: false,
    groups: [
    { group: "Modern E2E", items: ["Playwright", "Playwright MCP (AI Testing)"] },
    { group: "API Testing", items: ["Postman", "REST Assured", "Karate"] },
    { group: "Performance Testing", items: ["JMeter", "k6", "Gatling", "Locust"] },
    { group: "Mobile Testing", items: ["Appium", "Espresso", "XCUITest"] },
    { group: "AI & Visual Testing", items: ["Applitools", "Autify", "testRigor"] },
    ],
  },
  {
    id: "data-analytics-and-emerging-tech", name: "Data, Analytics & Emerging Tech", isNew: false,
    groups: [
    { group: "BI & Visualization", items: ["Tableau", "Power BI", "Looker", "Qlik"] },
    { group: "Data Engineering", items: ["dbt", "Apache Airflow", "Dagster", "Fivetran", "Airbyte"] },
    { group: "Lakehouse & Warehouse", items: ["Snowflake", "Databricks", "Microsoft Fabric"] },
    { group: "Streaming & Processing", items: ["Apache Kafka", "Apache Spark", "Apache Flink"] },
    { group: "Data Observability & Governance", items: ["Monte Carlo", "Great Expectations", "Collibra", "Alation"] },
    ],
  },
  {
    id: "enterprise-applications-erp-crm-and-itsm", name: "Enterprise Applications, ERP, CRM & ITSM", isNew: false,
    groups: [
    { group: "ERP Platforms", items: ["SAP S/4HANA", "Oracle Fusion / NetSuite", "Microsoft Dynamics 365", "Workday"] },
    { group: "CRM Platforms", items: ["Salesforce Data Cloud + Agentforce", "HubSpot"] },
    { group: "ITSM & Collaboration", items: ["BMC Helix", "Jira Service Management"] },
    { group: "iPaaS / Integration", items: ["Boomi", "Workato", "SnapLogic"] },
    { group: "RPA & Automation", items: ["UiPath", "Automation Anywhere", "Power Automate"] },
    ],
  },
  {
    id: "microsoft-power-platform", name: "Microsoft Power Platform", isNew: false,
    groups: [
    { group: "Platform Expansion", items: ["Power Automate", "Power Pages", "Dataverse", "Copilot Studio"] },
    ],
  },
  {
    id: "leadership-and-management", name: "Leadership & Management", isNew: false,
    groups: [
    { group: "AI-Era Leadership", items: ["Leading AI Transformation", "Data-Driven Decision Making"] },
    { group: "Modern Team Leadership", items: ["Hybrid / Distributed Teams", "Inclusive Leadership", "First-Time Manager"] },
    ],
  },
  {
    id: "soft-skills-and-interpersonal-effectiveness", name: "Soft Skills & Interpersonal Effectiveness", isNew: false,
    groups: [
    { group: "Communication", items: ["Business Writing (with AI)", "Presentation & Public Speaking"] },
    { group: "Thinking Skills", items: ["Critical Thinking", "Design Thinking"] },
    { group: "Workplace Effectiveness", items: ["Feedback & Difficult Conversations", "Cross-Cultural Communication", "Prompt Literacy"] },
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
                        <span className="nm2-result-path">{r.cat} · {r.group}</span>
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
                      <div className="nm2-group-title">{g.group}</div>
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
const TRAIN_MEGA_CSS = `
.nm2-item{position:static}
.nm2-menu{position:fixed;top:68px;left:0;right:0;z-index:199;background:var(--navy);
  border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08);
  box-shadow:0 26px 60px rgba(0,0,0,.45);animation:tpSlide .18s cubic-bezier(.16,1,.3,1)}

.nm2-searchrow{max-width:1320px;margin:0 auto;display:flex;align-items:center;gap:16px;
  padding:14px 30px;border-bottom:1px solid rgba(255,255,255,.07)}
.nm2-search{flex:1;display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.07);
  border:1.5px solid rgba(255,255,255,.16);border-radius:100px;padding:6px 8px 6px 18px;
  transition:border-color .18s,background .18s;max-width:620px}
.nm2-search:focus-within{border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.1)}
.nm2-search svg{stroke:rgba(255,255,255,.55);flex-shrink:0}
.nm2-search input{flex:1;border:none;outline:none;background:none;color:#fff;
  font-family:'DM Sans',sans-serif;font-size:14px;padding:6px 0}
.nm2-search input::placeholder{color:rgba(255,255,255,.45)}
.nm2-search-clear{background:rgba(255,255,255,.14);border:none;color:rgba(255,255,255,.85);
  width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  flex-shrink:0;cursor:pointer;transition:background .16s}
.nm2-search-clear:hover{background:rgba(255,255,255,.26)}
.nm2-openall{display:inline-flex;align-items:center;gap:7px;color:var(--gold2);font-size:12.5px;
  font-weight:600;font-family:'DM Sans',sans-serif;white-space:nowrap;border:1.5px solid rgba(184,146,74,.4);
  padding:9px 18px;border-radius:var(--r);transition:all .2s}
.nm2-openall:hover{background:rgba(184,146,74,.1);border-color:var(--gold2)}
.nm2-openall svg{stroke:var(--gold2)}

.nm2-inner{max-width:1320px;margin:0 auto;display:grid;grid-template-columns:280px 1fr;max-height:70vh}
.nm2-sidebar{background:#071428;border-right:1px solid rgba(255,255,255,.06);padding:12px 0;overflow-y:auto}
.nm2-sidebar-label{font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.16em;
  text-transform:uppercase;color:rgba(255,255,255,.3);padding:0 20px 10px;
  border-bottom:1px solid rgba(255,255,255,.05);margin-bottom:4px}
.nm2-cat{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;
  padding:10px 20px;background:transparent;border:none;border-left:3px solid transparent;
  font-size:12.5px;font-family:'DM Sans',sans-serif;color:rgba(255,255,255,.6);transition:all .14s;cursor:pointer}
.nm2-cat:hover{background:rgba(0,82,255,.1);color:rgba(255,255,255,.92)}
.nm2-cat.active{background:#0055CC;color:#fff;font-weight:500;border-left-color:#3399FF}
.nm2-cat-name{line-height:1.3}
.nm2-cat-count{font-size:10.5px;color:rgba(255,255,255,.4);font-family:'JetBrains Mono',monospace;flex-shrink:0}
.nm2-cat.active .nm2-cat-count{color:rgba(255,255,255,.7)}
.nm2-new{font-style:normal;font-family:'JetBrains Mono',monospace;font-size:8px;letter-spacing:.1em;
  background:var(--gold);color:#fff;border-radius:3px;padding:1px 5px;margin-left:7px;vertical-align:middle}

.nm2-panel{padding:18px 30px 26px;overflow-y:auto}
.nm2-panel-hdr{display:flex;align-items:center;justify-content:space-between;gap:12px;
  font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:500;color:#fff;
  padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid rgba(255,255,255,.08)}
.nm2-panel-all{display:inline-flex;align-items:center;gap:5px;font-family:'DM Sans',sans-serif;
  font-size:12px;font-weight:500;color:var(--gold2)}
.nm2-panel-all svg{stroke:var(--gold2)}
.nm2-cols{column-count:4;column-gap:26px}
.nm2-group{break-inside:avoid;margin-bottom:18px}
.nm2-group-title{font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:500;
  letter-spacing:.1em;text-transform:uppercase;color:var(--gold2);margin-bottom:8px}
.nm2-group-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.nm2-tech{display:block;width:100%;text-align:left;background:none;border:none;
  color:rgba(255,255,255,.74);font-family:'DM Sans',sans-serif;font-size:12.5px;
  padding:4px 0;cursor:pointer;transition:color .13s,padding .13s;line-height:1.35}
.nm2-tech:hover{color:#fff;padding-left:5px}

.nm2-results{max-width:1320px;margin:0 auto;padding:16px 30px 26px;max-height:70vh;overflow-y:auto}
.nm2-results-count{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:.08em;
  text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:14px}
.nm2-results-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.nm2-result{display:flex;flex-direction:column;gap:2px;text-align:left;background:rgba(255,255,255,.04);
  border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:11px 14px;cursor:pointer;transition:all .15s}
.nm2-result:hover{background:rgba(0,82,255,.14);border-color:rgba(0,82,255,.4);transform:translateY(-1px)}
.nm2-result-name{font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:500;color:#fff}
.nm2-result-path{font-size:11px;color:rgba(255,255,255,.45)}
.nm2-empty{color:rgba(255,255,255,.55);font-size:14px;padding:20px 0}
.nm2-more{margin-top:14px;font-size:12px;color:rgba(255,255,255,.45);font-style:italic}

@media(max-width:1100px){.nm2-cols{column-count:3}.nm2-results-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:900px){
  .nm2-inner{grid-template-columns:1fr;max-height:78vh}
  .nm2-sidebar{flex-direction:row;overflow-x:auto;border-right:none;
    border-bottom:1px solid rgba(255,255,255,.07);white-space:nowrap;padding:10px 0}
  .nm2-cat{white-space:nowrap;border-left:none;border-bottom:3px solid transparent}
  .nm2-cat.active{border-left:none;border-bottom-color:#3399FF}
  .nm2-sidebar-label{display:none}
  .nm2-cols{column-count:2}
  .nm2-results-grid{grid-template-columns:1fr}
  .nm2-openall{display:none}
}
@media(max-width:600px){.nm2-cols{column-count:1}}
`;

/* ─── TRAINING SUB-NAV + SKILLSTREAM STYLES ──────────────────────────────── */
const TR_SUBNAV_CSS = `
/* ── TRAINING SUB-NAV ─────────────────────────────────────────────────────── */
.tsn{position:sticky;top:68px;z-index:150;background:var(--navy);border-bottom:1px solid rgba(255,255,255,.08)}
.tsn-inner{max-width:1280px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:0 5%;height:52px}
.tsn-label{font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold2);white-space:nowrap}
.tsn-links{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none}
.tsn-links::-webkit-scrollbar{display:none}
.tsn-link{display:inline-flex;align-items:center;gap:6px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:rgba(255,255,255,.7);padding:8px 16px;border-radius:8px;transition:all .16s;white-space:nowrap;cursor:pointer;background:none;border:none}
.tsn-link:hover,.tsn-link.open{color:#fff;background:rgba(0,82,255,.18)}
.tsn-link .chev{transition:transform .22s;stroke:currentColor}
.tsn-link.open .chev{transform:rotate(180deg)}
/* the Courses mega panel reuses nm2-* styles — just pushed below the sub-nav */
.nm2-menu.nm2-menu--sub{top:120px}
@media(max-width:600px){.tsn-label{display:none}}

/* ── SKILLSTREAM SERVICES STRIP ───────────────────────────────────────────── */
.tsv{background:#fff;border-top:1px solid var(--bdrH);border-bottom:1px solid var(--bdr);padding:72px 5% 66px}
.tsv-hdr{text-align:center;max-width:640px;margin:0 auto}
.tsv-hdr .sec-tag{justify-content:center}
.tsv-hdr .sec-sub{margin:0 auto;text-align:center}
.tsv-cta-row{display:flex;justify-content:center;margin-top:24px}
.tsv-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-top:48px;max-width:1200px;margin-left:auto;margin-right:auto}
.tsv-card{display:flex;flex-direction:column;align-items:center;gap:16px;padding:28px 14px 24px;border-radius:var(--rl);border:1px solid transparent;background:transparent;cursor:pointer;transition:all .22s;font-family:'DM Sans',sans-serif}
.tsv-card:hover{border-color:var(--bb);background:var(--bp);transform:translateY(-3px)}
.tsv-card.featured{background:var(--cream);border:1px solid var(--bdr)}
.tsv-card.featured:hover{border-color:rgba(184,146,74,.45);background:rgba(184,146,74,.07)}
.tsv-ic{width:66px;height:66px;border-radius:50%;background:var(--cream);border:1px solid var(--bdr);display:flex;align-items:center;justify-content:center;color:var(--navy);transition:all .22s;flex-shrink:0}
.tsv-card:hover .tsv-ic{background:var(--bp);border-color:var(--bb);color:var(--blue)}
.tsv-card.featured .tsv-ic{background:#fff;color:var(--gold3)}
.tsv-ic svg{stroke:currentColor}
.tsv-name{font-size:13.5px;font-weight:600;color:var(--blue);text-align:center;line-height:1.4}
.tsv-card.featured .tsv-name{color:var(--gold3)}
@media(max-width:960px){.tsv-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:600px){.tsv-grid{grid-template-columns:repeat(2,1fr)}}
`;

/* ─── NAV ─────────────────────────────────────────────────────────────────── */
const Nav = ({ onNavigate, scrollToForm }) => {
  return (
    <nav className="main-nav">
      <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => onNavigate("home")}>
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProtechSavvy" className="nav-logo-img" />
        Protech<span>Savvy</span>
      </button>
      <ul className="nav-links">
        <li><a href="#" onClick={e => { e.preventDefault(); onNavigate("home"); }}>Home</a></li>
        <li><a href="#" onClick={e => { e.preventDefault(); onNavigate("training"); }}>Training</a></li>
        <li><a href="#" onClick={e => { e.preventDefault(); onNavigate("gifting"); }}>Gifting</a></li>
        <NavDropdown
          label="About"
          items={ABOUT_SECTIONS}
          onPick={id => {
            const item = ABOUT_SECTIONS.find(s => s.id === id);
            if (item?.page) onNavigate(item.page);
            else onNavigate("about", { section: id });
          }}
        />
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
      <p className="hero-sub">ProtechSavvy delivers customised induction programs, project-based training, and new-age technology learning — across India, Middle East and Europe.</p>
      <div className="hero-btns">
        <button className="btn-primary" onClick={scrollToForm}>Request a Training Proposal <IcArrow s={15} /></button>
        <button className="btn-outline-w" onClick={() => document.getElementById("pillars")?.scrollIntoView({ behavior: "smooth" })}>Explore Programs</button>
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
  { icon: <IcGlobe s={20} />, title: "Multi-Market Expertise", desc: "Deep experience across India, UAE, Saudi Arabia, Qatar, UK, and Europe — with cultural adaptation, language support, and local compliance knowledge." },
  { icon: <IcTrend s={20} />, title: "Measurable ROI", desc: "Every program includes pre/post assessments, skill gap reporting, and business impact metrics so L&D leaders can demonstrate training value." },
  { icon: <IcMon s={20} />, title: "Flexible Delivery Modes", desc: "Instructor-led classroom, live virtual, blended learning, or self-paced e-learning. We work with your LMS or provide our own platform." },
  { icon: <IcAward s={20} />, title: "Expert Trainers", desc: "Our faculty are industry practitioners with an average of 15+ years of real-world corporate experience each." },
  { icon: <IcHeart s={20} />, title: "End-to-End Partnership", desc: "From needs analysis through delivery and post-training reinforcement — we manage the complete learning journey as your strategic L&D partner." },
];

const WhyUs = () => (
  <section className="why-sec">
    <div className="sec-wrap">
      <div className="why-hdr">
        <div className="sec-tag">Why ProtechSavvy</div>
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
      <p>Tell us your training needs and we'll craft a customised program proposal within 24 hours. Complimentary needs assessment included.</p>
    </div>
    <div className="cta-actions">
      <button className="btn-cta" onClick={scrollToForm}>Request a Training Proposal</button>
      <span className="cta-tel">or call us at 080-31535341</span>
    </div>
  </div>
);

/* ─── PROPOSAL FORM ───────────────────────────────────────────────────────── */
const ProposalForm = ({ formRef }) => {
  const [sent, setSent] = useState(false);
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
                <p className="fi-eyebrow">Why ProtechSavvy</p>
                <h2>Everything Handled.<br />End to End.</h2>
                <p>We respond within 24 hours with a program outline tailored to your organisation's goals, team size, and industry.</p>
                {[
                  [<IcZap s={15} />, "24-Hour Response Guarantee", "Training consultants respond within one business day"],
                  [<IcTarget s={15} />, "Free Needs Assessment", "Every new client gets a complimentary 60-min consultation"],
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
              {sent ? (
                <div className="form-success">
                  <div className="suc-ico"><IcCheck s={22} /></div>
                  <h4>Your Request Is Submitted</h4>
                  <p>One of our training consultants will reach out within <strong>24 business hours</strong>.<br /><br />Email us at <a href="mailto:training@protecht-savvy.com">training@protecht-savvy.com</a></p>
                </div>
              ) : (
                <form onSubmit={e => { e.preventDefault(); setSent(true); }}>
                  <div className="form-row">
                    <div className="form-group"><label>First Name <span className="req">*</span></label><input type="text" placeholder="Rahul" required /></div>
                    <div className="form-group"><label>Last Name <span className="req">*</span></label><input type="text" placeholder="Sharma" required /></div>
                  </div>
                  <div className="form-group"><label>Business Email <span className="req">*</span></label><input type="email" placeholder="rahul@company.com" required /></div>
                  <div className="form-group"><label>Organisation <span className="req">*</span></label><input type="text" placeholder="Your Company Ltd." required /></div>
                  <div className="form-group"><label>Your Role</label><input type="text" placeholder="HR Director / L&D Manager" /></div>
                  <div className="form-row">
                    <div className="form-group"><label>Team Size</label><select><option value="">Select size</option>{["< 25", "25 – 100", "100 – 500", "500 – 1,000", "> 1,000"].map(o => <option key={o}>{o}</option>)}</select></div>
                    <div className="form-group"><label>Region</label><input type="text" placeholder="e.g. India, UAE, Europe" /></div>
                  </div>
                  <div className="form-group">
                    <label>Training Areas of Interest</label>
                    <textarea placeholder="e.g. Induction Training, Project-Based Training, New-Age Technology, AWS Training, Custom / Bespoke..." />
                  </div>
                  <div className="form-group"><label>Tell Us More</label><textarea placeholder="Describe what you're looking to achieve, any specific topics, timeline, or other context..." /></div>
                  <button type="submit" className="form-submit">Submit Training Request</button>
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
const Footer = ({ onNavigate, scrollToForm }) => (
  <footer className="footer">
    <div className="sec-wrap">
      <div className="footer-grid">
        <div>
          <button className="footer-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={() => onNavigate("home")}>
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProtechSavvy" className="nav-logo-img" />
            Protech<span>Savvy</span>
          </button>
          <p className="footer-tagline">B2B corporate training specialists helping organisations across India, the Middle East, and Europe build future-ready, high-performing teams.</p>
        </div>
        <div className="footer-col">
          <h4>Training</h4>
          <ul>
            {["New-Age Technology", "Project-Based Training", "Induction Training", "Custom Programs"].map(l => <li key={l}><a href="#" onClick={scrollToForm}>{l}</a></li>)}
          </ul>
        </div>
        <div className="footer-col">
          <h4>AWS Programs</h4>
          <ul>
            {["Cloud Practitioner", "Solutions Architect", "Developer Associate", "DevOps Professional", "Security Specialty"].map(l => <li key={l}><a href="#">{l}</a></li>)}
          </ul>
        </div>
        <div className="footer-col">
          <h4>Company</h4>
          <ul>
            {["About Us", "Our Trainers", "Industries", "Global Markets", "Contact Us"].map(l => <li key={l}><a href="#">{l}</a></li>)}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span className="footer-copy">© 2026 ProtechSavvy. All rights reserved.</span>
        <div className="footer-legal">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Use</a>
          <a href="#">Sitemap</a>
        </div>
      </div>
    </div>
  </footer>
);

/* ════════════════════════════════════════════════════════════════════════════
   HOME PAGE V2 — structure modeled on 4syz.com, rebuilt in the navy/gold/blue
   design system (Cormorant Garamond · DM Sans · JetBrains Mono).
   ════════════════════════════════════════════════════════════════════════════ */

const HOME_V2_CSS = `
/* ── 1. TICKER ─────────────────────────────────────────────────────────── */
@keyframes hvTicker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
.hv-ticker{background:var(--navy);border-bottom:1px solid rgba(255,255,255,.07);overflow:hidden;position:relative}
.hv-ticker-track{display:flex;width:max-content;animation:hvTicker 28s linear infinite}
.hv-ticker-track:hover{animation-play-state:paused}
.hv-ticker-seg{display:flex;align-items:center;gap:18px;padding:9px 34px;white-space:nowrap;
  font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.08em;color:rgba(255,255,255,.62)}
.hv-ticker-seg em{font-style:normal;color:var(--gold2)}
.hv-ticker-btn{background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;border:none;
  border-radius:100px;padding:4px 15px;font-size:11px;font-weight:600;font-family:'DM Sans',sans-serif;
  letter-spacing:.02em;cursor:pointer;transition:filter .18s;flex-shrink:0}
.hv-ticker-btn:hover{filter:brightness(1.12)}

/* ── 3. HERO V2 ────────────────────────────────────────────────────────── */
.hv-hero{display:grid;grid-template-columns:1.15fr .85fr;gap:60px;align-items:center;
  padding:76px 5% 70px;background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 55%,#1E3A7A 100%);
  position:relative;overflow:hidden}
.hv-hero::before{content:'';position:absolute;top:-90px;right:-90px;width:540px;height:540px;border-radius:50%;
  background:radial-gradient(circle,rgba(0,82,255,.12),transparent 70%);pointer-events:none}
.hv-hero-left{position:relative;z-index:1}
.hv-hero .hero-badge{margin-bottom:26px}
.hv-hero-title{font-family:'Cormorant Garamond',serif;font-size:clamp(42px,5.4vw,70px);font-weight:300;
  line-height:1.06;color:#fff;margin-bottom:22px;animation:fadeUp .5s ease .08s both}
.hv-hero-title em{font-style:italic;color:#80C4FF}
.hv-hero-sub{color:rgba(255,255,255,.66);font-size:16px;line-height:1.75;max-width:520px;
  margin-bottom:34px;animation:fadeUp .5s ease .16s both}
.hv-hero-btns{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:36px;animation:fadeUp .5s ease .24s both}
.hv-trust{display:flex;align-items:center;gap:16px;flex-wrap:wrap;animation:fadeUp .5s ease .32s both}
.hv-trust-lbl{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;
  text-transform:uppercase;color:rgba(255,255,255,.35)}
.hv-trust-item{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:400;color:#fff;white-space:nowrap}
.hv-trust-item b{color:var(--gold2);font-weight:600}
.hv-trust-sep{width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.25);flex-shrink:0}

/* right rail — vertical quick-cards */
.hv-rail{position:relative;z-index:1;animation:fadeUp .6s ease .3s both}
.hv-rail-lbl{display:flex;align-items:center;justify-content:space-between;
  font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;
  color:rgba(255,255,255,.38);margin-bottom:14px;padding:0 4px}
.hv-rail-lbl em{font-style:normal;color:var(--gold2)}
.hv-vcards{display:flex;flex-direction:column;gap:10px}
.hv-vcard{display:flex;align-items:center;gap:15px;width:100%;text-align:left;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;
  padding:16px 18px;backdrop-filter:blur(6px);cursor:pointer;transition:all .2s}
.hv-vcard:hover{background:rgba(0,82,255,.16);border-color:rgba(0,82,255,.45);transform:translateX(4px)}
.hv-vcard-ic{width:42px;height:42px;border-radius:11px;background:rgba(0,82,255,.2);
  border:1px solid rgba(0,82,255,.35);display:flex;align-items:center;justify-content:center;
  color:#80A8FF;flex-shrink:0}
.hv-vcard-ic svg{stroke:#80A8FF}
.hv-vcard-name{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:500;color:#fff;line-height:1.15}
.hv-vcard-meta{font-size:11.5px;color:rgba(255,255,255,.48);margin-top:3px;
  font-family:'JetBrains Mono',monospace;letter-spacing:.03em}
.hv-vcard>svg{margin-left:auto;stroke:rgba(255,255,255,.4);flex-shrink:0;transition:transform .2s}
.hv-vcard:hover>svg{transform:translateX(4px);stroke:#80C4FF}
.hv-rail-cta{margin-top:12px;width:100%;background:transparent;border:1.5px solid rgba(184,146,74,.45);
  color:var(--gold2);border-radius:var(--r);padding:12px;font-size:13px;font-weight:500;
  font-family:'DM Sans',sans-serif;transition:all .2s;cursor:pointer}
.hv-rail-cta:hover{background:rgba(184,146,74,.12);border-color:var(--gold2)}

/* ── 5. LOGO MARQUEE ───────────────────────────────────────────────────── */
.hv-logos{background:#fff;border-bottom:1px solid var(--bdrH);padding:34px 0 30px}
.hv-logos-lbl{text-align:center;font-family:'JetBrains Mono',monospace;font-size:10px;
  letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:22px}
.hv-logos-wrap{overflow:hidden;width:100%;
  mask-image:linear-gradient(to right,transparent 0%,#000 8%,#000 92%,transparent 100%);
  -webkit-mask-image:linear-gradient(to right,transparent 0%,#000 8%,#000 92%,transparent 100%)}
.hv-logos-track{display:flex;gap:18px;width:max-content;animation:hvTicker 24s linear infinite}
.hv-logos-track:hover{animation-play-state:paused}
.hv-logo-badge{background:var(--ivory);border:1px solid var(--bdrH);border-radius:12px;
  padding:12px 26px;display:flex;align-items:center;justify-content:center;flex-shrink:0;
  min-width:160px;height:76px}
.hv-logo-badge img{max-width:130px;max-height:50px;object-fit:contain;display:block;
  filter:grayscale(1);opacity:.75;transition:filter .2s,opacity .2s}
.hv-logo-badge:hover img{filter:none;opacity:1}

/* ── 6. BRAND ARCHITECTURE ─────────────────────────────────────────────── */
.hv-brand{background:var(--cream);border-top:1px solid var(--bdr);border-bottom:1px solid var(--bdr);padding:84px 5%}
.hv-brand-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:46px}
.hv-bcard{position:relative;overflow:hidden;border-radius:var(--rl);padding:30px 28px 34px;
  min-height:250px;display:flex;flex-direction:column;transition:transform .22s,box-shadow .22s}
.hv-bcard:hover{transform:translateY(-4px);box-shadow:0 16px 44px rgba(11,30,61,.14)}
.hv-bcard-tag{font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.15em;
  text-transform:uppercase;margin-bottom:18px;display:flex;align-items:center;gap:7px}
.hv-bcard h3{font-family:'Cormorant Garamond',serif;font-size:27px;font-weight:500;margin-bottom:5px;line-height:1.1}
.hv-bcard-sub{font-size:12.5px;font-family:'JetBrains Mono',monospace;letter-spacing:.05em;margin-bottom:16px}
.hv-bcard p{font-size:13.5px;line-height:1.7;max-width:290px}
.hv-bcard-mono{position:absolute;right:-14px;bottom:-34px;font-family:'Cormorant Garamond',serif;
  font-size:150px;font-weight:600;line-height:1;pointer-events:none;user-select:none}
.hv-bcard.parent{background:linear-gradient(150deg,var(--navy),var(--navy2));color:rgba(255,255,255,.6)}
.hv-bcard.parent .hv-bcard-tag{color:var(--gold2)}
.hv-bcard.parent h3{color:#fff}
.hv-bcard.parent .hv-bcard-sub{color:rgba(255,255,255,.45)}
.hv-bcard.parent .hv-bcard-mono{color:rgba(255,255,255,.06)}
.hv-bcard.train{background:#fff;border:1px solid var(--bdr);border-top:3px solid var(--blue);color:var(--muted)}
.hv-bcard.train .hv-bcard-tag{color:var(--blue)}
.hv-bcard.train h3{color:var(--navy)}
.hv-bcard.train .hv-bcard-sub{color:var(--muted)}
.hv-bcard.train .hv-bcard-mono{color:rgba(0,82,255,.06)}
.hv-bcard.gift{background:#fff;border:1px solid var(--bdr);border-top:3px solid var(--gold);color:var(--muted)}
.hv-bcard.gift .hv-bcard-tag{color:var(--gold3)}
.hv-bcard.gift h3{color:var(--navy)}
.hv-bcard.gift .hv-bcard-sub{color:var(--muted)}
.hv-bcard.gift .hv-bcard-mono{color:rgba(184,146,74,.1)}

/* ── 7. SERVICES TABS ──────────────────────────────────────────────────── */
.hv-svc{background:var(--ivory);padding:84px 5%}
.hv-svc-tabs{display:flex;gap:10px;margin:40px 0 34px;flex-wrap:wrap}
.hv-svc-tab{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--bdr);
  border-radius:100px;padding:11px 24px 11px 14px;cursor:pointer;transition:all .18s;
  font-family:'DM Sans',sans-serif}
.hv-svc-tab:hover{border-color:rgba(0,82,255,.3)}
.hv-svc-tab.active{background:var(--navy);border-color:var(--navy)}
.hv-svc-tab-num{width:30px;height:30px;border-radius:50%;background:var(--cream);
  display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;
  font-size:11px;font-weight:600;color:var(--gold3);flex-shrink:0;transition:all .18s}
.hv-svc-tab.active .hv-svc-tab-num{background:rgba(184,146,74,.22);color:var(--gold2)}
.hv-svc-tab-name{font-size:14px;font-weight:500;color:var(--navy)}
.hv-svc-tab.active .hv-svc-tab-name{color:#fff}
.hv-svc-panel{display:grid;grid-template-columns:1.25fr .75fr;gap:28px;align-items:start;animation:fadeIn .28s ease}
.hv-svc-main{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:34px}
.hv-svc-eyebrow{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;
  text-transform:uppercase;color:var(--gold3);margin-bottom:10px}
.hv-svc-main h3{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:400;
  color:var(--navy);margin-bottom:10px;line-height:1.15}
.hv-svc-main h3 em{font-style:italic;color:var(--blue)}
.hv-svc-desc{font-size:14px;color:var(--muted);line-height:1.75;margin-bottom:26px;max-width:520px}
.hv-feat-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 22px;margin-bottom:26px}
.hv-feat{display:flex;gap:12px;align-items:flex-start}
.hv-feat-dot{width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--blue2));
  flex-shrink:0;margin-top:6px}
.hv-feat strong{display:block;font-size:14px;font-weight:500;color:var(--navy);margin-bottom:3px}
.hv-feat span{font-size:12.5px;color:var(--muted);line-height:1.55}
.hv-svc-link{display:inline-flex;align-items:center;gap:7px;color:var(--blue);font-size:13.5px;
  font-weight:500;background:none;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;
  transition:gap .18s;padding:0}
.hv-svc-link:hover{gap:11px}
.hv-svc-link svg{stroke:var(--blue)}
.hv-tiers{background:linear-gradient(160deg,var(--navy),var(--navy2));border-radius:var(--rl);
  padding:26px 24px;position:relative;overflow:hidden}
.hv-tiers::before{content:'';position:absolute;top:-50px;right:-50px;width:180px;height:180px;
  border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.16),transparent 70%);pointer-events:none}
.hv-tiers-lbl{display:flex;justify-content:space-between;align-items:center;
  font-family:'JetBrains Mono',monospace;font-size:9.5px;letter-spacing:.15em;text-transform:uppercase;
  color:rgba(255,255,255,.4);margin-bottom:16px;position:relative;z-index:1}
.hv-tiers-lbl em{font-style:normal;color:var(--gold2)}
.hv-tier{display:flex;gap:14px;align-items:flex-start;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:15px 16px;margin-bottom:10px;
  position:relative;z-index:1;transition:background .2s,border-color .2s}
.hv-tier:hover{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.18)}
.hv-tier-ic{width:36px;height:36px;border-radius:9px;background:rgba(184,146,74,.16);
  border:1px solid rgba(184,146,74,.35);display:flex;align-items:center;justify-content:center;
  flex-shrink:0;color:var(--gold2)}
.hv-tier-ic svg{stroke:var(--gold2)}
.hv-tier-name{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:500;color:#fff;line-height:1.1}
.hv-tier-desc{font-size:12px;color:rgba(255,255,255,.5);line-height:1.55;margin-top:4px}
.hv-tier-meta{margin-left:auto;flex-shrink:0;font-family:'JetBrains Mono',monospace;font-size:10px;
  color:var(--gold2);background:rgba(184,146,74,.12);border:1px solid rgba(184,146,74,.3);
  border-radius:100px;padding:4px 10px;white-space:nowrap;align-self:flex-start}
.hv-tiers-cta{width:100%;margin-top:6px;background:linear-gradient(135deg,var(--blue),var(--blue2));
  color:#fff;border:none;border-radius:9px;padding:12px;font-size:13.5px;font-weight:500;
  font-family:'DM Sans',sans-serif;cursor:pointer;transition:filter .2s;position:relative;z-index:1}
.hv-tiers-cta:hover{filter:brightness(1.1)}

/* ── 8. WHY V2 ─────────────────────────────────────────────────────────── */
.hv-why{background:var(--navy);padding:84px 5%;position:relative;overflow:hidden}
.hv-why::before{content:'';position:absolute;top:-80px;left:-80px;width:400px;height:400px;border-radius:50%;
  background:radial-gradient(circle,rgba(0,82,255,.09),transparent 70%);pointer-events:none}
.hv-why .sec-wrap{position:relative;z-index:1}
.hv-why .sec-tag{color:var(--gold2)}
.hv-why .sec-title{color:#fff}
.hv-why .sec-title em{color:#80C4FF}
.hv-why .sec-sub{color:rgba(255,255,255,.5)}
.hv-why-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;margin:44px 0 26px}
.hv-why-stat{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);padding:26px 24px}
.hv-why-stat-num{font-family:'Cormorant Garamond',serif;font-size:clamp(34px,3.6vw,48px);
  font-weight:300;color:var(--gold2);line-height:1}
.hv-why-stat-lbl{font-size:12.5px;color:rgba(255,255,255,.48);margin-top:7px}
.hv-quote{background:rgba(0,82,255,.1);border:1px solid rgba(0,82,255,.25);border-radius:var(--rl);
  padding:30px 34px;margin-bottom:26px}
.hv-quote p{font-family:'Cormorant Garamond',serif;font-size:clamp(19px,2.2vw,24px);font-weight:300;
  font-style:italic;color:#fff;line-height:1.5;margin-bottom:12px}
.hv-quote span{font-size:12.5px;color:rgba(255,255,255,.45);font-family:'JetBrains Mono',monospace;letter-spacing:.04em}
.hv-why-points{display:grid;grid-template-columns:repeat(4,1fr);gap:2px}
.hv-why-point{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);
  padding:26px 24px;transition:background .3s}
.hv-why-point:hover{background:rgba(255,255,255,.08)}
.hv-why-point-num{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--gold2);
  letter-spacing:.1em;margin-bottom:14px}
.hv-why-point h4{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:400;color:#fff;margin-bottom:8px}
.hv-why-point p{font-size:12.5px;color:rgba(255,255,255,.45);line-height:1.65}

/* ── 9. GIFTING SPOTLIGHT ──────────────────────────────────────────────── */
.hv-gift{background:var(--ivory);padding:84px 5%;border-bottom:1px solid var(--bdr)}
.hv-gift-grid{display:grid;grid-template-columns:1fr 1fr;gap:52px;align-items:center}
.hv-gift .sec-tag{color:var(--gold)}
.hv-gift-cats{display:flex;flex-direction:column;gap:10px;margin:26px 0}
.hv-gift-cat{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid var(--bdr);
  border-radius:12px;padding:14px 18px;transition:all .2s;cursor:pointer;width:100%;text-align:left}
.hv-gift-cat:hover{border-color:rgba(184,146,74,.45);background:rgba(184,146,74,.05);transform:translateX(4px)}
.hv-gift-cat-ic{width:38px;height:38px;border-radius:10px;background:rgba(184,146,74,.1);
  border:1px solid rgba(184,146,74,.28);display:flex;align-items:center;justify-content:center;
  color:var(--gold3);flex-shrink:0}
.hv-gift-cat-ic svg{stroke:var(--gold3)}
.hv-gift-cat strong{display:block;font-size:14.5px;font-weight:500;color:var(--navy)}
.hv-gift-cat span{font-size:12px;color:var(--muted)}
.hv-gift-btns{display:flex;gap:12px;flex-wrap:wrap}
.hv-gift-btn{background:var(--navy);color:#fff;border:none;padding:13px 26px;border-radius:var(--r);
  font-size:14px;font-weight:500;font-family:'DM Sans',sans-serif;cursor:pointer;transition:background .2s;
  display:inline-flex;align-items:center;gap:8px}
.hv-gift-btn:hover{background:var(--blue)}
.hv-gift-btn svg{stroke:#fff}
.hv-gift-btn.ghost{background:transparent;border:1.5px solid var(--bdr);color:var(--navy)}
.hv-gift-btn.ghost:hover{border-color:var(--gold);color:var(--gold3);background:rgba(184,146,74,.06)}
.hv-gift-visual{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.hv-gift-mini{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:22px;
  transition:all .22s}
.hv-gift-mini:hover{border-color:rgba(184,146,74,.4);box-shadow:0 10px 30px rgba(184,146,74,.12);transform:translateY(-3px)}
.hv-gift-mini-ic{width:40px;height:40px;border-radius:10px;
  background:linear-gradient(135deg,var(--gold),var(--gold2));display:flex;align-items:center;
  justify-content:center;margin-bottom:14px;color:#fff;box-shadow:0 4px 12px rgba(184,146,74,.3)}
.hv-gift-mini-ic svg{stroke:#fff}
.hv-gift-mini h4{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:500;
  color:var(--navy);margin-bottom:5px}
.hv-gift-mini p{font-size:12px;color:var(--muted);line-height:1.55}
.hv-gift-mini.wide{grid-column:1/-1;display:flex;align-items:center;gap:16px;
  background:linear-gradient(135deg,var(--navy),var(--navy2));border:none}
.hv-gift-mini.wide .hv-gift-mini-ic{margin-bottom:0;flex-shrink:0}
.hv-gift-mini.wide h4{color:#fff;margin-bottom:2px}
.hv-gift-mini.wide p{color:rgba(255,255,255,.5)}

/* ── 10. HOW IT WORKS ──────────────────────────────────────────────────── */
.hv-how{background:var(--cream);border-top:1px solid var(--bdr);padding:84px 5%}
.hv-how-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:46px}
.hv-step{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:28px 26px;
  position:relative;transition:all .22s;display:flex;flex-direction:column}
.hv-step:hover{transform:translateY(-3px);box-shadow:0 12px 34px rgba(0,82,255,.09);border-color:rgba(0,82,255,.25)}
.hv-step-num{font-family:'Cormorant Garamond',serif;font-size:44px;font-weight:300;
  color:rgba(0,82,255,.18);line-height:1;margin-bottom:16px}
.hv-step h4{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:500;
  color:var(--navy);margin-bottom:9px}
.hv-step p{font-size:13px;color:var(--muted);line-height:1.65;margin-bottom:18px}
.hv-step-when{margin-top:auto;align-self:flex-start;font-family:'JetBrains Mono',monospace;
  font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold3);
  background:rgba(184,146,74,.1);border:1px solid rgba(184,146,74,.28);border-radius:100px;padding:5px 12px}
.hv-step-arrow{position:absolute;top:32px;right:-15px;z-index:2;color:var(--gold);display:flex}
.hv-step-arrow svg{stroke:var(--gold)}

/* ── RESPONSIVE ────────────────────────────────────────────────────────── */
@media(max-width:1024px){
  .hv-brand-grid{grid-template-columns:1fr;max-width:520px}
  .hv-why-points{grid-template-columns:1fr 1fr}
}
@media(max-width:960px){
  .hv-hero{grid-template-columns:1fr;gap:44px}
  .hv-svc-panel{grid-template-columns:1fr}
  .hv-gift-grid{grid-template-columns:1fr;gap:36px}
  .hv-how-grid{grid-template-columns:1fr 1fr}
  .hv-step-arrow{display:none}
}
@media(max-width:600px){
  .hv-why-stats{grid-template-columns:1fr 1fr}
  .hv-why-points{grid-template-columns:1fr}
  .hv-how-grid{grid-template-columns:1fr}
  .hv-feat-grid{grid-template-columns:1fr}
  .hv-trust{gap:10px}
  .hv-gift-visual{grid-template-columns:1fr}
}
`;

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
    <em>·</em> Trusted by 100+ enterprises across India, Middle East &amp; Europe
    <em>·</em> Get a free training needs assessment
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
  { ic: <IcCloud s={19} />,  name: "Technology Training",     meta: "AI · Cloud · DevOps · 270+ Topics",   go: "training" },
  { ic: <IcGift s={19} />,   name: "Corporate Gifting",       meta: "Bulk Orders · Custom Branding",       go: "gifting" },
];

const HeroV2 = ({ navigate, scrollToForm }) => (
  <section className="hv-hero">
    <div className="hv-hero-left">
      <div className="hero-badge">
        <span className="hero-badge-dot" />
        <span>Bengaluru-Based · Serving India, ME &amp; Europe</span>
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
      <div className="hv-rail-lbl"><span>ProtechSavvy Platform</span><em>End-to-End</em></div>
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
        <p className="sec-sub">ProtechSavvy unifies enterprise learning and corporate gifting under one leadership — every engagement handled to the same premium standard, with zero accountability gaps.</p>
      </div>
      <div className="hv-brand-grid">
        <div className="hv-bcard parent">
          <div className="hv-bcard-tag">✦ Parent Brand · Single Point of Accountability</div>
          <h3>ProtechSavvy</h3>
          <div className="hv-bcard-sub">Unified Learning &amp; Gifting</div>
          <p>The brand that orchestrates it all. Professional, reliable and outcome-driven — one contract, one SLA, one team answerable for everything.</p>
          <span className="hv-bcard-mono">PS</span>
        </div>
        <div className="hv-bcard train">
          <div className="hv-bcard-tag">Vertical 01 · Learning</div>
          <h3>Training</h3>
          <div className="hv-bcard-sub">Programs · Workshops</div>
          <p>Customised induction, project-based and new-age technology programs across 270+ topics, delivered by expert industry practitioners.</p>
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
      { t: "270+ Technology Topics", d: "AI, Cloud, DevOps, Security, Data — the full modern enterprise stack." },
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
      { t: "100% On-Time Delivery", d: "Reliable dispatch across India, the Middle East and Europe." },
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
  { t: "Multi-Market Delivery", d: "On-ground and virtual delivery across India, UAE, Saudi Arabia, Qatar, the UK and Europe — with local compliance knowledge." },
  { t: "Proactive, Not Reactive", d: "Batches pre-planned, assessments scheduled, gifting deadlines tracked — we flag things before you have to ask." },
  { t: "Enterprise & GCC Ready", d: "MSAs, SLAs, compliance documentation and reporting standards built for large organisations and capability centres." },
];

const WhyV2 = () => (
  <section className="hv-why">
    <div className="sec-wrap">
      <div style={{ maxWidth: 560 }}>
        <div className="sec-tag">Why ProtechSavvy</div>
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
        <p>"ProtechSavvy took our L&D calendar from scattered vendors to one accountable partner. Programs land on time, and our teams actually rate the trainers."</p>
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
  { ic: <IcBox s={17} />,   t: "Corporate Hampers",       d: "For clients, employees & key partners" },
  { ic: <IcSpark s={17} />, t: "Festive Collections",     d: "Diwali, Christmas, Women's Day & more" },
  { ic: <IcTag s={17} />,   t: "Branded Merchandise",     d: "Apparel, tech, drinkware & bags with your logo" },
  { ic: <IcLeaf s={17} />,  t: "Sustainable Gifting",     d: "Eco-conscious choices for mindful brands" },
];
const hvGiftMinis = () => [
  { ic: <IcHeart s={17} />, t: "Employee Recognition", d: "Anniversaries, onboarding kits and milestones." },
  { ic: <IcTrend s={17} />, t: "Client Gifting",       d: "Lasting impressions on prospects and partners." },
  { ic: <IcEdit s={17} />,  t: "Custom Branding",      d: "Full logo and message customisation on every item." },
  { ic: <IcTruck s={17} />, t: "Pan-Region Delivery",  d: "On-time dispatch across India, ME and Europe." },
];

const GiftingSpotlight = ({ navigate, scrollToForm }) => (
  <section className="hv-gift">
    <div className="sec-wrap">
      <div className="hv-gift-grid">
        <div>
          <div className="sec-tag">ProtechSavvy Gifting</div>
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
              <h4>Save up to 70% on bulk orders</h4>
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
  { n: "01", t: "Discovery Call",    d: "A 30-minute conversation about your teams, goals, timelines and budget. We listen first, then propose.",              when: "Week 1" },
  { n: "02", t: "Custom Proposal",   d: "A tailored plan for training, gifting or both — transparent pricing, clear deliverables, no generic packages.",      when: "Week 1–2" },
  { n: "03", t: "Onboarding & Delivery", d: "Batches scheduled, trainers assigned, gifting sourced and branded — with zero disruption to your calendar.",      when: "Week 2–3" },
  { n: "04", t: "Measure & Grow",    d: "Assessment reports shared, feedback reviewed, and the next quarter planned. Your partnership, ongoing.",              when: "Ongoing" },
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
            <span className="hv-step-when">{s.when}</span>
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

const EnquiryCard = ({ scrollTo }) => {
  const [sent, setSent] = useState(false);
  return (
    <div className="enq-card">
      <div className="enq-card-label">Quick Enquiry</div>
      <h3>Get Course Details &amp; Pricing</h3>
      {sent ? (
        <div className="enq-suc">
          <div className="enq-suc-ico"><IcCheck s={20} /></div>
          <p style={{ fontWeight: 500, color: "var(--navy)", marginBottom: 4 }}>Enquiry Received!</p>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>We'll reach out within 24 hours.</p>
        </div>
      ) : (
        <form onSubmit={e => { e.preventDefault(); setSent(true); }}>
          <div className="enq-field"><input type="text" placeholder="Full Name *" required /></div>
          <div className="enq-field"><input type="email" placeholder="Business Email *" required /></div>
          <div className="enq-field"><input type="text" placeholder="Organisation *" required /></div>
          <div className="enq-field"><input type="text" placeholder="Region" /></div>
          <div className="enq-field"><select><option value="">Preferred Mode</option>{["Virtual ILT", "Classroom (In-Person)", "Blended"].map(o => <option key={o}>{o}</option>)}</select></div>
          <button type="submit" className="enq-submit">Enquire Now</button>
          <p className="enq-note"><IcLock s={12} /> Response within 24 hours</p>
        </form>
      )}
    </div>
  );
};

const CourseDetailPage = ({ course, onBack }) => {
  const enqRef = useRef(null);
  const scrollToEnq = () => enqRef.current?.scrollIntoView({ behavior: "smooth" });
  const name = course?.name || "Advanced Architecting on AWS";
  return (
    <>
      <div className="cd-topbar">
        <span className="tb-item"><IcMail /> training@protecht-savvy.com</span>
        <span className="tb-sep" />
        <span className="tb-item"><IcPhone /> 080-31535341</span>
      </div>
      <nav className="cd-nav">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={onBack}>
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProtechSavvy" className="nav-logo-img" />
          Protech<span>Savvy</span>
        </button>
        <div className="cd-nav-right">
          <button className="cd-back" onClick={onBack}><IcChevD s={16} style={{ transform: "rotate(90deg)" }} /> All Programs</button>
          <button className="cd-enq-btn" onClick={scrollToEnq}>Enquire Now</button>
        </div>
      </nav>
      <div className="breadcrumb">
        <button onClick={onBack}>Home</button>
        <span className="bc-sep"><IcChevR s={12} /></span>
        <button onClick={onBack}>Training Catalog</button>
        <span className="bc-sep"><IcChevR s={12} /></span>
        <button onClick={onBack}>Amazon Web Services (AWS)</button>
        <span className="bc-sep"><IcChevR s={12} /></span>
        <span style={{ color: "var(--ink)" }}>{name}</span>
      </div>
      <section className="cd-hero">
        <div className="cd-hero-inner">
          <div>
            <div className="aws-badge"><IcCloud s={12} /> Amazon Web Services — Authorized Training</div>
            <h1>Advanced Architecting<br />on <em>AWS</em></h1>
            <p className="cd-desc">Build and optimise complex, scalable cloud architectures on AWS. This advanced course covers multi-account strategies, hybrid networking, deployment automation, and operational excellence for senior cloud engineers and architects.</p>
            <div className="cd-meta-row">
              {[["3 Days", <Ic size={15} d={<><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/></>}/>], ["Advanced (300-level)", <IcTrend s={15} />], ["Virtual ILT / Classroom", <IcMon s={15} />]].map(([label, icon]) => (
                <span key={label} className="cd-meta">{icon}<strong>{label}</strong></span>
              ))}
            </div>
            <div className="feat-chips">
              {[["Hands-on Labs", <IcFlask s={13} />], ["Expert Instructors", <IcAward s={13} />], ["India · ME · Europe", <IcGlobe s={13} />]].map(([l, ic]) => (
                <span key={l} className="feat-chip">{ic}{l}</span>
              ))}
            </div>
          </div>
          <div ref={enqRef}><EnquiryCard scrollTo={scrollToEnq} /></div>
        </div>
      </section>

      <div className="cd-content">
        <div className="cd-main">
          {/* Overview */}
          <div className="cd-block">
            <div className="sec-lbl">Course Overview</div>
            <h2 className="cd-sec-title">What You'll <em>Learn</em></h2>
            <p>This advanced, three-day course builds on core Architecting on AWS concepts and dives deep into sophisticated cloud infrastructure patterns. You'll develop skills for designing multi-account environments, implementing advanced networking topologies, automating deployments at scale, and operating complex workloads with precision on AWS.</p>
            <p>Through instructor-led instruction and hands-on labs using real AWS environments, participants leave equipped to design solutions that meet advanced business requirements across performance, reliability, security, and cost dimensions.</p>
            <div className="feats-grid">
              {[["Hands-on Labs", "Real-world AWS environment labs reinforcing every concept covered.", <IcFlask s={18} />], ["Exam Aligned", "Curriculum aligns to the AWS Solutions Architect – Professional exam.", <IcAward s={18} />], ["Authorized Training", "Delivered by an AWS Authorized Training Partner with certified instructors.", <Ic size={18} d={<><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></>}/>], ["Fast-Track Format", "Intensive 3-day format designed to minimise time away from your business.", <IcZap s={18} />], ["Group Pricing", "Discounted rates for teams of 5 or more. Bulk exam vouchers available.", <Ic size={18} d={<><circle cx="9" cy="8" r="3"/><path d="M3 21v-2a5 5 0 0110 0v2"/><path d="M16 6a3 3 0 110 6M21 21v-2a5 5 0 00-4-4.9"/></>}/>], ["Course Materials", "Official AWS digital courseware and lab guide included for all participants.", <Ic size={18} d={<><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></>}/>]].map(([h, p, ic]) => (
                <div key={h} className="feat-card">
                  <div className="fc-icon">{ic}</div>
                  <h4>{h}</h4>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Who */}
          <div className="cd-block">
            <div className="sec-lbl">Audience</div>
            <h2 className="cd-sec-title">Who Should <em>Attend</em></h2>
            <p>Designed for experienced cloud professionals who already work with AWS and want to advance into complex, large-scale architecture design.</p>
            <div className="who-grid">
              {[["Solutions Architects", <IcCloud s={16} />], ["Cloud Engineers", <IcTarget s={16} />], ["Senior Developers", <Ic size={16} d={<path d="M16 18l6-6-6-6M8 6L2 12l6 6"/>}/>], ["IT Infrastructure Managers", <Ic size={16} d={<><circle cx="9" cy="8" r="3"/><path d="M3 21v-2a5 5 0 0110 0v2"/><path d="M16 6a3 3 0 110 6M21 21v-2a5 5 0 00-4-4.9"/></>}/>], ["Technical Leads", <Ic size={16} d={<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>}/>], ["DevOps Architects", <IcTrend s={16} />]].map(([n, ic]) => (
                <div key={n} className="who-chip"><div className="wc-ico">{ic}</div><span>{n}</span></div>
              ))}
            </div>
          </div>
          {/* Prerequisites */}
          <div className="cd-block">
            <div className="sec-lbl">Requirements</div>
            <h2 className="cd-sec-title">Prerequisites</h2>
            <p>Participants should have the following knowledge and experience before attending:</p>
            <div className="prereq-list">
              {["Completed 'Architecting on AWS' or demonstrated equivalent AWS experience", "2+ years of hands-on experience designing and deploying applications on AWS", "Strong understanding of networking concepts (TCP/IP, DNS, routing, VPN, Direct Connect)", "Familiarity with core AWS services: EC2, S3, VPC, IAM, RDS, Lambda", "Basic understanding of CloudFormation or infrastructure-as-code concepts"].map(p => (
                <div key={p} className="prereq-item"><IcCheck s={16} />{p}</div>
              ))}
            </div>
          </div>
          {/* Curriculum */}
          <div className="cd-block">
            <div className="sec-lbl">Course Curriculum</div>
            <h2 className="cd-sec-title">What's <em>Covered</em></h2>
            <p>9 modules across 3 days, combining instructor-led sessions with hands-on AWS lab exercises.</p>
            <Accordion items={CURRICULUM} />
          </div>
          {/* Related */}
          <div className="cd-block">
            <div className="sec-lbl">Related Programs</div>
            <h2 className="cd-sec-title">You May Also <em>Like</em></h2>
            <div className="related-grid">
              {[["Architecting on AWS", "3 Days · Associate"], ["Security Engineering on AWS", "3 Days · Intermediate"], ["Developing on AWS", "3 Days · Intermediate"], ["Cloud Operations on AWS", "3 Days · Associate"]].map(([n, m]) => (
                <button key={n} className="rel-card" onClick={() => window.scrollTo(0, 0)}>
                  <div><div className="rel-name">{n}</div><div className="rel-meta">{m}</div></div>
                  <IcArrow s={17} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="cd-sticky">
          <div className="side-card">
            <h4>Other AWS Programs</h4>
            {["AWS Technical Essentials", "Cloud Operations on AWS", "Security Engineering on AWS", "Developing on AWS", "MLOps Engineering on AWS", "Generative AI Essentials on AWS"].map(n => (
              <button key={n} className="side-link" onClick={() => window.scrollTo(0, 0)}>{n}<IcArrow s={14} /></button>
            ))}
          </div>
          <div className="group-card">
            <p>Group Training</p>
            <h4>Training a team of 5 or more?</h4>
            <p className="sub">Get bulk pricing, dedicated batches, and custom scheduling for your team.</p>
            <button className="group-btn" onClick={onBack}>Request Group Pricing</button>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="sec-wrap">
          <div className="footer-bottom">
            <button className="footer-logo" style={{ background: "none", border: "none", cursor: "pointer" }} onClick={onBack}>
              <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProtechSavvy" className="nav-logo-img" />
              Protech<span>Savvy</span>
            </button>
            <div className="footer-legal">
              <a href="#" onClick={onBack}>Training Catalog</a>
              <a href="#">Contact</a>
              <a href="#">Privacy Policy</a>
            </div>
            <span className="footer-copy">© 2026 ProtechSavvy</span>
          </div>
        </div>
      </footer>
    </>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   GIFTING — CorporateGyft-style marketplace, ProtechSavvy theme
   ════════════════════════════════════════════════════════════════════════════ */
const GIFT_CSS = `
/* ── GIFT NAV ── */
.gn{position:sticky;top:0;z-index:200;background:rgba(250,248,245,.97);backdrop-filter:blur(14px);border-bottom:1px solid var(--bdr)}
.gn-top{display:flex;align-items:center;gap:24px;padding:14px 5%;max-width:1320px;margin:0 auto}
.gn-search{flex:1;display:flex;align-items:center;background:#fff;border:1.5px solid var(--bdrH);border-radius:100px;padding:4px 5px 4px 20px;transition:border-color .18s,box-shadow .18s;max-width:560px}
.gn-search:focus-within{border-color:var(--blue);box-shadow:0 0 0 3px var(--bp)}
.gn-search input{flex:1;border:none;outline:none;background:none;font-family:'DM Sans',sans-serif;font-size:14px;color:var(--ink);padding:8px 0}
.gn-search input::placeholder{color:var(--muted)}
.gn-search-btn{width:38px;height:38px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;flex-shrink:0;cursor:pointer;transition:background .18s}
.gn-search-btn:hover{background:var(--navy)}
.gn-search-btn svg{stroke:#fff}
.gn-actions{display:flex;align-items:center;gap:22px}
.gn-sales{background:var(--navy);color:#fff;border:none;padding:12px 26px;border-radius:var(--r);font-size:14px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;transition:background .2s}
.gn-sales:hover{background:var(--blue)}
.gn-contact{display:flex;flex-direction:column;gap:3px}
.gn-contact a{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--muted);transition:color .18s}
.gn-contact a:hover{color:var(--navy)}
.gn-contact svg{stroke:var(--gold);flex-shrink:0}
.gn-cart{position:relative;cursor:pointer;color:var(--navy)}
.gn-cart svg{stroke:var(--navy)}
.gn-cart-dot{position:absolute;top:-6px;right:-8px;background:var(--gold);color:#fff;font-size:10px;font-weight:600;width:17px;height:17px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace}
.gn-cats{border-top:1px solid var(--bdr);background:rgba(250,248,245,.6)}
.gn-cats-inner{display:flex;align-items:center;gap:4px;padding:0 5%;max-width:1320px;margin:0 auto;overflow-x:auto;scrollbar-width:none}
.gn-cats-inner::-webkit-scrollbar{display:none}
.gn-cat{font-size:13.5px;color:var(--ink);padding:14px 16px;white-space:nowrap;cursor:pointer;background:none;border:none;font-family:'DM Sans',sans-serif;border-bottom:2px solid transparent;transition:color .16s,border-color .16s;line-height:1.3;text-align:left;text-decoration:none;display:inline-block}
.gn-cat:hover,.gn-cat.gn-cat-open{color:var(--blue);border-bottom-color:var(--blue)}
.gn-cat.gn-seasonal{color:var(--gold3)}
.gn-cat.gn-seasonal:hover,.gn-cat.gn-seasonal.gn-cat-open{color:var(--gold);border-bottom-color:var(--gold)}

/* mega dropdown – sidebar layout */
.gn-mega{position:absolute;left:0;right:0;top:100%;background:#fff;border-top:1px solid var(--bdr);border-bottom:1px solid var(--bdr);box-shadow:0 26px 50px rgba(11,30,61,.13);z-index:210;animation:tpSlide .2s ease}
.gn-mega-inner{max-width:1320px;margin:0 auto;display:flex}
.gn-mega-sidebar{width:230px;flex-shrink:0;background:#f7f5f2;border-right:1px solid var(--bdr);padding:6px 0;display:flex;flex-direction:column}
.gn-mega-sitem{font-family:'DM Sans',sans-serif;font-size:14px;color:var(--ink);padding:8px 22px;cursor:pointer;transition:background .14s,color .14s;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:8px;white-space:nowrap}
.gn-mega-sitem:hover,.gn-mega-sitem.active{background:#fff;color:var(--blue);font-weight:600}
.gn-mega-sitem svg{stroke:var(--muted);flex-shrink:0}
.gn-mega-sitem.active svg,.gn-mega-sitem:hover svg{stroke:var(--blue)}
.gn-mega-panel{flex:0 0 auto;padding:12px 36px 16px;overflow-y:auto}
.gn-mega-panel-group{margin-bottom:0}
.gn-mega-panel-title{font-family:'DM Sans',sans-serif;font-size:15px;font-weight:700;color:#c0392b;padding-bottom:7px;margin-bottom:8px;border-bottom:1.5px solid var(--bdr)}
.gn-mega-panel-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.gn-mega-panel-list li a{font-size:14px;color:var(--ink);text-decoration:none;display:block;transition:color .14s,padding .14s}
.gn-mega-panel-list li a:hover{color:var(--blue);padding-left:4px}
@media (hover:none){.gn-mega{display:none}}
@media(max-width:900px){.gn-mega-sidebar{width:180px}}
@media(max-width:600px){.gn-mega-inner{flex-direction:column}.gn-mega-sidebar{width:100%;flex-direction:row;overflow-x:auto;border-right:none;border-bottom:1px solid var(--bdr)}}

/* ── GIFT HERO ── */
.gh{background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 55%,#1E3A7A 100%);position:relative;overflow:hidden}
.gh::before{content:'';position:absolute;top:-90px;right:-90px;width:560px;height:560px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.13),transparent 70%);pointer-events:none}
.gh-inner{max-width:1320px;margin:0 auto;display:grid;grid-template-columns:1.05fr .95fr;gap:48px;align-items:center;padding:70px 5% 78px;position:relative;z-index:1}
.gh-badge{display:inline-flex;align-items:center;gap:8px;background:rgba(184,146,74,.16);border:1px solid rgba(184,146,74,.4);border-radius:100px;padding:6px 16px;margin-bottom:24px;animation:fadeUp .5s ease both}
.gh-badge-dot{width:7px;height:7px;border-radius:50%;background:var(--gold2);animation:pulse 2s ease-in-out infinite;flex-shrink:0}
.gh-badge span{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:var(--gold2)}
.gh-title{font-family:'Cormorant Garamond',serif;font-size:clamp(40px,5vw,62px);font-weight:300;line-height:1.08;color:#fff;margin-bottom:20px;animation:fadeUp .5s ease .08s both}
.gh-pill{display:inline-block;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:6px 18px;font-family:'DM Sans',sans-serif;font-size:18px;font-weight:500;color:#80C4FF;margin-bottom:26px;animation:fadeUp .5s ease .16s both}
.gh-trust{font-family:'Cormorant Garamond',serif;font-size:clamp(22px,2.6vw,30px);font-weight:300;color:rgba(255,255,255,.85);margin-bottom:34px;animation:fadeUp .5s ease .24s both}
.gh-trust strong{color:var(--gold2);font-weight:600;font-size:1.5em}
.gh-actions{display:flex;align-items:center;gap:22px;flex-wrap:wrap;animation:fadeUp .5s ease .32s both}
.gh-cta{background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;border:none;padding:15px 34px;border-radius:var(--r);font-size:15px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 4px 20px rgba(0,82,255,.35);transition:all .2s;display:inline-flex;align-items:center;gap:8px}
.gh-cta:hover{transform:translateY(-1px);filter:brightness(1.1)}
.gh-cta svg{stroke:#fff}
.gh-tel{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:500;color:#80A8FF}
.gh-tel svg{stroke:#80A8FF}
/* hero visual */
.gh-visual{position:relative;height:420px;animation:fadeUp .6s ease .3s both}
.gh-gift{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.gh-gift svg{width:340px;height:auto;filter:drop-shadow(20px 30px 50px rgba(0,0,0,.35));animation:float 6s ease-in-out infinite}
.gh-fcard{position:absolute;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:14px 18px;backdrop-filter:blur(8px);display:flex;align-items:center;gap:12px;box-shadow:0 12px 30px rgba(0,0,0,.2)}
.gh-fcard svg{stroke:var(--gold2);flex-shrink:0}
.gh-fcard-t{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:500;color:#fff;line-height:1}
.gh-fcard-s{font-size:11px;color:rgba(255,255,255,.55);margin-top:3px}
.gh-fc1{top:18px;left:-8px;animation:floatB 6s ease-in-out .6s infinite}
.gh-fc2{top:46%;right:-14px;animation:floatB 6s ease-in-out 1.2s infinite}
.gh-fc3{bottom:14px;left:24px;animation:floatB 6s ease-in-out 1.8s infinite}

/* ── BANNER STRIP ── */
.gban{background:linear-gradient(135deg,var(--blue) 0%,var(--blue2) 100%);padding:15px 5%;text-align:center}
.gban span{font-family:'DM Sans',sans-serif;font-size:14.5px;font-weight:500;letter-spacing:.01em;color:#fff}

/* ── POPULAR CATEGORIES ── */
.pcat{background:var(--ivory);padding:78px 5%}
.pcat-inner{max-width:1200px;margin:0 auto}
.pcat-hdr{text-align:center;margin-bottom:46px}
.pcat-hdr h2{font-family:'Cormorant Garamond',serif;font-size:clamp(30px,4vw,46px);font-weight:300;color:var(--navy);line-height:1.15}
.pcat-hdr h2 em{font-style:italic;color:var(--blue)}
.pcat-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:22px 18px}
.pcat-card{background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:14px;font-family:'DM Sans',sans-serif;transition:transform .22s}
.pcat-card:hover{transform:translateY(-5px)}
.pcat-img{width:100%;aspect-ratio:1/1;background:#fff;border:1px solid var(--bdrH);border-radius:16px;overflow:hidden;position:relative;transition:box-shadow .22s,border-color .22s}
.pcat-card:hover .pcat-img{box-shadow:0 14px 34px rgba(0,82,255,.13);border-color:rgba(0,82,255,.22)}
.pcat-img img{width:100%;height:100%;object-fit:cover;display:block}
.pcat-name{font-size:14.5px;font-weight:500;color:var(--navy);text-align:center;line-height:1.35}

/* image-slot placeholder (shared) */
.imgslot{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:rgba(11,30,61,.2);background:var(--cream)}
.imgslot svg{stroke:rgba(11,30,61,.22)}
.imgslot span{font-size:9.5px;font-family:'JetBrains Mono',monospace;letter-spacing:.12em}

/* ── OUR PROMISE ── */
.promise{background:#fff;padding:78px 5%;border-top:1px solid var(--bdr);border-bottom:1px solid var(--bdr)}
.promise-inner{max-width:1080px;margin:0 auto}
.promise-hdr{text-align:center;margin-bottom:48px}
.promise-hdr h2{font-family:'Cormorant Garamond',serif;font-size:clamp(28px,3.6vw,42px);font-weight:300;color:var(--navy)}
.promise-hdr h2 em{font-style:italic;color:var(--gold)}
.promise-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.promise-card{text-align:center;padding:14px 18px}
.promise-stamp{width:120px;height:120px;margin:0 auto 22px}
.promise-card h3{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:500;color:var(--navy);margin-bottom:10px}
.promise-card p{font-size:13.5px;color:var(--muted);line-height:1.7;max-width:300px;margin:0 auto}

/* ── OUR CLIENTS ── */
.clients{background:var(--cream);padding:74px 0 60px}
.clients-inner{max-width:1160px;margin:0 auto;padding:0 5%}
.clients-hdr{display:flex;align-items:center;gap:24px;justify-content:center;margin-bottom:20px}
.clients-hdr::before,.clients-hdr::after{content:'';height:1px;flex:1;max-width:180px;background:var(--bdr)}
.clients-hdr h2{font-family:'Cormorant Garamond',serif;font-size:clamp(28px,3.4vw,40px);font-weight:300;color:var(--navy);white-space:nowrap}
.clients-sub{text-align:center;font-size:14.5px;color:var(--muted);line-height:1.7;max-width:680px;margin:0 auto 40px}
@keyframes ticker-scroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
.clients-ticker-wrap{overflow:hidden;width:100%;padding:8px 0;mask-image:linear-gradient(to right,transparent 0%,#000 8%,#000 92%,transparent 100%);-webkit-mask-image:linear-gradient(to right,transparent 0%,#000 8%,#000 92%,transparent 100%)}
.clients-ticker{display:flex;gap:20px;width:max-content;animation:ticker-scroll 22s linear infinite}
.clients-ticker:hover{animation-play-state:paused}
.client-badge{background:#fff;border-radius:14px;padding:14px 28px;display:flex;align-items:center;justify-content:center;flex-shrink:0;min-width:180px;height:96px;border:1.5px solid rgba(0,0,0,.07);box-shadow:0 2px 8px rgba(0,0,0,.05)}
.client-badge img{max-width:150px;max-height:64px;object-fit:contain;display:block}
.client-badge img.client-logo-big{max-width:210px;max-height:88px}

/* ── BULK FORM ── */
.bulk{background:var(--ivory);padding:84px 5%}
.bulk-card{max-width:1160px;margin:0 auto;display:grid;grid-template-columns:1fr 1.05fr;background:#fff;border:1px solid var(--bdr);border-radius:22px;overflow:hidden;box-shadow:0 8px 50px rgba(0,82,255,.07)}
.bulk-left{padding:54px 46px;background:linear-gradient(160deg,var(--navy),var(--navy2));position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:center}
.bulk-left::before{content:'';position:absolute;top:-70px;right:-70px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.16),transparent 70%);pointer-events:none}
.bulk-left-in{position:relative;z-index:1}
.bulk-eyebrow{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold2);margin-bottom:16px}
.bulk-h{font-family:'Cormorant Garamond',serif;font-weight:300;color:#fff;line-height:1.05;margin-bottom:8px}
.bulk-h-1{font-size:clamp(26px,3vw,34px)}
.bulk-h-1 b{font-weight:600}
.bulk-h-2{font-size:clamp(40px,5vw,60px);color:var(--gold2);font-weight:300;margin-bottom:22px}
.bulk-copy{font-size:14.5px;color:rgba(255,255,255,.62);line-height:1.75;margin-bottom:22px;max-width:380px}
.bulk-tagline{font-family:'Cormorant Garamond',serif;font-size:21px;font-style:italic;color:#fff;line-height:1.35}
.bulk-right{padding:42px 44px}
.bulk-right h3{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:400;color:var(--navy);margin-bottom:6px}
.bulk-right .bulk-rs{font-size:13.5px;color:var(--muted);margin-bottom:22px}
.bulk-row{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.bulk-field{margin-bottom:13px}
.bulk-field input,.bulk-field textarea{width:100%;padding:12px 15px;border:1.5px solid var(--bdrH);border-radius:9px;font-size:14px;font-family:'DM Sans',sans-serif;color:var(--ink);outline:none;transition:border-color .18s,box-shadow .18s;background:#fff}
.bulk-field input:focus,.bulk-field textarea:focus{border-color:var(--blue);box-shadow:0 0 0 3px var(--bp)}
.bulk-field textarea{resize:vertical;min-height:78px}
.bulk-captcha{display:flex;align-items:center;gap:11px;margin-bottom:16px}
.bulk-captcha-q{background:var(--cream);border:1.5px solid var(--bdrH);border-radius:9px;padding:11px 16px;font-family:'JetBrains Mono',monospace;font-size:15px;font-weight:500;color:var(--navy);white-space:nowrap}
.bulk-captcha input{flex:1;padding:12px 15px;border:1.5px solid var(--bdrH);border-radius:9px;font-size:14px;font-family:'DM Sans',sans-serif;outline:none;transition:border-color .18s}
.bulk-captcha input:focus{border-color:var(--blue);box-shadow:0 0 0 3px var(--bp)}
.bulk-err{color:#DC2626;font-size:12.5px;margin:-6px 0 12px}
.bulk-submit{width:100%;background:linear-gradient(135deg,var(--blue),var(--blue2));color:#fff;border:none;border-radius:10px;padding:14px;font-size:15px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 4px 18px rgba(0,82,255,.25);transition:all .2s}
.bulk-submit:hover{transform:translateY(-1px);filter:brightness(1.08)}
.bulk-legal{font-size:11.5px;color:var(--muted);margin-top:12px;line-height:1.6}
.bulk-legal a{color:var(--blue)}
.bulk-suc{text-align:center;padding:40px 10px}
.bulk-suc-ico{width:54px;height:54px;background:linear-gradient(135deg,#16A34A,#22C55E);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;box-shadow:0 4px 16px rgba(22,163,74,.3)}
.bulk-suc-ico svg{stroke:#fff}
.bulk-suc h4{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:400;color:var(--navy);margin-bottom:8px}
.bulk-suc p{font-size:14px;color:var(--muted);line-height:1.7}

/* ── GIFT FOOTER ── */
.gfoot{background:var(--navy);padding:58px 5% 26px;color:rgba(255,255,255,.55)}
.gfoot-inner{max-width:1200px;margin:0 auto}
.gfoot-grid{display:grid;grid-template-columns:1.6fr 1fr 1.4fr;gap:46px;margin-bottom:42px}
.gfoot-logo{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:600;color:#fff;display:inline-flex;align-items:center;gap:9px;margin-bottom:14px;background:none;border:none;cursor:pointer;padding:0}
.gfoot-logo span{color:var(--blue2)}
.gfoot-desc{font-size:13.5px;line-height:1.75;color:rgba(255,255,255,.4);max-width:340px;margin-bottom:22px}
.gfoot-contact-h{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:12px}
.gfoot-cline{display:flex;align-items:flex-start;gap:9px;font-size:13px;color:rgba(255,255,255,.5);margin-bottom:9px;line-height:1.5}
.gfoot-cline svg{stroke:var(--gold2);flex-shrink:0;margin-top:2px}
.gfoot-col h4{font-family:'JetBrains Mono',monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.4);margin-bottom:16px}
.gfoot-col ul{list-style:none;display:flex;flex-direction:column;gap:11px}
.gfoot-col a{font-size:13.5px;color:rgba(255,255,255,.5);transition:color .2s;cursor:pointer}
.gfoot-col a:hover{color:#80A8FF}
.gfoot-sub{display:flex;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:10px;overflow:hidden;margin-bottom:16px}
.gfoot-sub input{flex:1;background:none;border:none;outline:none;padding:12px 15px;font-size:13.5px;font-family:'DM Sans',sans-serif;color:#fff}
.gfoot-sub input::placeholder{color:rgba(255,255,255,.4)}
.gfoot-sub button{background:var(--blue);color:#fff;border:none;padding:0 22px;font-size:12.5px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;letter-spacing:.05em;transition:background .18s}
.gfoot-sub button:hover{background:var(--blue2)}
.gfoot-subnote{font-size:11.5px;color:rgba(255,255,255,.35);line-height:1.6;margin-bottom:20px}
.gfoot-socials{display:flex;gap:12px}
.gfoot-social{width:36px;height:36px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.6);transition:all .2s;cursor:pointer}
.gfoot-social:hover{background:var(--blue);border-color:var(--blue);color:#fff}
.gfoot-social svg{stroke:currentColor}
.gfoot-bottom{border-top:1px solid rgba(255,255,255,.08);padding-top:22px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
.gfoot-copy{font-size:12.5px;color:rgba(255,255,255,.28)}
.gfoot-legal{display:flex;gap:18px}
.gfoot-legal a{font-size:12.5px;color:rgba(255,255,255,.28);cursor:pointer;transition:color .2s}
.gfoot-legal a:hover{color:#80A8FF}

/* ── RESPONSIVE ── */
@media(max-width:1024px){
  .pcat-grid{grid-template-columns:repeat(4,1fr)}
}
@media(max-width:860px){
  .gn-contact{display:none}
  .gh-inner{grid-template-columns:1fr;gap:36px}
  .gh-visual{height:300px}
  .gh-gift svg{width:240px}
  .bulk-card{grid-template-columns:1fr}
  .promise-grid{grid-template-columns:1fr}
  .gfoot-grid{grid-template-columns:1fr 1fr}
  .gfoot-brand{grid-column:1/-1}
}
@media(max-width:600px){
  .gn-top{gap:14px}.gn-search{max-width:none}
  .pcat-grid{grid-template-columns:repeat(2,1fr)}
  .bulk-row{grid-template-columns:1fr}
  .bulk-left,.bulk-right{padding:34px 26px}
  .gfoot-grid{grid-template-columns:1fr}
  .clients-hdr::before,.clients-hdr::after{display:none}
}

/* ── CATEGORY CAROUSELS ── */
.ccar{background:#fff;padding:56px 5%;border-top:1px solid var(--bdrH)}
.ccar-inner{max-width:1320px;margin:0 auto}
.ccar-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}
.ccar-hdr h2{font-family:'Cormorant Garamond',serif;font-size:clamp(22px,3vw,32px);font-weight:400;color:var(--navy)}
.ccar-viewall{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600;color:var(--blue);background:none;border:none;cursor:pointer;transition:gap .18s;font-family:'DM Sans',sans-serif}
.ccar-viewall:hover{gap:10px}
.ccar-viewall svg{stroke:var(--blue)}
.ccar-track{display:flex;gap:18px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px}
.ccar-track::-webkit-scrollbar{display:none}
.ccar-item{flex:0 0 160px;display:flex;flex-direction:column;align-items:center;gap:12px;cursor:pointer;transition:transform .2s}
.ccar-item:hover{transform:translateY(-4px)}
.ccar-img{width:160px;height:160px;border-radius:14px;overflow:hidden;position:relative;background:var(--cream);border:1px solid var(--bdrH);transition:box-shadow .2s,border-color .2s;flex-shrink:0}
.ccar-item:hover .ccar-img{box-shadow:0 12px 30px rgba(0,82,255,.12);border-color:rgba(0,82,255,.2)}
.ccar-img img{width:100%;height:100%;object-fit:cover;display:block}
.ccar-label{font-size:13.5px;font-weight:500;color:var(--navy);text-align:center;line-height:1.35;font-family:'DM Sans',sans-serif}
@media(max-width:600px){.ccar-item{flex:0 0 130px}.ccar-img{width:130px;height:130px}}

/* ── BRAND SHOWCASE ── */
.bshow{padding:56px 5%;border-top:1px solid var(--bdrH)}
.bshow:nth-child(even){background:var(--cream)}
.bshow:nth-child(odd){background:#fff}
.bshow-inner{max-width:1320px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.bshow-inner.rev{direction:rtl}
.bshow-inner.rev>*{direction:ltr}
.bshow-text{}
.bshow-tag{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin-bottom:12px;font-weight:500}
.bshow-title{font-family:'Cormorant Garamond',serif;font-size:clamp(26px,3.2vw,38px);font-weight:300;line-height:1.15;color:var(--navy);margin-bottom:14px}
.bshow-title strong{font-weight:600}
.bshow-desc{font-size:14.5px;color:var(--muted);line-height:1.75;margin-bottom:28px;max-width:420px}
.bshow-cta{display:inline-flex;align-items:center;gap:8px;background:var(--navy);color:#fff;border:none;padding:13px 28px;border-radius:var(--r);font-size:14px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;transition:background .2s}
.bshow-cta:hover{background:var(--blue)}
.bshow-cta svg{stroke:#fff}
.bshow-brands{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.bshow-brand{background:#fff;border:1px solid var(--bdrH);border-radius:10px;height:72px;display:flex;align-items:center;justify-content:center;padding:10px;transition:all .2s;overflow:hidden}
.bshow:nth-child(even) .bshow-brand{background:var(--ivory)}
.bshow-brand:hover{border-color:rgba(0,82,255,.22);box-shadow:0 4px 14px rgba(0,82,255,.08);transform:translateY(-2px)}
.bshow-brand img{max-width:100%;max-height:100%;object-fit:contain}
.bshow-brand-name{font-family:'Cormorant Garamond',serif;font-size:15px;font-weight:600;color:var(--navy);text-align:center;line-height:1.2}
@media(max-width:860px){.bshow-inner,.bshow-inner.rev{grid-template-columns:1fr;direction:ltr;gap:32px}}
@media(max-width:480px){.bshow-brands{grid-template-columns:repeat(3,1fr)}}
`;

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
const GNAV_CATS = [
  { label: "Apparel" }, { label: "Stationery & Office Accessories" }, { label: "Electronics & Gadgets" },
  { label: "Drinkware & Utility" }, { label: "Bags & More" },
];

// build a URL slug from any label → "Custom T-Shirts" => "custom-t-shirts"
const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/* Mega-dropdown contents. Each top category maps to column groups.
   Clicking the category, a group heading, or an item opens "/{slug}" in a NEW TAB.
   Point these slugs at real product/category pages when you build them. */
const GIFT_MEGA = {
  "Apparel": [
    { group: "Custom T-Shirts", items: ["Corporate T-Shirt", "Cotton T-Shirts", "Dry Fit T-Shirts", "Full Sleeves T-Shirts", "Polo T-Shirts", "Round Neck T-Shirts"] },
    { group: "Custom Uniforms", items: ["Aprons", "Corporate Uniforms", "Pants", "Shirts"] },
    { group: "Custom Winterwear", items: ["Jackets & Hoodies", "Tracksuit"] },
    { group: "Apparel Accessories", items: ["Custom Caps", "Raincoat", "Ties & Belts"] },
  ],
  "Stationery & Office Accessories": [
    { group: "Diaries & Notebooks", items: ["Conference Pads", "Diaries & Organizers", "Diary with Powerbank", "Notebooks", "Work Folder", "Writing Pads"] },
    { group: "Desk & Table Organizers", items: ["Desk Alarm & Clocks", "Desk Lamps", "Desk Mat", "Stationary & Pen Holder", "Table Calendar"] },
    { group: "Custom Pens", items: ["Branded Pens", "Metal Pens", "Plastic Pens", "Promotional Pens"] },
    { group: "Office Supplies", items: ["Badges", "Card Holders", "Coasters", "Keychains", "Lanyard", "Paper Weight"] },
  ],
  "Electronics & Gadgets": [
    { group: "Tech Products", items: ["Digital Clock", "Earphones & Earpods", "Headphones & Headsets", "Smart Watches"] },
    { group: "Tech Accessories", items: ["Laptop Stand", "Mobile & Laptop Accessories", "Mobile Stand & Holders", "Mouse Pad", "Pen Drive"] },
    { group: "Power Accessories", items: ["Cables & Chargers", "Power Bank", "Wireless Chargers"] },
  ],
  "Drinkware & Utility": [
    { group: "Custom Bottles", items: ["Aluminium Bottles & Sippers", "Copper Bottles & Sippers", "Glass Bottles", "Gym Shaker", "No Spill Bottles", "Plastic Bottles & Sippers"] },
    { group: "Custom Mugs & Cups", items: ["Ceramic Cups", "Glass Mugs"] },
    { group: "Lunch Boxes", items: ["Electric Lunch Box", "Lunch Box & Sets"] },
    
  ],
  "Bags & More": [
    { group: "Travel Bags", items: ["Duffle & Gym Bags", "Jute & Canvas Bags", "Overnighters", "Sling Bags", "Tote Bags", "Trolley Bags & Suitcases"] },
    { group: "Backpacks & Laptop Bags", items: ["Backpack", "Laptop Sleeve", "Shoulder Laptop Bags"] },
    { group: "Travel Accessories", items: ["Eye Mask", "Fridge Magnets", "Helmet", "Luggage Tags", "Neck Pillow", "Organizers & Travel Organizers", "Passport Case & Wallets", "Pouches", "Torches", "Umbrella"] },
  ],
};

// img:"" → paste a real photo URL here later, e.g. img:"https://yoursite.com/tshirt.jpg"
const POPULAR_CATS = [
  { id: "tshirts",   name: "Custom T-shirts",          img: "" },
  { id: "backpacks", name: "Backpacks",                img: "" },
  { id: "diaries",   name: "Diaries",                  img: "" },
  { id: "chargers",  name: "Wireless Chargers",        img: "" },
  { id: "bottles",   name: "Custom Bottles",           img: "" },
  { id: "trophies",  name: "Trophies & Awards",        img: "" },
  { id: "powerbank", name: "Power Bank",               img: "" },
  { id: "speakers",  name: "Speakers",                 img: "" },
  { id: "mugs",      name: "Mugs",                     img: "" },
  { id: "gourmet",   name: "Gourmet",                  img: "" },

];

const GIFT_PROMISE = [
  { stamp: <StampAuthentic />, title: "100% Authentic Products", desc: "Sourced directly from official brand partners. Every item passes rigorous quality checks for unmatched authenticity." },
  { stamp: <StampPrice />,     title: "Lowest Price Guarantee", desc: "Backed by direct brand tie-ups and high-volume sourcing. Found a lower price elsewhere? We'll match or beat it." },
  { stamp: <StampDelivery />,  title: "100% On-time Delivery", desc: "Reliable dispatch across India, the Middle East, and Europe. On-time delivery isn't a goal — it's our commitment." },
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

const GIFT_QLINKS = ["Shipping & Delivery", "Refunds & Returns", "Printing Methods", "Help Center", "Contact Us", "Blogs"];

const GIFT_HERO_BADGES = [
  { ic: <IcTruck s={20} />, t: "100%", s: "On-Time Delivery", cls: "gh-fc1" },
  { ic: <IcTrend s={20} />, t: "Unmatched", s: "Pricing Guarantee", cls: "gh-fc2" },
  { ic: <IcAward s={20} />, t: "50,000+", s: "Products Curated", cls: "gh-fc3" },
];

/* ─── GIFT SUB-COMPONENTS ─── */
const ImgSlot = () => (
  <div className="imgslot"><IcImageSlot s={24} /><span>ADD IMAGE</span></div>
);

const GiftNav = ({ navigate, talkToSales }) => {
  const [openMenu, setOpenMenu] = useState(null);
  const [activeGroup, setActiveGroup] = useState(null);
  const mega = openMenu ? GIFT_MEGA[openMenu] : null;
  const panelGroups = activeGroup
    ? (mega || []).filter(g => g.group === activeGroup)
    : mega || [];

  const handleCatEnter = (label) => {
    if (GIFT_MEGA[label]) {
      setOpenMenu(label);
      setActiveGroup(GIFT_MEGA[label][0]?.group ?? null);
    } else {
      setOpenMenu(null);
      setActiveGroup(null);
    }
  };

  return (
    <nav className="gn" onMouseLeave={() => { setOpenMenu(null); setActiveGroup(null); }}>
      <div className="gn-top">
        <button className="nav-logo" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 24 }} onClick={() => navigate("home")}>
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProtechSavvy" className="nav-logo-img" />
          Protech<span>Savvy</span>
        </button>
        <div className="gn-search">
          <input placeholder="Search for products..." aria-label="Search products" />
          <span className="gn-search-btn"><IcSearch s={17} /></span>
        </div>
        <div className="gn-actions">
          <button className="gn-sales" onClick={talkToSales}>Talk to Sales</button>
          <div className="gn-contact">
            <a href="tel:+910000000000"><IcPhone s={13} /> +91 XXXXX XXXXX</a>
            <a href="mailto:training@protecht-savvy.com"><IcMail s={13} /> training@protecht-savvy.com</a>
          </div>
          <span className="gn-cart"><IcCart s={22} /><span className="gn-cart-dot">0</span></span>
        </div>
      </div>
      <div className="gn-cats">
        <div className="gn-cats-inner">
          {GNAV_CATS.map(c => (
            <a
              key={c.label}
              className={`gn-cat ${c.seasonal ? "gn-seasonal" : ""} ${openMenu === c.label ? "gn-cat-open" : ""}`}
              href={`/${slugify(c.label)}`}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => handleCatEnter(c.label)}
            >
              {c.label}
            </a>
          ))}
        </div>
      </div>
      {mega && (
        <div className="gn-mega">
          <div className="gn-mega-inner">
            <div className="gn-mega-sidebar">
              {mega.map(g => (
                <div
                  key={g.group}
                  className={`gn-mega-sitem ${activeGroup === g.group ? "active" : ""}`}
                  onMouseEnter={() => setActiveGroup(g.group)}
                >
                  {g.group} <IcArrow s={13} />
                </div>
              ))}
            </div>
            <div className="gn-mega-panel">
              {panelGroups.map(g => (
                <div key={g.group} className="gn-mega-panel-group">
                  <div className="gn-mega-panel-title">{g.group}</div>
                  <ul className="gn-mega-panel-list">
                    {g.items.map(it => (
                      <li key={it}>
                        <a href={`/${slugify(it)}`} target="_blank" rel="noopener noreferrer">{it}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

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
          <a className="gh-tel" href="tel:+910000000000"><IcPhone s={16} /> +91 XXXXX XXXXX</a>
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
        {POPULAR_CATS.map(c => (
          <button key={c.id} className="pcat-card" onClick={() => onPick(c)}>
            <div className="pcat-img">{c.img ? <img src={c.img} alt={c.name} /> : <ImgSlot />}</div>
            <span className="pcat-name">{c.name}</span>
          </button>
        ))}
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
    brands: ["Philips", "Bajaj", "Sony", "Samsung", "boAt", "Zebronics", "Portronics", "JBL"],
    reverse: false,
  },
  {
    id: "apparel",
    tag: "Apparel",
    title: <>Apparel for<br /><strong>Employees & Clients</strong></>,
    desc: "Custom-branded corporate apparel tailored to your team's identity. T-shirts, jackets, uniforms, and more — with bulk pricing and guaranteed quality on every order.",
    brands: ["Allen Solly", "Van Heusen", "Peter England", "Raymond", "Jockey", "Adidas", "Nike", "Puma"],
    reverse: true,
  },
  {
    id: "drinkware",
    tag: "Drinkware & Utility",
    title: <>Drinkware for<br /><strong>Employees & Clients</strong></>,
    desc: "Premium custom bottles, mugs, and drinkware curated from trusted brands. Personalise with your logo and gifting message for every occasion.",
    brands: ["Milton", "Cello", "Borosil", "Tupperware", "Pexpo", "Nayasa", "Signoraware", "Wonderchef"],
    reverse: false,
  },
  {
    id: "bags",
    tag: "Bags & More",
    title: <>Suitcases & Bags for<br /><strong>Employees & Clients</strong></>,
    desc: "Branded bags, backpacks, and travel accessories for your corporate gifting needs. Sourced from leading manufacturers with full customisation support.",
    brands: ["Skybags", "American Tourister", "Safari", "Wildcraft", "F Gear", "Aristocrat", "VIP", "Samsonite"],
    reverse: true,
  },
];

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
                  {it.img ? <img src={it.img} alt={it.label} /> : <ImgSlot />}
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
                <span className="bshow-brand-name">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    ))}
  </>
);

const OurPromise = () => (
  <section className="promise">
    <div className="promise-inner">
      <div className="promise-hdr"><h2>Our <em>Promise</em></h2></div>
      <div className="promise-grid">
        {GIFT_PROMISE.map(p => (
          <div key={p.title} className="promise-card">
            <div className="promise-stamp">{p.stamp}</div>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
          </div>
        ))}
      </div>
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
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <section className="bulk" ref={refEl} id="gift-bulk">
      <div className="bulk-card">
        <div className="bulk-left">
          <div className="bulk-left-in">
            <div className="bulk-eyebrow">Bulk Corporate Orders</div>
            <div className="bulk-h bulk-h-1">Save <b>Big</b> on <b>Bulk</b> Gift Orders</div>
            <div className="bulk-h bulk-h-2">Save up to 70%</div>
            <p className="bulk-copy">Corporate gifts for clients, employees, and businesses. Customise premium-quality products with your logo and message to create branded gifts that leave a lasting impression.</p>
            <p className="bulk-tagline">Make Every Gift a Reflection of Your Brand</p>
          </div>
        </div>
        <div className="bulk-right">
          {sent ? (
            <div className="bulk-suc">
              <div className="bulk-suc-ico"><IcCheck s={22} /></div>
              <h4>Request Submitted</h4>
              <p>Our gifting team will reach out within <strong>24 hours</strong> with a curated proposal and bulk pricing.</p>
            </div>
          ) : (
            <>
              <h3>Request a Bulk Quote</h3>
              <p className="bulk-rs">Tell us what you need — we respond within 24 hours.</p>
              <form onSubmit={submit}>
                <div className="bulk-row">
                  <div className="bulk-field"><input placeholder="Name *" required /></div>
                  <div className="bulk-field"><input placeholder="Company *" required /></div>
                </div>
                <div className="bulk-row">
                  <div className="bulk-field"><input placeholder="Phone *" required /></div>
                  <div className="bulk-field"><input type="email" placeholder="Email" /></div>
                </div>
                <div className="bulk-row">
                  <div className="bulk-field"><input placeholder="Quantity" /></div>
                  <div className="bulk-field"><input placeholder="Delivery City" /></div>
                </div>
                <div className="bulk-field"><textarea placeholder="Message — products, branding, occasion, deadline..." /></div>
                <button type="submit" className="bulk-submit">Submit</button>
                <p className="bulk-legal">By submitting this form, you confirm that you've read ProtechSavvy's <a href="#">Privacy Policy</a> and accept its <a href="#">Terms &amp; Conditions</a>.</p>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

const GiftFooter = ({ navigate }) => (
  <footer className="gfoot">
    <div className="gfoot-inner">
      <div className="gfoot-grid">
        <div className="gfoot-brand">
          <button className="gfoot-logo" onClick={() => navigate("home")}>
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="ProtechSavvy" className="nav-logo-img" />
            Protech<span>Savvy</span>
          </button>
          <p className="gfoot-desc">A B2B corporate gifting platform bridging brands and trusted suppliers — making it simple to discover, customise, and source premium gifts at scale across India, the Middle East, and Europe.</p>
          <div className="gfoot-contact-h">Our Contact</div>
          <div className="gfoot-cline"><IcPin s={14} />Corporate Office — Bengaluru, Karnataka, India</div>
          <div className="gfoot-cline"><IcPhone s={14} />+91 XXXXX XXXXX</div>
          <div className="gfoot-cline"><IcMail s={14} />training@protecht-savvy.com</div>
        </div>
        <div className="gfoot-col">
          <h4>Quick Links</h4>
          <ul>{GIFT_QLINKS.map(l => <li key={l}><a>{l}</a></li>)}</ul>
        </div>
        <div className="gfoot-col">
          <h4>Stay in the Know</h4>
          <div className="gfoot-sub">
            <input placeholder="example@example.com" aria-label="Email address" />
            <button>SUBSCRIBE</button>
          </div>
          <p className="gfoot-subnote">By subscribing you acknowledge that you've read ProtechSavvy's Privacy Policy and agree to its terms.</p>
          <div className="gfoot-socials">
            <span className="gfoot-social"><IcInsta /></span>
            <span className="gfoot-social"><IcFb /></span>
            <span className="gfoot-social"><IcTw /></span>
            <span className="gfoot-social"><IcLi /></span>
            <span className="gfoot-social"><IcPinSm /></span>
            <span className="gfoot-social"><IcYt /></span>
          </div>
        </div>
      </div>
      <div className="gfoot-bottom">
        <span className="gfoot-copy">© 2026 ProtechSavvy. All rights reserved.</span>
        <div className="gfoot-legal"><a>Privacy Policy</a><a>Terms of Use</a><a>Sitemap</a></div>
      </div>
    </div>
  </footer>
);

/* category enquiry modal */
const CatEnquiryModal = ({ cat, onClose }) => {
  const [sent, setSent] = useState(false);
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
          {sent ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 48, height: 48, background: "linear-gradient(135deg,#16A34A,#22C55E)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", boxShadow: "0 4px 14px rgba(22,163,74,.3)" }}><IcCheck s={22} /></div>
              <p style={{ fontWeight: 500, color: "var(--navy)", marginBottom: 4, fontSize: 16 }}>Enquiry Received!</p>
              <p style={{ fontSize: 13.5, color: "var(--muted)" }}>We'll reach out within 24 hours with products, customisation options, and bulk pricing.</p>
            </div>
          ) : (
            <form onSubmit={e => { e.preventDefault(); setSent(true); }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Full Name *" required />
                <input type="email" style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Business Email *" required />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Organisation *" required />
                <input style={{ padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none" }} placeholder="Approximate Quantity" />
              </div>
              <textarea style={{ width: "100%", padding: "10px 13px", border: "1.5px solid var(--bdrH)", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none", resize: "vertical", minHeight: 70, marginBottom: 14 }} placeholder="Any specific requirements, branding details, deadline, or delivery region..." />
              <button type="submit" style={{ width: "100%", background: "linear-gradient(135deg,var(--blue),var(--blue2))", color: "#fff", border: "none", borderRadius: 10, padding: 13, fontSize: 15, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", cursor: "pointer", boxShadow: "0 4px 18px rgba(0,82,255,.25)" }}>Send Enquiry</button>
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
      <OurPromise />
      <OurClients />
      <BulkForm refEl={bulkRef} />
      <GiftFooter navigate={navigate} />
      {modalCat && <CatEnquiryModal cat={modalCat} onClose={() => setModalCat(null)} />}
    </>
  );
};

/* ─── TRAINING SUB-NAV + SKILLSTREAM ─────────────────────────────────────── */
const IcOnboard  = ({ s = 26 }) => <Ic size={s} d={<><circle cx="9" cy="7" r="3.2"/><path d="M3.5 21v-1.5a5.5 5.5 0 0111 0V21"/><path d="M17 8h5M19.5 5.5v5"/></>} />;
const IcLateral  = ({ s = 26 }) => <Ic size={s} d={<><path d="M2.5 3.5h19"/><rect x="4.5" y="3.5" width="15" height="10.5" rx="1"/><path d="M8.5 8h7M8.5 10.5h4.5"/><path d="M12 14v2M8.5 21l3.5-5 3.5 5"/></>} />;
const IcAssess   = ({ s = 26 }) => <Ic size={s} d={<><rect x="8" y="2.5" width="8" height="3.4" rx="1"/><path d="M8 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h12a2 2 0 002-2v-15a2 2 0 00-2-2h-2"/><path d="M8.5 11.5l2 2 4-4.5M9 17.5h6"/></>} />;
const IcCloudLab = ({ s = 26 }) => <Ic size={s} d={<><path d="M18 10.5h-1.26A8 8 0 109 20.5h9a5 5 0 000-10z"/><path d="M9.5 14.5l2 2 3.6-4"/></>} />;
const IcHTD      = ({ s = 26 }) => <Ic size={s} d={<><path d="M21 12a9 9 0 11-2.9-6.6"/><path d="M21 3.5v5h-5"/><circle cx="12" cy="12" r="2.6"/></>} />;

const TrainingSubNav = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(TECH_CATALOG[0].id);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const closeAll = () => { setOpen(false); setQuery(""); };

  useEffect(() => {
    if (!open) return;
    const fn = e => { if (e.key === "Escape") closeAll(); };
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
        <span className="tsn-label">Training · ProtechSavvy</span>
        <div className="tsn-links">
          <button
            className={`tsn-link ${open ? "open" : ""}`}
            onMouseEnter={() => setOpen(true)}
            onClick={() => setOpen(o => !o)}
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
      </div>

      {open && (
        <div className="nm2-menu nm2-menu--sub">
          <div className="nm2-searchrow">
            <div className="nm2-search">
              <IcSearch s={16} />
              <input
                autoFocus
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
                        <span className="nm2-result-path">{r.cat} · {r.group}</span>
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
                      <div className="nm2-group-title">{g.group}</div>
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
  { name: "Fresh Hire Onboarding",   ic: <IcOnboard /> },
  { name: "Lateral Training",        ic: <IcLateral /> },
  { name: "Assessments",             ic: <IcAssess /> },
  { name: "Cloud Labs",              ic: <IcCloudLab /> },
  { name: "Hire · Train · Deploy",   ic: <IcHTD />, featured: true },
];

const TrainingServices = ({ scrollToForm }) => (
  <section className="tsv" id="tr-skillstream">
    <div className="tsv-hdr">
      <div className="sec-tag">SkillStream</div>
      <h2 className="sec-title">One Platform.<br /><em>Every Upskilling Need.</em></h2>
      <p className="sec-sub">From day-one onboarding to deployment — five integrated services that cover the full workforce learning lifecycle.</p>
      <div className="tsv-cta-row">
        <button className="btn-primary" onClick={scrollToForm}>Begin Upskilling Now <IcArrow s={15} /></button>
      </div>
    </div>
    <div className="tsv-grid">
      {TSV_ITEMS.map(s => (
        <button key={s.name} className={`tsv-card ${s.featured ? "featured" : ""}`} onClick={scrollToForm}>
          <span className="tsv-ic">{s.ic}</span>
          <span className="tsv-name">{s.name}</span>
        </button>
      ))}
    </div>
  </section>
);

const TrainingPage = ({ navigate }) => {
  const formRef = useRef(null);
  const scrollToForm = useCallback(() => { formRef.current?.scrollIntoView({ behavior: "smooth" }); }, []);
  return (
    <>
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={scrollToForm} />
      <TrainingSubNav onNavigate={navigate} />
      <Hero scrollToForm={scrollToForm} />
      <StatsBar />
      <TrainingServices scrollToForm={scrollToForm} />
      <Industries />
      <Pillars scrollToForm={scrollToForm} />
      <WhyUs />
      <Markets />
      <CtaBanner scrollToForm={scrollToForm} />
      <ProposalForm formRef={formRef} />
      <Footer onNavigate={navigate} scrollToForm={scrollToForm} />
    </>
  );
};

/* ════════════════════════════════════════════════════════════════════════════
   ABOUT PAGE — Company / Leadership / Customers / Testimonials / Partners /
   Gallery / Media / Awards / Contact
   ════════════════════════════════════════════════════════════════════════════ */
const ABOUT_CSS = `
.ab-page{background:var(--ivory);min-height:100vh}
.ab-hero{background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 55%,#1E3A7A 100%);padding:56px 5% 40px;position:relative;overflow:hidden}
.ab-hero::before{content:'';position:absolute;top:-90px;right:-90px;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.13),transparent 70%);pointer-events:none}
.ab-hero-inner{max-width:1200px;margin:0 auto;position:relative;z-index:1}
.ab-hero h1{font-family:'Cormorant Garamond',serif;font-size:clamp(30px,4.4vw,48px);font-weight:300;color:#fff;margin-bottom:12px;line-height:1.15}
.ab-hero h1 em{font-style:italic;color:#80C4FF}
.ab-hero p{color:rgba(255,255,255,.65);font-size:15px;max-width:600px;line-height:1.7}

.ab-body{max-width:1200px;margin:0 auto;padding:44px 5% 30px;display:grid;grid-template-columns:230px 1fr;gap:36px;align-items:start}
.ab-sidebar{position:sticky;top:84px;display:flex;flex-direction:column;gap:2px}
.ab-side-label{font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:10px;padding:0 4px}
.ab-side-btn{display:block;width:100%;text-align:left;padding:11px 14px;background:transparent;border:none;border-radius:9px;font-size:13.5px;color:var(--ink);transition:all .16s;cursor:pointer}
.ab-side-btn:hover{background:var(--cream)}
.ab-side-btn.active{background:var(--navy);color:#fff;font-weight:500}

.ab-section{margin-bottom:52px;scroll-margin-top:84px}
.ab-section h2{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:500;color:var(--navy);margin-bottom:14px}
.ab-card{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:28px;min-height:140px}
.ab-placeholder{color:rgba(100,116,139,.55);font-style:italic;font-size:14px}

@media(max-width:900px){
  .ab-body{grid-template-columns:1fr}
  .ab-sidebar{position:static;flex-direction:row;overflow-x:auto;gap:6px;padding-bottom:6px}
  .ab-side-btn{white-space:nowrap;flex-shrink:0}
}
`;

const AboutPage = ({ navigate }) => {
  const formRef = useRef(null);
  const scrollToForm = useCallback(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), []);

  return (
    <div className="ab-page">
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={scrollToForm} />
      <section className="ab-hero">
        <div className="ab-hero-inner">
          <h1>About <em>ProtechSavvy</em></h1>
          <p>Who we are, the people behind our work, and the organisations who trust us with their training and gifting programs.</p>
        </div>
      </section>

      <div className="ab-body">
        <aside className="ab-sidebar">
          <div className="ab-side-label">On This Page</div>
          {ABOUT_SECTIONS.filter(s => !s.page).map(s => (
            <button key={s.id} className="ab-side-btn" onClick={() => document.getElementById(`about-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              {s.name}
            </button>
          ))}
        </aside>

        <div>
          {ABOUT_SECTIONS.filter(s => !s.page).map(s => (
            <section key={s.id} id={`about-${s.id}`} className="ab-section">
              <h2>{s.name}</h2>
              <div className="ab-card">
                <p className="ab-placeholder">Content to be added.</p>
              </div>
            </section>
          ))}
        </div>
      </div>

      <ProposalForm formRef={formRef} />
      <Footer onNavigate={navigate} scrollToForm={scrollToForm} />
    </div>
  );
};

/* ─── CAREERS PAGE STYLES ─────────────────────────────────────────────────── */
const CR_CSS = `
.cr-page{background:var(--ivory);min-height:100vh}

/* Hero — matches tr-hero / ab-hero pattern */
.cr-hero{background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 55%,#1E3A7A 100%);padding:64px 5% 48px;position:relative;overflow:hidden}
.cr-hero::before{content:'';position:absolute;top:-90px;right:-90px;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.13),transparent 70%);pointer-events:none}
.cr-hero-inner{max-width:1200px;margin:0 auto;position:relative;z-index:1}
.cr-hero .hero-badge{margin-bottom:22px}
.cr-hero h1{font-family:'Cormorant Garamond',serif;font-size:clamp(32px,4.6vw,52px);font-weight:300;color:#fff;margin-bottom:16px;line-height:1.12;max-width:780px}
.cr-hero h1 em{font-style:italic;color:#80C4FF}
.cr-hero p{color:rgba(255,255,255,.65);font-size:15.5px;max-width:620px;line-height:1.75;margin-bottom:30px}
.cr-hero-stats{display:flex;gap:36px;flex-wrap:wrap}
.cr-hstat-num{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:300;color:var(--gold2);line-height:1}
.cr-hstat-label{font-size:12px;color:rgba(255,255,255,.5);margin-top:4px}

/* Openings section */
.cr-open{padding:70px 5% 20px}
.cr-open-inner{max-width:1000px;margin:0 auto}
.cr-open-hdr{margin-bottom:36px}
.cr-open-list{display:flex;flex-direction:column;gap:14px}
.cr-job{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:26px 28px;display:flex;align-items:center;justify-content:space-between;gap:24px;transition:all .22s}
.cr-job:hover{border-color:rgba(0,82,255,.28);box-shadow:0 10px 34px rgba(0,82,255,.08);transform:translateY(-2px)}
.cr-job-main{flex:1;min-width:0}
.cr-job-title{font-family:'Cormorant Garamond',serif;font-size:21px;font-weight:500;color:var(--navy);margin-bottom:8px}
.cr-job-tags{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
.cr-job-tag{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--muted);background:var(--cream);border:1px solid var(--bdr);border-radius:6px;padding:4px 10px}
.cr-job-tag svg{stroke:var(--gold);flex-shrink:0}
.cr-job-desc{font-size:13.5px;color:var(--muted);line-height:1.6;max-width:560px}
.cr-job-apply{flex-shrink:0;display:inline-flex;align-items:center;gap:8px;background:var(--navy);color:#fff;border:none;padding:12px 24px;border-radius:var(--r);font-size:13.5px;font-weight:500;font-family:'DM Sans',sans-serif;cursor:pointer;transition:background .2s;white-space:nowrap}
.cr-job-apply:hover{background:var(--blue)}
.cr-job-apply svg{stroke:#fff}
.cr-open-note{text-align:center;margin-top:30px;font-size:13.5px;color:var(--muted)}
.cr-open-note button{background:none;border:none;color:var(--blue);font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif}

@media(max-width:640px){
  .cr-job{flex-direction:column;align-items:flex-start}
  .cr-job-apply{width:100%;justify-content:center}
}

/* Why join */
.cr-why{background:var(--navy);padding:74px 5%}
.cr-why-hdr{max-width:560px;margin:0 auto 44px;text-align:center}
.cr-why-hdr .sec-tag{justify-content:center;color:var(--gold2)}
.cr-why-hdr h2{color:#fff}
.cr-why-hdr h2 em{color:#80C4FF}
.cr-why-grid{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.cr-why-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);padding:30px 26px;transition:background .3s}
.cr-why-card:hover{background:rgba(255,255,255,.08)}
.cr-why-icon{width:42px;height:42px;background:rgba(0,82,255,.18);border-radius:11px;display:flex;align-items:center;justify-content:center;margin-bottom:16px;border:1px solid rgba(0,82,255,.3);color:#80A8FF}
.cr-why-icon svg{stroke:#80A8FF}
.cr-why-card h4{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:400;color:#fff;margin-bottom:8px}
.cr-why-card p{font-size:13px;color:rgba(255,255,255,.45);line-height:1.65}
@media(max-width:760px){.cr-why-grid{grid-template-columns:1fr}}

/* Application form */
.cr-apply{padding:52px 5%;border-top:1px solid var(--bdr)}
.cr-apply-inner{max-width:600px;margin:0 auto}
.cr-apply-hdr{text-align:center;margin-bottom:22px}
.cr-apply-card{background:#fff;border:1px solid var(--bdr);border-radius:16px;box-shadow:0 4px 40px rgba(0,82,255,.07);padding:28px 32px}
.cr-apply-section{margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--bdrH)}
.cr-apply-section:last-of-type{border-bottom:none;margin-bottom:0;padding-bottom:0}
.cr-apply-section-title{font-family:'JetBrains Mono',monospace;font-size:10.5px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--blue);margin-bottom:10px;display:flex;align-items:center;gap:6px}
.cr-apply-section-title::before{content:'';width:16px;height:2px;background:linear-gradient(to right,var(--blue),var(--blue2));border-radius:2px}
.cr-apply-card .form-group{margin-bottom:10px}
.cr-apply-card .form-row{margin-bottom:0}
.cr-apply-card textarea{min-height:60px}
.cr-file-hint{font-size:11.5px;color:var(--muted);margin-top:5px}
.cr-consent{display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--muted);line-height:1.6;margin:14px 0 12px}
.cr-consent input{margin-top:3px;flex-shrink:0;width:15px;height:15px;accent-color:var(--blue);cursor:pointer}
.cr-thanks{text-align:center;padding:34px 20px}
.cr-thanks .suc-ico{margin:0 auto 16px}
.cr-thanks h4{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:400;color:var(--navy);margin-bottom:10px}
.cr-thanks p{color:var(--muted);font-size:15px;line-height:1.7;max-width:420px;margin:0 auto}
@media(max-width:640px){
  .cr-apply-card{padding:22px 18px}
}
`;

/* ─── WHY JOIN US DATA ─────────────────────────────────────────────────────── */
const WHY_JOIN = [
  { icon: <IcGlobe s={19} />, title: "Work Across Markets", desc: "Deliver and support programs across India, the Middle East, and Europe — not a single-market role." },
  { icon: <IcMon s={19} />, title: "Flexible Engagement", desc: "Full-time, freelance, or project-based — choose the arrangement that fits your practice." },
  { icon: <IcAward s={19} />, title: "Enterprise Clients", desc: "Work with established corporate clients across IT, BFSI, manufacturing, and government." },
  { icon: <IcTrend s={19} />, title: "Competitive Commercials", desc: "Transparent, market-aligned compensation with timely, predictable payouts." },
  { icon: <IcTarget s={19} />, title: "Real Ownership", desc: "Small, senior teams — your work ships fast and your name is on it." },
  { icon: <IcHeart s={19} />, title: "Long-Term Relationship", desc: "We invest in repeat engagements and refer trainers and consultants we trust, again and again." },
];

/* ─── CURRENT OPENINGS DATA ───────────────────────────────────────────────── */
const JOB_OPENINGS = [
  {
    title: "Senior Corporate Trainer — Cloud & DevOps",
    dept: "Training Delivery", location: "Bengaluru / Remote", type: "Full-time",
    desc: "Deliver AWS, Azure, and DevOps training programs to enterprise cohorts across India and the Middle East.",
  },
  {
    title: "Freelance Trainer — AI & Generative AI",
    dept: "Training Delivery", location: "Remote", type: "Freelance",
    desc: "Design and deliver GenAI, RAG, and agentic-systems workshops for corporate teams on a project basis.",
  },
  {
    title: "Business Development Manager — Corporate Training",
    dept: "Sales", location: "Bengaluru", type: "Full-time",
    desc: "Own the enterprise training sales pipeline from lead to closed proposal across our core industries.",
  },
  {
    title: "Key Account Manager — Corporate Gifting",
    dept: "Sales", location: "Bengaluru", type: "Full-time",
    desc: "Manage bulk gifting accounts end-to-end, from sourcing curation through fulfilment and renewal.",
  },
  {
    title: "Training Coordinator / Operations",
    dept: "Operations", location: "Bengaluru", type: "Full-time",
    desc: "Coordinate batch scheduling, trainer logistics, and client communication across live programs.",
  },
  {
    title: "Content & Curriculum Developer",
    dept: "Content", location: "Remote", type: "Contract",
    desc: "Build and maintain course outlines and lab content across our technology and leadership tracks.",
  },
];

/* ─── ICONS for job tags ──────────────────────────────────────────────────── */
const IcBriefcase = ({ s = 13 }) => <Ic size={s} d={<><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></>} />;
const IcPinSmall = ({ s = 13 }) => <Ic size={s} d={<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></>} />;
const IcClockSmall = ({ s = 13 }) => <Ic size={s} d={<><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></>} />;

/* ─── JOB CARD ─────────────────────────────────────────────────────────────── */
const JobCard = ({ job, onApply }) => (
  <div className="cr-job">
    <div className="cr-job-main">
      <div className="cr-job-title">{job.title}</div>
      <div className="cr-job-tags">
        <span className="cr-job-tag"><IcBriefcase />{job.dept}</span>
        <span className="cr-job-tag"><IcPinSmall />{job.location}</span>
        <span className="cr-job-tag"><IcClockSmall />{job.type}</span>
      </div>
      <p className="cr-job-desc">{job.desc}</p>
    </div>
    <button className="cr-job-apply" onClick={() => onApply(job.title)}>
      Apply Now <IcArrow s={14} />
    </button>
  </div>
);

/* ─── CAREERS PAGE ─────────────────────────────────────────────────────────── */
const CareersPage = ({ navigate }) => {
  const [form, setForm] = useState({
    fullName: "", email: "", mobile: "", linkedin: "",
    position: "", remarks: "", consent: false,
  });
  const [sent, setSent] = useState(false);
  const applyRef = useRef(null);

  const set = k => e => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [k]: v }));
  };

  const scrollToApply = (jobTitle) => {
    if (jobTitle) setForm(f => ({ ...f, position: jobTitle }));
    applyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submit = e => {
    e.preventDefault();
    setSent(true);
  };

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
          <p>We're one of the fastest-growing B2B training and gifting platforms across India, the Middle East, and Europe. We're always looking for talented, committed trainers, consultants, and operators to join us — full-time, freelance, or project-based.</p>
          <div className="cr-hero-stats">
            <div><div className="cr-hstat-num">100+</div><div className="cr-hstat-label">Corporate Clients</div></div>
            <div><div className="cr-hstat-num">3</div><div className="cr-hstat-label">Markets Served</div></div>
            <div><div className="cr-hstat-num">6</div><div className="cr-hstat-label">Open Roles</div></div>
          </div>
        </div>
      </section>

      <section className="cr-open">
        <div className="cr-open-inner">
          <div className="cr-open-hdr">
            <div className="sec-tag">Current Openings</div>
            <h2 className="sec-title">Find Your <em>Next Role</em></h2>
          </div>
          <div className="cr-open-list">
            {JOB_OPENINGS.map(job => (
              <JobCard key={job.title} job={job} onApply={scrollToApply} />
            ))}
          </div>
          <p className="cr-open-note">
            Don't see the right fit? <button onClick={() => scrollToApply(null)}>Send a general application</button> — we'll reach out when something opens up.
          </p>
        </div>
      </section>

      <section className="cr-why">
        <div className="cr-why-hdr">
          <div className="sec-tag">Why ProtechSavvy</div>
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
            {sent ? (
              <div className="cr-thanks">
                <div className="suc-ico"><IcCheck s={22} /></div>
                <h4>Application Submitted</h4>
                <p>Thank you for applying{form.position ? <> for <strong>{form.position}</strong></> : ""}. Our team will review your profile and reach out within 3–5 business days.<br /><br />Questions in the meantime? Email us at <a href="mailto:training@protecht-savvy.com" style={{ color: "var(--blue)" }}>training@protecht-savvy.com</a></p>
              </div>
            ) : (
              <form onSubmit={submit}>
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
                    <label>Resume / CV <span className="req">*</span></label>
                    <input type="file" accept=".pdf,.doc,.docx" required />
                    <div className="cr-file-hint">PDF, DOC, or DOCX — max 5 MB</div>
                  </div>
                </div>

                <div className="cr-apply-section">
                  <div className="cr-apply-section-title">Remarks</div>
                  <div className="form-group"><label>Anything else you'd like us to know?</label><textarea value={form.remarks} onChange={set("remarks")} placeholder="Tell us about your experience, availability, or anything relevant..." /></div>
                </div>

                <label className="cr-consent">
                  <input type="checkbox" required checked={form.consent} onChange={set("consent")} />
                  I confirm the information provided is accurate and consent to ProtechSavvy storing and using it for hiring evaluation purposes.
                </label>
                <button type="submit" className="form-submit">Submit Application</button>
                <p className="form-note"><IcLock s={13} /> We respect your privacy. Never shared with third parties.</p>
              </form>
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
const SS_CSS = `
.ss-page{background:var(--ivory);min-height:100vh}

.ss-hero{background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 55%,#1E3A7A 100%);padding:64px 5% 48px;position:relative;overflow:hidden}
.ss-hero::before{content:'';position:absolute;top:-90px;right:-90px;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,rgba(0,82,255,.13),transparent 70%);pointer-events:none}
.ss-hero::after{content:'';position:absolute;bottom:-120px;left:-60px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,rgba(184,146,74,.1),transparent 70%);pointer-events:none}
.ss-hero-inner{max-width:1200px;margin:0 auto;position:relative;z-index:1}
.ss-hero h1{font-family:'Cormorant Garamond',serif;font-size:clamp(32px,4.6vw,52px);font-weight:300;color:#fff;margin-bottom:16px;line-height:1.12;max-width:760px}
.ss-hero h1 em{font-style:italic;color:#80C4FF}
.ss-hero p{color:rgba(255,255,255,.65);font-size:15.5px;max-width:600px;line-height:1.75}

.ss-webinars{padding:70px 5% 20px}
.ss-webinars-inner{max-width:1200px;margin:0 auto}
.ss-webinars-hdr{max-width:600px;margin-bottom:40px}
.ss-wgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
@media(max-width:1100px){.ss-wgrid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.ss-wgrid{grid-template-columns:1fr}}

.ss-wcard{background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);overflow:hidden;display:flex;flex-direction:column;transition:all .22s}
.ss-wcard:hover{border-color:rgba(0,82,255,.28);box-shadow:0 10px 34px rgba(0,82,255,.1);transform:translateY(-3px)}
.ss-wcard-art{height:150px;display:flex;align-items:center;justify-content:center;position:relative;color:#fff}
.ss-wcard-art svg{stroke:#fff;position:relative;z-index:1}
.ss-wcard-badge{position:absolute;top:12px;left:12px;background:rgba(255,255,255,.16);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.3);border-radius:100px;padding:4px 11px;font-size:10.5px;font-weight:500;letter-spacing:.04em;color:#fff;z-index:1}
.ss-wcard-body{padding:20px 20px 22px;display:flex;flex-direction:column;flex:1}
.ss-wcard-title{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:500;color:var(--navy);line-height:1.3;margin-bottom:8px}
.ss-wcard-desc{font-size:13px;color:var(--muted);line-height:1.6;margin-bottom:16px;flex:1}
.ss-wcard-cta{align-self:flex-start;display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;letter-spacing:.03em;color:var(--blue);border-bottom:1.5px solid transparent;transition:border-color .18s}
.ss-wcard:hover .ss-wcard-cta{border-color:var(--blue)}
.ss-wcard-cta svg{stroke:var(--blue)}

.ss-about{padding:60px 5%}
.ss-about-inner{max-width:1200px;margin:0 auto;background:#fff;border:1px solid var(--bdr);border-radius:var(--rl);padding:40px 5%;display:grid;grid-template-columns:1fr auto 1fr;gap:40px;align-items:start}
@media(max-width:900px){.ss-about-inner{grid-template-columns:1fr}}
.ss-about-divider{width:1px;background:var(--bdrH);align-self:stretch}
@media(max-width:900px){.ss-about-divider{width:100%;height:1px}}
.ss-about-lead{grid-column:1/-1;max-width:760px;margin-bottom:8px}
.ss-about-lead p{font-size:15px;color:var(--muted);line-height:1.8}
.ss-courselist h3{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:500;color:var(--navy);margin-bottom:14px}
.ss-courselist ul{display:flex;flex-direction:column;gap:2px}
.ss-courselist li{list-style:none}
.ss-courselist button{width:100%;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:9px;font-size:13.5px;color:var(--ink);transition:all .16s}
.ss-courselist button:hover{background:var(--cream);color:var(--blue)}
.ss-courselist button svg{stroke:var(--gold);flex-shrink:0;opacity:0;transition:opacity .16s}
.ss-courselist button:hover svg{opacity:1;stroke:var(--blue)}

.ss-cta{padding:70px 5%}
`;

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
          <p>Free sessions, expert-led workshops, and recordings on the tools and technologies shaping the workplace — curated by ProtechSavvy.</p>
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
            <div className="sec-tag">About ProtechSavvy</div>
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
   FULL CATALOG PAGE  ·  /catalog
   Complete training catalog — every domain, track and topic in one place.
   ════════════════════════════════════════════════════════════════════════════ */
const FC_CATALOG = [
  { name: "Virtualization & Hyperconverged (HCI)", isNew: false, groups: [
    { group: "VMware (Broadcom)", items: ["vSphere/ESXi", "vCenter", "vSAN", "NSX", "Horizon (VDI)", "Workspace ONE", "Site Recovery Manager"] },
    { group: "Citrix", items: ["Virtual Apps & Desktops", "Citrix ADC (NetScaler)", "Citrix DaaS", "Citrix Cloud", "Citrix Workspace", "Citrix Hypervisor"] },
    { group: "Nutanix", items: ["AHV", "Prism Central/Element", "Nutanix Files", "Nutanix Move", "Nutanix Era/NDB", "Nutanix Cloud Clusters"] },
    { group: "Microsoft", items: ["Hyper-V", "Azure Stack HCI", "Windows Server", "System Center (SCCM/SCOM/SCO)"] },
    { group: "Red Hat", items: ["RHV (Red Hat Virtualization)", "OpenShift Virtualization", "RHEL"] },
    { group: "Scale Computing", items: ["HC3 Platform"] },
  ]},
  { name: "Compute / Servers", isNew: false, groups: [
    { group: "Dell Technologies", items: ["PowerEdge Servers", "VxRail (HCI)", "OpenManage"] },
    { group: "HPE", items: ["ProLiant Servers", "Synergy", "SimpliVity (HCI)", "OneView"] },
    { group: "Cisco", items: ["UCS (Unified Computing System)", "HyperFlex (HCI)", "Intersight"] },
    { group: "Lenovo", items: ["ThinkSystem Servers", "ThinkAgile (HCI)"] },
    { group: "IBM", items: ["Power Systems", "IBM Z (Mainframe)", "LinuxONE"] },
  ]},
  { name: "Storage", isNew: false, groups: [
    { group: "Dell", items: ["PowerStore", "PowerMax", "Unity", "Isilon/PowerScale"] },
    { group: "NetApp", items: ["ONTAP", "FAS/AFF Systems", "StorageGRID"] },
    { group: "Pure Storage", items: ["FlashArray", "FlashBlade"] },
    { group: "HPE", items: ["Nimble Storage", "Alletra", "3PAR"] },
    { group: "IBM", items: ["FlashSystem", "Spectrum family"] },
    { group: "Hitachi Vantara", items: ["VSP Storage"] },
  ]},
  { name: "Networking", isNew: false, groups: [
    { group: "Cisco", items: ["Routing & Switching", "ACI (SDN)", "Cisco DNA"] },
    { group: "Juniper Networks", items: ["Switching", "Routing", "Mist AI"] },
    { group: "F5 Networks", items: ["BIG-IP", "Load Balancer", "Application Delivery"] },
    { group: "Broadcom", items: ["Networking chipsets", "VMware NSX (post-acquisition)", "CA/Symantec enterprise software"] },
    { group: "Aruba (HPE)", items: ["Wireless", "SD-Branch"] },
  ]},
  { name: "Security (Network & Endpoint)", isNew: false, groups: [
    { group: "Palo Alto Networks", items: ["Prisma Cloud", "NGFW", "Cortex"] },
    { group: "Fortinet", items: ["FortiGate", "FortiSIEM"] },
    { group: "Check Point", items: ["NGFW", "CloudGuard"] },
    { group: "Zscaler", items: ["ZIA/ZPA (Zero Trust)"] },
    { group: "Okta", items: ["Identity & Access Management (IAM)"] },
    { group: "Tenable", items: ["Vulnerability Management"] },
  ]},
  { name: "Backup, DR & Data Protection", isNew: false, groups: [
    { group: "Veeam", items: ["Backup & Replication", "Cloud Backup"] },
    { group: "Commvault", items: ["Data Protection Suite"] },
    { group: "Rubrik", items: ["Cloud Data Management"] },
    { group: "Zerto", items: ["Disaster Recovery/Ransomware Resilience"] },
  ]},
  { name: "Enterprise Software / Middleware", isNew: false, groups: [
    { group: "IBM", items: ["WebSphere", "DB2", "MQ", "Sterling (B2B Integration)"] },
    { group: "Oracle", items: ["Oracle VM", "Exadata", "WebLogic", "Oracle Cloud Infrastructure (OCI)"] },
    { group: "Broadcom", items: ["CA Technologies suite (mainframe & enterprise software)"] },
  ]},
  { name: "Public Cloud (Hyperscalers)", isNew: false, groups: [
    { group: "Microsoft Azure", items: ["Azure Administration", "Azure Security (AZ-500)", "Azure Virtual Desktop (AVD)"] },
    { group: "Amazon Web Services (AWS)", items: ["AWS Solutions Architect", "AWS Security"] },
    { group: "Google Cloud Platform (GCP)", items: ["GCP Fundamentals", "GCP Terraform"] },
  ]},
  { name: "Containers & Kubernetes", isNew: true, groups: [
    { group: "Orchestration Platforms", items: ["Kubernetes", "Red Hat OpenShift", "VMware Tanzu", "SUSE Rancher"] },
    { group: "Containers & Packaging", items: ["Docker", "Helm", "Kustomize"] },
    { group: "Managed Kubernetes", items: ["Amazon EKS", "Azure AKS", "Google GKE"] },
  ]},
  { name: "DevOps, Platform Engineering & SRE", isNew: true, groups: [
    { group: "Infrastructure as Code", items: ["Terraform", "OpenTofu", "Ansible", "Crossplane"] },
    { group: "CI/CD & GitOps", items: ["GitHub Actions", "GitLab CI", "Jenkins", "Argo CD", "Flux"] },
    { group: "Internal Developer Platforms", items: ["Backstage", "Port", "Cortex"] },
  ]},
  { name: "Observability & Monitoring", isNew: true, groups: [
    { group: "Monitoring & APM", items: ["Datadog", "Grafana", "Prometheus", "Dynatrace", "New Relic"] },
    { group: "Logs & Incident", items: ["Elastic (ELK)", "Splunk", "PagerDuty"] },
    { group: "Standards", items: ["OpenTelemetry"] },
  ]},
  { name: "Web & Full Stack Development", isNew: false, groups: [
    { group: "Frontend Frameworks", items: ["Next.js", "SvelteKit", "Astro", "Remix", "SolidJS"] },
    { group: "Languages & Styling", items: ["TypeScript", "Tailwind CSS"] },
    { group: "Runtimes", items: ["Bun", "Deno"] },
    { group: "Backend Frameworks", items: ["Spring Boot", "ASP.NET Core", "Go", "Rust", "Django", "FastAPI"] },
    { group: "AI-Assisted Development", items: ["Cursor", "Windsurf", "Tabnine", "Sourcegraph Cody"] },
  ]},
  { name: "Database Tools", isNew: false, groups: [
    { group: "Vector Databases", items: ["Pinecone", "Milvus", "Weaviate", "Qdrant", "pgvector"] },
    { group: "Lakehouse Formats", items: ["Apache Iceberg", "Delta Lake", "Apache Hudi"] },
    { group: "NoSQL & Graph", items: ["Redis", "Cassandra", "Neo4j", "DuckDB"] },
    { group: "Cloud Warehouses", items: ["Google BigQuery", "Amazon Redshift", "Azure Fabric"] },
  ]},
  { name: "AI & Generative AI", isNew: false, groups: [
    { group: "Foundation Models", items: ["OpenAI GPT", "Google Gemini", "Mistral", "Meta Llama", "Amazon Bedrock"] },
    { group: "Agent Frameworks", items: ["LangGraph", "OpenAI Agents SDK", "CrewAI", "AutoGen", "LlamaIndex", "Semantic Kernel"] },
    { group: "Enterprise Agent Platforms", items: ["Microsoft Copilot Studio", "Salesforce Agentforce", "ServiceNow AI Agents", "IBM watsonx Orchestrate"] },
    { group: "RAG & Orchestration", items: ["LangChain", "Haystack"] },
    { group: "MLOps / LLMOps", items: ["MLflow", "LangSmith", "Weights & Biases"] },
    { group: "Model Serving", items: ["Ollama", "vLLM", "Hugging Face"] },
    { group: "AI Governance", items: ["IBM watsonx.governance", "Credo AI", "OneTrust", "NIST AI RMF", "EU AI Act"] },
  ]},
  { name: "Testing / QA Automation", isNew: false, groups: [
    { group: "Modern E2E", items: ["Playwright", "Playwright MCP (AI Testing)"] },
    { group: "API Testing", items: ["Postman", "REST Assured", "Karate"] },
    { group: "Performance Testing", items: ["JMeter", "k6", "Gatling", "Locust"] },
    { group: "Mobile Testing", items: ["Appium", "Espresso", "XCUITest"] },
    { group: "AI & Visual Testing", items: ["Applitools", "Autify", "testRigor"] },
  ]},
  { name: "Data, Analytics & Emerging Tech", isNew: false, groups: [
    { group: "BI & Visualization", items: ["Tableau", "Power BI", "Looker", "Qlik"] },
    { group: "Data Engineering", items: ["dbt", "Apache Airflow", "Dagster", "Fivetran", "Airbyte"] },
    { group: "Lakehouse & Warehouse", items: ["Snowflake", "Databricks", "Microsoft Fabric"] },
    { group: "Streaming & Processing", items: ["Apache Kafka", "Apache Spark", "Apache Flink"] },
    { group: "Data Observability & Governance", items: ["Monte Carlo", "Great Expectations", "Collibra", "Alation"] },
  ]},
  { name: "Enterprise Applications, ERP, CRM & ITSM", isNew: false, groups: [
    { group: "ERP Platforms", items: ["SAP S/4HANA", "Oracle Fusion / NetSuite", "Microsoft Dynamics 365", "Workday"] },
    { group: "CRM Platforms", items: ["Salesforce Data Cloud + Agentforce", "HubSpot"] },
    { group: "ITSM & Collaboration", items: ["BMC Helix", "Jira Service Management"] },
    { group: "iPaaS / Integration", items: ["Boomi", "Workato", "SnapLogic"] },
    { group: "RPA & Automation", items: ["UiPath", "Automation Anywhere", "Power Automate"] },
  ]},
  { name: "Microsoft Power Platform", isNew: false, groups: [
    { group: "Platform Expansion", items: ["Power Automate", "Power Pages", "Dataverse", "Copilot Studio"] },
  ]},
  { name: "Leadership & Management", isNew: false, groups: [
    { group: "AI-Era Leadership", items: ["Leading AI Transformation", "Data-Driven Decision Making"] },
    { group: "Modern Team Leadership", items: ["Hybrid / Distributed Teams", "Inclusive Leadership", "First-Time Manager"] },
  ]},
  { name: "Soft Skills & Interpersonal Effectiveness", isNew: false, groups: [
    { group: "Communication", items: ["Business Writing (with AI)", "Presentation & Public Speaking"] },
    { group: "Thinking Skills", items: ["Critical Thinking", "Design Thinking"] },
    { group: "Workplace Effectiveness", items: ["Feedback & Difficult Conversations", "Cross-Cultural Communication", "Prompt Literacy"] },
  ]},
];

const FC_META = [
  { main: "Virtualization & Hyperconverged", accent: "(HCI)", blurb: "Enterprise virtualization, VDI, and hyperconverged infrastructure across the leading platforms." },
  { main: "Compute /", accent: "Servers", blurb: "Server platforms, blade systems, and vendor management fabrics powering the datacentre." },
  { main: "Storage", accent: "", blurb: "Primary, all-flash, object and unified storage systems." },
  { main: "Networking", accent: "", blurb: "Enterprise routing, switching, SD-WAN, and application delivery fabrics." },
  { main: "Security", accent: "(Network & Endpoint)", blurb: "Next-generation firewalls, endpoint, identity, and zero-trust security platforms." },
  { main: "Backup, DR &", accent: "Data Protection", blurb: "Backup, replication, disaster recovery, and ransomware resilience." },
  { main: "Enterprise Software /", accent: "Middleware", blurb: "Application servers, integration, and enterprise middleware stacks." },
  { main: "Public Cloud", accent: "(Hyperscalers)", blurb: "Training tracks across the three major public cloud providers." },
  { main: "Containers &", accent: "Kubernetes", blurb: "Orchestration, packaging, and managed Kubernetes across every cloud." },
  { main: "DevOps, Platform", accent: "Engineering & SRE", blurb: "Infrastructure as code, CI/CD, GitOps, and internal developer platforms." },
  { main: "Observability &", accent: "Monitoring", blurb: "Monitoring, APM, logging, incident response, and open telemetry standards." },
  { main: "Web & Full Stack", accent: "Development", blurb: "Modern frontend, backend, runtimes, and AI-assisted development workflows." },
  { main: "Database", accent: "Tools", blurb: "Vector, lakehouse, NoSQL, graph, and cloud warehouse technologies." },
  { main: "AI &", accent: "Generative AI", blurb: "Foundation models, agents, RAG, MLOps, serving, and AI governance." },
  { main: "Testing /", accent: "QA Automation", blurb: "End-to-end, API, performance, mobile, and AI-driven testing disciplines." },
  { main: "Data, Analytics &", accent: "Emerging Tech", blurb: "BI, data engineering, lakehouse, streaming, and data governance." },
  { main: "Enterprise Apps,", accent: "ERP, CRM & ITSM", blurb: "ERP, CRM, ITSM, integration, and enterprise automation platforms." },
  { main: "Microsoft", accent: "Power Platform", blurb: "Low-code apps, automation, and Copilot Studio for the modern enterprise." },
  { main: "Leadership &", accent: "Management", blurb: "AI-era leadership and modern team management programs." },
  { main: "Soft Skills &", accent: "Effectiveness", blurb: "Communication, thinking skills, and workplace effectiveness." },
];

const FC_CSS = `
.fc-root{
  --fc-dark:#0F1712; --fc-cream:#F3EEE4; --fc-card:#FFFFFF;
  --fc-ink:#20211C; --fc-ink2:#4A4C43; --fc-muted:#6C6E62;
  --fc-gold:#B8924A; --fc-gold2:#C9A86A; --fc-gold3:#8C6E38;
  --fc-pill:#ECE7DC; --fc-pillBd:rgba(30,30,20,.09); --fc-line:rgba(30,30,20,.10);
  background:var(--fc-cream); color:var(--fc-ink); min-height:100vh;
}
.fc-root *{box-sizing:border-box}
.fc-root button{font-family:'DM Sans',sans-serif;cursor:pointer;background:none;border:none}

@keyframes fcPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(1.35)}}
@keyframes fcUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes fcFade{from{opacity:0}to{opacity:1}}

.fc-hero{position:relative;overflow:hidden;background:
  radial-gradient(900px 420px at 82% 8%, rgba(184,146,74,.16), transparent 60%),
  linear-gradient(160deg,#101913 0%, #0d130f 55%, #0b0f0c 100%);
  padding:64px 5% 46px}
.fc-hero-inner{max-width:1280px;margin:0 auto;position:relative;z-index:1}
.fc-hero-top{display:flex;justify-content:space-between;align-items:flex-start;gap:48px;flex-wrap:wrap}
.fc-badge{display:inline-flex;align-items:center;gap:9px;border:1px solid rgba(201,168,106,.4);
  border-radius:100px;padding:7px 18px;margin-bottom:30px;animation:fcUp .5s ease both}
.fc-badge span{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;
  letter-spacing:.2em;text-transform:uppercase;color:var(--fc-gold2)}
.fc-badge i{width:7px;height:7px;border-radius:50%;background:var(--fc-gold2);
  animation:fcPulse 2.4s ease-in-out infinite;flex-shrink:0}
.fc-title{font-family:'Cormorant Garamond',serif;font-weight:300;color:#F5F1E8;
  font-size:clamp(38px,5.6vw,72px);line-height:1.04;letter-spacing:-.01em;max-width:14ch;
  animation:fcUp .5s ease .06s both}
.fc-title em{font-style:italic;color:var(--fc-gold2)}
.fc-sub{color:rgba(245,241,232,.62);font-size:clamp(15px,1.4vw,18px);line-height:1.7;
  max-width:560px;margin-top:26px;animation:fcUp .5s ease .14s both}
.fc-sub b{color:rgba(245,241,232,.9);font-weight:400}

.fc-stats{display:flex;gap:clamp(28px,4vw,56px);align-items:flex-start;padding-top:8px;
  animation:fcUp .5s ease .2s both}
.fc-stat-num{font-family:'Cormorant Garamond',serif;font-weight:300;color:#F5F1E8;
  font-size:clamp(38px,4vw,58px);line-height:.9;white-space:nowrap}
.fc-stat-num span{color:var(--fc-gold2)}
.fc-stat-lbl{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.18em;
  text-transform:uppercase;color:rgba(245,241,232,.42);margin-top:12px}

.fc-search{margin-top:44px;max-width:880px;display:flex;align-items:center;gap:14px;
  background:rgba(255,255,255,.05);border:1.5px solid rgba(245,241,232,.14);
  border-radius:100px;padding:6px 8px 6px 24px;transition:border-color .2s,background .2s;
  animation:fcUp .5s ease .26s both}
.fc-search:focus-within{border-color:rgba(201,168,106,.5);background:rgba(255,255,255,.08)}
.fc-search svg{stroke:rgba(245,241,232,.5);flex-shrink:0}
.fc-search input{flex:1;background:none;border:none;outline:none;color:#F5F1E8;
  font-family:'DM Sans',sans-serif;font-size:16px;padding:14px 0}
.fc-search input::placeholder{color:rgba(245,241,232,.4)}
.fc-search-clr{width:30px;height:30px;border-radius:50%;background:rgba(245,241,232,.12);
  color:#F5F1E8;display:flex;align-items:center;justify-content:center;flex-shrink:0;
  transition:background .16s}
.fc-search-clr:hover{background:rgba(245,241,232,.22)}

.fc-tabs-wrap{position:sticky;top:68px;z-index:40;background:var(--fc-cream);
  border-bottom:1px solid var(--fc-line);padding-top:14px}
.fc-tabs-row{position:relative;display:flex;align-items:center;max-width:1280px;margin:0 auto;padding:0 5%}
.fc-tabs-arrow{flex-shrink:0;width:26px;height:26px;display:flex;align-items:center;justify-content:center;
  color:var(--fc-ink2);border-radius:50%;transition:background .16s}
.fc-tabs-arrow:hover{background:rgba(30,30,20,.06)}
.fc-tabs-arrow:disabled{opacity:.25;cursor:default}
.fc-tabs{display:flex;gap:10px;overflow-x:auto;scroll-behavior:smooth;padding:2px 6px 0;
  scrollbar-width:none;flex:1}
.fc-tabs::-webkit-scrollbar{display:none}
.fc-tab{white-space:nowrap;font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:500;
  letter-spacing:.06em;text-transform:uppercase;color:var(--fc-ink2);padding:11px 20px;
  border:1px solid var(--fc-pillBd);border-radius:100px;background:transparent;transition:all .16s;
  display:inline-flex;align-items:center;gap:8px}
.fc-tab:hover{border-color:rgba(30,30,20,.28);color:var(--fc-ink)}
.fc-tab.active{background:#1E241B;border-color:#1E241B;color:#F3EEE4}
.fc-tab-new{font-family:'JetBrains Mono',monospace;font-size:8px;letter-spacing:.1em;
  background:var(--fc-gold);color:#fff;border-radius:3px;padding:2px 5px}
.fc-tab.active .fc-tab-new{background:var(--fc-gold2);color:#1E241B}
.fc-scrollbar{max-width:1280px;margin:10px auto 0;padding:0 5%;height:16px;display:flex;align-items:center}
.fc-scrollbar-track{flex:1;height:6px;border-radius:100px;background:rgba(30,30,20,.08);position:relative}
.fc-scrollbar-thumb{position:absolute;top:0;height:6px;border-radius:100px;background:rgba(30,30,20,.4)}

.fc-body{max-width:1280px;margin:0 auto;padding:52px 5% 90px;
  display:grid;grid-template-columns:340px 1fr;gap:56px;align-items:start}
.fc-detail{position:sticky;top:170px}
.fc-detail-idx{font-family:'JetBrains Mono',monospace;font-size:13px;letter-spacing:.14em;
  color:var(--fc-gold3);margin-bottom:26px}
.fc-detail-title{font-family:'Cormorant Garamond',serif;font-weight:500;color:#1B1C17;
  font-size:clamp(32px,3.4vw,46px);line-height:1.08;letter-spacing:-.01em}
.fc-detail-title em{font-style:italic;color:var(--fc-gold);font-weight:500}
.fc-detail-blurb{color:var(--fc-muted);font-size:16px;line-height:1.7;margin-top:24px;max-width:34ch}
.fc-detail-count{display:flex;align-items:center;gap:16px;margin-top:34px;
  font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:.16em;
  text-transform:uppercase;color:var(--fc-ink2)}
.fc-detail-count::before{content:"";width:44px;height:1.5px;background:var(--fc-gold);border-radius:2px}

.fc-cards{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start;animation:fcFade .3s ease}
.fc-card{background:var(--fc-card);border:1px solid rgba(30,30,20,.05);border-radius:20px;
  padding:28px 30px;box-shadow:0 6px 24px rgba(30,30,20,.05)}
.fc-card-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:20px}
.fc-card-hd h3{font-family:'Cormorant Garamond',serif;font-weight:600;color:#1B1C17;
  font-size:24px;line-height:1.1}
.fc-card-badge{flex-shrink:0;min-width:30px;height:30px;padding:0 9px;border-radius:100px;
  background:var(--fc-pill);color:var(--fc-gold3);font-family:'JetBrains Mono',monospace;font-size:12px;
  font-weight:500;display:flex;align-items:center;justify-content:center}
.fc-pills{display:flex;flex-wrap:wrap;gap:10px}
.fc-pill{font-family:'DM Sans',sans-serif;font-size:14px;color:var(--fc-ink);background:var(--fc-pill);
  border:1px solid var(--fc-pillBd);border-radius:100px;padding:9px 17px;line-height:1.2;
  transition:all .15s}
button.fc-pill{cursor:pointer}
button.fc-pill:hover{background:#1E241B;border-color:#1E241B;color:#F3EEE4;transform:translateY(-1px)}

.fc-results{max-width:1280px;margin:0 auto;padding:44px 5% 90px}
.fc-results-hd{font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:.14em;
  text-transform:uppercase;color:var(--fc-ink2);margin-bottom:24px}
.fc-results-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.fc-result{display:flex;flex-direction:column;gap:4px;text-align:left;background:var(--fc-card);
  border:1px solid rgba(30,30,20,.06);border-radius:14px;padding:16px 18px;cursor:pointer;
  transition:all .16s;box-shadow:0 3px 12px rgba(30,30,20,.04)}
.fc-result:hover{border-color:rgba(184,146,74,.4);transform:translateY(-2px);
  box-shadow:0 8px 24px rgba(184,146,74,.12)}
.fc-result-name{font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:600;color:#1B1C17;line-height:1.1}
.fc-result-path{font-size:12.5px;color:var(--fc-muted)}
.fc-empty{text-align:center;padding:60px 20px;color:var(--fc-muted)}
.fc-empty h4{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:500;color:#1B1C17;margin-bottom:8px}
.fc-empty button{color:var(--fc-gold3);font-weight:600;font-family:'DM Sans',sans-serif}

@media(max-width:1024px){
  .fc-body{grid-template-columns:1fr;gap:34px}
  .fc-detail{position:static}
  .fc-results-grid{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:760px){
  .fc-hero-top{flex-direction:column;gap:32px}
  .fc-stats{gap:32px}
  .fc-cards{grid-template-columns:1fr}
  .fc-results-grid{grid-template-columns:1fr}
}
`;

const FcSearchIc = ({ s = 20 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
);
const FcXIc = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
);
const FcChevL = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
);
const FcChevR = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
);

const fcTopicsOf = (cat) => cat.groups.reduce((n, g) => n + g.items.length, 0);
const fcPad2 = (n) => String(n).padStart(2, "0");

const FullCatalogPage = ({ navigate }) => {
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState("");
  const tabsRef = useRef(null);
  const activeTabRef = useRef(null);
  const [scroll, setScroll] = useState({ pos: 0, max: 0, w: 1 });

  const q = query.trim().toLowerCase();
  const onSelectTech = (name) => navigate("course", { name });

  const stats = useMemo(() => {
    const domains = FC_CATALOG.length;
    const tracks = FC_CATALOG.reduce((n, c) => n + c.groups.length, 0);
    const topics = FC_CATALOG.reduce((n, c) => n + fcTopicsOf(c), 0);
    return { domains, tracks, topics };
  }, []);

  const results = useMemo(() => {
    if (!q) return [];
    const out = [];
    FC_CATALOG.forEach((cat) => cat.groups.forEach((g) => g.items.forEach((it) => {
      if (it.toLowerCase().includes(q) || g.group.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q))
        out.push({ item: it, cat: cat.name, group: g.group });
    })));
    return out;
  }, [q]);

  const syncScroll = () => {
    const el = tabsRef.current;
    if (!el) return;
    setScroll({ pos: el.scrollLeft, max: el.scrollWidth - el.clientWidth, w: el.clientWidth / el.scrollWidth });
  };
  useEffect(() => { syncScroll(); }, []);
  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    setTimeout(syncScroll, 350);
  }, [active]);

  const nudge = (dir) => { tabsRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" }); setTimeout(syncScroll, 350); };

  const cat = FC_CATALOG[active];
  const meta = FC_META[active];
  const thumbW = Math.max(scroll.w * 100, 8);
  const thumbLeft = scroll.max > 0 ? (scroll.pos / scroll.max) * (100 - thumbW) : 0;

  return (
    <div className="fc-root">
      <TopBar />
      <Nav onNavigate={navigate} scrollToForm={() => navigate("home")} />
      <style>{FC_CSS}</style>

      <section className="fc-hero">
        <div className="fc-hero-inner">
          <div className="fc-hero-top">
            <div>
              <div className="fc-badge"><i /><span>Course Outline · 2026</span></div>
              <h1 className="fc-title">A Complete <em>Training Catalog</em> for the Enterprise of Tomorrow.</h1>
              <p className="fc-sub">Explore every technology and platform we deliver — from <b>datacentre and cloud</b> to <b>AI, security, data and leadership</b>.</p>
            </div>
            <div className="fc-stats">
              <div className="fc-stat"><div className="fc-stat-num">{stats.domains}<span>+</span></div><div className="fc-stat-lbl">Domains</div></div>
              <div className="fc-stat"><div className="fc-stat-num">{stats.tracks}<span>+</span></div><div className="fc-stat-lbl">Tracks</div></div>
              <div className="fc-stat"><div className="fc-stat-num">{stats.topics}<span>+</span></div><div className="fc-stat-lbl">Topics</div></div>
            </div>
          </div>

          <div className="fc-search">
            <FcSearchIc s={20} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics, vendors or technologies…"
              aria-label="Search the catalog"
            />
            {query && <button className="fc-search-clr" onClick={() => setQuery("")} aria-label="Clear"><FcXIc s={15} /></button>}
          </div>
        </div>
      </section>

      {q ? (
        <div className="fc-results">
          {results.length === 0 ? (
            <div className="fc-empty">
              <h4>No matches for "{query}"</h4>
              <p>Try another keyword, or <button onClick={() => setQuery("")}>browse the full catalog</button>.</p>
            </div>
          ) : (
            <>
              <div className="fc-results-hd">{results.length} result{results.length > 1 ? "s" : ""}</div>
              <div className="fc-results-grid">
                {results.slice(0, 90).map((r, i) => (
                  <button key={`${r.item}-${i}`} className="fc-result" onClick={() => onSelectTech(r.item)}>
                    <span className="fc-result-name">{r.item}</span>
                    <span className="fc-result-path">{r.cat} · {r.group}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="fc-tabs-wrap">
            <div className="fc-tabs-row">
              <button className="fc-tabs-arrow" onClick={() => nudge(-1)} disabled={scroll.pos <= 2} aria-label="Scroll left"><FcChevL /></button>
              <div className="fc-tabs" ref={tabsRef} onScroll={syncScroll}>
                {FC_CATALOG.map((c, i) => (
                  <button
                    key={c.name}
                    ref={i === active ? activeTabRef : null}
                    className={`fc-tab ${i === active ? "active" : ""}`}
                    onClick={() => setActive(i)}
                  >
                    {c.name}
                    {c.isNew && <span className="fc-tab-new">NEW</span>}
                  </button>
                ))}
              </div>
              <button className="fc-tabs-arrow" onClick={() => nudge(1)} disabled={scroll.pos >= scroll.max - 2} aria-label="Scroll right"><FcChevR /></button>
            </div>
            <div className="fc-scrollbar">
              <div className="fc-scrollbar-track">
                <div className="fc-scrollbar-thumb" style={{ width: `${thumbW}%`, left: `${thumbLeft}%` }} />
              </div>
            </div>
          </div>

          <div className="fc-body">
            <aside className="fc-detail">
              <div className="fc-detail-idx">{fcPad2(active + 1)} / {fcPad2(FC_CATALOG.length)}</div>
              <h2 className="fc-detail-title">
                {meta.main}{meta.accent && <> <em>{meta.accent}</em></>}
              </h2>
              <p className="fc-detail-blurb">{meta.blurb}</p>
              <div className="fc-detail-count">{fcTopicsOf(cat)} Topics</div>
            </aside>

            <div className="fc-cards" key={active}>
              {cat.groups.map((g) => (
                <div key={g.group} className="fc-card">
                  <div className="fc-card-hd">
                    <h3>{g.group}</h3>
                    <span className="fc-card-badge">{g.items.length}</span>
                  </div>
                  <div className="fc-pills">
                    {g.items.map((it) => (
                      <button key={it} className="fc-pill" onClick={() => onSelectTech(it)}>{it}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <Footer onNavigate={navigate} scrollToForm={() => navigate("home")} />
    </div>
  );
};

/* ─── INNER APP (needs router context) ───────────────────────────────────── */
function InnerApp() {
  const [course, setCourse] = useState(null);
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
    if (p === "course" && extra) setCourse(extra);
    if (extra?.anchor) setPendingAnchor(`tr-${extra.anchor}`);
    if (extra?.section) setPendingAnchor(`about-${extra.section}`);
    const map = { home: "/", gifting: "/gifting", careers: "/careers", course: "/course", training: "/training", catalog: "/catalog", about: "/about", skillstream: "/skillstream" };
    routerNavigate(map[p] ?? "/");
  }, [routerNavigate]);

  return (
    <>
      <FontLoader />
      <style>{CSS}</style>
      <style>{GIFT_CSS}</style>
      <style>{HOME_V2_CSS}</style>
      <style>{ABOUT_CSS}</style>
      <style>{TRAIN_MEGA_CSS}</style>
      <style>{TR_SUBNAV_CSS}</style>
      <style>{CR_CSS}</style>
      <style>{SS_CSS}</style>
      <Routes>
        <Route path="/" element={<HomePage navigate={navigate} />} />
        <Route path="/training" element={<TrainingPage navigate={navigate} />} />
        <Route path="/catalog" element={<FullCatalogPage navigate={navigate} />} />
        <Route path="/about" element={<AboutPage navigate={navigate} />} />
        <Route path="/gifting" element={<GiftingPage navigate={navigate} />} />
        <Route path="/careers" element={<CareersPage navigate={navigate} />} />
        <Route path="/skillstream" element={<SkillStreamPage navigate={navigate} />} />
        <Route path="/course" element={<CourseDetailPage course={course} onBack={() => navigate("home")} />} />
        <Route path="*" element={<HomePage navigate={navigate} />} />
      </Routes>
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
