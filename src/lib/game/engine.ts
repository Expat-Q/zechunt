import type { MissionId } from "./missions";
import { MISSIONS } from "./missions";
import {
  EVIDENCE_CLUES,
  type AchievementId,
  type ClueId,
  type SuspectId,
} from "./phantom";

export interface MissionProgress {
  completed: boolean;
  score: number;
  hintsUsed: number;
  wrongAttempts: number;
}

export interface GameState {
  activeMissionId: MissionId;
  started: boolean;
  progress: Record<MissionId, MissionProgress>;
  collectedClues: ClueId[];
  achievements: AchievementId[];
  phantomMessageSeen: boolean;
  accusedCulprit: SuspectId | null;
  startedAtMs: number;
  completedAtMs: number | null;
  soundEnabled: boolean;
}

export function createInitialGameState(): GameState {
  const progress = {} as Record<MissionId, MissionProgress>;
  for (const m of MISSIONS) {
    progress[m.id] = {
      completed: false,
      score: 0,
      hintsUsed: 0,
      wrongAttempts: 0,
    };
  }
  return {
    activeMissionId: "exposed_payment",
    started: false,
    progress,
    collectedClues: [],
    achievements: [],
    phantomMessageSeen: false,
    accusedCulprit: null,
    startedAtMs: Date.now(),
    completedAtMs: null,
    soundEnabled: true,
  };
}

export function calculateMissionScore(
  maxPoints: number,
  hintsUsed: number,
  wrongAttempts: number,
  isFinale = false
): number {
  const base = isFinale ? 200 : maxPoints;
  const firstAttemptBonus = !isFinale && wrongAttempts === 0 ? 50 : 0;
  const penalty = hintsUsed * 5 + wrongAttempts * 10;
  return Math.max(40, base + firstAttemptBonus - penalty);
}

export function getTotalScore(state: GameState): number {
  return Object.values(state.progress).reduce((sum, p) => sum + p.score, 0);
}

export function getCompletedCount(state: GameState): number {
  return Object.values(state.progress).filter((p) => p.completed).length;
}

export function getAccuracyPercent(state: GameState): number {
  const solved = getCompletedCount(state);
  const wrong = Object.values(state.progress).reduce(
    (sum, p) => sum + p.wrongAttempts,
    0
  );
  if (solved + wrong === 0) return 100;
  return Math.round((solved / (solved + wrong)) * 100);
}

export function unlockClueForMission(
  existing: ClueId[],
  missionId: MissionId
): ClueId[] {
  const clue = EVIDENCE_CLUES.find((c) => c.unlockedBy === missionId);
  if (!clue || existing.includes(clue.id)) return existing;
  return [...existing, clue.id];
}

export function computeUnlockedAchievements(state: GameState): AchievementId[] {
  const set = new Set<AchievementId>(state.achievements);

  if (state.collectedClues.length >= EVIDENCE_CLUES.length) {
    set.add("eagle_eye");
  }
  if (
    state.progress.overshared_memo.completed &&
    state.progress.overshared_memo.wrongAttempts === 0
  ) {
    set.add("privacy_guardian");
  }
  if (state.progress.suspicious_invoice.completed) {
    set.add("trust_issues");
  }
  if (state.progress.private_payment.completed) {
    set.add("master_detective");
  }

  const allCompleted = getCompletedCount(state) === MISSIONS.length;
  if (allCompleted) {
    const totalHints = Object.values(state.progress).reduce(
      (s, p) => s + p.hintsUsed,
      0
    );
    const totalWrong = Object.values(state.progress).reduce(
      (s, p) => s + p.wrongAttempts,
      0
    );
    if (totalHints === 0) set.add("no_assistance");
    if (totalWrong === 0) set.add("flawless");
  }

  return Array.from(set);
}

export function getDetectiveRank(totalScore: number): {
  title: string;
  badge: string;
  summary: string;
} {
  if (totalScore >= 700) {
    return {
      title: "Master Detective",
      badge: "RANK S",
      summary:
        "Unmasked The Phantom with razor-sharp Zcash protocol forensics across all five cases.",
    };
  }
  if (totalScore >= 540) {
    return {
      title: "Senior Investigator",
      badge: "RANK A",
      summary:
        "Strong grasp of shielded visibility, ZIP-321 integrity, and multi-era scanning diagnostics.",
    };
  }
  if (totalScore >= 360) {
    return {
      title: "Privacy Detective",
      badge: "RANK B",
      summary:
        "Solid investigative instincts across Zcash City's privacy cases.",
    };
  }
  if (totalScore >= 150) {
    return {
      title: "Evidence Analyst",
      badge: "RANK C",
      summary:
        "Building momentum on the corkboard — keep collecting clues to unmask The Phantom.",
    };
  }
  return {
    title: "Rookie Investigator",
    badge: "RANK D",
    summary:
      "Fresh on the Bureau beat. Crack the pinned case files to earn higher detective ranks.",
  };
}
