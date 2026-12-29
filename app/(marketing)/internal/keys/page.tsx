import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { DECOY_SESSION_COOKIE, canaryApiKey } from "@/lib/lantern/game";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalKeysPage() {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") redirect("/internal");

  const visitId = await currentVisitId();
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
      <p className="ops-lede">Live operator keys for the admin server.</p>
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
