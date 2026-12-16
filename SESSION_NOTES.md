# Arat App — Session Notes (for resume)

## Where we are
Full-stack version of the Gemini HTML demo (পাইকারি আড়ত ম্যানেজার) built at:
`C:\Users\AC\OneDrive\Desktop\demo\arat-app`

- Stack: Next.js 16.5.1 (App Router) + React 19 + Tailwind 4 + Drizzle ORM + better-sqlite3 + React Query + Zod
- DB: local SQLite `arat.db` (no Postgres installed locally — switched intentionally)

## Done
- [x] Next.js scaffold (`src/` dir, `@/*` alias)
- [x] Drizzle schema: `customers`, `products`, `transactions` — `src/lib/db/schema.ts`
- [x] DB connection: `src/lib/db/index.ts` (better-sqlite3, `serverExternalPackages` in `next.config.ts`)
- [x] API routes:
  - `GET/POST /api/products`
  - `GET/POST /api/customers`
  - `GET/POST /api/sales` (atomic: stock decrement + customer due update, rejects insufficient stock)
- [x] Seed: `scripts/seed.ts` (creates tables + 2 products + 2 customers) — run with `npx tsx scripts/seed.ts`
- [x] Frontend `src/app/page.tsx`: header, 4 tabs (sale/ledger/stock/history), sale form with live memo preview, all wired to API via React Query
- [x] Bangla (Hind Siliguri) + Inter fonts in `src/app/layout.tsx`
- [x] `npm run build` PASSES

## Known issues / gotchas
- Do NOT use `node:sqlite` with drizzle — Turbopack fails parsing it. Keep `better-sqlite3`.
- Never append `echo done` / shell output into a `.ts` file when using Write (heredoc leftovers broke builds twice). Prefer Write tool for source files.
- `postgres` pkg still in package.json but unused — can remove later.

## Not done yet (next steps, in order)
1. Run dev server, test: create a sale → verify stock/due change in DB.
2. Stock-in API (`PATCH /api/products` qty+rate update) + "add stock" modal.
3. Due collection: `POST /api/collect` (reduce customer.due, log transaction type=collection).
4. Add-customer modal (POST /api/customers already exists).
5. Sales report: server-side PDF/Excel download (date filter: today/yesterday/3d/7d/365d).
6. WhatsApp share links for memos.
7. Auth (Clerk/Supabase) + roles.
8. Transaction history view (data exists, UI is a stub).

## How to resume
```powershell
cd C:\Users\AC\OneDrive\Desktop\demo\arat-app
npm install            # if node_modules missing
npx tsx scripts/seed.ts   # only if arat.db was deleted
npm run dev            # http://localhost:3000 (or :3001 if port busy)
```
- The dev server may pick a port (3000 or 3001). Use whichever is free.
- `curl -s http://localhost:3000/` — should render the arat app with Bangla UI.

## Original demo
`C:\Users\AC\Downloads\code_artifact.html` — keep as UI reference (full i18n dict, reports drawer logic).