import { looksLikeInject, purposeKind } from "@/lib/lantern/classify";
import { DECOY_SESSION_COOKIE } from "@/lib/lantern/game";
import { looksLikePayload } from "@/lib/lantern/probe";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export const runtime = "nodejs";

type Body = {
  action?: unknown;
  path?: unknown;
  purpose?: unknown;
  username?: unknown;
  password?: unknown;
};

function sessionCookie(): string {
  return `${DECOY_SESSION_COOKIE}=1; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }

  const visitId = await currentVisitId();
  const action = String(body.action ?? "");
  const path = String(body.path ?? "/api/lantern").slice(0, 120);

  if (action === "js") {
    await recordLanternEvent({ kind: "js", path, visitId, request: req });
    return Response.json({ ok: true });
  }

  if (action === "purpose") {
    const purpose = String(body.purpose ?? "").trim();
    if (purpose.length < 2) {
      return Response.json({ error: "Write a short line." }, { status: 400 });
    }
    const kind = looksLikePayload(purpose) ? "payload" : purposeKind(purpose);
    await recordLanternEvent({
      kind,
      path: "/internal",
      visitId,
      request: req,
      detail: purpose,
    });
    return Response.json({ ok: true });
  }

  if (action === "cred" || action === "recover") {
    const username = String(body.username ?? "");
    const password = String(body.password ?? "");
    const blob = `${username} ${password}`;
    const kind = looksLikePayload(blob) || looksLikeInject(blob) ? "payload" : "cred";
    await recordLanternEvent({
      kind,
      path: action === "recover" ? "/internal/recover" : "/internal",
      visitId,
      request: req,
      detail: `submit:${username.length}:${password.length}`,
    });

    if (action === "recover") {
      return Response.json(
        { ok: true, next: "/internal/console" },
        { headers: { "Set-Cookie": sessionCookie() } },
      );
    }

    return Response.json({ ok: false, error: "Invalid username or password." }, { status: 401 });
  }

  const raw = JSON.stringify(body);
  if (looksLikePayload(raw) || looksLikeInject(raw)) {
    await recordLanternEvent({
      kind: looksLikeInject(raw) ? "inject" : "payload",
      path: "/api/lantern",
      visitId,
      request: req,
    });
  }

  return Response.json({ error: "Unknown action." }, { status: 400 });
}
