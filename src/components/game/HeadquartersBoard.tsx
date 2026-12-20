"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  CloudRain,
  Eye,
  Home,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { WhoCanSeeWhatLens } from "./WhoCanSeeWhatLens";
import {
  getCompletedCount,
  getDetectiveRank,
  getTotalScore,
  type GameState,
} from "@/lib/game/engine";
import { MISSIONS, type MissionId } from "@/lib/game/missions";
import { AgentZ } from "./AgentZ";

interface Props {
  state: GameState;
  ambienceEnabled: boolean;
  onOpenMission: (id: MissionId) => void;
  onBackToTitle: () => void;
  onToggleSound: () => void;
  onToggleAmbience: () => void;
  onResetAll: () => void;
  onOpenCertificate: () => void;
}

const FOLDER_TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];

export function HeadquartersBoard({
  state,
  ambienceEnabled,
  onOpenMission,
  onBackToTitle,
  onToggleSound,
  onToggleAmbience,
  onResetAll,
  onOpenCertificate,
}: Props) {
  const [showNotebook, setShowNotebook] = useState(false);
  const [showLensModal, setShowLensModal] = useState(false);

  const totalScore = getTotalScore(state);
  const completedCount = getCompletedCount(state);
  const rank = getDetectiveRank(totalScore);
  const allSolved = completedCount === MISSIONS.length;

  const companionLine = allSolved
    ? "Every single case on the corkboard is stamped CLOSED! Open your Bureau Commendation Certificate below."
    : completedCount === 0
      ? "Click any pinned manila folder on the corkboard to open our first investigation. Red yarn connects every solved clue."
      : `${completedCount} of ${MISSIONS.length} files closed! Pick the next open folder on the corkboard to keep the trail warm.`;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0c111d]">
      {/* Illustrated Corkboard & Wooden Desk HQ Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat opacity-55"
        style={{ backgroundImage: "url('/art/hq-corkboard-bg.jpg')" }}
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0a0f1c]/80 via-[#0d1424]/45 to-[#0b0e17]/92" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-4 py-5 sm:px-6">
        {/* Top Integrated Game HUD (No SaaS Navbar) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToTitle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-[#12192a]/90 px-3 py-1.5 font-mono text-xs font-bold text-amber-200 hover:border-amber-300"
            >
              <Home className="h-3.5 w-3.5" /> Title
            </button>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-amber-300/90">
                INVESTIGATION HEADQUARTERS
              </p>
              <h1 className="font-serif text-xl font-black text-[#FAF4E8]">
                Case Corkboard · The Phantom Case
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-lg border border-[#D4A017]/50 bg-[#141c2e]/95 px-3 py-1.5 font-mono text-xs">
              <span className="font-bold text-[#F4C44E]">{rank.badge}</span>
              <span className="mx-2 text-stone-500">|</span>
              <span className="text-parchment-100">
                {completedCount}/{MISSIONS.length} Solved ·{" "}
                {state.collectedClues.length}/4 Clues · {totalScore} pts
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowLensModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-[#1a1826]/90 px-3 py-1.5 font-mono text-xs font-bold text-amber-200 hover:border-amber-300"
            >
              <Eye className="h-3.5 w-3.5" /> Privacy Lens
            </button>

            <button
              type="button"
              onClick={() => setShowNotebook(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-400/40 bg-[#10222f]/90 px-3 py-1.5 font-mono text-xs font-bold text-teal-200 hover:border-teal-300"
            >
              <BookOpen className="h-3.5 w-3.5" /> Notebook ({completedCount})
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="rounded-lg border border-white/15 bg-[#12192a]/90 p-2 text-parchment-200 hover:border-amber-400/60"
              aria-label="Toggle SFX"
              title="Toggle SFX"
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-amber-300" />
              ) : (
                <VolumeX className="h-4 w-4 text-stone-500" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleAmbience}
              className="rounded-lg border border-white/15 bg-[#12192a]/90 p-2 text-parchment-200 hover:border-teal-400/60"
              aria-label="Toggle Rain Ambience"
              title="Toggle Office Rain Ambience"
            >
              <CloudRain
                className={`h-4 w-4 ${
                  ambienceEnabled ? "text-teal-300" : "text-stone-500"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onResetAll}
              className="rounded-lg border border-white/15 bg-[#12192a]/90 p-2 text-stone-400 hover:text-white"
              aria-label="Reset progress"
              title="Reset All Progress"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Center: Physical Corkboard with Red Evidence Strings & Pinned Case Folders */}
        <div className="relative my-6 rounded-2xl border-4 border-[#5a3b22] bg-[#2a1d13]/75 p-5 shadow-[inset_0_0_60px_rgba(0,0,0,0.7),0_20px_50px_rgba(0,0,0,0.6)] sm:p-8">
          {/* Red Investigation Yarn SVG Connecting Cases (Desktop) */}
          <svg
            viewBox="0 0 1000 340"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            aria-hidden="true"
          >
            <path
              d="M 165 88 Q 330 40 500 88 T 835 88"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="3"
              strokeDasharray="8 6"
              opacity={0.75}
            />
            <path
              d="M 835 88 Q 760 200 660 250 L 340 250"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="3"
              strokeDasharray="8 6"
              opacity={0.75}
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MISSIONS.map((m, idx) => {
              const prog = state.progress[m.id];
              const tilt = FOLDER_TILTS[idx % FOLDER_TILTS.length];
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  whileHover={{ y: -6, rotate: 0, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onOpenMission(m.id)}
                  className={`group relative flex flex-col justify-between rounded-lg border border-[#d1bfa3] bg-[#F4EAD8] p-4 pt-6 text-left text-stone-900 shadow-[0_12px_28px_rgba(0,0,0,0.55)] transition ${tilt}`}
                >
                  {/* Manila Folder Top Tab */}
                  <span className="absolute -top-3 left-3 rounded-t-md border border-b-0 border-[#c9b492] bg-[#E8D8BC] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-stone-700">
                    {m.code}
                  </span>

                  {/* Red / Brass Pushpin */}
                  <span
                    className={`absolute -top-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-white/60 shadow ${
                      prog.completed ? "bg-emerald-600" : "bg-red-700"
                    }`}
                  />

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif text-lg font-black leading-tight text-stone-900 group-hover:text-amber-900">
                        {m.title}
                      </h2>
                      {prog.completed ? (
                        <span className="stamp-badge shrink-0 rounded border-2 border-emerald-800 px-1.5 py-0.5 font-mono text-[10px] font-black text-emerald-800">
                          SOLVED
                        </span>
                      ) : (
                        <span className="shrink-0 rounded bg-amber-900/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-950">
                          OPEN
                        </span>
                      )}
                    </div>

                    <p className="mt-1 font-mono text-[11px] font-semibold text-teal-900">
                      {m.subtitle}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-700">
                      {m.briefing}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-300/80 pt-2.5 font-mono text-[11px]">
                    <span className="text-stone-600">
                      {prog.completed ? `Score: ${prog.score}/100` : "Click to inspect →"}
                    </span>
                    <span className="font-bold text-stone-900 group-hover:translate-x-0.5 transition">
                      OPEN FILE
                    </span>
                  </div>
                </motion.button>
              );
            })}

            {/* 6th Corkboard Slot: Bureau Rank Badge / Final Commendation Card */}
            <div className="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#D4A017]/50 bg-[#141b2d]/85 p-5 text-center text-parchment-100">
              <Award
                className={`h-10 w-10 ${
                  allSolved ? "text-[#F4C44E]" : "text-stone-500"
                }`}
              />
              <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
                {rank.badge} · {rank.title}
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-white">
                {totalScore} PTS · {state.achievements.length}/6 BADGES
              </p>
              {allSolved ? (
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="mt-3 rounded-lg bg-[#F4C44E] px-4 py-2 font-serif text-xs font-black text-stone-950 hover:bg-[#fbd471]"
                >
                  View Final Certificate →
                </button>
              ) : (
                <p className="mt-1.5 text-[11px] text-stone-400">
                  Close all {MISSIONS.length} files to unlock your Bureau
                  Commendation Card.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Wooden Desk Ledge: Agent Z Companion */}
        <AgentZ
          state={allSolved ? "celebrate" : completedCount === 0 ? "greet" : "think"}
          badgeText={allSolved ? "ALL CASES CLOSED" : "HEADQUARTERS"}
          line={companionLine}
        />
      </div>

      {/* Who Can See What? Privacy Lens Modal from HQ */}
      {showLensModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowLensModal(false)}
              className="absolute right-3 top-3 z-10 rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"
              aria-label="Close privacy lens"
            >
              <X className="h-4 w-4" />
            </button>
            <WhoCanSeeWhatLens />
          </div>
        </div>
      )}

      {/* Detective Notebook Modal (Collected Privacy Lessons) */}
      {showNotebook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="paper-card relative max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-xl border-2 border-[#C99A2E] p-6"
          >
            <button
              type="button"
              onClick={() => setShowNotebook(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-stone-600 hover:bg-stone-200"
              aria-label="Close notebook"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-800">
              AGENT Z&rsquo;S FIELD NOTEBOOK
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900">
              Collected Zcash Privacy Clues
            </h2>
            <div className="mt-4 space-y-3">
              {MISSIONS.map((m) => {
                const solved = state.progress[m.id].completed;
                return (
                  <div
                    key={m.id}
                    className={`rounded-lg border p-3.5 ${
                      solved
                        ? "border-emerald-700/40 bg-white"
                        : "border-stone-300 bg-stone-200/60 opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                      <span>
                        {m.code} · {m.title}
                      </span>
                      <span
                        className={
                          solved ? "text-emerald-800" : "text-stone-500"
                        }
                      >
                        {solved ? "DISCOVERED" : "UNSOLVED"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                      {solved
                        ? m.realWorldLesson
                        : "Crack this case file on the corkboard to record the privacy lesson."}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
