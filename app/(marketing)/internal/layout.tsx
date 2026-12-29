import type { Metadata } from "next";
import "./ops.css";

export const metadata: Metadata = {
  title: "Staff sign-in",
  description: "Staff sign-in for Open People internal systems.",
  robots: { index: false, follow: false },
};

export default function InternalLayout({ children }: { children: React.ReactNode }) {
  return <div className="ops-root">{children}</div>;
}
