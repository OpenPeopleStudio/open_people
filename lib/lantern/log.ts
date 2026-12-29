import { appendFileSync } from "node:fs";
import { createLogger } from "@/lib/observability/logger";
import type { LanternEvent } from "./types";

const log = createLogger({ event: "lantern" });

const RING_LIMIT = 200;

declare global {
  var __lanternRing: LanternEvent[] | undefined;
}

function ring(): LanternEvent[] {
  globalThis.__lanternRing ??= [];
  return globalThis.__lanternRing;
}

export function rememberLanternEvent(event: LanternEvent): void {
  const list = ring();
  list.push(event);
  if (list.length > RING_LIMIT) list.splice(0, list.length - RING_LIMIT);
}

export function recentLanternEvents(): LanternEvent[] {
  return [...ring()];
}

export function logLanternEvent(event: LanternEvent): void {
  rememberLanternEvent(event);
  log.info(
    {
      visitId: event.visitId,
      kind: event.kind,
      path: event.path,
      verdict: event.verdict,
      detail: event.detail,
      requestId: event.requestId,
    },
    "lantern.event",
  );

  const path = process.env.HONEYPOT_LOG_PATH?.trim();
  if (!path) return;
  try {
    appendFileSync(path, `${JSON.stringify(event)}\n`, "utf8");
  } catch (error) {
    log.warn({ err: error }, "lantern.log_path_write_failed");
  }
}
