import { describe, expect, it } from "vitest";
import {
  computeUnlockedAchievements,
  createInitialGameState,
  unlockClueForMission,
} from "@/lib/game/engine";
import {
  CULPRIT_ID,
  EVIDENCE_CLUES,
  SUSPECTS,
  VALID_INCRIMINATING_CLUES,
  WHO_CAN_SEE_WHAT_SCENARIOS,
  evaluateAccusation,
} from "@/lib/game/phantom";

describe("The Phantom Case — Suspect & Evidence Deduction Logic", () => {
  const allClues = EVIDENCE_CLUES.map((c) => c.id);

  it("has exactly one culprit (Victor) and three innocent suspects with exoneration reasons", () => {
    const culprits = SUSPECTS.filter((s) => s.isCulprit);
    expect(culprits.length).toBe(1);
    expect(culprits[0].id).toBe(CULPRIT_ID);

    const innocents = SUSPECTS.filter((s) => !s.isCulprit);
    expect(innocents.length).toBe(3);
    for (const s of innocents) {
      expect(s.exonerationReason.length).toBeGreaterThan(20);
      const res = evaluateAccusation(
        s.id,
        VALID_INCRIMINATING_CLUES.slice(0, 2),
        allClues
      );
      expect(res.correct).toBe(false);
      expect(res.explanation).toBe(s.exonerationReason);
    }
  });

  it("uniquely solves the mystery when accusing Victor with 2+ incriminating clues", () => {
    const res = evaluateAccusation(
      "victor",
      ["clue_wharf_receipt", "clue_server_log"],
      allClues
    );
    expect(res.correct).toBe(true);
    expect(res.headline).toContain("PHANTOM HAS BEEN CAUGHT");
  });

  it("rejects accusations with fewer than 2 clues or uncollected clues", () => {
    expect(
      evaluateAccusation("victor", ["clue_wharf_receipt"], allClues).correct
    ).toBe(false);
    expect(
      evaluateAccusation(
        "victor",
        ["clue_wharf_receipt", "clue_server_log"],
        ["clue_wharf_receipt"]
      ).correct
    ).toBe(false);
  });

  it("unlocks all 4 clues across Cases 01-04 without duplicates and awards achievements cleanly", () => {
    let clues = unlockClueForMission([], "exposed_payment");
    clues = unlockClueForMission(clues, "exposed_payment"); // duplicate check
    clues = unlockClueForMission(clues, "overshared_memo");
    clues = unlockClueForMission(clues, "suspicious_invoice");
    clues = unlockClueForMission(clues, "missing_balance");
    expect(clues.length).toBe(4);

    const state = createInitialGameState();
    state.collectedClues = clues;
    state.progress.overshared_memo.completed = true;
    state.progress.suspicious_invoice.completed = true;
    const badges = computeUnlockedAchievements(state);
    expect(badges).toContain("eagle_eye");
    expect(badges).toContain("privacy_guardian");
    expect(badges).toContain("trust_issues");
  });

  it("enforces accurate Zcash visibility rules in Who Can See What (z->z hides sender/recipient/amount/memo from public, keeps fee/txid public)", () => {
    const z2z = WHO_CAN_SEE_WHAT_SCENARIOS.find((s) => s.id === "z_to_z")!;
    const pub = z2z.perspectives.public_chain;
    expect(pub.find((f) => f.label.includes("Sender"))?.visible).toBe(false);
    expect(pub.find((f) => f.label.includes("Recipient"))?.visible).toBe(false);
    expect(pub.find((f) => f.label.includes("Amount"))?.visible).toBe(false);
    expect(pub.find((f) => f.label.includes("Memo"))?.visible).toBe(false);
    expect(pub.find((f) => f.label.includes("Fee"))?.visible).toBe(true);

    const rec = z2z.perspectives.recipient_vk;
    expect(rec.find((f) => f.label.includes("Memo"))?.visible).toBe(true);
    expect(rec.find((f) => f.label.includes("Sender"))?.visible).toBe(false);
  });
});
