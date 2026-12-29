import { createLogger } from "@/lib/observability/logger";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import type { LanternEvent, LanternEventKind, LanternVerdict } from "./types";

const log = createLogger({ event: "lantern" });

type ThenableWrite = PromiseLike<{ error: { message: string } | null }>;
type ThenableRead = PromiseLike<{
  data: Record<string, unknown>[] | null;
  error: { message: string } | null;
}>;

export type LanternDb = {
  from: (table: string) => {
    insert: (row: Record<string, unknown>) => ThenableWrite;
    select: (columns: string) => {
      order: (column: string, opts: { ascending: boolean }) => {
        limit: (count: number) => ThenableRead;
      };
    };
  };
};

function storeConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

function getDb(): LanternDb | null {
  if (!storeConfigured()) return null;
  try {
    return createSupabaseAdmin() as unknown as LanternDb;
  } catch (error) {
    log.warn({ err: error }, "lantern.store_unavailable");
    return null;
  }
}

function resolveDb(db?: LanternDb | null): LanternDb | null {
  if (db === undefined) return getDb();
  return db;
}

export async function insertLanternEvent(
  event: LanternEvent,
  db?: LanternDb | null,
): Promise<boolean> {
  const client = resolveDb(db);
  if (!client) return false;

  const row: Record<string, unknown> = {
    visit_id: event.visitId,
    kind: event.kind,
    path: event.path,
    verdict: event.verdict,
    created_at: event.at,
  };
  if (event.detail) row.detail = event.detail;
  if (event.userAgent) row.user_agent = event.userAgent.slice(0, 240);
  if (event.ipHash) row.ip_hash = event.ipHash;
  if (event.requestId) row.request_id = event.requestId;

  try {
    const { error } = await client.from("lantern_events").insert(row);
    if (error) {
      log.warn({ err: error.message }, "lantern.store_write_failed");
      return false;
    }
    return true;
  } catch (error) {
    log.warn({ err: error }, "lantern.store_write_failed");
    return false;
  }
}

function asKind(value: unknown): LanternEventKind | null {
  return typeof value === "string" ? (value as LanternEventKind) : null;
}

function asVerdict(value: unknown): LanternVerdict | null {
  return typeof value === "string" ? (value as LanternVerdict) : null;
}

export async function listLanternEvents(
  limit = 200,
  db?: LanternDb | null,
): Promise<LanternEvent[] | null> {
  const client = resolveDb(db);
  if (!client) return null;

  try {
    const { data, error } = await client
      .from("lantern_events")
      .select("visit_id, kind, path, verdict, detail, user_agent, ip_hash, request_id, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      log.warn({ err: error.message }, "lantern.store_read_failed");
      return null;
    }
    return (data ?? []).flatMap((row) => {
      const kind = asKind(row.kind);
      const verdict = asVerdict(row.verdict);
      if (!kind || !verdict || typeof row.visit_id !== "string" || typeof row.path !== "string") {
        return [];
      }
      const event: LanternEvent = {
        visitId: row.visit_id,
        kind,
        path: row.path,
        verdict,
        at: typeof row.created_at === "string" ? row.created_at : new Date().toISOString(),
      };
      if (typeof row.detail === "string") event.detail = row.detail;
      if (typeof row.user_agent === "string") event.userAgent = row.user_agent;
      if (typeof row.ip_hash === "string") event.ipHash = row.ip_hash;
      if (typeof row.request_id === "string") event.requestId = row.request_id;
      return [event];
    });
  } catch (error) {
    log.warn({ err: error }, "lantern.store_read_failed");
    return null;
  }
}
