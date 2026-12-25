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
- `Glimpses of SSF` (`communityPhotoStrip` in `Home.jsx`) is a CSS marquee: the track holds two identical copies and animates to `-50%`, pausing on hover/focus (`.ssf-marquee` in `index.css`). Its 4:5 crops live in `public/images/glimpses` (480×600, ~40 KB each) so fifteen cards stay light — regenerate them from `public/gallery` rather than pointing the strip at full-size originals.
- `Work & Community` (`activityCards` in `Home.jsx`) sits directly under the metrics strip, so its padding stays tight (`pt-8 md:pt-10`). A card with a `video` URL renders an extra "Watch training video" pill next to "View documented activities".
- Hero background is a single photograph (`src/assets/hero-srijan-2026-12.jpg`: children with books and a teacher in an SSF learning session) held full-bleed under the navy scrim. The homepage share card `/images/og-home-2026-12b.jpg` is a 1200×630 render of that photo (1200×500 photo over a navy brand band with logo, name and URL), so the preview looks like the hero on the page. New artwork means a new dated file name — previews cache by URL. The About page hero uses the founder's learning-hub distribution photograph (`src/assets/about-hero-2026-12.jpg`, cropped from the supplied poster); its share card is `/images/og-about-2026-12b.jpg` (poster at 1200x500 over the navy brand band). The poster carries two circular photo insets and a brand swoosh, so the hero keeps a solid navy band at the top that fades into the photo, which hides the insets and joins the header.

The About page team section (`#about-team`) is a dark full-bleed band: `/images/ssf-team-collage-2026-12.jpg` (the supplied team + field collage, bottom watermark strip trimmed) runs as the background from `lg` up behind a left-to-right navy scrim, and as a rounded 12:5 strip above the copy on smaller screens. `/Share/Team` is a share-only path (noindex, meta-refresh to `/Team`) and `/Our-Team` is a readable alias of `/Team` (canonical `/Team`); both exist so a link can be shared with a fresh preview when a platform has cached the real URL.
- Social previews cache by URL, and some crawlers drop query strings. The homepage card therefore lives under a dated filename (`homeImage` in `scripts/generate-share-pages.mjs`): new artwork means a new file name. The generator also emits `og:image:width`/`height` read from the built file.
- Annual reports and statutory document links live in `src/data/transparencyRecords.js` (`annualReports`, `publicDocuments`). `/Transparency` and the homepage accountability strip both read it, so counts and Drive links cannot drift.
- Representative photography for the "symbolic photo" bands (`HomeSymbolicPhotoBand` in `Home.jsx`) is self-hosted in `public/images/stock/` (4:3 WebP, 800×600, ≤120 KB). Those tiles always read `प्रतीकात्मक चित्र`; never hotlink third-party stock URLs, which break silently when an image is retired.
- `Impact & Accountability` (`id="impact-records"`) and `In the News` (`id="in-the-news"`) are still inline in `Home.jsx`. A press clipping opens an in-page viewer (`openPress` state, Esc or backdrop closes) instead of jumping to `/Media`, which is a photo gallery, not the print archive. Caption a clipping only with what the clipping itself shows — masthead, place, activity — never an invented publication or date.

## Media gallery (`src/pages/MediaGallery.jsx`)
- `VIDEO_GALLERY` entries are prepended to the photo grid; an item carrying `video` (YouTube embed URL) shows a play badge and plays inside the lightbox instead of showing a photo, and its `category` becomes a filter chip.

## Contact config
- `src/config/contact.js` holds primary (.org) and alternate (.in) email/domain; used by contact page and footer.

## Infrastructure (Nov 2026 rebuild)
- Frontend: Vercel project `ssf-org` (`prj_6eDVnLSRAB4XZX9RfLmEsCt5tkse`, team `team_5VYesUWKavbrmtHpRyCtIesg`); no Git connection, deploys are file uploads via the Vercel API.
- Backend API: Render service `ssf-api` (`srv-dc5inj95efls73fmhvag`) at https://ssf-api-iyyj.onrender.com, root dir `backend_node`, free plan.
- Database: Render Postgres `ssf-db` (`dpg-dc5inhajnfac73dbrfe0-a`, ohio, free plan). Schema + seeds (org profile, cost centres, finance foundation, official workbook) run automatically on server boot in `server.js`.
- Admin credentials live in the Render env vars `ADMIN_USERNAME` / `ADMIN_PASSWORD`; IMS portal token in `ADMIN_PORTAL_TOKEN` (sent as `Authorization: Bearer`).
- Routes are matched case-insensitively (`caseSensitive: false` in `src/router.jsx`) so `/Admin` and `/admin` both open the admin portal.
- Legacy backend `ngo-backend-03hq.onrender.com` belongs to another Render account and is no longer used. It is nevertheless still live and answers `/api/ims/*` with `401 Unauthorized SSF-IMS access`, and the stale `swastiksrijan.in` build still points at it. Shut it down or redeploy it from this repo: otherwise it can keep sending mail with `.in` links.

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

## ⏭️ NEXT SESSION (kal ka kaam) — 28 Nov 2026 ke baad

**Repo:** `/workspace/ssf-org`, branch `ims-login-quick-entry`, HEAD `142c4feb` → pushed to `main`.
**Live:** frontend `swastiksrijan.org` (Vercel) · API `https://ssf-api-iyyj.onrender.com` (Render `ssf-api`, `srv-dc5inj95efls73fmhvag`).

### 1. Sirf user ka data chahiye (main invent nahi karunga)
| Kaam | Kahan daalna hai | User se kya chahiye |
|---|---|---|
| **AGM ki asli date** — calendar me **OVERDUE (30-04-2026)** dikh raha hai, aakhri AGM `MEET-2026-0002` (30-04-2025) | `MEET-2026-0014` (placeholder) me `meetingDate` set karo; 9 invitees already added, attendance blank | "AGM 15-12-2026" jaisi ek line |
| **9 members ka membership fee** (fee register me 0 raseed) | `POST /api/ims/membershipContributions` — `memberId`, `amount`, `receiptNo`, `period` | member-wise amount + receipt no. |
| **Attendance** mark karna | `attendees` rows (meeting `MEET-2026-0014`) me `attendance` = present/absent | kaun aaya |
| **Policy §31 approvals** | `policies` record `POL-2026-0003` (SSF-POL-001 v1.0) me resolution no. + 3 naam | resolution/hastakshar |
| **Registrar filing** ke acknowledgment | `compliance` rows me `acknowledgement` | Registrar receipt |

### 2. Code jo bina data ke bach gaya (agar user bole "aage badho")
- Meetings/attendance ke liye bulk import (Excel) — abhi ek-ek row.
- `committeeMembers.toDate` register me khaali hai; calendar usko `fromDate + 3 years` se derive karta hai — data aane par actual date daal dena.
- Duplicate-looking compliance rows (policy review + term end) — `data.ruleRef` se label aata hai, merge karne layak hain.

### 3. Policy (SSF-POL-001) enforcement — kahan hai kya
| Policy | Code |
|---|---|
| §2 priority, §31 approval blanks | `policies` record `POL-2026-0003` |
| §4 term 3y + 6m | `applyRuleChecks()` (committees/committeeMembers) + calendar item |
| §5/§6/§8 notice+quorum, adjournment | `applyRuleChecks()`; `data.adjournedFrom` ⇒ quorum warning off |
| §9 Special GB 2/3 demand | `applyRuleChecks()` warning |
| §12/§15 ₹5,000 / ₹4,500 | `applyRuleChecks()` |
| §18/§28 approved minutes/resolution | `archive()` ⇒ 409; amendment hi rasta |
| §19 resolution date | `ImsResolutions.resolutionDate` (model + `ensureColumns` migration + schema field) |
| §20 actions | calendar me due-date items |
| §21 filings | `compliance` register + 45-day item |
| §22 property | registrar-permission check (assets) |
| §26 backdated resolution | `create()` → resolution date < meeting date ⇒ `data.ruleWarnings` |
| §29 governance calendar | `services/ims/governanceCalendar.js` → `GET /api/ims/governance-calendar` → `/ims/governance-calendar` |
| §30 review | calendar item (effectiveDate + 1 year) |

### 4. Deploy gotchas (inme pehle hi phas chuke hain)
- **`git commit -am` nayi files commit NAHI karta** — naya file banao to `git add <file>` pehle, warna Render crash: `Cannot find module ...` (26 Nov ko 3 deploy isi wajah se fail hue).
- Render logs: `GET https://api.render.com/v1/logs?ownerId=tea-dc58beou01pc73fqfhb0&resource=srv-dc5inj95efls73fmhvag&limit=60&direction=backward` (param name `resource`, not `serviceId`).
- Render deploy retrigger: `POST /v1/services/<id>/deploys` **with empty body** (`-d '{"x":1}'` ⇒ "invalid JSON").
- New DB column: sirf model me add karna kaafi nahi — `services/ensureColumns.js` ke `COLUMNS` me entry daalo (sync purani table alter nahi karta).
- Screenshots me Hindi boxes dikhte hain — container ke Chromium me Devanagari font nahi hai, site ka bug nahi.

## Navigation & audit (28 Nov 2026, later same day)
- Admin console chrome (`src/components/dashboard/AdminTopBar.jsx`) has three exits: **Website**, **SSF OneOffice (IMS)** `/ims`, **नियमावली** `/ims/registers`; the same trio repeats inside `AdminDashboard.jsx` (mobile card, desktop bar, settings).
- IMS sidebar order is fixed in `src/ims/ImsLayout.jsx`: `KEY_PAGES` anchors (direct page links, top) → **Dashboard** → **Departments** → **More tools** → Admin. `SIDEBAR` in `sectionModules.js` only holds module keys, so a page-level link must be added to `KEY_PAGES`, not to a `keys: [...]` group (an unknown key renders nothing).
- `src/ims/pages/ImsPageDirectory.jsx` (mounted at the top of the IMS dashboard) is the "all pages" index — add any new screen there too.
- Full-site audit (Playwright, 28 Nov): 65 public routes + 49 IMS routes → 0 real errors. Notes: audit immediately after `vercel deploy` can show transient `/assets/*.js` 404s while the edge swaps files; and `NaN` regexes match "Gover**nan**ce" — use `\bNaN\b`.

## Database
Production data lives in the PostgreSQL database named by `DB_URL`. In Nov 2026 it
was moved from a free Render Postgres (expires 30 days after creation) to Neon
(no expiry) because the free database would have been deleted with all data.

Migration method, reusable: `GET /api/ims/system/export` (admin token) returns
every table as JSON; the target schema is created by booting the backend against
the empty database (`sequelize.sync()`); rows are then inserted parent-table
first, followed by `setval` on each `id` sequence. `GET /api/ims/system/tables`
gives table-wise row counts to prove the copy is complete.

Uploaded files (volunteer/member forms, donor forms, IMS correspondence,
internship papers) are stored in the `FileBlobs` table and served from
`/api/files/:key` (public) or `/api/private-files/:key` (admin token), so a
deploy cannot wipe them. `services/storage.js` picks Cloudinary when
`CLOUDINARY_*` is set, otherwise the database, and only falls back to disk when
explicitly asked. Files uploaded before this change still sit on the old disk
and are gone after a deploy.

## Email (pending) and the outbox

Render's free tier blocks outbound SMTP, so Gmail app passwords cannot work
there. Email needs an HTTPS provider key: `BREVO_API_KEY` (free tier, 300
mails/day) plus `EMAIL_FROM`. Until a key exists, `sendMail()` writes the mail
to `EmailOutboxes` instead of dropping it; `server.js` retries every
`EMAIL_RETRY_MINUTES` (default 10) and the office can inspect or flush the queue
at `GET /api/ims/system/outbox` and `POST /api/ims/system/outbox/flush`.

Links inside those mails go through `services/siteUrl.js`, which rewrites the
legacy `swastiksrijan.in` host to `https://swastiksrijan.org`. Keep
`APP_BASE_URL` on Render set to the .org host: `.in` is a separate old
deployment, and the admin token is stored per origin, so a reminder opened
there shows "Unauthorized SSF-IMS access". `vercel.json` carries host redirects
for .in, and `src/utils/canonicalHost.js` bounces the SPA if it is ever served
from the legacy host.

## Health check

`GET /api/health` (public, no secrets) returns database status, table count,
storage backend (`database` / `cloudinary` / `disk`) and whether email is
configured. Point an uptime monitor at it.

## Hardening in place

CORS only answers `swastiksrijan.org`, `www.swastiksrijan.org`, `*.vercel.app`
and localhost; override with `ALLOWED_ORIGINS`. Security headers are set in
`server.js`. `services/rateLimit.js` throttles logins (10 per 15 min per IP),
public forms (30 per 10 min) and password reset (6 per hour).

## Backups

`.github/workflows/database-backup.yml` dumps Neon daily at 01:30 UTC with
`postgres:18.7-alpine`, encrypts it with AES-256 and keeps the artifact for 7
days. It stays inactive until the repository secrets `NEON_DATABASE_URL` and
`BACKUP_ENCRYPTION_KEY` exist — the encryption key is required to restore, so a
copy must be kept outside GitHub.

## Uploads and storage

`services/storage.js` writes to the `FileBlobs` table (or Cloudinary when
configured) and creates that table on first use, so a fresh database does not
break a form. `removeFile` swallows every failure — an incomplete Cloudinary
setup used to throw straight out of the request.

## Known gaps

`news-awareness.yml` and `seva-reels.yml` have only `workflow_dispatch`, so
their "daily" reels never run on their own. Add a `schedule:` block to the `on:`
mapping to automate them; both need a decision about posting unattended.

Register PDF tables (`src/ims/pdf.js`) print Latin text only: jsPDF cannot shape
Devanagari, so `latin()` keeps the English half of a bilingual title and a
Hindi-only cell prints empty. The CSV and Excel exports keep the full text. Use
`csvCell()` from `src/ims/excel.js` for any new CSV writer so typed text is never
run as a spreadsheet formula.

The IMS token is one shared secret, so a record cannot learn who saved it from the
token. The admin panel sends `x-office-actor` / `x-office-actor-name` (the login
name kept in `localStorage.ssf_admin_user`) and `services/ims/resource.js` stores
it in `createdBy` / `updatedBy` and in the audit trail.

## Letterhead PDF (src/ims/letterheadPdf.js)

The sheet is rasterised with html2canvas and sliced into A4 pages, so every rule
below is load-bearing:

- `renderHost()` injects a `<style>` element into `document`. Those styles are
  global while the host is attached, so the body render (which sets
  `min-height` to the page height) must run **after** the signature render,
  otherwise the signature canvas is stretched to a full page.
- The signature block is stamped as its own image on the last page, inside
  `.lh-body` so it lines up with the body margins, and it is hidden
  (`.lh-sign{display:none}`) in the body raster so it is never counted twice.
- Devanagari needs a real font in the document before html2canvas runs;
  `ensureFonts()` awaits the bundled Noto faces. `index.css` also adds
  `'SSF Devanagari'` to the `body` and `.font-inria` stacks so the IMS UI
  itself never falls back to empty boxes on a device without a Hindi font.

## Letter attachments

`issueOnce()` only accepts a stored file URL: `/api/files/…` (database storage),
`/api/ims/correspondence/files/…` (disk storage), the configured Cloudinary
account, or our own `PUBLIC_BASE_URL`. A bare `https://…` from any other host is
refused — the earlier regex accepted every https URL.

## SEO

`scripts/generate-share-pages.mjs` owns every public page's title, description,
canonical, Open Graph tags and `WebPage` + `BreadcrumbList` JSON-LD. It also
writes `dist/sitemap.xml` from that same page map, so a new public page is never
missing from the sitemap — add it to `pages` and nothing else. `public/sitemap.xml`
was removed for that reason; do not reintroduce a hand-kept copy.

`public/robots.txt` keeps the office/account areas out of the index. Lowercase
variants of public routes (`/about`) are 301s in `vercel.json`, generated from the
page map; regenerate them when routes change.

Titles and descriptions must stay under 62 and 165 characters. `src/components/SeoManager.jsx`
repeats the same map for client-side navigation, so a page needs an entry in both
files; a page missing from the prerender map falls back to the home page title and
canonical, which reads as duplicate content to Google.

Some route files (`src/routes/Vision.jsx`) define their own page component inline
and never import the file in `src/pages`. Edit the route file when a page change
does not show up on the live site.

Unknown URLs render `src/components/NotFoundPage.jsx` (wired as
`defaultNotFoundComponent`) and set `noindex`, because the static host answers them
with HTTP 200. Printable form routes are listed in `NOINDEX_ROUTES` in the page-map
script and are kept out of the sitemap.

## IMS letters

Two screens share one renderer (`src/ims/letterheadPdf.js`) and one register
(`backend_node/services/ims/letters.js`):

- `/ims/letterhead` — general letters, notices, orders. `ImsLetterhead.jsx`.
- `/ims/appointment-letters` — appointment papers only. `ImsAppointmentLetters.jsx`
  builds the subject and body from form fields, so a clause added to the form
  belongs in `hindiParas` / `englishParas` as well.

Letters are stored rows, not code: `GET /api/ims/letters` needs
`Authorization: Bearer $ADMIN_PORTAL_TOKEN` and returns `{records, categories}`.
The appointment desk filters on `data.letterKind === 'appointment'`; the photo
prints from `data.photoUrl` (same-origin path, e.g. `/Teams_Images/rajeev_pandey.jpg`).
Fields the composer must round-trip (`nature`, `duties`, `note`, `photoUrl`,
`letterKind`) are whitelisted in `normalise()` — an unlisted key is silently dropped
on save.

Issuing is the only action that spends a reference number: draft → reserve →
upload PDF → issue. The PDF is rasterised client-side with html2canvas, so a sheet
change needs a frontend deploy, not a backend one.

An appointment letter is composed from the Foundation's own wording: opening
paragraph, duties, `## नियुक्ति की शर्तें एवं नियम`, closing, signature, then a
`नियुक्ति स्वीकृति` slip on a sheet of its own. A body line starting with `## `
renders as a bold sub-heading (`.lh-sub`); `f.acceptance` makes `buildLetterPdf`
append that extra page, and the live preview shows it as a second sheet.
`terms`, `designationEn` and `department` are whitelisted in `normalise()` too.

A typed reference number wins: `reserve()` returns the existing
`data.referenceNo` instead of allocating a new one, so `SSF/HR/2026/015` can be
kept while the register still holds the row. `?open=LTR-…` opens a saved letter
directly, which is how a draft is finished from a link.

The slip sits on the letter's own sheet by default (`acceptance.inline`); tick
"अलग पृष्ठ पर" (`acceptancePage`) to give it a sheet of its own. An inline slip
keeps the signature in the body flow, so the signature stamp is skipped and the
whole body is scaled to one page. `toLine` prints a single recipient line such
as "श्री राजीव पाण्डेय जी, मध्य प्रदेश" instead of the name/designation/address
block, and a single-line duty prints as a sentence rather than a numbered list.

## IMS money entries (activity + cash expense)

- Every rupee is written once, through `POST /api/ims/finance/receipts-payments`
  (`services/ims/accounting.js#postVoucher`). It creates the voucher, the
  transaction and the balanced ledger lines, so the Cash Book, Day Book, Trial
  Balance and Money Chain all follow — never insert `ImsTransaction` rows by hand.
- For a cash expense send `accountId` (the expense head) plus `cashAccountId`
  (CSH-000001): `buildLines()` treats `accountId` as the counter account and
  resolves the money account from `cashAccountId` to COA `1000`. Explicit
  `lines` (`[{accountId: <head>, debit}, {accountId: 1, credit}]`) also work and
  are what a script should use when the head must be exact.
- The Cash Book reads ledger lines on COA `1000` only, so the cash leg must point
  at that account; `cashAccountId` (CSH-000001) is for the register column.
- The Activity Register has no cost column of its own: `ImsActivities.jsx` sums
  the `direction: 'out'` transactions whose `sourceRecordId` equals the
  activity's `recordId`. Post the expense with `sourceModule`/`sourceRecordId`
  set to the activity, and set `isFree: false` so it is not counted as a ₹0 activity.
- `GET /ims/finance/receipts-payments` joins the voucher narration onto each row;
  the narration lives on `ImsVoucher`, not on `ImsTransaction`.

## Funding proposals (`/ims/proposals`)

- `ImsProposal` (prefix `PROP`) records each application filed on a funder
  portal: programme, funder, RFP/scheme, budget, portal status and form status,
  submission date + time, and the next action. Budgets are stored in rupees and
  rendered in crores on the screen.
- Rows are seeded once from `services/ims/proposalSeed.js` (idempotent on
  `recordId` then `programName`) and edited afterwards in the IMS; the page's
  Edit drawer writes through `PUT /api/ims/proposals/:id`.
- Statuses are plain strings, so the page owns their labels (`STATUS` map in
  `ImsProposals.jsx`); the generic register at `/ims/r/proposals` shows the raw
  value. Add a new status in both places.

## Homepage section rhythm (Home.jsx)
- Every content section below the hero uses one rhythm: `px-5 py-14 md:px-8 md:py-20`.
  Photo/metric strips use `pt-8 pb-12 md:pt-10 md:pb-16`. Do not reintroduce
  `py-20 md:py-28`; stacked inner spacing plus section padding is what made the
  page ~3,000px too long.
- Section headers are either centered `max-w-3xl` blocks or a two-column header
  (text left, real photos right). Group side lists in a bordered panel so both
  columns share a visual bottom edge.
- `ImpactTimeline` takes `showHeader`/`showCta`/`variant` (`timeline` zigzag for
  /Impact and /About, `grid` compact cards for the homepage). Home passes
  `showHeader={false} showCta={false} variant="grid"`; below `xl` the grid shows
  the first six milestones plus a show-all button.

## Founder content (Home.jsx + AboutPage.jsx)
- Homepage `#leadership` section: header (A), founder introduction with
  `Read Full Founder Profile` → `/About#founder-profile` (B), and the
  `A Message from Our Founder` panel (C). Keep the existing quote, institutional
  paragraph and motto in C; do not duplicate them elsewhere on the page.
- `src/components/VoiceOfThought.jsx` renders the three founder video
  reflections. Cards render a YouTube thumbnail only; the iframe mounts on click
  inside a portal modal (Esc/backdrop close, body scroll lock, focus trap) and
  every card keeps a plain `youtu.be` fallback link. These are personal
  reflections, not Foundation programmes — keep the disclaimer note.
- /About is structured as an institutional record with numbered sections
  (`01` About SSF, `02` Leadership/founder message, `03` Journey phases,
  `04` Team, `05` Mission & values, `06` Governance) plus an "On this page" chip
  nav and the shared year-by-year `ImpactTimeline` (`id="institutional-record"`).
  Section ids are used as anchors, so keep them when editing: `about-ssf`,
  `founder-message`, `founder-profile` (legacy alias), `journey-phases`,
  `about-team`, `about-values`, `about-governance`.
- Founder content uses one message: the signature quote "Service becomes truly
  transformative…" opens the message on both Home and /About, and /About carries
  the expanded paragraphs. Do not add a second competing founder quote.
- Public pledge certificates live in `public/images/pledges/` (15 files,
  optimised ~50–140 KB each) with captions in `src/data/pledges.js`. They are
  rendered by `src/components/PledgeCarousel.jsx` (auto-advance 4.2 s, pauses on
  hover/focus, 3/2/1 cards per view, lightbox on click) inside About section
  `07` (`id="about-pledges"`). These are voluntary MyGov/department pledges —
  never label them as statutory registrations.
- Founder biography is its own page: `src/pages/FounderPage.jsx` at
  `/Founder` (hero with `ssf-hero-offset`, quick-fact strip, chip nav
  `nav[aria-label="Founder profile sections"]`, chapters `journey`, `outlook`,
  `mission`, `philosophy`, `institutional-leadership`, `vision`,
  `personal-belief`, Person + BreadcrumbList JSON-LD). /About keeps only the
  message section (`#founder-message`) plus a compact teaser (`#founder-profile`)
  that links to /Founder. Sticky columns do not work inside the app shell
  (`main` has `overflow-hidden`), so long pages use chip nav, not a sticky rail.
- One photograph of the founder is used everywhere:
  `/Teams_Images/founder-ramesh-pandey.jpg` (1200x1200, the formal studio
  portrait). It is square, so hero frames crop the sides and cards/avatars use it
  as-is; no per-context crops are needed. `ramesh_pandey.jpg`,
  `ramesh_pandey_home.jpg`, `ramesh_pandey_square.jpg` and
  `ramesh_pandey_avatar.jpg` are legacy — do not reintroduce them.
- Naming is uniform in founder content: role `Founder & President`, organisation
  `Swastik Srijan Foundation Samiti (SSF)`, and the labels `Leadership` /
  `A message from our Founder` + `संस्थापक का संदेश` wherever founder content
  appears. Team data (`teamData.js`, `TeamProfileSection.jsx`, `pages/Team.jsx`)
  and `JourneyPage.jsx` must keep the same role and photo.
- Video cards show the real YouTube publish month (`published` field, taken from
  the watch page). The section ships an `ItemList` of `VideoObject` JSON-LD, so
  dates/thumbnails must stay accurate. Embeds use `youtube-nocookie.com`; the
  iframe only mounts after a click.
- `Header.jsx` About dropdown links to `/About#founder-profile`; the profile has
  chip navigation (`nav[aria-label="Founder profile sections"]`) and a footer
  bar linking to `/#voice-of-thought` and `/#leadership`.

About page journey band (`#journey-phases`) uses `/images/journey-collage-2026-12.jpg` as a full-bleed background behind a navy scrim (0.72 flat + vertical gradient); `SectionHead` takes `tone="dark"` for light-on-dark headers.

## Images, fonts and page weight
- Photos ship as WebP. `scripts/convert-to-webp.py` writes a `.webp` beside every
  image path found in `src/**` and rewrites the reference; run it after adding
  photos, then commit both files. Originals stay on disk as masters.
- `scripts/build-gallery.mjs` (part of `npm run build`) writes
  `public/gallery/<slug>.webp` at 1200px plus `public/gallery/thumbs/<slug>.webp`
  at 640px. The `/Media` grid paints the thumbnail (`img.thumb` or the sibling
  `thumbs/` folder) and only the lightbox loads the full file — keep it that way,
  a page of 24 full-size photos is ~3.5 MB.
- `/Media` shows field photographs only. Posters, banners, artwork cards,
  portal screenshots and certificates are filtered by `EXCLUDED_SRCS` in
  `pages/MediaGallery.jsx` (put new ones there rather than deleting the entry, so
  other pages that reuse the file keep working). `DUPLICATE_SRCS` holds the
  smaller copy of a repeated scene and must use the current `.webp` paths.
- Fonts: Devanagari is bundled as WOFF2 (`src/assets/fonts/*.woff2`); Google
  Fonts is limited to the weights in use (Plus Jakarta Sans, Playfair Display,
  Noto Serif Devanagari, Merriweather). `Lora`/`Mukta` were dropped — never add
  families without checking `src/index.css` and the preconnects in `index.html`.
- `index.html` must keep the small `favicon-64.png` / `apple-touch-icon.png`
  links; `/images/favicon.png` is the 512px master and is too heavy for a `<link>`.
- `/Media` is a photo gallery only: no embedded players, no video tiles. The 15
  YouTube/Facebook iframes that used to sit at the bottom cost a third-party
  request each and their on-site titles did not match the videos, so the players
  were removed. The channel videos are still linked from `pages/Home.jsx`
  (`video` field on a story card).
- Pages whose hero visual is a wide banner with its own logo and slogan use
  `components/BannerHero.jsx`, not `PageHero`: the banner is rendered whole,
  edge to edge, under the headline, because `object-cover` cropped the artwork's
  own text. Current users: `/Contact`, `/OurInitiatives`, `/Campaign`
  (`foundation-banner.webp`). Banner sources live in `src/assets/*-hero-banner.webp`.
- No stock/placeholder imagery on the site: `/SocialEnterprises` sector cards are
  text-only (their Unsplash hotlinks were removed), and the two Home sections that
  used `HomeSymbolicPhotoBand` ("software" stock photos badged प्रतीकात्मक चित्र) are
  now text + panel layouts. `public/images/stock/` is deleted; do not re-introduce
  generic stock photography — use real SSF photographs or no image.
- The About pledges gallery shows eight representative certificates out of the 16
  recorded in `src/data/pledges.js`; entries carry `featured: true` and the module
  exports `pledges` (featured) plus `pledgeCount` (total) so the copy stays accurate.
- Share cards should show the same banner the page opens with: `/OurInitiatives`,
  `/Campaign` and `/Contact` use `public/images/og-*-2026-12c.jpg` composed from
  their hero banners (1200×630 JPEG on `#0B2740`, banner fitted so nothing is
  cropped). When a hero banner changes, regenerate its card under a new dated
  filename, because platforms cache previews per URL.
- Pages whose preview artwork changed get a `/Share/<Name>` twin in
  `scripts/generate-share-pages.mjs`: same card, noindex, meta-refresh to the real
  page, for platforms still showing the cached preview.
