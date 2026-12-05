"use client";
import { useEffect, useState } from "react";
import { E, at } from "@/lib/data";

type T = { open: string } | { d: number; h: number; m: number } | null;

function compute(): T {
  const now = new Date();
  if (now > at(E.day2, E.end)) return null;
  const days = [E.day1, E.day2];
  const open = days.find((d) => now >= at(d, E.start) && now <= at(d, E.end));
  if (open) return { open: open === E.day1 ? "Delhi & Gurugram booths" : "All booths" };
  const next = days.find((d) => now < at(d, E.start))!;
  let s = Math.floor((at(next, E.start).getTime() - now.getTime()) / 1000);
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  return { d, h, m: Math.floor(s / 60) };
}

export default function Countdown() {
  const [t, setT] = useState<T | undefined>(undefined);
  useEffect(() => {
    setT(compute());
    const id = setInterval(() => setT(compute()), 30000);
    return () => clearInterval(id);
  }, []);

  if (t === undefined || t === null) return null;
  if ("open" in t)
    return <div className="cd open"><b>Polling is open</b><span>{t.open} · until 8:00 PM</span></div>;
  return (
    <div className="cd">
      <div><b>{t.d}</b><span>Days</span></div>
      <div><b>{t.h}</b><span>Hours</span></div>
      <div><b>{t.m}</b><span>Mins</span></div>
    </div>
  );
}
