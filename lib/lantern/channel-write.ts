import { rememberChannelLine, type ChannelFrom } from "./channel";
import { clipDetail } from "./classify";
import { recordLanternEvent } from "./visit";
import type { LanternEventKind } from "./types";

export async function writeChannelLine(input: {
  visitId: string;
  from: ChannelFrom;
  text: string;
  kind: LanternEventKind;
  path: string;
  request?: Request;
}): Promise<void> {
  const text = clipDetail(input.text);
  if (!text) return;
  rememberChannelLine({
    visitId: input.visitId,
    from: input.from,
    text,
    at: new Date().toISOString(),
  });
  await recordLanternEvent({
    kind: input.kind,
    path: input.path,
    visitId: input.visitId,
    detail: text,
    ...(input.request ? { request: input.request } : {}),
  });
}
