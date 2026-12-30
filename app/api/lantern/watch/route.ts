import { authorizeLanternAdmin, lanternAdminConfigured } from "@/lib/lantern/admin";
import { mergeChannel } from "@/lib/lantern/channel";
import { writeChannelLine } from "@/lib/lantern/channel-write";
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

async function events() {
  const stored = await listLanternEvents(400);
  return stored ?? recentLanternEvents();
}

export async function GET(req: Request) {
  if (!lanternAdminConfigured()) return unconfigured();
  if (!authorizeLanternAdmin(req)) return unauthorized();

  const url = new URL(req.url);
  const visitId = url.searchParams.get("visit")?.trim() ?? "";
  const list = await events();
  const visits = summarizeVisits(list);

  if (!visitId) {
    return Response.json({ ok: true, visits });
  }

  return Response.json({
    ok: true,
    visits,
    events: list.filter((event) => event.visitId === visitId).slice(-80),
    lines: mergeChannel(visitId, list),
  });
}

export async function POST(req: Request) {
  if (!lanternAdminConfigured()) return unconfigured();
  if (!authorizeLanternAdmin(req)) return unauthorized();

  let body: { visitId?: unknown; message?: unknown };
  try {
    body = (await req.json()) as { visitId?: unknown; message?: unknown };
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }

  const visitId = String(body.visitId ?? "").trim();
  const message = String(body.message ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(visitId) || message.length < 1) {
    return Response.json({ error: "Need a visit and a line." }, { status: 400 });
  }

  await writeChannelLine({
    visitId,
    from: "ops",
    text: message,
    kind: "ops",
    path: "/lantern/watch",
    request: req,
  });

  return Response.json({ ok: true });
}
