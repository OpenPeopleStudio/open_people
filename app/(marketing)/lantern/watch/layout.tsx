import type { Metadata } from "next";
import "../../internal/ops.css";

export const metadata: Metadata = {
  title: "Clearance watch",
  robots: { index: false, follow: false },
};

export default function LanternWatchLayout({ children }: { children: React.ReactNode }) {
  return <div className="ops-root">{children}</div>;
}
