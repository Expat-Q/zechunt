import { describe, expect, it } from "vitest";
import {
  calculateMissionScore,
  createInitialGameState,
  getCompletedCount,
  getDetectiveRank,
  getTotalScore,
} from "@/lib/game/engine";
import { MISSIONS } from "@/lib/game/missions";

describe("ZecHunt Game Progression & Scoring", () => {
  it("initializes all 5 missions cleanly at 0 score and 0 clues", () => {
    const state = createInitialGameState();
    expect(MISSIONS.length).toBe(5);
    expect(getTotalScore(state)).toBe(0);
    expect(getCompletedCount(state)).toBe(0);
    expect(state.collectedClues.length).toBe(0);
  });

  it("applies first-attempt bonus, hint (-5) and wrong-attempt (-10) penalties with 40pt floor", () => {
    expect(calculateMissionScore(100, 0, 0)).toBe(150);
    expect(calculateMissionScore(100, 1, 1)).toBe(85);
    expect(calculateMissionScore(100, 5, 5)).toBe(40);
    expect(calculateMissionScore(200, 0, 0, true)).toBe(200);
  });

  it("assigns accurate Detective Ranks across score tiers", () => {
    expect(getDetectiveRank(750).badge).toBe("RANK S");
    expect(getDetectiveRank(560).badge).toBe("RANK A");
    expect(getDetectiveRank(400).badge).toBe("RANK B");
    expect(getDetectiveRank(200).badge).toBe("RANK C");
    expect(getDetectiveRank(0).badge).toBe("RANK D");
  });
});
