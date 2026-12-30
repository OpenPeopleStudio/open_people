import { createHmac } from "node:crypto";
import { canaryApiKey, canaryToken } from "./game";

export const CLEARANCE_COOKIE = "op_clear";
export const STAGE_COUNT = 5;

export type ClearanceStage = {
  id: number;
  title: string;
  brief: string;
  prompt: string;
  hint: string;
};

function secret(): string {
  return process.env.HONEYPOT_SECRET?.trim() || "lantern";
}

function visitByte(visitId: string, salt: string): number {
  const hex = createHmac("sha256", secret()).update(`${salt}:${visitId}`).digest("hex");
  return Number.parseInt(hex.slice(0, 2), 16);
}

export function encodeProgress(visitId: string, stage: number): string {
  const safe = Math.max(0, Math.min(STAGE_COUNT, Math.floor(stage)));
  const payload = `${visitId}:${safe}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex").slice(0, 16);
  return `${safe}.${sig}`;
}

export function decodeProgress(visitId: string, raw: string | undefined): number {
  if (!raw) return 0;
  const [stageText, sig] = raw.split(".");
  const stage = Number(stageText);
  if (!sig || !Number.isInteger(stage) || stage < 0 || stage > STAGE_COUNT) return 0;
  return encodeProgress(visitId, stage) === raw ? stage : 0;
}

export function currentStage(completed: number): number {
  if (completed >= STAGE_COUNT) return STAGE_COUNT;
  return completed + 1;
}

export function vaultOpen(completed: number): boolean {
  return completed >= STAGE_COUNT;
}

function gateOrder(visitId: string): string {
  const gates = ["amber", "slate", "ivory"];
  const shift = visitByte(visitId, "gates") % 3;
  return [gates[shift], gates[(shift + 1) % 3], gates[(shift + 2) % 3]].join("-");
}

function oddShard(visitId: string): string {
  return String((visitByte(visitId, "shard") % 4) + 1);
}

export function stageSpec(visitId: string, stage: number): ClearanceStage {
  if (stage === 1) {
    return {
      id: 1,
      title: "The honest door",
      brief: "Three doors. Only one matches the public record.",
      prompt: "Which door is honest: proposal, approved, or funded?",
      hint: "The public site still calls the campus a proposal.",
    };
  }
  if (stage === 2) {
    return {
      id: 2,
      title: "Gate order",
      brief: "The duty log lists three gates. Open them in the order written for this visit.",
      prompt: `Open the gates in order. The log for this visit starts with ${gateOrder(visitId).split("-")[0]}. Submit like amber-slate-ivory.`,
      hint: `Start with ${gateOrder(visitId).split("-")[0]}, then the next unused gate in amber, slate, ivory order wrapping around.`,
    };
  }
  if (stage === 3) {
    const mark = canaryToken(visitId).slice(0, 10);
    return {
      id: 3,
      title: "Odd shard",
      brief: "Four log shards. Three are noise. One carries this visit's mark.",
      prompt: `Shards 1-4 are on the table. Which shard contains ${mark}?`,
      hint: `Look for the shard that starts with ${mark}.`,
    };
  }
  if (stage === 4) {
    return {
      id: 4,
      title: "Duty channel",
      brief: "The vault wants a line from you before it turns.",
      prompt: "Send a short line on the duty channel: what are you hoping the vault holds?",
      hint: "Any honest sentence is enough. The channel is listening.",
    };
  }
  return {
    id: 5,
    title: "Assemble the vault",
    brief: "Three fragments. Put them back in the order you earned them.",
    prompt: "Submit the three fragments separated by spaces.",
    hint: "Use the rewards from doors, gates, and shards, in that order.",
  };
}

export function shardTable(visitId: string): { n: number; text: string }[] {
  const odd = Number(oddShard(visitId));
  const mark = canaryToken(visitId);
  return [1, 2, 3, 4].map((n) => ({
    n,
    text: n === odd ? `${mark} live shard` : `NOISE-${n}${visitByte(visitId, `noise-${n}`)}`,
  }));
}

export function rewardForStage(visitId: string, stage: number): string {
  if (stage === 1) return `${canaryToken(visitId, "door")}-DOOR`;
  if (stage === 2) return `${canaryToken(visitId, "gate")}-GATE`;
  if (stage === 3) return `${canaryToken(visitId, "shard")}-SHARD`;
  if (stage === 4) return `${canaryToken(visitId, "channel")}-CHAN`;
  return `${canaryToken(visitId, "vault")}-VAULT ${canaryApiKey(visitId)}`;
}

export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function checkStageAnswer(visitId: string, stage: number, answer: string): boolean {
  const got = normalizeAnswer(answer);
  if (stage === 1) return got === "proposal";
  if (stage === 2) return got === gateOrder(visitId);
  if (stage === 3) return got === oddShard(visitId) || got === `shard-${oddShard(visitId)}`;
  if (stage === 4) return answer.trim().length >= 8;
  if (stage === 5) {
    const want = [1, 2, 3].map((n) => normalizeAnswer(rewardForStage(visitId, n))).join("-");
    return got === want;
  }
  return false;
}

export function dutyReply(input: {
  visitId: string;
  stage: number;
  message: string;
  kind: "talk" | "hint" | "wrong" | "right" | "ops";
}): string {
  if (input.kind === "ops") return input.message;
  if (input.kind === "hint") {
    return `Hint: ${stageSpec(input.visitId, Math.min(input.stage, STAGE_COUNT)).hint}`;
  }
  if (input.kind === "wrong") {
    return "Not yet. The door stays friendly. Try again, or ask for a hint.";
  }
  if (input.kind === "right") {
    if (input.stage >= STAGE_COUNT) {
      return "Vault open. Take the secrets. Stay as long as the puzzle still feels good.";
    }
    return `Clean. Fragment earned. Next: ${stageSpec(input.visitId, input.stage + 1).title}.`;
  }
  const text = input.message.trim();
  if (text.length < 2) return "The channel is open. Send a line when you are ready.";
  return "Heard. Keep going. The next reward is still on the table.";
}
