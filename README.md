# Skilled Visa Points: Australia's Skilled Migration Points Reform

A static analytical web application comparing Australia's current skilled migration points test (Schedule 6D, *Migration Regulations 1994*) with the reformed table made by the **Migration Amendment (Points Test Reform) Regulations 2026 (F2026L01742)**, applying to Subclass 189, 190, and 491 visa applications lodged on or after **1 July 2027**.

General information only, not migration advice. Personal migration advice in Australia can only be given by a registered migration agent or lawyer.

## Setup and deployment

Uses `pnpm` (pinned in `package.json`), Vite, React, TypeScript, D3 submodules (`d3-scale`, `d3-array`, `d3-shape`) with hand-written SVG, CSS Modules, and Vitest.

```sh
pnpm install
pnpm dev      # start local dev server
pnpm test     # run Vitest unit tests (including 12 sample applicants and 7 presets)
pnpm build    # type-check and build static assets into dist/
pnpm preview  # preview the production build locally
```

Static deployment to Cloudflare Workers is configured in [`wrangler.jsonc`](wrangler.jsonc) (`skilled-visa-points`):

```sh
pnpm build && pnpm dlx wrangler deploy
```

## Structure

The site is organised into three focused views (`#impact`, `#rules`, and default calculator view), with zero runtime outbound network calls:

- **100% client-side & offline-ready:** Calculations run locally in the browser, inputs persist only in `localStorage`, shared links encode your profile in the URL fragment (`#pz=` / `#p=`, never sent to servers or CDN logs), static assets are cached for offline use via [`public/sw.js`](public/sw.js), and [`public/_headers`](public/_headers) enforces `Content-Security-Policy` (`connect-src 'self'`) and `Referrer-Policy: no-referrer`.

1. **My Score (default view):** Seven representative applicant presets, a compact calculator form enforcing statutory dependencies (Australian study prerequisites, combined 10-year work window, partner skills assessment under current law, and unpublished rules drawer), a live scoreboard comparing current vs 1 July 2027 totals and share of maximum, a ceiling-aware points ruler, contextual Link / Summary / PDF export, and four in-place tabs (`Breakdown`, `Before vs after`, `Gain points`, `Queue rank`).
2. **Who Wins & Loses:** Three focused visualizations: a diverging policy-shift bar chart (`Where the points moved`), an interactive rank slopegraph and normalized `% of max` comparison with per-profile factor attribution chips (`Who overtakes whom`), and the 18–45 age cliff step chart (`The age cliff`).
3. **Official Rules:** Category-filtered Schedule 6D comparison table with inline shift dumbbells, category maximum-weight bars, and direct links to every regulation item and primary source.

## Data sources and verification

All figures live in [`src/data/pointsTables.ts`](src/data/pointsTables.ts). Scoring logic and charts read exclusively from that file.

- **New points table (commencing 1 July 2027):** [Migration Amendment (Points Test Reform) Regulations 2026 (F2026L01742)](https://www.legislation.gov.au/F2026L01742/asmade/text), registered 15 December 2026.
- **Current points table & general provisions:** [Migration Regulations 1994 (F1996B03551)](https://www.legislation.gov.au/F1996B03551/latest/text) and Department of Home Affairs points tables for [Subclass 189](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table), [Subclass 190](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-nominated-190/points-table), and [Subclass 491](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-work-regional-491/points-table).
- **Date figures were checked:** 15 December 2026.

### Key legislative details verified directly from F2026L01742

1. **2027 pass mark is TBA:** The current pass mark of 65 is set by Ministerial Instrument `IMMI 18/067` under section 96 of the *Migration Act 1958*. `F2026L01742` amends Schedule 6D only and does not set the 1 July 2027 pass mark.
2. **Item `6D89` confirmed:** Verified in Part 6D.8 of `F2026L01742` as 5 points for a partner under 45 applying for the same subclass with proficient English.
3. **Part 6D.4 non-stacking (`6D41` + `6D42`):** Priority skills (50 pts) and Doctorate (50 pts) both sit inside Part 6D.4. Under unchanged subregulation `2.26AC(4)`, only the single highest-scoring item in a Part is awarded. The hypothetical stacking toggle defaults off.
4. **Time of invitation (`reg 2.31`):** Part 1 of `F2026L01742` defines time of invitation as the end of the day on which the Minister made the invitation.
5. **Verified fixtures:** All 12 reference Subclass 189 applicants and all 7 presets are covered in `src/lib/scoring.test.ts`.
