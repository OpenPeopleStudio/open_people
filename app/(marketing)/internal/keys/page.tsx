import Link from "next/link";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { vaultOpen } from "@/lib/lantern/clearance";
import { canaryApiKey } from "@/lib/lantern/game";
import { requireDecoySession } from "@/lib/lantern/session";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalKeysPage() {
  const { visitId, completed } = await requireDecoySession();
  if (!vaultOpen(completed)) redirect("/internal/play");

  await recordLanternEvent({
    kind: "export",
    path: "/internal/keys",
    visitId,
    detail: canaryApiKey(visitId),
  });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/keys" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Service keys</h1>
      <p className="ops-lede">Visit keys, released after clearance.</p>
      <p className="ops-mono" style={{ marginTop: 24 }}>
        {canaryApiKey(visitId)}
      </p>
      <p className="ops-foot">
        <Link className="ops-link" href="/internal/console">
          Back to console
        </Link>
      </p>
    </main>
  );
}
