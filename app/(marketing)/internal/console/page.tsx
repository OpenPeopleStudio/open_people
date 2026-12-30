import Link from "next/link";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { vaultOpen } from "@/lib/lantern/clearance";
import { requireDecoySession } from "@/lib/lantern/session";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalConsolePage() {
  const { visitId, completed } = await requireDecoySession();
  await recordLanternEvent({ kind: "canary", path: "/internal/console", visitId });
  const open = vaultOpen(completed);

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/console" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Operations console</h1>
      <p className="ops-lede">
        Recovery accepted. Clearance is a short game. Each door pays a secret. The vault opens after
        the fifth door.
      </p>
      <nav className="ops-nav">
        <Link href="/internal/play">Play</Link>
        <Link href="/internal/logs">Logs</Link>
        {open ? <Link href="/internal/vault">Vault</Link> : <span>Vault locked</span>}
        {open ? <Link href="/internal/keys">Keys</Link> : <span>Keys locked</span>}
        {open ? <Link href="/internal/export">Export</Link> : <span>Export locked</span>}
      </nav>
      <p className="ops-foot">
        {open
          ? "Clearance complete. The vault is open."
          : `${completed} of 5 doors cleared. The duty channel stays open while you play.`}
      </p>
    </main>
  );
}
