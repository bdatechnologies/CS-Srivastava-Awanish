"use client";
import { useMemo, useState } from "react";
import { Booth, boothShareText, booths, dirUrl, distanceKm, wa } from "@/lib/data";
import { Locate, Pin, Search, WhatsApp } from "./Icons";

const STATES = Array.from(new Set(booths.map((b) => b.state).filter(Boolean)));
const PAGE = 6;

type Loc =
  | { kind: "idle" }
  | { kind: "locating" }
  | { kind: "error"; msg: string }
  | { kind: "done"; lat: number; lng: number };

export default function ExploreBooths() {
  const [state, setState] = useState("All");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string>(booths[0]?.code ?? "");
  const [all, setAll] = useState(false);
  const [loc, setLoc] = useState<Loc>({ kind: "idle" });

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/\s+/g, " ");
    let list: { b: Booth; km?: number }[] = booths
      .filter(
        (b) =>
          (state === "All" || b.state === state) &&
          (!needle || `${b.code} ${b.name} ${b.address} ${b.place} ${b.state}`.toLowerCase().includes(needle))
      )
      .map((b) => ({ b }));
    if (loc.kind === "done") {
      list = list
        .map(({ b }) => ({ b, km: b.lat != null && b.lng != null ? distanceKm(loc.lat, loc.lng, b.lat, b.lng) : Infinity }))
        .sort((x, y) => x.km! - y.km!);
    }
    return list;
  }, [state, q, loc]);

  const shown = all ? rows : rows.slice(0, PAGE);

  function locate() {
    if (!navigator.geolocation) return setLoc({ kind: "error", msg: "Location isn't available on this device." });
    setLoc({ kind: "locating" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLoc({ kind: "done", lat: coords.latitude, lng: coords.longitude });
        setState("All");
        setQ("");
        const nearest = booths
          .filter((b) => b.lat != null && b.lng != null)
          .map((b) => ({ b, km: distanceKm(coords.latitude, coords.longitude, b.lat!, b.lng!) }))
          .sort((x, y) => x.km - y.km)[0];
        if (nearest) setOpen(nearest.b.code);
      },
      (err) =>
        setLoc({
          kind: "error",
          msg: err.code === err.PERMISSION_DENIED ? "Location permission was denied. Search by city instead." : "Couldn't get your location. Try again or search by city.",
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  return (
    <section className="panel explore">
      <h2>Explore polling booths</h2>
      <p className="lead">Find booths near you, search across all locations, or browse by state.</p>

      <button className="btn primary block" type="button" onClick={locate} disabled={loc.kind === "locating"}>
        {loc.kind === "locating" ? <><span className="spin" aria-hidden />Finding you…</> : <><Locate />{loc.kind === "done" ? "Nearest booths first" : "Use my location"}</>}
      </button>
      {loc.kind === "error" && <p className="hint err">{loc.msg}</p>}

      <div className="search">
        <Search size={17} />
        <input type="search" placeholder="Search city, area or booth no." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search booths" />
      </div>

      <div className="chips" role="group" aria-label="Filter by state">
        {["All", ...STATES].map((s) => (
          <button key={s} type="button" aria-pressed={state === s} className={state === s ? "chip on" : "chip"} onClick={() => setState(s)}>
            {s} <span>({s === "All" ? booths.length : booths.filter((b) => b.state === s).length})</span>
          </button>
        ))}
      </div>

      {rows.length === 0 && <p className="muted empty">No booth matches “{q}”.</p>}

      <ul className="rows">
        {shown.map(({ b, km }) => {
          const isOpen = open === b.code;
          return (
            <li key={b.code} className={isOpen ? "row open" : "row"}>
              <button type="button" className="row-main" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "" : b.code)}>
                <span className="code">{b.code}</span>
                <span className="row-text">
                  <b>{b.name}</b>
                  <span>{b.address}</span>
                </span>
                {km != null && Number.isFinite(km) && <span className="km">{km < 10 ? km.toFixed(1) : Math.round(km)} km</span>}
                {!isOpen && <span className="chev" aria-hidden>›</span>}
              </button>
              {isOpen && (
                <div className="row-acts">
                  <span className={b.twoDay ? "tag two" : "tag"}>{b.twoDay ? "17 & 18 Dec" : "18 Dec"}</span>
                  <a className="icon-btn" href={wa(boothShareText(b))} target="_blank" rel="noopener" aria-label={`Share booth ${b.code} on WhatsApp`}><WhatsApp size={15} /></a>
                  <a className="btn sm outline" href={dirUrl(b)} target="_blank" rel="noopener"><Pin size={15} />Get directions</a>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {rows.length > PAGE && (
        <button type="button" className="more" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${rows.length} booths`}
        </button>
      )}
    </section>
  );
}
