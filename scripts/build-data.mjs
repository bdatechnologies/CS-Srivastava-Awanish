/**
 * Converts the two Excel files in ./data into the static data the site reads.
 *
 *   data/polling-booths.xlsx  (sheet "NIRC_Booth list")  ->  src/data/booths.json
 *   data/voter-list.xlsx      (sheet "Sheet1")           ->  public/voter-data/*.json
 *
 * Voter records are never published in plain form. Each record is stored under
 * a hash of its membership number and encrypted (AES-GCM) with a key derived
 * from that same number, so a record opens only when someone types the number.
 * Only name, membership no., booth and city are kept: mobile, email and
 * address from the Excel are dropped and never leave this machine.
 *
 * Run:  npm run data      (also runs automatically before `dev` and `build`)
 */
import ExcelJS from "exceljs";
import { createHash, createCipheriv } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (...s) => path.join(ROOT, ...s);

const config = JSON.parse(await readFile(p("site.config.json"), "utf8"));
const details = JSON.parse(await readFile(p("data/booth-details.json"), "utf8"));
const { salt, shards } = config;

const BOOTH_XLSX = p("data/polling-booths.xlsx");
const VOTER_XLSX = p("data/voter-list.xlsx");
const BOOTH_SHEET = "NIRC_Booth list";
const VOTER_SHEET = "Sheet1";

// On a hosting build (Vercel / GitHub) the Excel files are not in the repo on
// purpose: use the data already generated on your computer and committed.
if (!existsSync(BOOTH_XLSX) || !existsSync(VOTER_XLSX)) {
  if (existsSync(p("src/data/booths.json")) && existsSync(p("public/voter-data/index.json"))) {
    console.log("• Excel files not found: using the generated data already in the repo.");
    process.exit(0);
  }
  throw new Error("Excel files missing from data/ and no generated data to fall back on.");
}

/* ---------- helpers ---------- */
function text(v) {
  if (v == null) return "";
  if (typeof v === "object") {
    if (v.richText) return v.richText.map((r) => r.text).join("");
    if ("result" in v) return text(v.result);
    if ("text" in v) return text(v.text);
    if (v instanceof Date) return v.toISOString();
  }
  return String(v).replace(/\s+/g, " ").trim();
}

function rowsOf(ws) {
  const rows = [];
  ws.eachRow({ includeEmpty: false }, (row) => rows.push(row.values.slice(1).map(text)));
  return rows;
}

function headerIndex(header, name, nth = 0) {
  const idx = header.reduce((a, h, i) => (h.toLowerCase() === name.toLowerCase() ? [...a, i] : a), []);
  if (idx[nth] === undefined) throw new Error(`Column "${name}" not found. Found: ${header.join(" | ")}`);
  return idx[nth];
}

const titleCase = (s) =>
  s === s.toUpperCase() ? s.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase()) : s;

const sha = (s) => createHash("sha256").update(s, "utf8").digest();

function encrypt(obj, key) {
  // IV derived from key + content: unchanged records give unchanged files, so
  // git commits only show real data changes. (Same IV only for identical input.)
  const iv = createHash("sha256").update(key).update(JSON.stringify(obj)).digest().subarray(0, 12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final()]);
  // WebCrypto expects ciphertext followed by the 16-byte tag
  return Buffer.concat([iv, ct, c.getAuthTag()]).toString("base64");
}

async function load(file, sheet) {
  if (!existsSync(file)) throw new Error(`Missing ${path.relative(ROOT, file)}`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet(sheet);
  if (!ws) throw new Error(`Sheet "${sheet}" not found in ${path.basename(file)}`);
  return rowsOf(ws);
}

/* ---------- booths ---------- */
const boothRows = await load(BOOTH_XLSX, BOOTH_SHEET);
const bh = boothRows[0];
const B = {
  place: headerIndex(bh, "Place"),
  code: headerIndex(bh, "Booth No."),
  addr: headerIndex(bh, "Polling Booth / Address"),
  dates: headerIndex(bh, "Dates of Voting"),
};

const booths = [];
for (const r of boothRows.slice(1)) {
  const code = r[B.code]?.toUpperCase();
  if (!/^[A-Z]-\d+$/.test(code || "")) continue;
  const full = r[B.addr] || "";
  const d = details[code] || {};
  let name = d.name || full.split(/,| \d/)[0];
  let address = full.startsWith(name) ? full.slice(name.length).replace(/^[\s,–-]+/, "") : full;
  if (!d.name) console.warn(`  ! ${code}: no entry in data/booth-details.json, guessed name "${name}"`);
  const dates = r[B.dates] || "";
  booths.push({
    code,
    place: r[B.place],
    state: d.state || "",
    name,
    address,
    twoDay: /17/.test(dates),
    lat: d.lat ?? null,
    lng: d.lng ?? null,
  });
}
booths.sort((a, b) => parseInt(a.code.slice(2)) - parseInt(b.code.slice(2)));
await mkdir(p("src/data"), { recursive: true });
await writeFile(p("src/data/booths.json"), JSON.stringify(booths, null, 1));
console.log(`✓ ${booths.length} booths  ->  src/data/booths.json`);

/* ---------- voters ---------- */
const voterRows = await load(VOTER_XLSX, VOTER_SHEET);
const vh = voterRows[0];
const V = {
  mem: headerIndex(vh, "Membership No"),
  name: headerIndex(vh, "Name", 0),
  name2: headerIndex(vh, "Name", 1),
  city: headerIndex(vh, "City"),
  booth: headerIndex(vh, "Booth / E-Voting"),
};

const boothCodes = new Set(booths.map((b) => b.code));
const buckets = Array.from({ length: shards }, () => ({}));
const stats = { total: 0, booth: 0, evoting: 0, skipped: 0, unknownBooth: 0 };

for (const r of voterRows.slice(1)) {
  const m = (r[V.mem] || "").toUpperCase().match(/^([AF])\s*\.?\s*C\s*\.?\s*S\D*(\d+)/);
  if (!m) { stats.skipped++; continue; }
  const cat = m[1] + "CS";
  const num = parseInt(m[2], 10);
  const key = cat + num;

  const rawBooth = (r[V.booth] || "").toUpperCase().replace(/\s+/g, "");
  let b;
  if (rawBooth.includes("E-VOTING") || rawBooth.includes("EVOTING")) { b = "E"; stats.evoting++; }
  else {
    b = rawBooth;
    stats.booth++;
    if (!boothCodes.has(b)) { stats.unknownBooth++; console.warn(`  ! ${cat}-${num}: booth "${r[V.booth]}" not in booth list`); }
  }

  const rec = { n: titleCase(r[V.name] || r[V.name2] || ""), m: `${cat}-${num}`, b, c: titleCase(r[V.city] || "") };
  const id = sha(`id|${salt}|${key}`).toString("hex").slice(0, 16);
  const shard = Math.floor((parseInt(id.slice(0, 2), 16) * shards) / 256);
  buckets[shard][id] = encrypt(rec, sha(`key|${salt}|${key}`));
  stats.total++;
}

const outDir = p("public/voter-data");
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await Promise.all(
  buckets.map((data, i) => writeFile(path.join(outDir, `s${String(i).padStart(2, "0")}.json`), JSON.stringify(data)))
);
await writeFile(
  path.join(outDir, "index.json"),
  JSON.stringify({ shards, total: stats.total, booth: stats.booth, evoting: stats.evoting })
);
console.log(
  `✓ ${stats.total} voters (${stats.booth} booth, ${stats.evoting} e-voting) -> public/voter-data/` +
    (stats.skipped ? `  [${stats.skipped} rows skipped: no membership no.]` : "") +
    (stats.unknownBooth ? `  [${stats.unknownBooth} with unknown booth]` : "")
);
