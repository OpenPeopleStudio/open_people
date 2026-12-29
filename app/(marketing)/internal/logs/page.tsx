import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { DECOY_SESSION_COOKIE } from "@/lib/lantern/game";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalLogsPage() {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") redirect("/internal");

  await recordLanternEvent({ kind: "harvest", path: "/internal/logs" });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/logs" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Server logs</h1>
      <p className="ops-lede">Rotated operator logs. Older shards stay online.</p>
      <p className="ops-foot">
        <Link className="ops-link" href="/internal/logs/1">
          Open shard 1
        </Link>
      </p>
    </main>
  );
}
