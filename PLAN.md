# PLAN: hide parked /super-admin on the public host

Tom approved this fix (29 Dec 2026, 5:30 PM NT). Draft PR. Not merged. Not on main.

- **Goal.** Stop serving the parked old multi-tenant admin UI under `app/super-admin` on www.openpeople.ai (and every other host except `app.openpeople.ai`).
- **In:**
  - Return a real **404** for `/super-admin` and `/super-admin/*` (any depth, with or without a trailing slash) when the request host is anything other than `app.openpeople.ai`.
  - Do it in `middleware.ts`. Not a redirect to home.
  - Headers on that 404: `X-Robots-Tag: noindex` and `Cache-Control: no-store`.
  - Same 404 on Vercel preview hostnames (`*.vercel.app`), apex `openpeople.ai`, `www.openpeople.ai`, and localhost.
  - Keep the parked tree's code intact. `app/super-admin/PARKED.md` still says the UI is for `app.openpeople.ai`.
  - Unit test the host and path logic.
  - `/api/super-admin/*` stays 401 without auth. Do not change API auth.
- **Out:**
  - No other routes.
  - No env or settings changes.
  - No deploy. No merge. Tom merges.
  - No marketing copy.
- **Done when:**
  - Unit tests pass, typecheck/lint pass, and the build passes.
  - On the Vercel preview: `/super-admin` and `/super-admin/users` return 404; `/`, `/brief`, and `/about` return 200; `/api/super-admin/tenants` still returns 401.
