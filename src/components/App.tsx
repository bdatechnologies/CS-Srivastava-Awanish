"use client";
import { useEffect, useState } from "react";
import { C, wa } from "@/lib/data";
import ExploreBooths from "./ExploreBooths";
import FindBooth from "./FindBooth";
import { Faq } from "./Guide";
import { Cal, Clock, Share, WhatsApp } from "./Icons";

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
              <b>Awanish Srivastava</b>
            </div>
          </div>
          <a className="btn sm outline-light" href={shareUrl} target="_blank" rel="noopener"><Share size={15} />Share</a>
        </div>
      </div>

      <header className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1>Know your <em>polling booth</em></h1>
            <p>Find your polling booth, schedule and directions for elections of NIRC of ICSI - 2026</p>
            <p className="hero-date"><Cal size={20} />17 &amp; 18 December 2026<span className="hero-sep" aria-hidden>|</span><Clock size={20} />8:00 AM to 8:00 PM</p>
            <i className="bar" aria-hidden />
          </div>
          <div className="hero-card" aria-hidden>
            <img src={C.photo} alt="" />
            <p className="hero-name">Awanish Srivastava</p>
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
        </div>

        <aside className="col-side">
          <section className="panel days">
            <h2>Polling Days</h2>
            <p className="days-time"><Clock size={16} />Polling time: <b>8:00 AM to 8:00 PM</b></p>

            <h3 className="days-h">Voting at polling booth</h3>
            <div className="days-rows">
              <div className="days-row"><span>Delhi &amp; Gurugram</span><b>17 &amp; 18 Dec</b></div>
              <div className="days-row"><span>Other locations in Northern Region</span><b>18 Dec</b></div>
            </div>

            <h3 className="days-h">Remote e-voting</h3>
            <div className="days-rows">
              <div className="days-row"><span>All locations<small>Only for eligible voters</small></span><b>18 Dec</b></div>
            </div>
          </section>

          <Faq />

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
