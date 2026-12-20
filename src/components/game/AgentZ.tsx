"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  AGENT_Z_ASSETS,
  DETECTIVE_PROFILE,
  STATE_STYLES,
  type AgentZState,
} from "@/lib/game/character";

interface AgentZProps {
  state: AgentZState;
  line?: string;
  badgeText?: string;
  variant?: "hero" | "companion" | "victory";
  dismissed?: boolean;
  onDismiss?: () => void;
  onRestore?: () => void;
}

export function AgentZ({
  state,
  line,
  badgeText,
  variant = "companion",
  dismissed = false,
  onDismiss,
  onRestore,
}: AgentZProps) {
  const prefersReduced = useReducedMotion();
  const style = STATE_STYLES[state];
  const src = AGENT_Z_ASSETS[state];

  // Hero placement on Title Screen: prominent transparent PNG integrated into office scene
  if (variant === "hero") {
    return (
      <div className="relative flex flex-col items-center">
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex items-end justify-center"
        >
          <div className="pointer-events-none absolute -bottom-2 h-10 w-56 rounded-full bg-amber-400/20 blur-xl" />
          <motion.img
            key={state}
            src={src}
            alt={`${DETECTIVE_PROFILE.name} (${state})`}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="relative z-10 h-64 w-auto max-w-[290px] object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.75)] sm:h-80 sm:max-w-[340px]"
          />
        </motion.div>

        {line && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.25 }}
            className={`relative z-20 -mt-3 w-full max-w-[340px] rounded-xl border ${style.border} bg-[#12192A]/95 p-3.5 shadow-2xl backdrop-blur-sm`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-sm font-bold text-[#FAF4E8]">
                {DETECTIVE_PROFILE.name}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${style.tagBg} ${style.tagText}`}
              >
                {badgeText ?? style.defaultTag}
              </span>
            </div>
            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-parchment-200">
              &ldquo;{line}&rdquo;
            </p>
          </motion.div>
        )}
      </div>
    );
  }

  // Victory placement on Final Bureau Commendation Certificate
  if (variant === "victory") {
    return (
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="flex justify-center"
      >
        <img
          src={src}
          alt={`${DETECTIVE_PROFILE.name} celebrating`}
          className="h-36 w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)] sm:h-44"
        />
      </motion.div>
    );
  }

  // Compact Gameplay & HQ Companion Bar (never obstructs evidence; skippable dialogue)
  if (dismissed && onRestore) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onRestore}
          className="inline-flex items-center gap-2 rounded-full border border-[#F4C44E]/45 bg-[#12192A]/95 px-3 py-1.5 font-mono text-xs font-bold text-amber-200 shadow hover:border-amber-300"
        >
          <img
            src={src}
            alt={DETECTIVE_PROFILE.name}
            className="h-6 w-6 object-contain"
          />
          Show Agent Z
        </button>
      </div>
    );
  }

  const reactionAnimate = prefersReduced
    ? { opacity: 1, scale: 1 }
    : state === "retry"
      ? { opacity: 1, x: [0, -5, 5, -3, 0], scale: 1 }
      : state === "discover" || state === "celebrate"
        ? { opacity: 1, y: [6, -5, 0], scale: [0.92, 1.06, 1] }
        : { opacity: 1, y: [4, 0], scale: [0.94, 1] };

  return (
    <div
      className={`relative flex items-center gap-3 rounded-xl border ${style.border} bg-[#12192A]/95 px-3.5 py-2.5 shadow-lg backdrop-blur-sm sm:gap-4`}
    >
      {/* Gentle idle breathing isolated on outer wrapper so expression swaps never stall */}
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -2.5, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-16 w-16 shrink-0 items-end justify-center sm:h-20 sm:w-20"
      >
        <motion.img
          key={state}
          src={src}
          alt={`${DETECTIVE_PROFILE.name} (${state})`}
          initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
          animate={reactionAnimate}
          transition={{ duration: 0.26, ease: "easeOut" }}
          className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]"
        />
      </motion.div>

      <div className="min-w-0 flex-1 pr-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-sm font-bold text-[#FAF4E8]">
            {DETECTIVE_PROFILE.name}
          </span>
          <span
            className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${style.tagBg} ${style.tagText}`}
          >
            {badgeText ?? style.defaultTag}
          </span>
        </div>
        {line && (
          <p className="mt-1 text-xs leading-relaxed text-parchment-200/95">
            &ldquo;{line}&rdquo;
          </p>
        )}
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="absolute right-2.5 top-2.5 rounded p-1 text-stone-400 hover:bg-white/10 hover:text-white"
          aria-label="Skip Agent Z dialogue"
          title="Hide dialogue"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
