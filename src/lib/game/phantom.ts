import type { MissionId } from "./missions";

export type SuspectId = "felix" | "bruno" | "mimi" | "victor";

export type ClueId =
  | "clue_wharf_receipt"
  | "clue_courier_log"
  | "clue_phantom_script"
  | "clue_server_log";

export interface SuspectProfile {
  id: SuspectId;
  name: string;
  species: string;
  occupation: string;
  portrait: string;
  statement: string;
  alibi: string;
  isCulprit: boolean;
  exonerationReason: string;
}

export interface EvidenceClue {
  id: ClueId;
  unlockedBy: MissionId;
  title: string;
  shortTag: string;
  description: string;
  implicates?: SuspectId;
  exonerates?: SuspectId;
}

export const SUSPECTS: SuspectProfile[] = [
  {
    id: "felix",
    name: "Felix",
    species: "Fox",
    occupation: "Merchant · Velvet Ledger Books",
    portrait: "/art/suspects/felix.jpg",
    statement:
      "My bookstore's QR stand was tampered with — someone skimmed 0.01 ZEC from my own customers!",
    alibi: "Closing Velvet Ledger Books register at 22:00 UTC.",
    isCulprit: false,
    exonerationReason:
      "Clue 3 (Phantom Split-QR Script) shows Felix was the victim of the split-QR skim, not the perpetrator.",
  },
  {
    id: "bruno",
    name: "Bruno",
    species: "Bear",
    occupation: "Accountant · Harbour Vault",
    portrait: "/art/suspects/bruno.jpg",
    statement:
      "I reconcile spreadsheets with read-only viewing keys. I don't write QR scripts or touch node settings.",
    alibi: "Auditing quarterly viewing-key books at Harbour Vault.",
    isCulprit: false,
    exonerationReason:
      "Clue 3 & Clue 4 trace the split-QR generator and 75s restore script to Midnight Node's programmer, not Bruno's accounting office.",
  },
  {
    id: "mimi",
    name: "Mimi",
    species: "Rabbit",
    occupation: "Courier · Zcash City Express",
    portrait: "/art/suspects/mimi.jpg",
    statement:
      "I only deliver parcels across Zcash City — I was crossing East Bridge at 22:30 UTC sharp.",
    alibi: "Signed parcel drop at East Bridge checkpoint at 22:30 UTC.",
    isCulprit: false,
    exonerationReason:
      "Clue 2 (Redacted Courier Log) independently confirms Mimi's East Bridge delivery timestamp at 22:30 UTC.",
  },
  {
    id: "victor",
    name: "Victor",
    species: "Raven",
    occupation: "Programmer · Midnight Node",
    portrait: "/art/suspects/victor.jpg",
    statement:
      "I never touch transparent t-addresses, and I wasn't anywhere near the bookstore or the journalist's wallet.",
    alibi: "Claims he was offline at home all evening.",
    isCulprit: true,
    exonerationReason: "",
  },
];

export const EVIDENCE_CLUES: EvidenceClue[] = [
  {
    id: "clue_wharf_receipt",
    unlockedBy: "exposed_payment",
    title: "Torn Wharf Receipt",
    shortTag: "CASE 01 CLUE",
    description:
      "A transparent t1 payment sent at 22:31 UTC bearing a raven-feather wax seal — directly contradicting Victor's claim that he never uses transparent addresses.",
    implicates: "victor",
  },
  {
    id: "clue_courier_log",
    unlockedBy: "overshared_memo",
    title: "Timestamped Courier Log",
    shortTag: "CASE 02 CLUE",
    description:
      "Confirms Mimi signed a delivery at East Bridge at 22:30 UTC (clearing her alibi) and notes a programmer ordered a replacement QR placard for Velvet Ledger Books.",
    exonerates: "mimi",
  },
  {
    id: "clue_phantom_script",
    unlockedBy: "suspicious_invoice",
    title: "Phantom Split-QR Script",
    shortTag: "CASE 03 CLUE",
    description:
      "The tampered multi-recipient ZIP-321 QR skimming 0.01 ZEC from Felix's bookstore was compiled by a Midnight Node script — clearing both Felix (victim) and Bruno.",
    implicates: "victor",
    exonerates: "felix",
  },
  {
    id: "clue_server_log",
    unlockedBy: "missing_balance",
    title: "Midnight Node Restore Log",
    shortTag: "CASE 04 CLUE",
    description:
      "Logs show Victor fed an outdated 75-second birthday height (3,662,000) to the journalist's wallet right after NU7's 25s upgrade to hide earlier records.",
    implicates: "victor",
  },
];

export const CULPRIT_ID: SuspectId = "victor";
export const VALID_INCRIMINATING_CLUES: ClueId[] = [
  "clue_wharf_receipt",
  "clue_phantom_script",
  "clue_server_log",
];

export interface AccusationEvaluation {
  correct: boolean;
  headline: string;
  explanation: string;
}

/**
 * Deterministic, tested mystery evaluator.
 * Culprit is identified strictly via fictional narrative evidence, alibis, and voluntary disclosures —
 * never by claiming Zcash shielded privacy was broken.
 */
export function evaluateAccusation(
  suspectId: SuspectId,
  selectedClues: ClueId[],
  collectedClues: ClueId[]
): AccusationEvaluation {
  if (selectedClues.length < 2) {
    return {
      correct: false,
      headline: "Not enough supporting evidence selected.",
      explanation:
        "Select at least 2 collected clues from your evidence board to back up your accusation.",
    };
  }

  const allOwned = selectedClues.every((c) => collectedClues.includes(c));
  if (!allOwned) {
    return {
      correct: false,
      headline: "Missing uncollected evidence.",
      explanation:
        "Solve the earlier cases first to collect those clues onto your evidence board.",
    };
  }

  const suspect = SUSPECTS.find((s) => s.id === suspectId);
  if (!suspect) {
    return {
      correct: false,
      headline: "Unknown suspect.",
      explanation: "Choose one of the four suspects on the board.",
    };
  }

  if (!suspect.isCulprit) {
    return {
      correct: false,
      headline: `${suspect.name} is NOT The Phantom.`,
      explanation: suspect.exonerationReason,
    };
  }

  const strongMatches = selectedClues.filter((c) =>
    VALID_INCRIMINATING_CLUES.includes(c)
  );
  if (strongMatches.length < 2) {
    return {
      correct: false,
      headline: "Right suspect, weak evidence!",
      explanation:
        "You spotted Victor, but pick at least 2 clues that directly contradict his alibi (Torn Wharf Receipt, Phantom Split-QR Script, or Midnight Node Restore Log).",
    };
  }

  return {
    correct: true,
    headline: "THE PHANTOM HAS BEEN CAUGHT!",
    explanation:
      "Victor (Raven Programmer at Midnight Node) orchestrated the transparent leak, the split-QR bookstore skim, and the 75-second restore sabotage. Every clue lined up — without ever breaking Zcash's shielded cryptography!",
  };
}

// ==================== WHO CAN SEE WHAT? (PRIVACY VISIBILITY MATRIX) ====================

export type ObserverPerspective =
  | "public_chain"
  | "sender"
  | "recipient_vk"
  | "external_provider";

export type TxPoolFlow = "t_to_t" | "t_to_z" | "z_to_t" | "z_to_z";

export interface VisibilityField {
  label: string;
  visible: boolean;
  value: string;
  reason: string;
}

export interface VisibilityScenario {
  id: TxPoolFlow;
  label: string;
  shortTag: string;
  summary: string;
  perspectives: Record<ObserverPerspective, VisibilityField[]>;
}

export const PERSPECTIVE_META: Record<
  ObserverPerspective,
  { label: string; subtitle: string }
> = {
  public_chain: {
    label: "Public Blockchain",
    subtitle: "Anyone reading the Zcash ledger",
  },
  sender: {
    label: "Sender",
    subtitle: "The wallet that created the tx",
  },
  recipient_vk: {
    label: "Recipient / Viewing Key",
    subtitle: "Recipient or IVK/FVK auditor",
  },
  external_provider: {
    label: "Block Explorer / API",
    subtitle: "Third-party lookup service",
  },
};

export const WHO_CAN_SEE_WHAT_SCENARIOS: VisibilityScenario[] = [
  {
    id: "t_to_t",
    label: "Transparent → Transparent (t → t)",
    shortTag: "PUBLIC",
    summary:
      "Behaves like Bitcoin: sender, recipient, amount, and fee are all public on-chain. Encrypted memos are not supported.",
    perspectives: {
      public_chain: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP", reason: "Public transparent input" },
        { label: "Recipient Address", visible: true, value: "t1Ume4...2t49", reason: "Public transparent output" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Plaintext UTXO value" },
        { label: "Tx ID & Confirmations", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Always public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "Not supported on t-addr", reason: "Transparent pools have no memo field" },
      ],
      sender: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP (Your wallet)", reason: "Created by sender" },
        { label: "Recipient Address", visible: true, value: "t1Ume4...2t49", reason: "Entered by sender" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Entered by sender" },
        { label: "Tx ID & Confirmations", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "Not supported", reason: "No memo field on t-addr" },
      ],
      recipient_vk: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP", reason: "Public transparent input" },
        { label: "Recipient Address", visible: true, value: "t1Ume4...2t49", reason: "Recipient's t-addr" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Plaintext UTXO value" },
        { label: "Tx ID & Confirmations", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "Not supported", reason: "No memo field on t-addr" },
      ],
      external_provider: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP", reason: "Public on-chain + IP metadata if queried" },
        { label: "Recipient Address", visible: true, value: "t1Ume4...2t49", reason: "Public on-chain" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Public on-chain" },
        { label: "Tx ID & Confirmations", visible: true, value: "Confirmed + your lookup IP", reason: "Third-party servers log queries" },
        { label: "Encrypted Memo", visible: false, value: "Not supported", reason: "No memo field" },
      ],
    },
  },
  {
    id: "t_to_z",
    label: "Transparent → Shielded (t → z)",
    shortTag: "SHIELDING",
    summary:
      "The transparent input and value entering the shielded pool are public, but the shielded recipient and memo are encrypted.",
    perspectives: {
      public_chain: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP", reason: "Transparent input is public" },
        { label: "Recipient Address", visible: false, value: "CONCEALED (Shielded)", reason: "Encrypted shielded output" },
        { label: "Value Entering Pool", visible: true, value: "0.85 ZEC (public value balance)", reason: "Pool boundary crossing is visible" },
        { label: "Tx ID & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Always public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "CONCEALED (Ciphertext)", reason: "Encrypted for recipient's viewing key" },
      ],
      sender: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP", reason: "Your transparent input" },
        { label: "Recipient Address", visible: true, value: "u1Shielded...8xQ", reason: "Known locally by sender" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Known by sender" },
        { label: "Tx ID & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: true, value: "INV-2026-4418", reason: "Sender wrote the memo" },
      ],
      recipient_vk: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP (public input)", reason: "Transparent input is public on-chain" },
        { label: "Recipient Address", visible: true, value: "u1Shielded...8xQ (Your wallet)", reason: "Decrypted with IVK/FVK" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Decrypted with IVK/FVK" },
        { label: "Tx ID & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: true, value: "INV-2026-4418", reason: "Readable by recipient & viewing key holders" },
      ],
      external_provider: [
        { label: "Sender Address", visible: true, value: "t1Sender...9kP", reason: "Public transparent input" },
        { label: "Recipient Address", visible: false, value: "CONCEALED", reason: "Provider has no viewing key" },
        { label: "Value Entering Pool", visible: true, value: "0.85 ZEC", reason: "Public pool value balance" },
        { label: "Tx ID & Lookup Metadata", visible: true, value: "Confirmed + requester IP", reason: "Query metadata exposed to provider" },
        { label: "Encrypted Memo", visible: false, value: "CONCEALED", reason: "Encrypted ciphertext only" },
      ],
    },
  },
  {
    id: "z_to_t",
    label: "Shielded → Transparent (z → t)",
    shortTag: "DESHIELDING",
    summary:
      "The shielded sender stays hidden, but the transparent recipient address and exact amount leaving the pool are public.",
    perspectives: {
      public_chain: [
        { label: "Sender Address", visible: false, value: "CONCEALED (Shielded)", reason: "Nullifier hides source note" },
        { label: "Recipient Address", visible: true, value: "t1Store...4mK", reason: "Transparent output is public" },
        { label: "Value Leaving Pool", visible: true, value: "0.85 ZEC", reason: "Transparent output value is public" },
        { label: "Tx ID & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Always public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "Not supported on t-addr", reason: "No memo on transparent output" },
      ],
      sender: [
        { label: "Sender Address", visible: true, value: "u1YourWallet...3pA", reason: "Your shielded note" },
        { label: "Recipient Address", visible: true, value: "t1Store...4mK", reason: "Entered by sender" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Entered by sender" },
        { label: "Tx ID & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "Not supported on t-addr", reason: "Transparent output" },
      ],
      recipient_vk: [
        { label: "Sender Address", visible: false, value: "CONCEALED", reason: "Shielded spend hides sender" },
        { label: "Recipient Address", visible: true, value: "t1Store...4mK", reason: "Recipient's transparent address" },
        { label: "Amount", visible: true, value: "0.85 ZEC", reason: "Public transparent output" },
        { label: "Tx ID & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "Not supported", reason: "Transparent output" },
      ],
      external_provider: [
        { label: "Sender Address", visible: false, value: "CONCEALED", reason: "Shielded input hidden" },
        { label: "Recipient Address", visible: true, value: "t1Store...4mK", reason: "Public on-chain" },
        { label: "Value Leaving Pool", visible: true, value: "0.85 ZEC", reason: "Public on-chain" },
        { label: "Tx ID & Lookup Metadata", visible: true, value: "Confirmed + requester IP", reason: "Query metadata visible to API" },
        { label: "Encrypted Memo", visible: false, value: "Not supported", reason: "Transparent output" },
      ],
    },
  },
  {
    id: "z_to_z",
    label: "Fully Shielded (z → z · Orchard/Sapling)",
    shortTag: "SHIELDED",
    summary:
      "Strongest Zcash privacy: sender, recipient, amount, and 512-byte memo are encrypted on-chain. Only txid, block, and fee are public.",
    perspectives: {
      public_chain: [
        { label: "Sender Address", visible: false, value: "CONCEALED (ZK Proof)", reason: "Protected by zero-knowledge proof" },
        { label: "Recipient Address", visible: false, value: "CONCEALED (ZK Proof)", reason: "Encrypted shielded output" },
        { label: "Amount", visible: false, value: "CONCEALED (Hidden)", reason: "Hidden inside shielded pool" },
        { label: "Tx ID, Block & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Fees & txid remain public on-chain" },
        { label: "Encrypted Memo", visible: false, value: "CONCEALED (512B Ciphertext)", reason: "Only recipient / IVK can decrypt" },
      ],
      sender: [
        { label: "Sender Address", visible: true, value: "u1YourWallet...3pA", reason: "Created by sender" },
        { label: "Recipient Address", visible: true, value: "u1Recipient...7qZ", reason: "Entered by sender" },
        { label: "Amount", visible: true, value: "1.40 ZEC", reason: "Known locally by sender" },
        { label: "Tx ID, Block & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: true, value: "GRANT-2026-07", reason: "Known locally by sender" },
      ],
      recipient_vk: [
        { label: "Sender Address", visible: false, value: "CONCEALED (unless stated in memo)", reason: "Zcash does not reveal sender to recipient" },
        { label: "Recipient Address", visible: true, value: "u1Recipient...7qZ", reason: "Decrypted with IVK/FVK" },
        { label: "Amount", visible: true, value: "1.40 ZEC", reason: "Decrypted with IVK/FVK" },
        { label: "Tx ID, Block & Fee", visible: true, value: "Confirmed · Fee 0.0001 ZEC", reason: "Public on-chain" },
        { label: "Encrypted Memo", visible: true, value: "GRANT-2026-07", reason: "Decrypted by recipient or viewing-key auditor" },
      ],
      external_provider: [
        { label: "Sender Address", visible: false, value: "CONCEALED", reason: "Zero-knowledge proof hides sender" },
        { label: "Recipient Address", visible: false, value: "CONCEALED", reason: "Encrypted output" },
        { label: "Amount", visible: false, value: "CONCEALED", reason: "Hidden inside shielded pool" },
        { label: "Tx ID & Lookup Metadata", visible: true, value: "Confirmed + requester IP", reason: "Querying an external API still reveals interest in a txid" },
        { label: "Encrypted Memo", visible: false, value: "CONCEALED", reason: "Provider has no viewing key" },
      ],
    },
  },
];

// ==================== ACHIEVEMENT BADGES ====================

export type AchievementId =
  | "eagle_eye"
  | "privacy_guardian"
  | "trust_issues"
  | "no_assistance"
  | "master_detective"
  | "flawless";

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "eagle_eye",
    title: "Eagle Eye",
    description: "Collect all 4 hidden Phantom clues across Zcash City.",
  },
  {
    id: "privacy_guardian",
    title: "Privacy Guardian",
    description: "Complete the Memo Redaction case with zero mistakes.",
  },
  {
    id: "trust_issues",
    title: "Trust Issues",
    description: "Catch the split-recipient ZIP-321 invoice skim.",
  },
  {
    id: "no_assistance",
    title: "No Assistance Needed",
    description: "Close all 5 cases without requesting a single hint.",
  },
  {
    id: "master_detective",
    title: "Master Detective",
    description: "Correctly unmask The Phantom using supporting evidence.",
  },
  {
    id: "flawless",
    title: "Flawless Investigation",
    description: "Solve every case on the first attempt.",
  },
];
