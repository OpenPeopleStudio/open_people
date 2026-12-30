import Link from "next/link";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { vaultOpen } from "@/lib/lantern/clearance";
import { EXPORT_CANARY, canaryApiKey } from "@/lib/lantern/game";
import { requireDecoySession } from "@/lib/lantern/session";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalExportPage() {
  const { visitId, completed } = await requireDecoySession();
  if (!vaultOpen(completed)) redirect("/internal/play");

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
