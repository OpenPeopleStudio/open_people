import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { DECOY_SESSION_COOKIE, nextStack, parseStack, stackToken } from "@/lib/lantern/game";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalLogShardPage({
  params,
}: {
  params: Promise<{ n: string }>;
}) {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") redirect("/internal");

  const { n } = await params;
  const stack = parseStack(n);
  if (!stack) notFound();

  const visitId = await currentVisitId();
  await recordLanternEvent({
    kind: "harvest",
    path: `/internal/logs/${stack}`,
    visitId,
    detail: stackToken(visitId, stack),
  });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path={`/internal/logs/${stack}`} />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Log shard {stack}</h1>
      <p className="ops-mono" style={{ marginTop: 24 }}>
        {stackToken(visitId, stack)}
      </p>
      <p className="ops-foot">
        <Link className="ops-link" href={`/internal/logs/${nextStack(stack)}`}>
          Next shard
        </Link>
      </p>
    </main>
  );
}
