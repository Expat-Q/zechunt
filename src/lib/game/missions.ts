import {
  encodeZip321Memo,
  makeDemoSaplingAddress,
  makeDemoTransparentAddress,
  makeDemoUnifiedAddress,
} from "@/lib/zcash/protocol";

export type MissionId =
  | "exposed_payment"
  | "overshared_memo"
  | "suspicious_invoice"
  | "missing_balance"
  | "private_payment";

export interface MissionMeta {
  id: MissionId;
  code: string;
  title: string;
  subtitle: string;
  briefing: string;
  objective: string;
  hint: string;
  realWorldLesson: string;
  zcashMechanism: string;
  maxPoints: number;
}

export const DEMO_ADDRESSES = {
  exposedTransparent: makeDemoTransparentAddress(11),
  merchantUnified: makeDemoUnifiedAddress(22, "mainnet"),
  merchantTestnetUnified: makeDemoUnifiedAddress(29, "testnet"),
  attackerTransparent: makeDemoTransparentAddress(77),
  colleagueSapling: makeDemoSaplingAddress(44),
  journalistUnified: makeDemoUnifiedAddress(55, "mainnet"),
};

export interface MemoToken {
  id: string;
  text: string;
  isSensitivePii: boolean;
  isRequiredReference: boolean;
  reason: string;
}

export const MISSION2_MEMO_TOKENS: MemoToken[] = [
  {
    id: "order",
    text: "INV-2026-4418",
    isSensitivePii: false,
    isRequiredReference: true,
    reason: "Required invoice reference so the merchant can reconcile payment.",
  },
  {
    id: "name",
    text: "Full Name: Amina Okafor",
    isSensitivePii: true,
    isRequiredReference: false,
    reason: "Unnecessary personal identity exposed to anyone with the recipient's viewing key.",
  },
  {
    id: "passport",
    text: "Passport #A09482711",
    isSensitivePii: true,
    isRequiredReference: false,
    reason: "High-risk government ID that should never be stored permanently in a memo.",
  },
  {
    id: "address",
    text: "Home: 14 Victoria Island Rd, Lagos",
    isSensitivePii: true,
    isRequiredReference: false,
    reason: "Physical home address is unnecessary for a digital invoice.",
  },
  {
    id: "tier",
    text: "Plan: Pro-Annual",
    isSensitivePii: false,
    isRequiredReference: true,
    reason: "Minimal non-personal order metadata.",
  },
];

const expectedMemo = encodeZip321Memo("ORDER-904").base64url;
export const MISSION3_TAMPERED_URI = `zcash:${DEMO_ADDRESSES.merchantUnified}?amount=0.04&memo=${expectedMemo}&address.1=${DEMO_ADDRESSES.attackerTransparent}&amount.1=0.01&label=Velvet%20Ledger%20Books`;

export const MISSIONS: MissionMeta[] = [
  {
    id: "exposed_payment",
    code: "CASE 01",
    title: "The Exposed Payment",
    subtitle: "Who Can See What? & Address Forensics",
    briefing:
      "Three payments left Zcash City last night — one leaked onto a public block explorer with a mysterious wax seal. Use the Who-Can-See-What lens and live address decoder to expose the leak.",
    objective:
      "Inspect the visibility lens, flag the leaked transparent receipt, and mark what became public on-chain.",
    hint: "Switch the visibility lens to Public Blockchain on t→t vs z→z. Transparent t1 addresses expose Recipient Address and Exact ZEC Amount publicly.",
    realWorldLesson:
      "Zcash privacy depends on using shielded addresses (u1/zs1). Transparent t1 payments broadcast addresses and amounts publicly.",
    zcashMechanism: "Who-Can-See-What Lens + Base58Check / Bech32m Decoder",
    maxPoints: 100,
  },
  {
    id: "overshared_memo",
    code: "CASE 02",
    title: "The Overshared Secret",
    subtitle: "Shielded Memo Redaction Pen",
    briefing:
      "A courier intercepted a draft shielded memo packed with sensitive personal data. Use the redaction pen to scrub unnecessary PII while preserving the invoice reference.",
    objective:
      "Redact all 3 sensitive PII tokens, keep the 2 required order references, and identify who can decrypt shielded memos.",
    hint: "Keep INV-2026-4418 and Plan: Pro-Annual. Shielded memos are hidden from the public chain, but readable by the recipient and any IVK/FVK holder.",
    realWorldLesson:
      "Shielding hides memos from public observers, NOT from the recipient or viewing-key auditors. Keep memos minimal and under 512 UTF-8 bytes.",
    zcashMechanism: "512-byte UTF-8 Counter + ZIP-321 Unpadded Base64url",
    maxPoints: 100,
  },
  {
    id: "suspicious_invoice",
    code: "CASE 03",
    title: "The Forged Invoice",
    subtitle: "ZIP-321 Split-QR Comparison",
    briefing:
      "Felix at Velvet Ledger Books says his checkout QR totals 0.05 ZEC just like the paper invoice — yet funds are disappearing. Parse the ZIP-321 URI to spot the hidden skim.",
    objective:
      "Parse the QR URI, flag the rogue second recipient (address.1), and identify the split-skim attack.",
    hint: "Run the ZIP-321 parser and click Recipient #1: 0.04 goes to Felix's Unified Address while 0.01 is skimmed to a transparent t1 address.",
    realWorldLesson:
      "Checking only the total ZEC amount on a QR code can miss hidden multi-recipient splits. Always verify every recipient line in a ZIP-321 request.",
    zcashMechanism: "Live ZIP-321 Multi-Recipient Parser",
    maxPoints: 100,
  },
  {
    id: "missing_balance",
    code: "CASE 04",
    title: "The Ghost Wallet",
    subtitle: "Post-NU7 Multi-Era Timeline",
    briefing:
      "A journalist investigating The Phantom restored their wallet and panicked at 0 ZEC. Someone gave them a stale 75s restore height (3,662,000) right after NU7 switched Zcash to 25s blocks.",
    objective:
      "Slide the rescan marker into the safe post-NU7 buffer before block 3,593,482 to recover the skipped window.",
    hint: "Place the slider between block 3,543,405 (NU7) and 3,585,000 to cover Nov 20, 2026 safely.",
    realWorldLesson:
      "A confirmed transaction and wallet recognition are separate. Wrong birthday heights skip earlier shielded notes — always use multi-era checkpoints.",
    zcashMechanism: "ZecRecall Shared Multi-Era Checkpoint Engine",
    maxPoints: 100,
  },
  {
    id: "private_payment",
    code: "CASE 05",
    title: "The Phantom",
    subtitle: "Final Accusation & Shielded Warrant",
    briefing:
      "Return to Headquarters with all collected clues. Cross-examine the four suspects' alibis, select The Phantom with supporting evidence, and seal the case!",
    objective:
      "Identify which suspect is The Phantom and select at least 2 collected clues that contradict their alibi.",
    hint: "Mimi was at East Bridge, Felix was the bookstore victim, and Bruno only audits viewing keys. Look at who lied about transparent addresses and ran Midnight Node.",
    realWorldLesson:
      "Investigations succeed through narrative evidence, document discrepancies, and voluntary disclosures — Zcash's shielded cryptography stays intact.",
    zcashMechanism: "Evidence Board Deduction + Culprit Unmasking",
    maxPoints: 200,
  },
];
