import { LanternWatch } from "@/components/marketing/internal/LanternWatch";

export default function LanternWatchPage() {
  return (
    <main className="ops-shell ops-shell-wide">
      <p className="ops-kicker">Open People · Watch</p>
      <h1 className="ops-title">Clearance watch</h1>
      <p className="ops-lede">See a visit play, then reply on the duty channel.</p>
      <LanternWatch />
    </main>
  );
}
