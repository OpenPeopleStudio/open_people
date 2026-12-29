import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { clipDetail, verdictForEvent } from "./classify";
import { logLanternEvent } from "./log";
import { insertLanternEvent } from "./store";
import { LANTERN_COOKIE, type LanternEvent, type LanternEventKind } from "./types";

export function hashIp(ip: string | null | undefined): string | undefined {
  if (!ip?.trim()) return undefined;
  const salt = process.env.HONEYPOT_SECRET?.trim() || "lantern";
  return createHash("sha256").update(`${salt}:${ip.trim()}`).digest("hex").slice(0, 16);
}

export function newVisitId(): string {
  return crypto.randomUUID();
}

export async function currentVisitId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(LANTERN_COOKIE)?.value?.trim();
  if (existing && /^[0-9a-f-]{36}$/i.test(existing)) return existing;
  return newVisitId();
}

export async function recordLanternEvent(input: {
  kind: LanternEventKind;
  path: string;
  detail?: string;
  visitId?: string;
  request?: Request;
}): Promise<LanternEvent> {
  const headerStore = input.request ? null : await headers();
  const visitId = input.visitId ?? (await currentVisitId());
  const userAgent =
    input.request?.headers.get("user-agent") ?? headerStore?.get("user-agent") ?? undefined;
  const ipHeader =
    input.request?.headers.get("x-forwarded-for") ??
    input.request?.headers.get("x-real-ip") ??
    headerStore?.get("x-forwarded-for") ??
    headerStore?.get("x-real-ip");
  const requestId =
    input.request?.headers.get("x-vercel-id") ??
    input.request?.headers.get("x-request-id") ??
    headerStore?.get("x-vercel-id") ??
    undefined;

  const event: LanternEvent = {
    visitId,
    kind: input.kind,
    path: input.path,
    verdict: verdictForEvent(input.kind),
    at: new Date().toISOString(),
  };
  if (input.detail) event.detail = clipDetail(input.detail);
  if (userAgent) event.userAgent = userAgent.slice(0, 240);
  const ipHash = hashIp(ipHeader?.split(",")[0]);
  if (ipHash) event.ipHash = ipHash;
  if (requestId) event.requestId = requestId;

  logLanternEvent(event);
  const persist = insertLanternEvent(event);
  try {
    after(() => persist);
  } catch {
    void persist;
  }
  return event;
}
