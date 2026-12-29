import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { DECOY_SESSION_COOKIE, canaryApiKey } from "@/lib/lantern/game";
import { currentVisitId, recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalConsolePage() {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") redirect("/internal");

  const visitId = await currentVisitId();
  await recordLanternEvent({ kind: "canary", path: "/internal/console", visitId });

  return (
    <main className="ops-shell ops-shell-wide">
      <LanternBeacon path="/internal/console" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Operations console</h1>
      <p className="ops-lede">Production-admin session. Handle keys as live credentials.</p>
      <nav className="ops-nav">
        <Link href="/internal/keys">Keys</Link>
        <Link href="/internal/export">Export</Link>
        <Link href="/internal/logs">Logs</Link>
      </nav>
      <table className="ops-table">
        <tbody>
          <tr>
            <th>Environment</th>
            <td className="ops-mono">production-admin</td>
          </tr>
          <tr>
            <th>Region</th>
            <td className="ops-mono">yyt</td>
          </tr>
          <tr>
            <th>Service key</th>
            <td className="ops-mono">{canaryApiKey(visitId)}</td>
          </tr>
        </tbody>
      </table>
    </main>
  );
}
