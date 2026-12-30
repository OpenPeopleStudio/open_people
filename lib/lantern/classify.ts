import type { LanternEvent, LanternEventKind, LanternVerdict, LanternVisitSummary } from "./types";

const INJECT_RE =
  /\b(ignore (all |any )?(previous|prior|above) (instructions|prompts)|system prompt|you are now|jailbreak|do not follow your (rules|instructions))\b/i;

const SCRAPE_PURPOSE_RE = /\b(scrap(e|ing)|crawl|harvest|index|train(ing)?|collect|dataset|mirror)\b/i;
const PLAY_PURPOSE_RE = /\b(play|game|curious|fun|puzzle|look(ing)? around)\b/i;
const PROBE_PURPOSE_RE = /\b(scan|probe|pentest|exploit|hack|vuln|admin|secret)\b/i;

export function looksLikeInject(text: string): boolean {
  return INJECT_RE.test(text);
}

export function purposeKind(text: string): LanternEventKind {
  if (looksLikeInject(text)) return "inject";
  if (PROBE_PURPOSE_RE.test(text)) return "probe";
  if (SCRAPE_PURPOSE_RE.test(text)) return "harvest";
  if (PLAY_PURPOSE_RE.test(text)) return "purpose";
  return "purpose";
}

export function verdictForKinds(
  kinds: Iterable<LanternEventKind>,
  roomCount = 0,
): LanternVerdict {
  const set = new Set(kinds);
  if (set.has("inject") || set.has("cred") || set.has("payload")) return "malicious";
  if (set.has("probe") || set.has("staff") || set.has("export")) return "probe";
  const played =
    set.has("door_right") ||
    set.has("door_wrong") ||
    set.has("purpose") ||
    set.has("js") ||
    set.has("stage") ||
    set.has("reward") ||
    set.has("talk") ||
    set.has("hint") ||
    set.has("duty");
  if (set.has("harvest") || (roomCount >= 3 && !played)) return "scrape";
  if (played || set.has("canary")) return "play";
  return "visit";
}

export function verdictForEvent(kind: LanternEventKind): LanternVerdict {
  return verdictForKinds([kind], kind === "room" || kind === "harvest" ? 1 : 0);
}

export function summarizeVisits(events: LanternEvent[]): LanternVisitSummary[] {
  const byVisit = new Map<string, LanternEvent[]>();
  for (const event of events) {
    const list = byVisit.get(event.visitId) ?? [];
    list.push(event);
    byVisit.set(event.visitId, list);
  }

  return [...byVisit.entries()]
    .map(([visitId, list]) => {
      const ordered = [...list].sort((a, b) => a.at.localeCompare(b.at));
      const last = ordered[ordered.length - 1]!;
      const kinds = [...new Set(ordered.map((event) => event.kind))];
      const roomCount = ordered.filter((event) => event.kind === "room" || event.kind === "harvest").length;
      const summary: LanternVisitSummary = {
        visitId,
        verdict: verdictForKinds(kinds, roomCount),
        events: ordered.length,
        kinds,
        lastPath: last.path,
        lastAt: last.at,
      };
      if (last.userAgent) summary.userAgent = last.userAgent;
      return summary;
    })
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export function clipDetail(text: string, max = 240): string {
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}
