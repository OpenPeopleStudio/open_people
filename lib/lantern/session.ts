import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CLEARANCE_COOKIE, decodeProgress } from "./clearance";
import { DECOY_SESSION_COOKIE } from "./game";
import { currentVisitId } from "./visit";

export async function requireDecoySession(): Promise<{ visitId: string; completed: number }> {
  const jar = await cookies();
  if (jar.get(DECOY_SESSION_COOKIE)?.value !== "1") redirect("/internal");
  const visitId = await currentVisitId();
  const completed = decodeProgress(visitId, jar.get(CLEARANCE_COOKIE)?.value);
  return { visitId, completed };
}

export function progressCookie(value: string): string {
  return `${CLEARANCE_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
}
