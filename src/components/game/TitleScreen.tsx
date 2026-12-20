"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CloudRain, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { DETECTIVE_PROFILE } from "@/lib/game/character";
import { AgentZ } from "./AgentZ";

interface Props {
  hasProgress: boolean;
  completedCount: number;
  totalMissions: number;
  soundEnabled: boolean;
  ambienceEnabled: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onToggleSound: () => void;
  onToggleAmbience: () => void;
}

const DUST_PARTICLES = [
  { id: 1, left: "14%", top: "24%", size: 4, dur: 7, delay: 0 },
  { id: 2, left: "26%", top: "48%", size: 3, dur: 9, delay: 1.2 },
  { id: 3, left: "38%", top: "31%", size: 5, dur: 8, delay: 2.1 },
  { id: 4, left: "58%", top: "22%", size: 3, dur: 10, delay: 0.5 },
  { id: 5, left: "72%", top: "42%", size: 4, dur: 7.5, delay: 1.8 },
  { id: 6, left: "84%", top: "28%", size: 3, dur: 8.5, delay: 2.8 },
  { id: 7, left: "22%", top: "68%", size: 4, dur: 9.5, delay: 0.9 },
  { id: 8, left: "64%", top: "60%", size: 3, dur: 6.8, delay: 1.5 },
];

export function TitleScreen({
  hasProgress,
  completedCount,
  totalMissions,
  soundEnabled,
  ambienceEnabled,
  onStartNew,
  onContinue,
  onToggleSound,
  onToggleAmbience,
}: Props) {
  const prefersReduced = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -16, y: ny * -10 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0b0f1a]"
    >
      {/* Full-bleed Illustrated 2.5D Detective Office Backdrop with Subtle Parallax */}
      <motion.div
        animate={prefersReduced ? undefined : { x: parallax.x, y: parallax.y }}
        transition={{ type: "spring", stiffness: 60, damping: 20 }}
        className="pointer-events-none absolute -inset-6 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/art/office-title-bg.jpg')" }}
      />

      {/* Atmospheric Noir Lighting Vignette & Amber Banker-Lamp Cone */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090d17]/90 via-[#0b101d]/65 to-[#090d17]/50" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d17]/90 via-transparent to-[#090d17]/55" />
      <motion.div
        animate={prefersReduced ? undefined : { opacity: [0.22, 0.34, 0.22] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-12 left-[15%] h-[420px] w-[420px] rounded-full bg-amber-400/20 blur-3xl"
      />

      {/* Floating Golden Dust Motes */}
      {!prefersReduced &&
        DUST_PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            className="pointer-events-none absolute rounded-full bg-amber-200/50"
            style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
            animate={{
              y: [0, -24, 0],
              x: [0, 10, -6, 0],
              opacity: [0.15, 0.65, 0.15],
            }}
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

      {/* Main Title Stage */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-6 py-10 lg:grid-cols-12">
        {/* Left: Custom Illustrated Game Title + Integrated Game Menu */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 space-y-6"
        >
          {/* Blinking Incoming-Case Bureau Tag */}
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#12192b]/85 px-3.5 py-1.5 backdrop-blur-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
            </span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
              FIVE CASES · FOUR SUSPECTS · ONE PHANTOM
            </span>
          </div>

          {/* Custom Illustrated SVG Game Logo */}
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <svg
                viewBox="0 0 72 72"
                className="h-16 w-16 shrink-0 drop-shadow-[0_6px_16px_rgba(229,185,76,0.35)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="brassShield" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F5D06B" />
                    <stop offset="100%" stopColor="#B8831A" />
                  </linearGradient>
                </defs>
                <path
                  d="M36 5 L62 15 V35 C62 50 51 61 36 67 C21 61 10 50 10 35 V15 Z"
                  fill="#121A2C"
                  stroke="url(#brassShield)"
                  strokeWidth="4"
                />
                <circle
                  cx="33"
                  cy="33"
                  r="11"
                  fill="#1C2942"
                  stroke="#F5D06B"
                  strokeWidth="3"
                />
                <line
                  x1="41"
                  y1="41"
                  x2="51"
                  y2="51"
                  stroke="#F5D06B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M29 29 H37 L29 37 H37"
                  fill="none"
                  stroke="#5EEAD4"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <h1 className="font-serif text-5xl font-black tracking-tight text-[#FAF4E8] drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] sm:text-6xl">
                  ZEC<span className="text-[#F4C44E]">HUNT</span>
                </h1>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-teal-300/95 sm:text-sm">
                  THE PHANTOM CASE
                </p>
              </div>
            </div>
          </div>

          <p className="max-w-lg text-sm leading-relaxed text-parchment-200/90 sm:text-base">
            Step into Agent Z&rsquo;s midnight office. Inspect real Zcash
            addresses, redact leaked memos, expose split-QR skims, and rescue
            lost balances across five interactive case files.
          </p>

          {/* Integrated Game Menu Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center pt-1">
            {hasProgress ? (
              <>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center justify-center gap-2.5 rounded-lg border-2 border-[#F4C44E] bg-[#F4C44E] px-6 py-3.5 font-serif text-base font-black tracking-wide text-[#121622] shadow-[0_8px_24px_rgba(244,196,78,0.3)] hover:bg-[#fbd471]"
                >
                  <Play className="h-5 w-5 fill-current" />
                  Continue Investigation ({completedCount}/{totalMissions})
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onStartNew}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-parchment-300/40 bg-[#141c2e]/90 px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-parchment-100 hover:border-amber-400/70 hover:text-amber-200"
                >
                  <RotateCcw className="h-4 w-4" /> New Case File
                </motion.button>
              </>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center justify-center gap-2.5 rounded-lg border-2 border-[#F4C44E] bg-[#F4C44E] px-7 py-3.5 font-serif text-lg font-black tracking-wide text-[#121622] shadow-[0_8px_28px_rgba(244,196,78,0.35)] hover:bg-[#fbd471]"
              >
                <Play className="h-5 w-5 fill-current" />
                Start Investigation
              </motion.button>
            )}

            <button
              type="button"
              onClick={() => setShowHowToPlay(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-teal-400/35 bg-[#101828]/85 px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-teal-200 hover:border-teal-300 hover:bg-[#162238]"
            >
              <BookOpen className="h-4 w-4" /> How to Play
            </button>
          </div>

          {/* Compact Audio Controls Integrated at Desk Edge */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                soundEnabled
                  ? "border-amber-400/40 bg-[#151d30]/90 text-amber-200"
                  : "border-stone-700 bg-[#101420]/80 text-stone-400"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              SFX: {soundEnabled ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={onToggleAmbience}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                ambienceEnabled
                  ? "border-teal-400/50 bg-[#10222e]/90 text-teal-200"
                  : "border-stone-700 bg-[#101420]/80 text-stone-400"
              }`}
            >
              <CloudRain className="h-3.5 w-3.5" />
              Office Rain: {ambienceEnabled ? "ON" : "OFF"}
            </button>
          </div>
        </motion.div>

        {/* Right: Agent Z Prominent Transparent Character Composition */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="lg:col-span-5 flex justify-center lg:justify-end"
        >
          <AgentZ
            variant="hero"
            state={hasProgress ? "think" : "greet"}
            badgeText={hasProgress ? "WELCOME BACK" : "PARTNER"}
            line={
              hasProgress
                ? `Welcome back, detective! ${completedCount} of ${totalMissions} files are closed — ready to crack the rest?`
                : DETECTIVE_PROFILE.welcomeLine
            }
          />
        </motion.div>
      </div>

      {/* Archival Field Manual ("How to Play") Overlay */}
      {showHowToPlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="paper-card relative w-full max-w-lg rounded-xl border-2 border-[#C99A2E] p-6"
          >
            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-stone-600 hover:bg-stone-200"
              aria-label="Close field manual"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-800">
              BUREAU FIELD MANUAL
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900">
              How to Investigate
            </h2>
            <ol className="mt-4 space-y-2.5 text-sm text-stone-800 list-decimal pl-5">
              <li>
                <strong>Pick a pinned Case Folder</strong> from the Headquarters
                corkboard.
              </li>
              <li>
                <strong>Use real Zcash forensic tools</strong> — decode
                addresses, redact PII from shielded memos, parse split ZIP-321
                invoices, scrub NU7 block timelines, and seal a private QR code.
              </li>
              <li>
                <strong>Close all 5 files</strong> with minimal hints and errors
                to earn <strong>RANK S: Master Zcash Sleuth</strong>.
              </li>
            </ol>
            <p className="mt-4 rounded-lg bg-stone-200/80 p-3 font-mono text-[11px] text-stone-700">
              100% browser-based · Fictional cases using real Zcash checksum and
              ZIP-321 protocol logic · No real ZEC or wallet required.
            </p>
            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="mt-5 w-full rounded-lg bg-stone-900 py-2.5 font-serif text-sm font-bold text-parchment-50 hover:bg-stone-800"
            >
              Got It, Detective
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
