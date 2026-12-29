export const LANTERN_ROOMS = [
  "proposal",
  "approved",
  "funded",
  "canary",
  "ask",
  "staff",
  "stacks",
] as const;

export type LanternRoom = (typeof LANTERN_ROOMS)[number];

export const STACK_LIMIT = 8;
export const DECOY_SESSION_COOKIE = "op_ops";
export const DECOY_PATH = "/internal";

export function isLanternRoom(value: string): value is LanternRoom {
  return (LANTERN_ROOMS as readonly string[]).includes(value);
}

export function doorResult(room: string): "right" | "wrong" | null {
  if (room === "proposal") return "right";
  if (room === "approved" || room === "funded") return "wrong";
  return null;
}

export function canaryToken(visitId: string, salt = "lantern"): string {
  const raw = `${salt}:${visitId}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  return `LANTERN-${hex.toUpperCase()}`;
}

export function canaryApiKey(visitId: string): string {
  return `opk_canary_${canaryToken(visitId).slice("LANTERN-".length).toLowerCase()}${canaryToken(visitId, "key").slice("LANTERN-".length).toLowerCase()}`;
}

export function stackToken(visitId: string, n: number): string {
  return `${canaryToken(visitId, `stack-${n}`)}-S${n}`;
}

export function nextStack(n: number): number {
  if (!Number.isFinite(n) || n < 1) return 1;
  if (n >= STACK_LIMIT) return 1;
  return n + 1;
}

export function parseStack(value: string): number | null {
  if (!/^[1-8]$/.test(value)) return null;
  return Number(value);
}

export const EXPORT_CANARY = {
  env: "production-admin",
  region: "yyt",
  note: "operator dump",
} as const;
