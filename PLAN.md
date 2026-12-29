# PLAN: openpeople.ai content refresh, 29 Dec 2026

Folded into PR #42 (`cursor/data-update-2026-11-19`). Draft. Not merged.

- **Goal.** A warmer, more aspirational public picture of what Open People is trying to achieve — sovereign Canadian AI compute on Labrador hydro, a public-interest research campus, Tom Lane as founder building it in the open from St. John's — without stretching any fact into progress.
- **In:**
  - Tom, 29 Dec 2026, 4:19 PM NT: content refresh; willing to sugarcoat; keep facts honest.
  - Existing PR #42 work: founder lines, #41 facts, 16–25 Nov political update. Keep all of it.
  - Main at `937f463` (unchanged since 29 Oct).
  - Currency check, 25 Nov–29 Dec 2026: Hansard calendar, gov.nl.ca, NL Hydro, CBC, VOCM, Journal de Québec; CAMP *Parting Clouds* (June 2026); GC cloud white paper.
  - Hard limits in this request (Founder not CEO; proposes 500 MW; Labrador East at most; no tenants/nations/Hydro sent; not approved/funded/built; consent-first; 85% cloud not 99%; no ACOA/NLPIA/ProveItNL/Brendan/Verafin/snōw; St. John's only; no invented figures; no DESK_VERIFIED or VERSION bump).
- **Out:**
  - This PLAN.md.
  - First-slice copy on home (hero + why), `/about` (Tom's story and the people story), `/brief` intro.
  - Desk currency: new `DeskSource` objects, `tracker.ts`, `gates.ts`, facts tests.
- **Dest.** Same branch, same draft PR #42, Vercel preview. **Not merged, not on main, nothing published.** Tom merges.
- **First slice (this pass):**
  - (a) Narrative refresh of the home hero and its why sections, `/about`, and `/brief` intro copy.
  - (b) Churchill River desk currency through 29 Dec 2026.
  - (c) Tom, 29 Dec 5:00 PM NT: cut Perimeter and Banff names; keep leftover-of-one-deal and power-working-at-home lines; bolder first-person founder voice on home, `/about`, `/brief` intro.
- **Later slices (not this pass):**
  - `/tracker` page chrome (the data spine is updated here; the page template is not redesigned).
  - `/engage` gate and Innu copy.
  - `/letter`.
  - `/coalition` (leave the existing ACOA line untouched; add nothing).
  - `/compute`, `/costs`, `/industries`.
  - `/contact`, `/ask`.
  - `/build`, `/capital`, `/consent`, `/power`.
  - OG / Twitter image regen if headlines later change (this slice keeps the home h1).
  - `DESK_VERIFIED` and `VERSION` (merge day, after a source re-check).
- **Done when:**
  - Unit tests and the build pass. Facts tests match the new rows. Public-pii test still passes.
  - A Vercel preview of the new head is READY.
  - Report: commit SHAs, preview URL, per-page list, political items, 3–6 tone lines for Tom to eyeball.
