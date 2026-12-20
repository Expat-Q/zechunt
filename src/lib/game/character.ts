import type { MissionId } from "./missions";

export type AgentZState =
  | "greet"
  | "think"
  | "inspect"
  | "discover"
  | "retry"
  | "celebrate";

export interface CharacterReaction {
  state: AgentZState;
  badgeText: string;
  line: string;
}

export const AGENT_Z_ASSETS: Record<AgentZState, string> = {
  greet: "/art/agent-z/greet.png",
  think: "/art/agent-z/think.png",
  inspect: "/art/agent-z/inspect.png",
  discover: "/art/agent-z/discover.png",
  retry: "/art/agent-z/retry.png",
  celebrate: "/art/agent-z/celebrate.png",
};

export const DETECTIVE_PROFILE = {
  name: "Agent Z",
  species: "Raccoon Detective",
  title: "Lead Zcash Privacy Detective",
  agency: "The Shielded Bureau · Zcash City",
  tagline: "Five cases. Four suspects. One Phantom.",
  welcomeLine:
    "You're just in time, partner. We've got trouble in Zcash City — five privacy incidents, four suspects, and one Phantom.",
};

export const MISSION_INTROS: Record<MissionId, CharacterReaction> = {
  exposed_payment: {
    state: "inspect",
    badgeText: "CASE 01 · VISIBILITY",
    line: "Something about these receipts feels off. Test the Who-Can-See-What lens and decode each address to find the leak.",
  },
  overshared_memo: {
    state: "inspect",
    badgeText: "CASE 02 · REDACTION",
    line: "The payment is shielded, yet the memo reads like an ID card. Grab the redaction pen and scrub the PII.",
  },
  suspicious_invoice: {
    state: "inspect",
    badgeText: "CASE 03 · FORGED QR",
    line: "Both totals say 0.05 ZEC — wait... that wasn't on Felix's original invoice. Parse the ZIP-321 URI!",
  },
  missing_balance: {
    state: "inspect",
    badgeText: "CASE 04 · GHOST WALLET",
    line: "A journalist restored their wallet and hit 0 ZEC. NU7 tripled Zcash's block speed to 25 seconds — slide the scanner back!",
  },
  private_payment: {
    state: "think",
    badgeText: "CASE 05 · THE PHANTOM",
    line: "All clues are on the board, partner. Review the four suspects, pick The Phantom, and back it up with hard evidence.",
  },
};

export const MISSION_DISCOVERY_LINES: Record<MissionId, string> = {
  exposed_payment:
    "Interesting... What did the sender actually reveal to the public blockchain?",
  overshared_memo:
    "Clean swipe! Watch the UTF-8 byte counter and ZIP-321 base64url memo shrink live.",
  suspicious_invoice:
    "Wait... that wasn't on the original invoice! Look at Recipient #1 skimming 0.01 ZEC!",
  missing_balance:
    "Getting warmer! Check whether your rescan height sits safely before Nov 20, 2026.",
  private_payment:
    "Cross-check every suspect's alibi against the clues you collected on the board.",
};

export const MISSION_SUCCESS_LINES: Record<MissionId, string> = {
  exposed_payment:
    "Remind me never to hide anything from you! Clue 1 pinned to the board — a raven-feather wax seal on a transparent receipt.",
  overshared_memo:
    "Good catch, partner! Clue 2 pinned — Mimi's East Bridge delivery log clears her alibi.",
  suspicious_invoice:
    "Busted! Clue 3 pinned — that split-QR script came straight from Midnight Node, clearing Felix and Bruno.",
  missing_balance:
    "Balance recovered! Clue 4 pinned — Midnight Node's logs catch Victor feeding a stale 75s restore height.",
  private_payment:
    "Case closed. Drinks are on me. Shielded, obviously.",
};

export function getRetryLine(wrongAttempts: number, detail: string): string {
  if (wrongAttempts >= 2) {
    return `At this rate, The Phantom might offer us a job. ${detail}`;
  }
  return `Close, partner. Let's give that another look — ${detail}`;
}

export const STATE_STYLES: Record<
  AgentZState,
  { border: string; tagBg: string; tagText: string; defaultTag: string }
> = {
  greet: {
    border: "border-[#F4C44E]/45",
    tagBg: "bg-amber-500/20",
    tagText: "text-amber-300",
    defaultTag: "ON DUTY",
  },
  think: {
    border: "border-amber-400/50",
    tagBg: "bg-amber-950/90",
    tagText: "text-amber-300",
    defaultTag: "THINKING",
  },
  inspect: {
    border: "border-teal-400/50",
    tagBg: "bg-teal-950/90",
    tagText: "text-teal-300",
    defaultTag: "INSPECTING",
  },
  discover: {
    border: "border-cyan-400/60",
    tagBg: "bg-cyan-950/90",
    tagText: "text-cyan-200",
    defaultTag: "CLUE FOUND!",
  },
  retry: {
    border: "border-red-400/55",
    tagBg: "bg-red-950/90",
    tagText: "text-red-200",
    defaultTag: "ALMOST THERE",
  },
  celebrate: {
    border: "border-emerald-400/60",
    tagBg: "bg-emerald-950/90",
    tagText: "text-emerald-200",
    defaultTag: "CASE CLOSED!",
  },
};
