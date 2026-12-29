import { DESK_VERIFIED, type DeskSourceId } from "./sources";
import type { DeskStatus, DeskVoice } from "./types";

/**
 * The Gate Clock. Dates are public. `kind` says how hard the date is:
 *  fixed       — happened, or fixed by statute / writ
 *  target      — a stated goal in the DCIA text
 *  preliminary — an Annex B schedule year, subject to studies
 * Nothing here is a forecast by Open People.
 */
export type GateKind = "fixed" | "target" | "preliminary";

export type Gate = {
  id: string;
  /** ISO date (local, Newfoundland) */
  date: string;
  label: string;
  short: string;
  status: DeskStatus;
  kind: GateKind;
  body: DeskVoice;
  trackerId?: string;
  sources: DeskSourceId[];
  /** Drawn beyond the rail's scale, with a break mark. */
  offscale?: boolean;
};

export const GATES_VERIFIED = DESK_VERIFIED;

export const GATES: Gate[] = [
  {
    id: "dcia",
    date: "2026-08-17",
    label: "Framework signed",
    short: "17 Aug",
    status: "framework",
    kind: "fixed",
    body: {
      plain: "The cooperation paper was signed. It is not the contracts that lock the power.",
      technical:
        "DCIA dated as of 17 August 2026: NLH, HQ, CF(L)Co. Schedule B Material Terms are the drafting basis for Definitive Agreements.",
    },
    trackerId: "dcia",
    sources: ["dciaHq", "govNlDcia"],
  },
  {
    id: "house",
    date: "2026-09-17",
    label: "House endorsed 21–18",
    short: "17 Sep",
    status: "endorsed",
    kind: "fixed",
    body: {
      plain: "A political yes with no referendum. It does not write power-purchase contracts.",
      technical:
        "House of Assembly endorsement of the DCIA framework, 21–18, 17 September 2026. Not execution of PPAs.",
    },
    trackerId: "house",
    sources: ["vocmVote", "ntvVote"],
  },
  {
    id: "qc",
    date: "2026-10-05",
    label: "PQ minority elected",
    short: "5 Oct",
    status: "open",
    kind: "fixed",
    body: {
      plain: "Québec elected a Parti Québécois minority. Churchill Falls came up in the transition meeting. No decision.",
      technical:
        "Québec general election, 5 October 2026: PQ minority (59 of 127, CBC). St-Pierre Plamondon met Fréchette 13 Oct; Churchill Falls raised; no decision (Canadian Press / L’actualité). Cabinet sworn in 21 Oct (23 ministers, CBC). National Assembly 17 Nov.",
    },
    trackerId: "qc-gate",
    sources: ["qcElectionResult", "lactualiteTransition", "cbcQcCabinet", "assnatReturn"],
  },
  {
    id: "qc-cabinet",
    date: "2026-10-21",
    label: "Québec cabinet sworn in",
    short: "21 Oct",
    status: "open",
    kind: "fixed",
    body: {
      plain: "Paul St-Pierre Plamondon and a 23-minister cabinet were sworn in. On 8 December he met Premier Wakeham in Toronto. Québec is auditing the deal. It has not named the clauses it disputes.",
      technical:
        "CBC, 21 Oct 2026: Paul St-Pierre Plamondon was sworn in as premier with a cabinet of 23 ministers. Canadian Press via L’actualité, 13 Oct 2026: no public decision on Churchill Falls at the transition meeting. CBC, 17 Nov 2026 (REPORTED): Québec has not clarified what it would like changed. Journal de Québec, 8 Dec 2026 (REPORTED): the two premiers met in Toronto; a Finance Ministry audit is under way. Whether a due-diligence review changes the Material Terms: UNKNOWN.",
    },
    trackerId: "qc-gate",
    sources: [
      "cbcQcCabinet",
      "lactualiteTransition",
      "cbcPatient17Nov",
      "radioCanadaNoRequest17Nov",
      "saltwireSetInStone17Nov",
      "jdqPspp8Dec",
      "vocmQcMeet9Dec",
    ],
  },
  {
    id: "qc-assembly",
    date: "2026-11-17",
    label: "National Assembly returned",
    short: "17 Nov",
    status: "open",
    kind: "fixed",
    body: {
      plain: "Québec’s National Assembly came back on 17 November. Days before, Québec’s energy minister said the deal is not set in stone (reported). The two premiers met in Toronto on 8 December. Whether Churchill Falls was debated in the Assembly is unknown.",
      technical:
        "National Assembly of Québec: summoned to meet Tuesday 17 November 2026 at 2 p.m., first sitting of the 44th Legislature. Whether Churchill Falls was debated or voted there: UNKNOWN. CBC and VOCM, 16 Nov 2026: Energy Minister Stéphane Paquet said on 13 November the deal is not set in stone (REPORTED). La Presse, 15–16 Nov 2026 (REPORTED): Carney and St-Pierre Plamondon discussed Churchill Falls in Phnom Penh. Journal de Québec, 8 Dec 2026 (REPORTED): Wakeham and St-Pierre Plamondon met in Toronto.",
    },
    trackerId: "qc-gate",
    sources: [
      "assnatReturn",
      "lactualiteTransition",
      "cbcPaquet16Nov",
      "vocmRenegotiate16Nov",
      "laPresseCarneyPspp15Nov",
      "jdqPspp8Dec",
    ],
  },
  {
    id: "binding",
    date: "2026-12-31",
    label: "Binding target",
    short: "31 Dec",
    status: "open",
    kind: "target",
    body: {
      plain: "The DCIA still names 31 December as the goal. On 18 November the energy minister said it has not been extended. On 17 December the Premier’s working aim was the end of March, with a House vote before signing. Nothing is signed.",
      technical:
        "DCIA Art. 2.1: goal of entering into Definitive Agreements by 31 December 2026, and in any event by the end of the Term. Hansard, 18 Nov 2026 (CONFIRMED, partially edited): Parrott said “We never extended the date.” Government of NL, 17 Dec 2026 (CONFIRMED): House vote before signing. VOCM, 17 Dec 2026 (REPORTED): working aim is end of March. That is not a written extension.",
    },
    trackerId: "binding-window",
    sources: ["dciaHq", "hansard18Nov", "govNlHouseVote17Dec", "vocmHouseVote17Dec"],
  },
  {
    id: "term",
    date: "2027-03-31",
    label: "Framework term ends",
    short: "31 Mar",
    status: "open",
    kind: "target",
    body: {
      plain: "The framework clock runs out unless the parties extend it in writing. Until then Hydro-Québec holds Gull Island exclusively. On 18 November the energy minister said 31 March is still the fallback. On 17 December the Premier named that window as the working aim.",
      technical:
        "DCIA §6.3(a): Term ends on the earliest of execution of Definitive Agreements, mutual termination, or 31 March 2027 unless mutually extended in writing. §6.3(b): HQ Gull Island exclusivity during the Term. Hansard, 18 Nov 2026 (CONFIRMED, partially edited): Parrott said the goal is 31 December, “in lieu of December 31 we would like to have them in place not later than March 31,” and “We never extended the date.”",
    },
    trackerId: "binding-window",
    sources: ["dciaHq", "hansard18Nov"],
  },
  {
    id: "gull",
    date: "2036-01-01",
    label: "First Gull Island power (preliminary)",
    short: "2036",
    status: "framework",
    kind: "preliminary",
    body: {
      plain: "New megawatts are a decade out. The contracts that decide who gets them are months out.",
      technical:
        "Annex B (2,700 MW case): first Gull Island volumes 2036 (1,350 MW), full plant from 2037. Preliminary; subject to studies. Not a COD.",
    },
    trackerId: "gull-island",
    sources: ["dciaHq", "canadaDcia"],
    offscale: true,
  },
];

const MS_PER_DAY = 86_400_000;

function parseLocalISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whole days from `today` to the gate. Negative when the gate has passed. */
export function daysUntil(iso: string, today: Date): number {
  const target = parseLocalISO(iso).getTime();
  const now = startOfDay(today).getTime();
  return Math.round((target - now) / MS_PER_DAY);
}

export type GateState = "past" | "today" | "next" | "future";

/** State of each gate relative to today; the first future gate is `next`. */
export function gateStates(gates: readonly Gate[], today: Date): Record<string, GateState> {
  const out: Record<string, GateState> = {};
  let nextFound = false;
  for (const gate of gates) {
    const d = daysUntil(gate.date, today);
    if (d < 0) out[gate.id] = "past";
    else if (d === 0) {
      out[gate.id] = "today";
      nextFound = true;
    } else if (!nextFound) {
      out[gate.id] = "next";
      nextFound = true;
    } else out[gate.id] = "future";
  }
  return out;
}

/** Position of a date on the on-scale rail, 0..1. Off-scale gates return 1. */
export function railPosition(iso: string, gates: readonly Gate[]): number {
  const onScale = gates.filter((g) => !g.offscale);
  const first = parseLocalISO(onScale[0]!.date).getTime();
  const last = parseLocalISO(onScale[onScale.length - 1]!.date).getTime();
  const t = parseLocalISO(iso).getTime();
  if (t <= first) return 0;
  if (t >= last) return 1;
  return (t - first) / (last - first);
}

export function formatDays(days: number): string {
  if (days === 0) return "today";
  const abs = Math.abs(days);
  return days > 0 ? `${abs}` : `${abs}`;
}
