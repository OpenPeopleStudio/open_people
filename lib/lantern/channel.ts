import type { LanternEvent } from "./types";

export type ChannelFrom = "visitor" | "duty" | "ops";

export type ChannelLine = {
  visitId: string;
  from: ChannelFrom;
  text: string;
  at: string;
};

const LIMIT = 80;

declare global {
  var __lanternChannel: ChannelLine[] | undefined;
}

function lines(): ChannelLine[] {
  globalThis.__lanternChannel ??= [];
  return globalThis.__lanternChannel;
}

export function rememberChannelLine(line: ChannelLine): void {
  const list = lines();
  list.push(line);
  if (list.length > 400) list.splice(0, list.length - 400);
}

export function channelForVisit(visitId: string): ChannelLine[] {
  return lines()
    .filter((line) => line.visitId === visitId)
    .slice(-LIMIT);
}

export function channelFromEvents(events: LanternEvent[], visitId: string): ChannelLine[] {
  return events
    .filter(
      (event) =>
        event.visitId === visitId &&
        (event.kind === "talk" || event.kind === "ops" || event.kind === "hint" || event.kind === "duty"),
    )
    .map((event): ChannelLine => ({
      visitId,
      from: event.kind === "ops" ? "ops" : event.kind === "talk" ? "visitor" : "duty",
      text: event.detail ?? "",
      at: event.at,
    }))
    .filter((line) => line.text.length > 0);
}

export function mergeChannel(visitId: string, events: LanternEvent[]): ChannelLine[] {
  const seen = new Set<string>();
  const merged = [...channelFromEvents(events, visitId), ...channelForVisit(visitId)];
  return merged
    .filter((line) => {
      const key = `${line.at}:${line.from}:${line.text}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(-LIMIT);
}
