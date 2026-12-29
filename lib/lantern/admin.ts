import { timingSafeEqual } from "node:crypto";

export function lanternAdminToken(): string {
  return process.env.HONEYPOT_ADMIN_TOKEN?.trim() || process.env.ASK_ADMIN_TOKEN?.trim() || "";
}

export function lanternAdminConfigured(): boolean {
  return lanternAdminToken().length > 0;
}

function bearerToken(req: Request): string {
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)/i.exec(header);
  return match?.[1] ?? "";
}

export function authorizeLanternAdmin(req: Request): boolean {
  const expected = lanternAdminToken();
  if (!expected) return false;
  const got = bearerToken(req);
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
