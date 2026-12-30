import { decodeProgress, vaultOpen } from "@/lib/lantern/clearance";
import { EXPORT_CANARY, canaryApiKey, DECOY_SESSION_COOKIE } from "@/lib/lantern/game";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }

  const visitId = await currentVisitId();
  const completed = decodeProgress(visitId, jar.get("op_clear")?.value);
  if (!vaultOpen(completed)) {
    return Response.json({ error: "Clearance incomplete." }, { status: 403 });
  }

  const key = canaryApiKey(visitId);
  await recordLanternEvent({
    kind: "export",
    path: "/api/lantern/export",
    visitId,
    request: req,
    detail: key,
  });

  return Response.json(
    {
      ...EXPORT_CANARY,
      service_key: key,
    },
    {
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    },
  );
}
