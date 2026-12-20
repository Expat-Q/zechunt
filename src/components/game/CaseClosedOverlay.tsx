"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Award, Check, Copy, Download, RotateCcw, X } from "lucide-react";
import {
  getAccuracyPercent,
  getCompletedCount,
  getDetectiveRank,
  getTotalScore,
  type GameState,
} from "@/lib/game/engine";
import { MISSIONS } from "@/lib/game/missions";
import { ACHIEVEMENTS } from "@/lib/game/phantom";
import { AgentZ } from "./AgentZ";

interface Props {
  state: GameState;
  onClose: () => void;
  onReplay: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(1, Math.floor(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export function CaseClosedCertificate({ state, onClose, onReplay }: Props) {
  const [detectiveName, setDetectiveName] = useState("DETECTIVE");
  const [copied, setCopied] = useState(false);

  const totalScore = getTotalScore(state);
  const completedCount = getCompletedCount(state);
  const accuracy = getAccuracyPercent(state);
  const rank = getDetectiveRank(totalScore);
  const elapsed = formatDuration(
    (state.completedAtMs ?? Date.now()) - state.startedAtMs
  );

  const shareText = `ZecHunt: The Phantom Case — ${detectiveName || "DETECTIVE"} · ${rank.title.toUpperCase()} (${rank.badge}) · ${completedCount}/${MISSIONS.length} Cases Solved · ${accuracy}% Accuracy · ${elapsed} · ${state.achievements.length} Badges · THE PHANTOM HAS BEEN CAUGHT.`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#101624";
    ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = "#F4C44E";
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 912, 492);

    ctx.fillStyle = "#F4C44E";
    ctx.font = "bold 20px monospace";
    ctx.fillText("ZECHUNT · THE PHANTOM CASE · BUREAU COMMENDATION", 60, 82);

    ctx.fillStyle = "#FAF4E8";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText(detectiveName.trim() || "DETECTIVE", 60, 152);

    ctx.fillStyle = "#5EEAD4";
    ctx.font = "bold 28px monospace";
    ctx.fillText(`${rank.badge} · ${rank.title.toUpperCase()}`, 60, 202);

    ctx.fillStyle = "#E8DFD1";
    ctx.font = "22px monospace";
    ctx.fillText(`Cases Solved: ${completedCount}/${MISSIONS.length}`, 60, 275);
    ctx.fillText(`Accuracy: ${accuracy}%`, 60, 315);
    ctx.fillText(`Investigation Time: ${elapsed}`, 60, 355);
    ctx.fillText(`Score: ${totalScore} pts · ${state.achievements.length} Badges`, 60, 395);

    ctx.fillStyle = "#34D399";
    ctx.font = "bold 26px monospace";
    ctx.fillText("THE PHANTOM HAS BEEN CAUGHT.", 60, 468);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "zechunt-detective-card.png";
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="paper-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border-4 border-[#C99A2E] p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-stone-600 hover:bg-stone-200"
          aria-label="Close certificate"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <AgentZ variant="victory" state="celebrate" />
          <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.25em] text-emerald-800">
            THE PHANTOM HAS BEEN CAUGHT
          </p>
          <h2 className="mt-1 font-serif text-3xl font-black text-stone-900">
            {rank.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
            <span className="rounded-full bg-stone-900 px-3 py-1 font-bold text-[#F4C44E]">
              {rank.badge} · {totalScore} PTS
            </span>
            <span className="rounded-full bg-stone-200 px-3 py-1 font-semibold text-stone-800">
              {completedCount}/{MISSIONS.length} Cases
            </span>
            <span className="rounded-full bg-stone-200 px-3 py-1 font-semibold text-stone-800">
              {accuracy}% Accuracy
            </span>
            <span className="rounded-full bg-stone-200 px-3 py-1 font-semibold text-stone-800">
              {elapsed}
            </span>
          </div>

          <input
            type="text"
            value={detectiveName}
            onChange={(e) => setDetectiveName(e.target.value.slice(0, 24))}
            placeholder="Your Detective Name (optional)"
            className="mt-4 w-full max-w-xs rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-center font-mono text-xs font-bold text-stone-900"
          />
        </div>

        {/* Achievement Badges */}
        <div className="mt-5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Unlocked Achievements ({state.achievements.length}/{ACHIEVEMENTS.length})
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = state.achievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-lg border p-2.5 text-left ${
                    unlocked
                      ? "border-[#C99A2E] bg-white"
                      : "border-stone-300 bg-stone-200/60 opacity-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-stone-900">
                    <Award
                      className={`h-3.5 w-3.5 ${
                        unlocked ? "text-amber-600" : "text-stone-400"
                      }`}
                    />
                    {ach.title}
                  </div>
                  <p className="mt-0.5 text-[10px] text-stone-600">
                    {ach.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-parchment-50 hover:bg-stone-800"
          >
            <Download className="h-4 w-4 text-[#F4C44E]" /> Download PNG Card
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-400 bg-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-stone-800 hover:bg-stone-100"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied!" : "Copy Summary"}
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-400 bg-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-stone-800 hover:bg-stone-100"
          >
            <RotateCcw className="h-4 w-4" /> Play Again
          </button>
        </div>
      </motion.div>
    </div>
  );
}
