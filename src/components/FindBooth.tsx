"use client";
import { useRef, useState } from "react";
import {
  C, TIME_TEXT, Voter, addToCalendar, boothByCode, boothDateText, dirUrl, lookup, mapUrl, slipText, wa,
} from "@/lib/data";
import { Cal, Clock, Laptop, Lock, Nav, Pin, Print, WhatsApp } from "./Icons";

type Cat = "ACS" | "FCS";
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; msg: string }
  | { kind: "found"; v: Voter };

export default function FindBooth() {
  const [cat, setCat] = useState<Cat>("ACS");
  const [num, setNum] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const resultRef = useRef<HTMLDivElement>(null);

  function onInput(raw: string) {
    // accept pasted "FCS 1234" / "A.C.S.-1234"
    const m = raw.toUpperCase().match(/^\s*([AF])\s*\.?\s*C\s*\.?\s*S/);
    if (m) setCat(m[1] === "F" ? "FCS" : "ACS");
    setNum(raw.replace(/\D/g, "").slice(0, 6));
    if (state.kind === "error") setState({ kind: "idle" });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!num) return setState({ kind: "error", msg: "Enter your membership number." });
    setState({ kind: "loading" });
    try {
      const v = await lookup(cat, num);
      if (!v) {
        setState({ kind: "error", msg: `${cat}-${parseInt(num, 10)} is not in the NIRC voter list. Check ACS / FCS and the number.` });
        return;
      }
      setState({ kind: "found", v });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      const insecure = err instanceof Error && err.message === "insecure";
      setState({ kind: "error", msg: insecure ? "Open this page over https:// to search." : "Couldn't load the voter list. Check your connection and try again." });
    }
  }

  return (
    <>
      <form className="panel find" onSubmit={onSubmit} noValidate>
        <h2>Find your assigned polling booth</h2>
        <div className="seg" role="radiogroup" aria-label="Membership type">
          {(["ACS", "FCS"] as Cat[]).map((c) => (
            <button
              key={c} type="button" role="radio" aria-checked={cat === c}
              aria-label={`${c} (${c === "ACS" ? "Associate" : "Fellow"})`}
              className={cat === c ? "on" : ""} onClick={() => setCat(c)}
            >
              <b>{c}</b>
              <small>{c === "ACS" ? "Associate" : "Fellow"}</small>
            </button>
          ))}
        </div>

        <label htmlFor="num" className="lbl">Membership number</label>
        <div className={state.kind === "error" ? "field err" : "field"}>
          <span className="pre">{cat}</span>
          <input
            id="num" inputMode="numeric" autoComplete="off" placeholder="e.g. 12345"
            value={num} onChange={(e) => onInput(e.target.value)}
          />
        </div>
        <p className={state.kind === "error" ? "hint err" : "hint"} role="status">
          {state.kind === "error" ? state.msg : ""}
        </p>

        <button className="btn primary block" disabled={state.kind === "loading"}>
          {state.kind === "loading" ? <><span className="spin" aria-hidden />Searching…</> : <>Find my polling booth<span className="arrow" aria-hidden>→</span></>}
        </button>
        <p className="privacy"><Lock size={13} /> Your membership number is not stored.</p>
      </form>

      {state.kind === "found" && (
        <div ref={resultRef} className="result">
          <Slip v={state.v} />
        </div>
      )}
    </>
  );
}

function Slip({ v }: { v: Voter }) {
  const b = v.b === "E" ? null : boothByCode.get(v.b);

  return (
    <>
    <section className="slip" aria-live="polite">
      <header className="slip-head">
        <span>VOTER SLIP · NIRC 2026</span>
        <span className="slip-no">{v.m}</span>
      </header>
      <div className="perf" aria-hidden />

      <div className="slip-body">
        <div className="who">
          <h3>{v.n || v.m}</h3>
          <p>{v.c}<span className="print-m">{v.c ? " · " : ""}{v.m}</span></p>
        </div>

        {v.b === "E" ? (
          <div className="evote">
            <span className="evote-ico"><Laptop size={26} /></span>
            <div>
              <b>Remote e-voting</b>
              <p>Vote online with the login ICSI sends you. No booth visit needed.</p>
              <p><a href="https://www.youtube.com/watch?v=R1sLRlRIUJw" target="_blank" rel="noopener"><u>Watch the remote e-voting process (video)</u></a></p>
            </div>
          </div>
        ) : (
          <div className="slip-booth">
            <span className="big-code"><small>Booth</small>{v.b}</span>
            <div>
              <b>{b?.name ?? "Polling booth"}</b>
              {b && <p>{b.address}</p>}
            </div>
          </div>
        )}

        <ul className="facts">
          <li><Cal size={15} /><span>{b ? boothDateText(b) : "18 December 2026"}</span></li>
          <li><Clock size={15} /><span>{TIME_TEXT}</span></li>
        </ul>

        <div className="slip-actions">
          {b && (
            <>
              <a className="btn navy" href={dirUrl(b)} target="_blank" rel="noopener"><Nav />Directions</a>
              <a className="btn ghost" href={mapUrl(b)} target="_blank" rel="noopener"><Pin />Map</a>
            </>
          )}
          <button className="btn ghost" type="button" onClick={() => addToCalendar(v)}><Cal />Calendar</button>
          <a className="btn wa" href={wa(slipText(v))} target="_blank" rel="noopener"><WhatsApp />WhatsApp</a>
          <button className="btn ghost" type="button" onClick={() => window.print()}><Print />Print</button>
        </div>
      </div>
    </section>
    <div className="print-cand">
      <img src={C.photo} alt="" />
      <div>
        <b>{C.name}</b>
        <span>{C.degrees}</span>
        <span>Candidate, Regional Council · NIRC of ICSI Election 2026</span>
      </div>
      <div className="pc-ballot"><small>Ballot No.</small><b>{C.ballot}</b></div>
    </div>
    <p className="print-note">Printed from booth.awanish.net. This is an independent helper, not an official ICSI document. Please verify polling details with official ICSI communications & website.</p>
    </>
  );
}
