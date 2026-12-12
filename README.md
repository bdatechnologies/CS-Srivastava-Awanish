# NIRC 2026 Booth Locator

Static Next.js site: find your booth by ACS/FCS number, nearest booth, all booths. No backend: the data comes from the Excel files in `data/`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Update the data

1. Replace `data/voter-list.xlsx` (sheet `Sheet1`) and/or `data/polling-booths.xlsx` (sheet `NIRC_Booth list`). Keep the same column headings.
2. Run `npm run data` (it also runs automatically before `dev` and `build`).

- Voter records are written to `public/voter-data/` encrypted and keyed by membership number. Only name, membership no., booth and city are kept. Mobile, email and address are never published.
- Booth names, states and map coordinates live in `data/booth-details.json`. Coordinates are approximate and are used only to sort "Booth near me".
- Election dates and the salt are in `site.config.json`. If you change the salt, run `npm run data` again.

## Deploy (GitHub + Vercel)

The repo is connected to Vercel, so every push to `main` redeploys the site.
The Excel files are not in the repo: hosting builds use the generated data that is committed
(`src/data/booths.json`, `public/voter-data/`).

To update the voter list or booths:

```bash
npm run data          # regenerate from data/*.xlsx on your computer
git add -A && git commit -m "Update voter data" && git push
```

Set `NEXT_PUBLIC_SITE_URL` in Vercel (Settings → Environment Variables) to the live address so WhatsApp previews show the link image and shared messages include the site link.
The site must be served over **https**, because the browser's decryption needs a secure page.

Never commit `data/*.xlsx`: the raw voter list has members' phone numbers and emails. `.gitignore` already excludes it.
