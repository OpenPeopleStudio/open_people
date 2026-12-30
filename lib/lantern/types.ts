export const LANTERN_COOKIE = "op_lantern";

export const LANTERN_VERDICTS = [
  "visit",
  "play",
  "scrape",
  "probe",
  "malicious",
] as const;

export type LanternVerdict = (typeof LANTERN_VERDICTS)[number];

export const LANTERN_EVENT_KINDS = [
  "enter",
  "room",
  "door_right",
  "door_wrong",
  "canary",
  "purpose",
  "js",
  "harvest",
  "staff",
  "export",
  "cred",
  "inject",
  "probe",
  "payload",
  "talk",
  "stage",
  "reward",
  "hint",
  "ops",
  "duty",
] as const;

export type LanternEventKind = (typeof LANTERN_EVENT_KINDS)[number];

export type LanternEvent = {
  visitId: string;
  kind: LanternEventKind;
  path: string;
  verdict: LanternVerdict;
  detail?: string;
  userAgent?: string;
  ipHash?: string;
  requestId?: string;
  at: string;
};

export type LanternVisitSummary = {
  visitId: string;
  verdict: LanternVerdict;
  events: number;
  kinds: LanternEventKind[];
  lastPath: string;
  lastAt: string;
  userAgent?: string;
};
