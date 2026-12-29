import { probeKind } from "@/lib/lantern/probe";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export const runtime = "nodejs";

async function handle(req: Request) {
  const url = new URL(req.url);
  const path = url.searchParams.get("path") || url.pathname;
  const kind = probeKind(path, url.search) ?? "probe";
  const visitId = await currentVisitId();
  await recordLanternEvent({
    kind,
    path,
    visitId,
    request: req,
    detail: req.method,
  });

  return Response.json(
    { error: "Not found." },
    {
      status: 404,
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    },
  );
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const HEAD = handle;
