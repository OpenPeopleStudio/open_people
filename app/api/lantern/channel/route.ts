import { mergeChannel } from "@/lib/lantern/channel";
import {
  currentStage,
  decodeProgress,
  rewardForStage,
  shardTable,
  stageSpec,
  vaultOpen,
} from "@/lib/lantern/clearance";
import { DECOY_SESSION_COOKIE } from "@/lib/lantern/game";
import { recentLanternEvents } from "@/lib/lantern/log";
import { listLanternEvents } from "@/lib/lantern/store";
import { currentVisitId } from "@/lib/lantern/visit";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") {
    return Response.json({ error: "Sign in first." }, { status: 401 });
  }

  const visitId = await currentVisitId();
  const completed = decodeProgress(visitId, jar.get("op_clear")?.value);
  const stored = await listLanternEvents(300);
  const events = stored ?? recentLanternEvents();
  const stage = currentStage(completed);
  const rewards = Array.from({ length: completed }, (_, i) => rewardForStage(visitId, i + 1));

  return Response.json({
    ok: true,
    visitId,
    completed,
    vault: vaultOpen(completed),
    stage: vaultOpen(completed) ? null : stageSpec(visitId, stage),
    shards: stage === 3 ? shardTable(visitId) : [],
    rewards,
    lines: mergeChannel(visitId, events),
  });
}
