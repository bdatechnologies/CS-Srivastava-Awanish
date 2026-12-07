"use client";
import { useEffect, useState } from "react";
import { C, wa } from "@/lib/data";
import ExploreBooths from "./ExploreBooths";
import FindBooth from "./FindBooth";
import Guide from "./Guide";
import { BallotBox, Cal, Clock, Doc, Info, Share, WhatsApp } from "./Icons";

export default function App() {
  const shareUrl = wa("");

  useEffect(() => {
    // Every load / reload starts at the top of the page.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <div className="topbar">
        <div className="wrap topbar-in">
          <div className="brand">
            <img src={C.photo} alt="" className="avatar" />
            <div>
              <b>{C.name}</b>
              <span>Regional Council Election Candidate of NIRC of ICSI - 2026</span>
            </div>
          </div>
          <a className="btn sm outline-light" href={shareUrl} target="_blank" rel="noopener"><Share size={15} />Share</a>
        </div>
      </div>

      <header className="hero">
        <span className="watermark" aria-hidden>{C.ballot}</span>
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1>Know your <em>polling booth</em></h1>
            <p>Find your polling booth, schedule and directions.</p>
            <i className="bar" aria-hidden />
          </div>
          <div className="hero-card" aria-hidden>
            <img src={C.photo} alt="" />
            <div className="ballot"><small>Ballot No.</small><b>{C.ballot}</b></div>
          </div>
        </div>
      </header>

      <main className="wrap main">
        <div className="col-main">
          <div className="panel days-strip">
            <div className="ds-left"><Cal size={22} /><b>Polling Days</b></div>
            <div className="ds-right"><b>17 &amp; 18 December 2026</b><span>8:00 AM to 8:00 PM</span></div>
          </div>
          <FindBooth />
          <ExploreBooths />
          <Guide />
        </div>

        <aside className="col-side">
          <section className="panel days">
            <h2>Polling Days</h2>
            <div className="days-date"><Cal size={22} /><b>17 &amp; 18 December 2026</b></div>
            <ul className="days-list">
              <li><Clock size={17} /><span>8:00 AM to 8:00 PM</span></li>
              <li><Info size={17} /><span>Voting at polling booth: Delhi &amp; Gurugram on <b>17th and 18th December 2026</b>; other locations in Northern Region on <b>18th December 2026</b>.</span></li>
              <li><Info size={17} /><span>Remote electronic voting (only for eligible voters): all locations, <b>18th December 2026</b>.</span></li>
            </ul>
          </section>

          <section className="panel vote">
            <div className="vote-who">
              <div>
                <h3>{C.name}</h3>
                <p>{C.degrees}</p>
              </div>
              <img src={C.photo} alt={C.name} />
            </div>
            <div className="vote-band">
              <span className="vote-box"><BallotBox size={50} /></span>
              <div className="vote-no"><small>Ballot No.</small><b>{C.ballot}</b></div>
            </div>
            <a className="manifesto" href={C.manifestoUrl} target="_blank" rel="noopener"><Doc size={15} />Read the manifesto <span aria-hidden>→</span></a>
          </section>

          <section className="panel help">
            <span className="help-ico"><WhatsApp size={26} /></span>
            <div className="help-text">
              <b>Help fellow members</b>
              <p>Share this with your professional network so they can also find their polling booth.</p>
            </div>
            <a className="btn sm outline" href={shareUrl} target="_blank" rel="noopener"><Share size={15} />Share on WhatsApp</a>
          </section>
        </aside>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p><b>Disclaimer:</b> This website is an independent initiative for the convenience of ICSI members. It is not an official website of ICSI. Members are advised to verify polling information with official ICSI communications & website.</p>
        </div>
      </footer>
    </>
  );
}
