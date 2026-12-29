import { authorizeLanternAdmin, lanternAdminConfigured } from "@/lib/lantern/admin";
import { summarizeVisits } from "@/lib/lantern/classify";
import { recentLanternEvents } from "@/lib/lantern/log";
import { listLanternEvents } from "@/lib/lantern/store";

export const runtime = "nodejs";

function unauthorized() {
  return Response.json({ error: "Unauthorized." }, { status: 401 });
}

function unconfigured() {
  return Response.json({ error: "Lantern admin is not configured." }, { status: 503 });
}

export async function GET(req: Request) {
  if (!lanternAdminConfigured()) return unconfigured();
  if (!authorizeLanternAdmin(req)) return unauthorized();

  const stored = await listLanternEvents(300);
  const events = stored ?? recentLanternEvents();
  const visits = summarizeVisits(events);
  const counts = {
    visit: 0,
    play: 0,
    scrape: 0,
    probe: 0,
    malicious: 0,
  };
  for (const visit of visits) counts[visit.verdict] += 1;

  return Response.json({
    ok: true,
    source: stored ? "store" : "memory",
    counts,
    visits,
  });
}
