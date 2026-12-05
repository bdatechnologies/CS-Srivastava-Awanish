"use client";
import { useEffect, useState } from "react";
import { C, wa } from "@/lib/data";
import AllBooths from "./AllBooths";
import Countdown from "./Countdown";
import FindBooth from "./FindBooth";
import NearMe from "./NearMe";
import { Doc, List, Locate, Search, Share, WhatsApp } from "./Icons";

const TABS = [
  { id: "find", label: "Find my booth", icon: <Search size={16} /> },
  { id: "near", label: "Booth near me", icon: <Locate size={16} /> },
  { id: "booths", label: "All booths", icon: <List size={16} /> },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function App() {
  const [tab, setTab] = useState<Tab>("find");
  const [shareUrl, setShareUrl] = useState(wa("ICSI NIRC 2026: find your polling booth in 30 seconds"));

  useEffect(() => {
    const fromHash = () => {
      const h = location.hash.slice(1) as Tab;
      if (TABS.some((t) => t.id === h)) setTab(h);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    setShareUrl(wa(`ICSI NIRC 2026: find your polling booth in 30 seconds 👉 ${location.href.split("#")[0]}`));
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  function go(t: Tab) {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  }

  return (
    <>
      <div className="topbar">
        <div className="wrap topbar-in">
          <div className="brand">
            <img src={C.photo} alt="" className="avatar" />
            <div>
              <b>{C.name}</b>
              <span>Regional Council · NIRC 2026</span>
            </div>
          </div>
          <a className="btn sm outline-light" href={shareUrl} target="_blank" rel="noopener"><Share size={14} />Share</a>
        </div>
      </div>

      <header className="hero">
        <span className="watermark" aria-hidden>{C.ballot}</span>
        <div className="wrap hero-in">
          <div className="hero-copy">
            <span className="eyebrow">ICSI NIRC · Election 2026</span>
            <h1>Know your <em>polling booth</em></h1>
            <p>Booth, timing and directions from your membership number.</p>
            <div className="hero-m">
              <img src={C.photo} alt="" />
              <div><small>Vote for</small><b>{C.name}</b></div>
              <span className="hero-m-ballot"><small>Ballot</small>{C.ballot}</span>
            </div>
          </div>
          <div className="hero-card" aria-hidden>
            <img src={C.photo} alt="" />
            <div className="ballot"><small>Ballot No.</small><b>{C.ballot}</b></div>
          </div>
        </div>
      </header>

      <main className="wrap main">
        <nav className="tabs" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "on" : ""} aria-current={tab === t.id} onClick={() => go(t.id)}>
              {t.icon}<span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="grid">
          <div className="col-main view" key={tab}>
            {tab === "find" && <FindBooth />}
            {tab === "near" && <NearMe onAll={() => go("booths")} />}
            {tab === "booths" && <AllBooths />}
          </div>

          <aside className="col-side">
            <div className="panel days">
              <span className="eyebrow dark">Polling days</span>
              <h3>17 &amp; 18 December 2026</h3>
              <p>8:00 AM to 8:00 PM. Delhi &amp; Gurugram booths: either day. All other booths and e-voting: 18 Dec.</p>
              <Countdown />
            </div>

            <div className="panel vote">
              <img src={C.photo} alt={C.name} />
              <div className="vote-text">
                <span className="eyebrow dark">Vote, support &amp; elect</span>
                <h3>{C.name}</h3>
                <p>{C.degrees}</p>
              </div>
              <div className="vote-ballot"><small>Ballot No.</small><b>{C.ballot}</b><span>1st Preference</span></div>
              <div className="vote-actions">
                <a className="btn primary" href={C.manifestoUrl} target="_blank" rel="noopener"><Doc />Manifesto</a>
                <a className="btn wa" href={shareUrl} target="_blank" rel="noopener"><WhatsApp />Share</a>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <div className="foot-brand">
            <img src={C.photo} alt="" />
            <div>
              <b>{C.name}</b>
              <span>{C.tagline} · Regional Council, NIRC 2026</span>
            </div>
            <span className="foot-ballot">Ballot No. {C.ballot}</span>
          </div>
          <p>Based on the NIRC voter list published by ICSI. Please verify your booth with the official list.</p>
        </div>
      </footer>
    </>
  );
}
