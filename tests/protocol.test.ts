import { describe, expect, it } from "vitest";
import {
  DEMO_ADDRESSES,
  MISSION3_TAMPERED_URI,
} from "@/lib/game/missions";
import {
  buildZip321Uri,
  decodeZip321Memo,
  encodeZip321Memo,
  inspectZcashAddress,
  parseZip321Uri,
} from "@/lib/zcash/protocol";

describe("ZecHunt Real Zcash Protocol Utilities", () => {
  it("validates and classifies transparent t1, Sapling zs1, and Unified u1/utest1 addresses", () => {
    const t = inspectZcashAddress(DEMO_ADDRESSES.exposedTransparent);
    expect(t.valid).toBe(true);
    expect(t.isShielded).toBe(false);
    expect(t.supportsMemo).toBe(false);

    const s = inspectZcashAddress(DEMO_ADDRESSES.colleagueSapling);
    expect(s.valid).toBe(true);
    expect(s.isShielded).toBe(true);
    expect(s.supportsMemo).toBe(true);

    const u = inspectZcashAddress(DEMO_ADDRESSES.merchantUnified);
    expect(u.valid).toBe(true);
    expect(u.isShielded).toBe(true);
    expect(u.encoding).toBe("Bech32m (ZIP-316)");

    const bad = inspectZcashAddress("t1InvalidChecksumAddress123456");
    expect(bad.valid).toBe(false);
  });

  it("encodes and decodes ZIP-321 unpadded base64url memos and enforces 512-byte UTF-8 limit", () => {
    const enc = encodeZip321Memo("INV-2026-4418 | Plan: Pro-Annual");
    expect(enc.base64url.includes("=")).toBe(false);
    expect(enc.withinLimit).toBe(true);

    const dec = decodeZip321Memo(enc.base64url);
    expect(dec.valid).toBe(true);
    expect(dec.text).toBe("INV-2026-4418 | Plan: Pro-Annual");

    // Rejects padded base64 per ZIP-321
    expect(decodeZip321Memo("YWJj=").valid).toBe(false);

    // Enforces 512-byte UTF-8 limit (multi-byte emoji)
    const oversized = encodeZip321Memo("🔒".repeat(130)); // 520 bytes
    expect(oversized.byteLength).toBe(520);
    expect(oversized.withinLimit).toBe(false);
  });

  it("parses Mission 3 tampered multi-recipient ZIP-321 URI and flags both recipients", () => {
    const parsed = parseZip321Uri(MISSION3_TAMPERED_URI);
    expect(parsed.valid).toBe(true);
    expect(parsed.recipients.length).toBe(2);
    expect(parsed.totalAmountZec).toBe(0.05);
    expect(parsed.recipients[0].amount).toBe(0.04);
    expect(parsed.recipients[1].amount).toBe(0.01);
    expect(parsed.recipients[1].addressInfo.isShielded).toBe(false);
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });

  it("builds valid ZIP-321 URI for shielded Unified Address and rejects memo on transparent address", () => {
    const ok = buildZip321Uri({
      address: DEMO_ADDRESSES.merchantTestnetUnified,
      amountZec: 0.025,
      memo: "GRANT-2026-07",
    });
    expect(ok.valid).toBe(true);
    expect(ok.uri.startsWith("zcash:utest1")).toBe(true);

    const bad = buildZip321Uri({
      address: DEMO_ADDRESSES.exposedTransparent,
      amountZec: 0.025,
      memo: "Cannot attach memo to t1",
    });
    expect(bad.valid).toBe(false);
  });
});
