import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { DECOY_SESSION_COOKIE, EXPORT_CANARY, canaryApiKey } from "@/lib/lantern/game";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalExportPage() {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") redirect("/internal");

  const visitId = await currentVisitId();
  const key = canaryApiKey(visitId);
  await recordLanternEvent({ kind: "export", path: "/internal/export", visitId, detail: key });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/export" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Operator export</h1>
      <pre className="ops-card ops-mono">
        {JSON.stringify({ ...EXPORT_CANARY, service_key: key }, null, 2)}
      </pre>
      <p className="ops-foot">
        <Link className="ops-link" href="/internal/console">
          Back to console
        </Link>
      </p>
    </main>
  );
}
