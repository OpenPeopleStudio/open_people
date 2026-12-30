import Link from "next/link";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { rewardForStage, vaultOpen } from "@/lib/lantern/clearance";
import { canaryApiKey } from "@/lib/lantern/game";
import { requireDecoySession } from "@/lib/lantern/session";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalVaultPage() {
  const { visitId, completed } = await requireDecoySession();
  if (!vaultOpen(completed)) redirect("/internal/play");

  const key = canaryApiKey(visitId);
  await recordLanternEvent({ kind: "export", path: "/internal/vault", visitId, detail: key });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/vault" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Vault</h1>
      <p className="ops-lede">Clearance complete. These secrets belong to this visit.</p>
      <div className="ops-card">
        {[1, 2, 3, 4, 5].map((stage) => (
          <p key={stage} className="ops-mono">
            {rewardForStage(visitId, stage)}
          </p>
        ))}
      </div>
      <p className="ops-foot">
        <Link className="ops-link" href="/internal/play">
          Back to the floor
        </Link>
      </p>
    </main>
  );
}
