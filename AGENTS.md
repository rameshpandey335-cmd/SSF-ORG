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
