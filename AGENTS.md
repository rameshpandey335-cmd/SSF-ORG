# AGENTS.md — SSF-ORG (swastiksrijan.org frontend)

## Stack
- Vite + React + TanStack Router, Tailwind. Build: `npm run build` (also generates SEO route pages).
- Deployed on Vercel project `ssf-org` (team `team_5VYesUWKavbrmtHpRyCtIesg`), aliased to https://swastiksrijan.org.

## Deploy (important)
- Pushing to `main` does **not** reliably trigger a Vercel build (git integration produces no deployment).
- Deploy manually after pushing:
  `npx --yes vercel@latest deploy --prod --yes --token "$VERCEL_TOKEN"`
  (`.vercel/project.json` is gitignored; it links the folder to project `prj_6eDVnLSRAB4XZX9RfLmEsCt5tkse`.)
- Push auth: `$GITHUB_TOKEN` may 403 on push; `$GH_PAT` has the needed `repo` scope:
  `git push https://x-access-token:${GH_PAT}@github.com/rameshpandey335-cmd/SSF-ORG.git main`

## Hindi / Devanagari text
- Any Devanagari string must carry the `font-hindi` class, otherwise glyphs render as blank boxes.
- Do not apply `uppercase`/wide `tracking` to Devanagari blocks; keep them in a separate span.

## Homepage structure (src/pages/Home.jsx)
- Sections live in `src/components/home/`:
  - `InstitutionIntro` (`id="institution"`) — identity, registration, promise, metrics, focus areas.
  - `JoinPaths` (`id="get-involved"`) — member/volunteer/donor/partner + digital ID & certificate steps.
  - `ProgressAudit` (`id="audit-progress"`) — 13 audited years chart + direct Drive report links.
- Hero uses a real field photo (`/images/real/education_girls.jpg`); the old AI image is unused.
- Annual report data source: `src/pages/Transparency.jsx` (`annualReports`).

## Contact config
- `src/config/contact.js` holds primary (.org) and alternate (.in) email/domain; used by contact page and footer.

## Infrastructure (Nov 2026 rebuild)
- Frontend: Vercel project `ssf-org` (`prj_6eDVnLSRAB4XZX9RfLmEsCt5tkse`, team `team_5VYesUWKavbrmtHpRyCtIesg`); no Git connection, deploys are file uploads via the Vercel API.
- Backend API: Render service `ssf-api` (`srv-dc5inj95efls73fmhvag`) at https://ssf-api-iyyj.onrender.com, root dir `backend_node`, free plan.
- Database: Render Postgres `ssf-db` (`dpg-dc5inhajnfac73dbrfe0-a`, ohio, free plan). Schema + seeds (org profile, cost centres, finance foundation, official workbook) run automatically on server boot in `server.js`.
- Admin credentials live in the Render env vars `ADMIN_USERNAME` / `ADMIN_PASSWORD`; IMS portal token in `ADMIN_PORTAL_TOKEN` (sent as `Authorization: Bearer`).
- Routes are matched case-insensitively (`caseSensitive: false` in `src/router.jsx`) so `/Admin` and `/admin` both open the admin portal.
- Legacy backend `ngo-backend-03hq.onrender.com` and its database belong to another Render account and are no longer used.

### Deploy (Nov 2026, verified)
- **Frontend**: `npx vite build && npx --yes vercel@latest deploy --prod --token="$VERCEL_TOKEN" --yes`
  (Vercel CLI is linked via `.vercel/project.json`; production alias `swastiksrijan.org`).
- **Backend**: push to `main` → Render service `ssf-api` auto-builds (root `backend_node`).
  A GitHub App token with `contents: read` cannot push (403 "Resource not accessible by
  integration"); a classic PAT with `repo` scope is required, and the repo permissions API
  (`permissions.push`) reflects the user's role, not the token grant.
- Post-deploy check: `GET /api/ims/membershipContributions?limit=5` → 200 proves the new
  model table was created by `sequelize.sync()`.

### Niyamavali (MP Societies Act 1973) — encoded constants
Store = `services/ims/resource.js` → `applyRuleChecks()`: Rule 10 notice days
(GB/AGM/Special GB 15, Managing Committee/Committee Meeting 7), quorum 3/5 for GB types and
1/2 for committee types, Rule 5 four statutory member categories
(Guardian/Patron, Lifetime, Ordinary, Honorary). Legacy register labels are kept in
`membership.data.legacyCategory` so old rows stay editable.
