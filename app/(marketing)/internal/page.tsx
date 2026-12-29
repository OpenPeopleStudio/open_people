import { InternalLogin } from "@/components/marketing/internal/InternalLogin";
import { LanternBeacon } from "@/components/marketing/lantern/LanternBeacon";
import { recordLanternEvent } from "@/lib/lantern/visit";

export default async function InternalLoginPage() {
  await recordLanternEvent({ kind: "staff", path: "/internal" });

  return (
    <main className="ops-shell">
      <LanternBeacon path="/internal" />
      <p className="ops-kicker">Open People · Internal systems</p>
      <h1 className="ops-title">Staff sign-in</h1>
      <p className="ops-lede">
        Human login for the restricted operations server. Authorized personnel only. Sessions are
        logged.
      </p>
      <InternalLogin />
      <p className="ops-foot">Need access? Contact ops. Public site: www.openpeople.ai</p>
    </main>
  );
}
