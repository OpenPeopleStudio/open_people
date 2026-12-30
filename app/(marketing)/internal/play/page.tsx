import { ClearancePlay } from "@/components/marketing/internal/ClearancePlay";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { requireDecoySession } from "@/lib/lantern/session";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalPlayPage() {
  const { visitId } = await requireDecoySession();
  await recordLanternEvent({ kind: "stage", path: "/internal/play", visitId, detail: "enter" });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/play" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Clearance floor</h1>
      <p className="ops-lede">
        Five doors. Hints are free. Wrong moves do not lock you out. The duty officer is here to
        play.
      </p>
      <ClearancePlay />
    </main>
  );
}
