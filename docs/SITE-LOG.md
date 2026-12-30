# Site log

Public-site notes, newest first. Not a changelog of the parked SaaS shell.

## 2026-12-29 — Clearance game after the fake login

The fake staff login stays. After recovery, the visitor plays five short doors and is paid visit-scoped decoy secrets. Hints stay free. A duty channel lets the visit talk, and `/lantern/watch` lets an operator see the play and reply. The game runs without the database. Parked on `lantern-clearance` until the database plan is ready. Not merged.

## 2026-12-29 — Disguised staff-login honeypot

Hidden `/internal` link on the public shell. Collectors that follow it get a fake staff sign-in. Visits are classified as scrape, probe, or malicious. Passwords are not stored; IPs are hashed. `/internal` and `/lantern` are `noindex` and off the sitemap. Public pages stay crawlable.

## 2026-12-29 — Parked /super-admin 404 on the public host

`/super-admin` and its child pages were publicly served on www.openpeople.ai. Middleware now returns 404 (`X-Robots-Tag: noindex`, `Cache-Control: no-store`) for those UI paths on every host except `app.openpeople.ai`, including Vercel previews and localhost. The parked tree is unchanged. `/api/super-admin/*` still 401 without auth. Preview only; Tom merges.

## 2026-12-29 — Content refresh, first slice (PR #42)

Tom asked for a warmer picture of the aim: sovereign Canadian AI compute on Labrador hydro, a public-interest research campus, founder from St. John’s making the case in the open. First slice: home hero/why, `/about`, `/brief` intro. Desk currency through 29 Dec: 17 Dec House-vote-before-signing promise (CONFIRMED); Dec 31 goal still the DCIA text, working aim end of March (REPORTED); Wakeham–PSPP met 8 Dec in Toronto; 26 Nov Innu history letter (contact, not consent); 500 MW federal compute still unnamed. CAMP 85% cloud figure on home (CONFIRMED). Slice-1 answers (5:00 PM NT): cut Perimeter and Banff names; keep the leftover-of-one-deal line and the power-working-at-home line; bolder first-person founder voice on home, `/about`, `/brief` intro. Last verified stays 2026-10-14. Preview only; Tom merges.

## 2026-11-19 — Data update: proposal to build

Tom: change the proposal from a feasibility research study to a proposal to build. Copy now says Open People proposes to build a 500 MW Labrador AI campus, with every limit kept (not approved, not funded, not under construction, no megawatts reserved, no nation asked, no site chosen). `/ask` follows the 27 October proposal version, has no ACOA lines and names no candidate site. Budget 2026's 500 MW compute line replaces "Ottawa is looking for projects like this". The 28 October House motion (defeated 16–21) and the 13 and 16 November Québec and Premier quotes (reported) are on the tracker, brief, engage and the letter's editorial note. The "returns to the House" line is gone. Last verified stays 2026-10-14 until merge day.

Tom, on PR #42: keep the Sept 18 "back to the House" clause removed. For `/ask` funding he chose option B — a Phase 1 budget with no funder named (Oct 27 v5.5 figures, ESTIMATE; total C$642,768; "Funding for Phase 1 is not secured"). `/ask` now says Phase 1, not "the study". Public pages that publish no budgets (`/about` near-term / vision copy) are unchanged. Leftover `/ask` CEO lines now read founder. Folded PR #41's three facts (Québec cabinet sworn in 21 Oct; Gary Smith lead negotiator 28 Oct, Hansard 16–21 kept; Innu Nation met the Premier 4 Nov — contact, not consent). 16–25 Nov political update: dates not extended (Hansard 18 Nov); Québec patience and unnamed clauses; Carney–PSPP 15 Nov; 19 Nov ministers–Grand Chief as contact not consent; Labrador West $3B reported. Last verified stays 2026-10-14 until merge day. Preview only; Tom merges.

## 2026-10-29 — Durable /ask question log

Questions at `/ask` were only in Vercel runtime logs (`ask.question`) plus a local `ASK_LOG_PATH` file. Those expire. `POST /api/ask` now writes `ask.received` at send, inserts a private `ask_questions` row (`received`), and updates it to `answered` or `failed`. Store misses fail-soft. The SQL file is in the repo; it is not applied in this PR. No IP or user-agent stored. Preview only; Tom merges.

## 2026-10-27 — AI company first; campus as the project

Tom: lead with the AI company, campus as the project. Home headline still names both; the lede now says Open People is an AI company and the campus is its proposed project, in feasibility. "Ask the proposal" sits under the headline on the first screen. `/ask` has a How this works block: Gemini first, OpenRouter open-weights if that is unavailable, answers only from the written proposal record, questions logged as text without names. Search title is "Open People, an AI company in Newfoundland and Labrador". JSON-LD Organization adds that description, a St. John's NL locality (no street, phone, or email), and knowsAbout. `llms.txt` leads the same way and lists `/ask`. Preview only; Tom merges.

## 2026-10-26 — Vercel Web Analytics

The public site now loads Vercel Web Analytics from the root layout (`@vercel/analytics/next`). It is cookieless. Vercel stores aggregate page views, referrers, country, and device — not personal identity. Three named custom events fire without props: ask question submitted, ask follow-up submitted, contact form submitted. Question text and emails stay off the events. Speed Insights is not installed. `/privacy` and the `/ask` privacy line were updated to match. Preview only; Tom merges.

## 2026-10-26 — /ask knowledge filled from chapter-2 master

The public `/ask` assistant still answers only from `content/ask/proposal-knowledge.md`. That file is no longer the empty placeholder. It is the reviewed chapter-2 proposal master (working draft 24 Oct 2026, figure check 25 Oct 2026). Figures keep CONFIRMED / REPORTED / ESTIMATE / UNKNOWN labels. The file states that no partner, tenant, nation, utility, funder, or government has agreed, and that no power has been allocated. Prompt, providers, nav, and pages unchanged. Preview only; Tom merges.

## 2026-10-26 — /ask Gemini with OpenRouter Nemotron backup

Tom approved shipping `/ask` on Gemini, with OpenRouter Nemotron as the backup. If Gemini errors or sits silent before any text (~12s), one retry goes to Nemotron. Both fail: same snag copy and the follow-up form. The model is told not to introduce itself as an AI assistant. Preview only; Tom sets the four `ASK_*` env vars and merges.

## 2026-10-26 — /ask provider picker for $0 tests

Tom wants to try free non-OpenAI backends on `/ask`. `ASK_PROVIDER` selects Gateway (default), Google Gemini flash, or OpenRouter `:free`. Missing keys do not leak; the page still offers the follow-up form. A one-line note says questions may be processed by a third-party AI provider. Preview only; Tom merges.

## 2026-10-26 — /ask leaves OpenAI

Tom: avoid OpenAI wherever an alternative exists. First slice is live `/ask` only. The OpenAI-direct path is gone. Chat goes through AI Gateway on Grok (`spacexai/grok-4.7`), with Claude as the Gateway fallback. An OpenAI key alone no longer counts as configured. Live public pages did not name OpenAI as a provider; retired marketing pages still do and were left. Brand and board copy untouched. Preview only; Tom merges.

## 2026-10-26 — Desk IA fixes

Four remaining holes on current main. The build seed no longer says “This page is the campus, and only that”; that sentence stays on `/compute`. Record pages (tracker, industries, costs, brief, letter, engage) carry a Power parent link to `/power`. `/compute` carries a Build parent link to `/build`. Privacy and Terms use DeskPage / SiteNav instead of the parked SaaS NavBar. Sitemap: tracks 0.9, record pages 0.8, `/compute` 0.4, `/about` 0.8. Header, home copy, `/coalition`, and retired routes unchanged. Preview only; Tom merges.

## 2026-10-26 — /letter: home street address removed

Tom approved taking the home street address off the public site. `/letter` From, opening, and signature now name the city only. The intro note says the 15 September letter is unchanged except that the home street address has been removed. Metadata, OG/Twitter images, JSON-LD, and `public/` text copies did not print the street. A unit test scans public marketing source so the address cannot return. Preview only; Tom merges.

## 2026-10-26 — Home and nav: company and campus share the lead

The live front door still read as a Churchill Falls desk. Home and primary nav now lead equally with Open People (the AI company) and the proposed Labrador AI campus. Churchill Falls is a supporting section with links into `/power`, `/brief`, and `/tracker`.

Home copy now uses the canonical campus line (with “AI”), the Phase 1 power line (written request to NL Hydro and a non-firm, interruptible pilot; no megawatts reserved), and “Partnership, if any, will be on terms each nation sets.” Ottawa, if present, is “looking for projects like this,” not already paying. ISED’s closed 100 MW-plus data-centre call (15 Jan–15 Feb 2026, non-binding MOU) is cited separately from the Budget 2024 $2 billion Canadian Sovereign AI Compute Strategy. Indigenous participation is listed as an ISED criterion; any role is for each nation to decide.

Nav adds About beside Build, Capital, Consent, and Power. Board track pages are unchanged beyond that link. Footer social links and the footer “Labrador AI campus” line landed on main via PR #26. `/brief` consent wording landed via PR #25. Preview only; Tom merges.

Google Search still shows the old lime-blob favicon (gstatic cache of an earlier `/favicon.ico`) and a Churchill Falls title, because production has not been promoted to current main. This slice does not change the mark. It adds `/brand/op-icon-48.png` (same 48×48 horizon PNG) as the first `rel="icon"` so Google has a URL it has not cached, and it leads that list with the 48×48 PNG Google asks for. Document title becomes `Open People — An AI company. A proposed Labrador AI campus.` Google may still take days to recrawl; this only changes what the next crawl sees.

## 2026-10-26 — Labrador AI campus, footer links, process-only partnership (PR #26)

Based on latest `main` (`aa8c327`). Home page and nav not edited (in-flight home rewrite). `/brief` partner listings left for PR #25.

Old → new:

- `app/(marketing)/about/page.tsx` metadata: “proposed 500 MW Labrador campus” → “proposed 500 MW Labrador AI campus”
- `lib/marketing/approach.ts` lede: same AI insertion
- `app/(marketing)/compute/page.tsx` title: “500 MW Labrador campus” → “500 MW Labrador AI campus”
- `lib/voice-mode/anchors.ts` `ENGAGE_HERO_LEDE`: “proposed 500 MW campus on that power” → “proposed 500 MW AI campus on that power” (and the matching plain line)
- `lib/marketing/approach.ts` partners line: “Proposed partners: NL Hydro, Indigenous nations (consent first), and capital…” → “We intend to seek early, respectful engagement with each nation. No partnership or agreement exists. Partnership, if any, is on terms each nation sets…”
- `lib/marketing/approach.ts` “What we will not do”: “Indigenous engagement is first-class: an equity conversation from day one, not a consultation footnote at the end.” → “We intend to seek early, respectful engagement with each nation. No partnership or agreement exists. Partnership, if any, is on terms each nation sets.”
- `lib/desk/compute.ts` Open People leads rule: dropped “in proposed partnership with NL Hydro, Indigenous nations”; same process-only sentences
- `app/(marketing)/compute/page.tsx` lede technical and closing paragraph: same process-only sentences. `COMPUTE_HERO.technical` left unchanged for the home board.

Footer:

- Campus sentence: “proposed 500 MW Labrador campus” → “proposed 500 MW Labrador AI campus”
- X https://x.com/OpenPeopleAI — confirmed (`<title>Open People (@OpenPeopleAI) / X</title>`), label `@OpenPeopleAI`, `rel="me noopener"` `target="_blank"`
- LinkedIn https://www.linkedin.com/in/tomlanenl — not a 404 (LinkedIn returned authwall HTTP 999 to the crawler)

Skipped (home / nav): `/` headline “Building a Labrador campus.”; `HOME_TITLE` / home OG card; `COMPUTE_HERO` (home lede; plain already says “AI data campus”). `/brief` partner listings left for PR #25.

## 2026-10-26 — Consent-first wording (Tom-approved campus-room copy)

Public pages were still listing NL Hydro and Indigenous nations as “proposed partners,” treating equity as a scoring point, and leaving the Innu “never invited to the table” line unattributed. Tom’s campus-room copy is consent-first: nothing proposed is stated as done, no nation is named as a partner, and Phase 1 power is a written request plus a non-firm pilot, not a reserved block.

Applied on this date (PR #25, `cursor/brief-consent-wording-f946`), after merging `aa8c327` from `main`:

- Power (the old “enough firm green power… proposed 500 MW campus” line): replaced with “The campus is proposed and in feasibility. Phase 1 is a written request to NL Hydro and a non-firm, interruptible pilot. No megawatts are reserved.” Headline “Get involved — keep firm power here” unchanged. NL Hydro removed from proposed-partner listings.
- Consent / partners: “Partnership, if any, will be on terms each nation sets. No nation has been asked about this project.” (was “No nation has been contacted.” — consent desk sourced wording.)
- Ashini quote kept and attributed, linked to VOCM 21 Sep 2026: https://vocm.com/2026/09/21/premier-has-yet-to-contact-innu-about-hydro-deal-says-grand-chief/
- Equity / ISED: “ISED lists Indigenous participation as one of its criteria. Any role is for each nation to decide.” No “equity earns points.” No “stakeholders” in that passage.
- NunatuKavut: no standing line existed; nothing cut.

Home and nav were left alone (another agent is rewriting them). Shared home-board strings in `lib/board/entries.ts`, `lib/board/tracks.ts`, and `COMPUTE_HERO.technical` were also left, so `/`, `/consent`, `/build`, `/capital`, and `/power` still show the older partner listing until that rewrite.

Ottawa / ISED (same date, still PR #25; confirmed against official ISED pages):

- Heading “Ottawa is already paying for this” → “Ottawa is looking for projects like this” (`app/(marketing)/brief/page.tsx`).
- Unblended two programs: (a) ISED “Enabling large-scale sovereign AI data centres”, 15 Jan–15 Feb 2026, now closed, potential non-binding MOU — https://ised-isde.canada.ca/site/ised/en/enabling-large-scale-sovereign-ai-data-centres and the intake form (non-binding MOU) https://ised-isde.canada.ca/site/ised/en/enabling-large-scale-sovereign-ai-data-centres-intake-form; (b) Canadian Sovereign AI Compute Strategy, Budget 2024 “$2 billion over five years” — https://ised-isde.canada.ca/site/ised/en/canadian-sovereign-ai-compute-strategy. ISED writes “$2 billion”, not “C$2B”.
- “a structure federal programs reward” was already gone; not found on this branch.
- Home and nav skipped (in-flight home rewrite). Latest `main` is still `aa8c327` (campus board, 12:37 AM NT). The home agent has not published a branch yet.

The AI-campus wording PR stays separate.
