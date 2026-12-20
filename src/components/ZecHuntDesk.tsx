"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CloudRain,
  HelpCircle,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  getRetryLine,
  MISSION_DISCOVERY_LINES,
  MISSION_INTROS,
  MISSION_SUCCESS_LINES,
  type AgentZState,
} from "@/lib/game/character";
import {
  calculateMissionScore,
  computeUnlockedAchievements,
  createInitialGameState,
  getCompletedCount,
  getDetectiveRank,
  getTotalScore,
  unlockClueForMission,
  type GameState,
} from "@/lib/game/engine";
import { MISSIONS, type MissionId } from "@/lib/game/missions";
import type { SuspectId } from "@/lib/game/phantom";
import { deskSound } from "@/lib/game/sound";
import { AgentZ } from "./game/AgentZ";
import { CaseClosedCertificate } from "./game/CaseClosedOverlay";
import { HeadquartersBoard } from "./game/HeadquartersBoard";
import { PhantomInterruptModal } from "./game/PhantomInterruptModal";
import { TitleScreen } from "./game/TitleScreen";
import { Mission1Exposed } from "./missions/Mission1Exposed";
import { Mission2Memo } from "./missions/Mission2Memo";
import { Mission3Invoice } from "./missions/Mission3Invoice";
import { Mission4Balance } from "./missions/Mission4Balance";
import { Mission5Phantom } from "./missions/Mission5Phantom";

const STORAGE_KEY = "zechunt_phantom_v3";

type GameScene = "title" | "hq" | "case";

export function ZecHuntDesk() {
  const [state, setState] = useState<GameState>(createInitialGameState);
  const [scene, setScene] = useState<GameScene>("title");
  const [ambienceEnabled, setAmbienceEnabled] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [showPhantomInterrupt, setShowPhantomInterrupt] = useState(false);
  const [agentState, setAgentState] = useState<AgentZState>("greet");
  const [agentLine, setAgentLine] = useState<string>("");
  const [dialogueDismissed, setDialogueDismissed] = useState(false);
  const [justStamped, setJustStamped] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GameState;
        if (parsed && parsed.progress && Array.isArray(parsed.collectedClues)) {
          setState(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  useEffect(() => {
    return () => {
      deskSound.setAmbience(false);
    };
  }, []);

  const activeMission =
    MISSIONS.find((m) => m.id === state.activeMissionId) ?? MISSIONS[0];
  const activeProg = state.progress[activeMission.id];
  const totalScore = getTotalScore(state);
  const completedCount = getCompletedCount(state);
  const allSolved = completedCount === MISSIONS.length;
  const rank = getDetectiveRank(totalScore);

  const toggleAmbience = () => {
    const next = !ambienceEnabled;
    setAmbienceEnabled(next);
    deskSound.setAmbience(next);
  };

  const toggleSound = () => {
    setState((p) => {
      const next = !p.soundEnabled;
      if (next) deskSound.play("click", true);
      return { ...p, soundEnabled: next };
    });
  };

  const enterHQ = () => {
    deskSound.play("folder", state.soundEnabled);
    setScene("hq");
    setState((p) => ({ ...p, started: true }));
  };

  const startFreshInvestigation = () => {
    const fresh = createInitialGameState();
    fresh.started = true;
    fresh.soundEnabled = state.soundEnabled;
    setState(fresh);
    setShowHint(false);
    setFeedback(null);
    setShowCertificate(false);
    setShowPhantomInterrupt(false);
    deskSound.play("folder", fresh.soundEnabled);
    setScene("hq");
  };

  const openMission = (id: MissionId) => {
    deskSound.play("folder", state.soundEnabled);
    const intro = MISSION_INTROS[id];
    setShowHint(false);
    setFeedback(null);
    setJustStamped(false);
    setDialogueDismissed(false);
    setAgentState(state.progress[id].completed ? "celebrate" : intro.state);
    setAgentLine(
      state.progress[id].completed ? MISSION_SUCCESS_LINES[id] : intro.line
    );
    setState((prev) => ({ ...prev, activeMissionId: id, started: true }));
    setScene("case");
  };

  const triggerDiscovery = (
    soundKind: "magnify" | "redact" | "pin" | "click"
  ) => {
    deskSound.play(soundKind, state.soundEnabled);
    if (!activeProg.completed && agentState !== "discover") {
      setAgentState("discover");
      setAgentLine(MISSION_DISCOVERY_LINES[activeMission.id]);
    }
  };

  const handleUseHint = () => {
    deskSound.play("paper", state.soundEnabled);
    if (!showHint && !activeProg.completed) {
      setState((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          [activeMission.id]: {
            ...prev.progress[activeMission.id],
            hintsUsed: prev.progress[activeMission.id].hintsUsed + 1,
          },
        },
      }));
    }
    setShowHint(true);
    setDialogueDismissed(false);
    setAgentState("think");
    setAgentLine(activeMission.hint);
  };

  const handleWrong = (msg: string) => {
    deskSound.play("error", state.soundEnabled);
    const nextWrong = activeProg.wrongAttempts + 1;
    setDialogueDismissed(false);
    setAgentState("retry");
    setAgentLine(getRetryLine(nextWrong, msg));
    setFeedback({ type: "error", text: msg });
    if (!activeProg.completed) {
      setState((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          [activeMission.id]: {
            ...prev.progress[activeMission.id],
            wrongAttempts: prev.progress[activeMission.id].wrongAttempts + 1,
          },
        },
      }));
    }
  };

  const handleSolve = (culprit?: SuspectId) => {
    deskSound.play("stamp", state.soundEnabled);
    const isFinale = activeMission.id === "private_payment";
    const earned = calculateMissionScore(
      activeMission.maxPoints,
      activeProg.hintsUsed,
      activeProg.wrongAttempts,
      isFinale
    );

    const nextCompletedCount = activeProg.completed
      ? completedCount
      : completedCount + 1;
    const willTriggerPhantom =
      !state.phantomMessageSeen && nextCompletedCount === 2;
    const willCompleteAll =
      !activeProg.completed && nextCompletedCount === MISSIONS.length;

    setState((prev) => {
      const updatedProgress = {
        ...prev.progress,
        [activeMission.id]: {
          ...prev.progress[activeMission.id],
          completed: true,
          score: Math.max(prev.progress[activeMission.id].score, earned),
        },
      };
      const nextClues = unlockClueForMission(
        prev.collectedClues,
        activeMission.id
      );
      const draft: GameState = {
        ...prev,
        progress: updatedProgress,
        collectedClues: nextClues,
        accusedCulprit: culprit ?? prev.accusedCulprit,
        completedAtMs: willCompleteAll ? Date.now() : prev.completedAtMs,
        phantomMessageSeen: willTriggerPhantom ? true : prev.phantomMessageSeen,
      };
      draft.achievements = computeUnlockedAchievements(draft);
      return draft;
    });

    setJustStamped(true);
    setDialogueDismissed(false);
    setAgentState("celebrate");
    setAgentLine(MISSION_SUCCESS_LINES[activeMission.id]);
    setFeedback({
      type: "success",
      text: `CASE CLOSED (+${earned} pts). ${activeMission.realWorldLesson}`,
    });

    if (willTriggerPhantom) {
      setTimeout(() => {
        deskSound.play("error", state.soundEnabled);
        setShowPhantomInterrupt(true);
      }, 750);
    }

    if (willCompleteAll) {
      setTimeout(() => {
        deskSound.play("badge", state.soundEnabled);
        setShowCertificate(true);
      }, 900);
    }
  };

  const goNextMission = () => {
    const idx = MISSIONS.findIndex((m) => m.id === activeMission.id);
    const next = MISSIONS[(idx + 1) % MISSIONS.length];
    openMission(next.id);
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {scene === "title" && (
          <motion.div
            key="title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <TitleScreen
              hasProgress={completedCount > 0}
              completedCount={completedCount}
              totalMissions={MISSIONS.length}
              soundEnabled={state.soundEnabled}
              ambienceEnabled={ambienceEnabled}
              onStartNew={startFreshInvestigation}
              onContinue={enterHQ}
              onToggleSound={toggleSound}
              onToggleAmbience={toggleAmbience}
            />
          </motion.div>
        )}

        {scene === "hq" && (
          <motion.div
            key="hq"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.28 }}
          >
            <HeadquartersBoard
              state={state}
              ambienceEnabled={ambienceEnabled}
              onOpenMission={openMission}
              onBackToTitle={() => {
                deskSound.play("click", state.soundEnabled);
                setScene("title");
              }}
              onToggleSound={toggleSound}
              onToggleAmbience={toggleAmbience}
              onResetAll={startFreshInvestigation}
              onOpenCertificate={() => setShowCertificate(true)}
            />
          </motion.div>
        )}

        {scene === "case" && (
          <motion.div
            key={`case-${activeMission.id}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="relative min-h-screen w-full overflow-x-hidden bg-[#0c111d]"
          >
            <div
              className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-35"
              style={{ backgroundImage: "url('/art/hq-corkboard-bg.jpg')" }}
            />
            <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0b101d]/85 via-[#0e1526]/75 to-[#090d17]/95" />

            <div className="relative z-10 mx-auto max-w-5xl space-y-4 px-4 py-5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    deskSound.play("paper", state.soundEnabled);
                    setScene("hq");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-[#12192a]/95 px-3.5 py-2 font-mono text-xs font-bold text-amber-200 hover:border-amber-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Case Board
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-[#D4A017]/50 bg-[#141c2e]/95 px-3 py-1.5 font-mono text-xs text-parchment-100">
                    <strong className="text-[#F4C44E]">{rank.badge}</strong> ·{" "}
                    {completedCount}/{MISSIONS.length} Solved ·{" "}
                    {state.collectedClues.length}/4 Clues · {totalScore} pts
                  </span>
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="rounded-lg border border-white/15 bg-[#12192a]/90 p-2 text-parchment-200 hover:border-amber-400/60"
                    aria-label="Toggle SFX"
                  >
                    {state.soundEnabled ? (
                      <Volume2 className="h-4 w-4 text-amber-300" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-stone-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleAmbience}
                    className="rounded-lg border border-white/15 bg-[#12192a]/90 p-2 text-parchment-200 hover:border-teal-400/60"
                    aria-label="Toggle Ambience"
                  >
                    <CloudRain
                      className={`h-4 w-4 ${
                        ambienceEnabled ? "text-teal-300" : "text-stone-500"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <AgentZ
                state={agentState}
                line={agentLine || MISSION_INTROS[activeMission.id].line}
                dismissed={dialogueDismissed}
                onDismiss={() => setDialogueDismissed(true)}
                onRestore={() => setDialogueDismissed(false)}
              />

              <div className="relative rounded-xl border-2 border-[#c8b391] bg-[#F5EDE0] p-5 text-stone-900 shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-stone-300 pb-4">
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-stone-900 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#F4C44E]">
                      {activeMission.code} · {activeMission.zcashMechanism}
                    </span>
                    <h1 className="mt-1.5 font-serif text-2xl font-black text-stone-900 sm:text-3xl">
                      {activeMission.title}
                    </h1>
                  </div>

                  {activeProg.completed ? (
                    <motion.span
                      initial={
                        justStamped
                          ? { scale: 2.2, opacity: 0, rotate: -18 }
                          : false
                      }
                      animate={{ scale: 1, opacity: 1, rotate: -5 }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 20,
                      }}
                      className="rounded border-4 border-emerald-800 px-3.5 py-1 font-mono text-xs font-black tracking-widest text-emerald-800 shadow-sm"
                    >
                      CASE CLOSED · +{activeProg.score}
                    </motion.span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleUseHint}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-400 bg-white px-3 py-1.5 font-mono text-xs font-bold text-stone-800 hover:bg-amber-50 hover:border-amber-600"
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-amber-700" />
                      Ask Agent Z (-5 pts)
                    </button>
                  )}
                </div>

                <div className="mt-4 rounded-lg border-l-4 border-amber-700 bg-[#EAE0CE] px-4 py-2.5 text-xs font-semibold text-stone-900">
                  <span className="font-mono uppercase tracking-wider text-amber-900">
                    Objective:{" "}
                  </span>
                  {activeMission.objective}
                </div>

                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 text-xs font-medium ${
                      feedback.type === "success"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                        : "border-red-400 bg-red-50 text-red-950"
                    }`}
                  >
                    <span>{feedback.text}</span>
                    {feedback.type === "success" && (
                      <div className="flex gap-2">
                        {!allSolved ? (
                          <button
                            type="button"
                            onClick={goNextMission}
                            className="shrink-0 rounded-lg bg-emerald-800 px-3.5 py-1.5 font-mono text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            Next Case →
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowCertificate(true)}
                            className="shrink-0 rounded-lg bg-[#C99A2E] px-3.5 py-1.5 font-mono text-xs font-bold text-stone-950 hover:bg-[#e5b94c]"
                          >
                            View Detective Card →
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                <div className="mt-6 min-w-0">
                  {activeMission.id === "exposed_payment" && (
                    <Mission1Exposed
                      onSolve={() => handleSolve()}
                      onWrong={handleWrong}
                      onInteract={() => triggerDiscovery("magnify")}
                    />
                  )}
                  {activeMission.id === "overshared_memo" && (
                    <Mission2Memo
                      onSolve={() => handleSolve()}
                      onWrong={handleWrong}
                      onRedact={() => triggerDiscovery("redact")}
                    />
                  )}
                  {activeMission.id === "suspicious_invoice" && (
                    <Mission3Invoice
                      onSolve={() => handleSolve()}
                      onWrong={handleWrong}
                      onInteract={() => triggerDiscovery("pin")}
                    />
                  )}
                  {activeMission.id === "missing_balance" && (
                    <Mission4Balance
                      onSolve={() => handleSolve()}
                      onWrong={handleWrong}
                      onInteract={() => triggerDiscovery("click")}
                    />
                  )}
                  {activeMission.id === "private_payment" && (
                    <Mission5Phantom
                      collectedClues={state.collectedClues}
                      onSolve={(culprit) => handleSolve(culprit)}
                      onWrong={handleWrong}
                      onInteract={() => triggerDiscovery("pin")}
                      onJumpToMission={openMission}
                    />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showPhantomInterrupt && (
        <PhantomInterruptModal
          onContinue={() => setShowPhantomInterrupt(false)}
        />
      )}

      {showCertificate && (
        <CaseClosedCertificate
          state={state}
          onClose={() => setShowCertificate(false)}
          onReplay={startFreshInvestigation}
        />
      )}
    </>
  );
}
