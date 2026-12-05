"use client";
import { useMemo, useState } from "react";
import { booths } from "@/lib/data";
import BoothCard from "./BoothCard";
import { Search } from "./Icons";

const STATES = Array.from(new Set(booths.map((b) => b.state).filter(Boolean)));

export default function AllBooths() {
  const [state, setState] = useState("All");
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/\s+/g, " ");
    const list = booths.filter(
      (b) =>
        (state === "All" || b.state === state) &&
        (!needle || `${b.code} ${b.name} ${b.address} ${b.place} ${b.state}`.toLowerCase().includes(needle))
    );
    const map = new Map<string, typeof booths>();
    for (const b of list) map.set(b.place, [...(map.get(b.place) ?? []), b]);
    return [...map.entries()];
  }, [state, q]);

  const count = groups.reduce((n, [, l]) => n + l.length, 0);

  return (
    <div className="panel">
      <h2>All polling booths</h2>
      <div className="chips" role="tablist" aria-label="Filter by state">
        {["All", ...STATES].map((s) => (
          <button key={s} role="tab" aria-selected={state === s} className={state === s ? "chip on" : "chip"} onClick={() => setState(s)}>
            {s} <span>{s === "All" ? booths.length : booths.filter((b) => b.state === s).length}</span>
          </button>
        ))}
      </div>
      <div className="search">
        <Search size={16} />
        <input type="search" placeholder="Booth no., school or city (e.g. N-9, Rohini, Jaipur)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search booths" />
      </div>

      {count === 0 && <p className="muted">No booth matches “{q}”.</p>}
      {groups.map(([place, list]) => (
        <section key={place} className="group">
          <h4>{place} <span>{list.length}</span></h4>
          <div className="booth-list">
            {list.map((b) => <BoothCard key={b.code} b={b} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
