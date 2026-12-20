import { bech32, bech32m } from "bech32";
import bs58check from "bs58check";

export type AddressKind =
  | "unified_mainnet"
  | "unified_testnet"
  | "sapling_mainnet"
  | "sapling_testnet"
  | "transparent_p2pkh_mainnet"
  | "transparent_p2sh_mainnet"
  | "transparent_testnet"
  | "invalid";

export interface AddressInspection {
  address: string;
  valid: boolean;
  kind: AddressKind;
  network: "mainnet" | "testnet" | "unknown";
  poolLabel: string;
  isShielded: boolean;
  supportsMemo: boolean;
  publicExposureSummary: string;
  encoding: "Bech32m (ZIP-316)" | "Bech32 (Sapling)" | "Base58Check" | "Invalid";
}

export interface Zip321Recipient {
  index: number;
  address: string;
  amount?: number;
  memoRawBase64Url?: string;
  memoDecodedUtf8?: string;
  memoBytes?: number;
  label?: string;
  message?: string;
  addressInfo: AddressInspection;
}

export interface Zip321ParseResult {
  valid: boolean;
  rawUri: string;
  recipients: Zip321Recipient[];
  totalAmountZec: number;
  errors: string[];
  warnings: string[];
}

export const ZCASH_MEMO_MAX_BYTES = 512;

/**
 * Real Zcash address validation & classification using bs58check and bech32/bech32m.
 */
export function inspectZcashAddress(raw: string): AddressInspection {
  const address = raw.trim();
  const invalid: AddressInspection = {
    address,
    valid: false,
    kind: "invalid",
    network: "unknown",
    poolLabel: "Invalid Address",
    isShielded: false,
    supportsMemo: false,
    publicExposureSummary: "Malformed or checksum-invalid Zcash address.",
    encoding: "Invalid",
  };

  if (!address) return invalid;

  // 1. Unified Addresses (ZIP-316, Bech32m)
  if (address.startsWith("u1") || address.startsWith("utest1")) {
    try {
      const decoded = bech32m.decode(address, 512);
      if (decoded.prefix === "u") {
        return {
          address,
          valid: true,
          kind: "unified_mainnet",
          network: "mainnet",
          poolLabel: "Unified Address (Orchard / Shielded-Preferred)",
          isShielded: true,
          supportsMemo: true,
          publicExposureSummary:
            "Shielded receiver selected by wallet; sender, recipient, amount, and 512-byte memo are encrypted on-chain.",
          encoding: "Bech32m (ZIP-316)",
        };
      }
      if (decoded.prefix === "utest") {
        return {
          address,
          valid: true,
          kind: "unified_testnet",
          network: "testnet",
          poolLabel: "Testnet Unified Address (TAZ Shielded)",
          isShielded: true,
          supportsMemo: true,
          publicExposureSummary:
            "Shielded testnet receiver; hides amounts, addresses, and encrypted memos on the public testnet ledger.",
          encoding: "Bech32m (ZIP-316)",
        };
      }
    } catch {
      return invalid;
    }
  }

  // 2. Sapling Shielded Addresses (Bech32)
  if (address.startsWith("zs1") || address.startsWith("ztestsapling1")) {
    try {
      const decoded = bech32.decode(address, 256);
      const isMain = decoded.prefix === "zs";
      return {
        address,
        valid: true,
        kind: isMain ? "sapling_mainnet" : "sapling_testnet",
        network: isMain ? "mainnet" : "testnet",
        poolLabel: isMain ? "Sapling Shielded (zs1)" : "Testnet Sapling Shielded",
        isShielded: true,
        supportsMemo: true,
        publicExposureSummary:
          "Shielded Sapling output; amount, recipient, and 512-byte memo are encrypted on-chain.",
        encoding: "Bech32 (Sapling)",
      };
    } catch {
      return invalid;
    }
  }

  // 3. Transparent Addresses (Base58Check)
  if (
    address.startsWith("t1") ||
    address.startsWith("t3") ||
    address.startsWith("tm") ||
    address.startsWith("t2")
  ) {
    try {
      const payload = bs58check.decode(address);
      if (payload.length !== 22) return invalid;
      const p0 = payload[0];
      const p1 = payload[1];
      if (p0 === 0x1c && p1 === 0xb8) {
        return {
          address,
          valid: true,
          kind: "transparent_p2pkh_mainnet",
          network: "mainnet",
          poolLabel: "Transparent P2PKH (t1)",
          isShielded: false,
          supportsMemo: false,
          publicExposureSummary:
            "PUBLIC ON-CHAIN: Recipient address, exact ZEC amount, timestamp, and input graph are visible to anyone. No encrypted memo field.",
          encoding: "Base58Check",
        };
      }
      if (p0 === 0x1c && p1 === 0xbd) {
        return {
          address,
          valid: true,
          kind: "transparent_p2sh_mainnet",
          network: "mainnet",
          poolLabel: "Transparent P2SH (t3)",
          isShielded: false,
          supportsMemo: false,
          publicExposureSummary:
            "PUBLIC ON-CHAIN: Script address, exact ZEC amount, and timestamp are publicly visible. No encrypted memo field.",
          encoding: "Base58Check",
        };
      }
      if (p0 === 0x1d && (p1 === 0x25 || p1 === 0xba)) {
        return {
          address,
          valid: true,
          kind: "transparent_testnet",
          network: "testnet",
          poolLabel: "Testnet Transparent (tm/t2)",
          isShielded: false,
          supportsMemo: false,
          publicExposureSummary:
            "PUBLIC ON-CHAIN (Testnet): Address, exact TAZ amount, and timestamp are public. No encrypted memo field.",
          encoding: "Base58Check",
        };
      }
    } catch {
      return invalid;
    }
  }

  return invalid;
}

/**
 * Generates deterministic checksum-valid Zcash addresses for reproducible game cases
 * (clearly labeled as fictional/test case addresses — never holds real funds).
 */
export function makeDemoTransparentAddress(seedByte: number): string {
  const bytes = new Uint8Array(22);
  bytes[0] = 0x1c;
  bytes[1] = 0xb8;
  for (let i = 2; i < 22; i++) {
    bytes[i] = (seedByte * 31 + i * 17) & 0xff;
  }
  return bs58check.encode(bytes);
}

export function makeDemoSaplingAddress(seedByte: number): string {
  const bytes = new Uint8Array(43);
  for (let i = 0; i < 43; i++) {
    bytes[i] = (seedByte * 23 + i * 13 + 7) & 0xff;
  }
  return bech32.encode("zs", bech32.toWords(bytes), 256);
}

export function makeDemoUnifiedAddress(
  seedByte: number,
  network: "mainnet" | "testnet" = "testnet"
): string {
  // 48-byte placeholder payload encoded with valid Bech32m checksum for ZIP-316 demo inspection
  const bytes = new Uint8Array(48);
  bytes[0] = 0x03; // Orchard typecode marker
  bytes[1] = 0x2b; // 43-byte Orchard raw receiver length
  for (let i = 2; i < 48; i++) {
    bytes[i] = (seedByte * 41 + i * 19 + 3) & 0xff;
  }
  return bech32m.encode(
    network === "mainnet" ? "u" : "utest",
    bech32m.toWords(bytes),
    512
  );
}

/**
 * UTF-8 byte counter & ZIP-321 unpadded base64url encoder/decoder.
 */
export function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function encodeZip321Memo(text: string): {
  base64url: string;
  byteLength: number;
  withinLimit: boolean;
} {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  const base64url = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return {
    base64url,
    byteLength: bytes.length,
    withinLimit: bytes.length <= ZCASH_MEMO_MAX_BYTES,
  };
}

export function decodeZip321Memo(base64url: string): {
  valid: boolean;
  text: string;
  byteLength: number;
  error?: string;
} {
  if (base64url.includes("=")) {
    return {
      valid: false,
      text: "",
      byteLength: 0,
      error: "ZIP-321 forbids '=' padding in base64url memo parameters.",
    };
  }
  try {
    const padded =
      base64url.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (base64url.length % 4)) % 4);
    const bytes =
      typeof atob === "function"
        ? Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
        : new Uint8Array(Buffer.from(padded, "base64"));
    if (bytes.length > ZCASH_MEMO_MAX_BYTES) {
      return {
        valid: false,
        text: "",
        byteLength: bytes.length,
        error: `Memo exceeds Zcash 512-byte limit (${bytes.length} bytes).`,
      };
    }
    const text = new TextDecoder().decode(bytes);
    return { valid: true, text, byteLength: bytes.length };
  } catch {
    return {
      valid: false,
      text: "",
      byteLength: 0,
      error: "Invalid base64url memo encoding.",
    };
  }
}

/**
 * Spec-aware ZIP-321 payment URI parser supporting multi-recipient indices.
 */
export function parseZip321Uri(rawUri: string): Zip321ParseResult {
  const trimmed = rawUri.trim();
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!trimmed.toLowerCase().startsWith("zcash:")) {
    return {
      valid: false,
      rawUri: trimmed,
      recipients: [],
      totalAmountZec: 0,
      errors: ["URI must start with the 'zcash:' scheme (ZIP-321)."],
      warnings,
    };
  }

  const body = trimmed.slice(6);
  const qIdx = body.indexOf("?");
  const primaryAddress = qIdx >= 0 ? body.slice(0, qIdx) : body;
  const queryStr = qIdx >= 0 ? body.slice(qIdx + 1) : "";

  const byIndex = new Map<
    number,
    {
      address?: string;
      amount?: number;
      memoRaw?: string;
      label?: string;
      message?: string;
    }
  >();

  if (primaryAddress) {
    byIndex.set(0, { address: primaryAddress });
  }

  if (queryStr) {
    for (const pair of queryStr.split("&")) {
      if (!pair) continue;
      const eq = pair.indexOf("=");
      const key = decodeURIComponent(eq >= 0 ? pair.slice(0, eq) : pair);
      const val = decodeURIComponent(eq >= 0 ? pair.slice(eq + 1) : "");

      const dotIdx = key.indexOf(".");
      const baseKey = dotIdx >= 0 ? key.slice(0, dotIdx) : key;
      const idx = dotIdx >= 0 ? Number(key.slice(dotIdx + 1)) : 0;

      if (!Number.isInteger(idx) || idx < 0) {
        errors.push(`Invalid parameter index in "${key}".`);
        continue;
      }

      const entry = byIndex.get(idx) ?? {};
      if (baseKey === "address") entry.address = val;
      else if (baseKey === "amount") {
        const num = Number(val);
        if (!Number.isFinite(num) || num <= 0 || num > 21_000_000) {
          errors.push(`Invalid ZEC amount "${val}" for recipient ${idx}.`);
        } else {
          entry.amount = num;
        }
      } else if (baseKey === "memo") entry.memoRaw = val;
      else if (baseKey === "label") entry.label = val;
      else if (baseKey === "message") entry.message = val;

      byIndex.set(idx, entry);
    }
  }

  const sortedIndices = Array.from(byIndex.keys()).sort((a, b) => a - b);
  const recipients: Zip321Recipient[] = [];
  let totalAmountZec = 0;

  for (const idx of sortedIndices) {
    const entry = byIndex.get(idx)!;
    const addr = entry.address ?? "";
    const addressInfo = inspectZcashAddress(addr);
    if (!addressInfo.valid) {
      errors.push(`Recipient #${idx} has an invalid Zcash address.`);
    }
    if (typeof entry.amount === "number") {
      totalAmountZec += entry.amount;
    }

    let memoDecodedUtf8: string | undefined;
    let memoBytes: number | undefined;
    if (entry.memoRaw !== undefined) {
      if (!addressInfo.supportsMemo) {
        warnings.push(
          `Recipient #${idx} is transparent and does not support shielded memos.`
        );
      }
      const dec = decodeZip321Memo(entry.memoRaw);
      if (!dec.valid) {
        errors.push(dec.error ?? "Invalid memo encoding.");
      } else {
        memoDecodedUtf8 = dec.text;
        memoBytes = dec.byteLength;
      }
    }

    recipients.push({
      index: idx,
      address: addr,
      amount: entry.amount,
      memoRawBase64Url: entry.memoRaw,
      memoDecodedUtf8,
      memoBytes,
      label: entry.label,
      message: entry.message,
      addressInfo,
    });
  }

  if (recipients.length === 0) {
    errors.push("ZIP-321 URI must include at least one recipient address.");
  }

  if (recipients.length > 1) {
    warnings.push(
      `Multi-recipient payment request detected (${recipients.length} recipients). Verify every address and split amount.`
    );
  }

  return {
    valid: errors.length === 0,
    rawUri: trimmed,
    recipients,
    totalAmountZec: Number(totalAmountZec.toFixed(8)),
    errors,
    warnings,
  };
}

export function buildZip321Uri(params: {
  address: string;
  amountZec: number;
  memo?: string;
  label?: string;
}): { valid: boolean; uri: string; errors: string[] } {
  const errors: string[] = [];
  const addrInfo = inspectZcashAddress(params.address);
  if (!addrInfo.valid) {
    errors.push("Recipient address failed Zcash checksum validation.");
  }
  if (!Number.isFinite(params.amountZec) || params.amountZec <= 0) {
    errors.push("Amount must be a positive ZEC value.");
  }

  const qp: string[] = [];
  if (Number.isFinite(params.amountZec) && params.amountZec > 0) {
    qp.push(`amount=${params.amountZec}`);
  }
  if (params.memo && params.memo.trim().length > 0) {
    if (!addrInfo.supportsMemo) {
      errors.push("Cannot attach an encrypted memo to a transparent address.");
    }
    const enc = encodeZip321Memo(params.memo.trim());
    if (!enc.withinLimit) {
      errors.push(`Memo exceeds 512-byte limit (${enc.byteLength} bytes).`);
    } else {
      qp.push(`memo=${enc.base64url}`);
    }
  }
  if (params.label && params.label.trim().length > 0) {
    qp.push(`label=${encodeURIComponent(params.label.trim())}`);
  }

  const uri = `zcash:${params.address.trim()}${qp.length ? `?${qp.join("&")}` : ""}`;
  return { valid: errors.length === 0, uri, errors };
}

/**
 * Shared multi-era Zcash mainnet birthday height estimator (mirrors ZecRecall core):
 * - Genesis (0, 2016-10-28) -> Blossom (653,600, 2019-12-11): 150s/block
 * - Blossom -> NU7 (3,543,405, 2026-11-05): 75s/block
 * - Post-NU7 -> Tip (3,696,933, 2026-12-20): 25s/block
 */
export const MISSION4_CHAIN_DATA = {
  nu7Height: 3_543_405,
  nu7DateIso: "2026-11-05T12:00:00Z",
  tipHeight: 3_696_933,
  tipDateIso: "2026-12-20T14:18:00Z",
  firstUseDateIso: "2026-11-20",
  estimatedFirstUseHeight: 3_593_482,
  restoredWrongHeight: 3_662_000,
  safeMinHeight: 3_543_405,
  safeMaxHeight: 3_585_000,
};
