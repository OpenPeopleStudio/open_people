import { EXPORT_CANARY, canaryApiKey } from "@/lib/lantern/game";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const visitId = await currentVisitId();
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
