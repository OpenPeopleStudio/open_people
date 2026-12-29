import { redirect } from "next/navigation";

export default function LanternStackRedirectPage() {
  redirect("/internal");
}
