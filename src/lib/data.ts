import boothsJson from "@/data/booths.json";
import config from "../../site.config.json";

export type Booth = {
  code: string;
  place: string;
  state: string;
  name: string;
  address: string;
  twoDay: boolean;
  lat: number | null;
  lng: number | null;
};

/** Decrypted voter record. b = booth code, or "E" for remote e-voting. */
export type Voter = { n: string; m: string; b: string; c: string };

export const booths = boothsJson as Booth[];
export const boothByCode = new Map(booths.map((b) => [b.code, b]));
export const site = config;
export const E = config.election;

/* ---------- dates ---------- */
export const at = (iso: string, hm: string) => new Date(`${iso}T${hm}:00+05:30`);
export const boothDays = (b: Booth) => (b.twoDay ? [E.day1, E.day2] : [E.day2]);
export const boothDateText = (b: Booth) =>
  b.twoDay ? "17th and 18th December 2026" : "18 December 2026";
export const TIME_TEXT = "8:00 AM to 8:00 PM";

/* ---------- maps ---------- */
const placeQuery = (b: Booth) => [b.name, b.address, b.place].filter(Boolean).join(", ");
export const mapUrl = (b: Booth) =>
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(placeQuery(b));
export const dirUrl = (b: Booth) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(placeQuery(b));

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/* ---------- sharing ---------- */
// Live address for shared messages: NEXT_PUBLIC_SITE_URL, else Vercel's production domain.
const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "")).replace(/\/$/, "");
export const SITE_LINE = "Check your polling booth details in 30 sec" + (SITE_URL ? ` at ${SITE_URL}/` : ".");
export const wa = (text: string) => "https://wa.me/?text=" + encodeURIComponent(text ? `${text}\n\n${SITE_LINE}` : SITE_LINE);

export const boothShareText = (b: Booth) =>
  `ICSI NIRC 2026 · Booth ${b.code}\n${b.name}\n${b.address}\nDate: ${boothDateText(b)}\nTiming: ${TIME_TEXT}\nMap: ${mapUrl(b)}`;

export function slipText(v: Voter) {
  if (v.b === "E")
    return `My ICSI NIRC 2026 voting details (${v.m}): REMOTE E-VOTING on 18 December 2026, ${TIME_TEXT}, with the login ICSI sends me.`;
  const b = boothByCode.get(v.b);
  if (!b) return `My ICSI NIRC 2026 booth (${v.m}): ${v.b}`;
  return `My ICSI NIRC 2026 polling details (${v.m})\nBooth: ${b.code}\n${b.name}, ${b.address}\nDate: ${boothDateText(b)}\nTiming: ${TIME_TEXT}\nMap: ${mapUrl(b)}`;
}

/* ---------- calendar ---------- */
export function addToCalendar(v: Voter) {
  const b = v.b === "E" ? null : boothByCode.get(v.b) ?? null;
  const days = (b ? boothDays(b) : [E.day2]).map((d) => d.replace(/-/g, ""));
  const st = E.start.replace(":", "") + "00", en = E.end.replace(":", "") + "00";
  const title = b ? `ICSI NIRC Election 2026 – Vote at booth ${b.code}` : "ICSI NIRC Election 2026 – Remote e-voting";
  const loc = b ? `${b.name}, ${b.address}` : "Online (ICSI e-voting)";
  const details = `${b ? `Polling: ${boothDateText(b)}, ${TIME_TEXT}.` : `Remote e-voting: 18 December 2026, ${TIME_TEXT}.`}`;

  if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) {
    const esc = (s: string) => s.replace(/[,;]/g, (c) => "\\" + c);
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NIRC2026//Booth//EN", "BEGIN:VEVENT",
      `UID:nirc2026-${Date.now()}@booth`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART;TZID=Asia/Kolkata:${days[0]}T${st}`, `DTEND;TZID=Asia/Kolkata:${days[0]}T${en}`,
      ...(days.length > 1 ? [`RDATE;TZID=Asia/Kolkata:${days[1]}T${st}`] : []),
      `SUMMARY:${esc(title)}`, `LOCATION:${esc(loc)}`, `DESCRIPTION:${esc(details)}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "NIRC-2026-polling.ics";
    a.click();
  } else {
    const d = days[0];
    window.open(
      "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) +
        `&dates=${d}T${st}/${d}T${en}&ctz=Asia/Kolkata&location=` + encodeURIComponent(loc) +
        "&details=" + encodeURIComponent(details),
      "_blank", "noopener"
    );
  }
}

/* ---------- lookup (all in the browser) ---------- */
const enc = new TextEncoder();
const sha = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const cache: Record<string, Promise<Record<string, string>>> = {};

function getJSON(name: string) {
  cache[name] ??= fetch(`/voter-data/${name}`, { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error("data");
      return r.json();
    })
    .catch((e) => {
      delete cache[name];
      throw e;
    });
  return cache[name];
}

export async function lookup(cat: "ACS" | "FCS", num: string): Promise<Voter | null> {
  if (!globalThis.crypto?.subtle) throw new Error("insecure");
  const key = cat + parseInt(num, 10);
  const id = hex(await sha(`id|${site.salt}|${key}`)).slice(0, 16);
  const shard = Math.floor((parseInt(id.slice(0, 2), 16) * site.shards) / 256);
  const data = await getJSON(`s${String(shard).padStart(2, "0")}.json`);
  const blob = data[id];
  if (!blob) return null;
  const raw = Uint8Array.from(atob(blob), (c) => c.charCodeAt(0));
  const k = await crypto.subtle.importKey("raw", await sha(`key|${site.salt}|${key}`), "AES-GCM", false, ["decrypt"]);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, k, raw.slice(12));
  return JSON.parse(new TextDecoder().decode(pt));
}
