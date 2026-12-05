"use client";
import { useState } from "react";
import { booths, distanceKm } from "@/lib/data";
import BoothCard from "./BoothCard";
import { Locate } from "./Icons";

type State =
  | { kind: "idle" }
  | { kind: "locating" }
  | { kind: "error"; msg: string }
  | { kind: "done"; list: { b: (typeof booths)[number]; km: number }[] };

export default function NearMe({ onAll }: { onAll: () => void }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  function locate() {
    if (!navigator.geolocation) return setState({ kind: "error", msg: "Location isn't available on this device." });
    setState({ kind: "locating" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const list = booths
          .filter((b) => b.lat != null && b.lng != null)
          .map((b) => ({ b, km: distanceKm(coords.latitude, coords.longitude, b.lat!, b.lng!) }))
          .sort((a, b) => a.km - b.km)
          .slice(0, 5);
        setState({ kind: "done", list });
      },
      (err) =>
        setState({
          kind: "error",
          msg: err.code === err.PERMISSION_DENIED ? "Location permission was denied. Allow it in your browser, or browse all booths." : "Couldn't get your location. Try again, or browse all booths.",
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  return (
    <div className="panel">
      <h2>Booth near me</h2>
      <button className="btn primary block" onClick={locate} disabled={state.kind === "locating"}>
        <Locate />{state.kind === "locating" ? "Finding you…" : state.kind === "done" ? "Refresh location" : "Use my location"}
      </button>

      {state.kind === "error" && (
        <p className="hint err">
          {state.msg} <button className="link" onClick={onAll}>All booths</button>
        </p>
      )}

      {state.kind === "done" && (
        <div className="booth-list">
          {state.list.map(({ b, km }) => (
            <BoothCard key={b.code} b={b} extra={<span className="km">{km < 10 ? km.toFixed(1) : Math.round(km)} km</span>} />
          ))}
          <p className="muted small">Distances are approximate. Your booth is fixed by the voter list: check it under Find my booth.</p>
        </div>
      )}
    </div>
  );
}
