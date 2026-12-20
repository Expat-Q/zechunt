"use client";

import React from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

interface Props {
  onContinue: () => void;
}

export function PhantomInterruptModal({ onContinue }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-xl border-2 border-teal-400/70 bg-[#070d16] p-6 text-teal-100 shadow-[0_0_50px_rgba(45,212,191,0.22)]"
      >
        <div className="flex items-center gap-2 border-b border-teal-500/30 pb-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
          <Terminal className="h-4 w-4 animate-pulse" />
          INCOMING ANONYMOUS TRANSMISSION
        </div>

        <div className="mt-5 space-y-3 font-mono text-sm leading-relaxed text-teal-50">
          <p>&ldquo;You&rsquo;re getting closer, Agent Z.</p>
          <p>But you&rsquo;re still looking at the wrong evidence.&rdquo;</p>
          <p className="text-right font-bold text-[#F4C44E]">— The Phantom</p>
        </div>

        <p className="mt-4 text-[11px] text-stone-400">
          Your office terminal flickers back to normal. Keep collecting clues to
          expose who is behind the midnight incidents.
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="mt-5 w-full rounded-lg bg-teal-400 py-2.5 font-mono text-xs font-black uppercase tracking-wider text-stone-950 hover:bg-teal-300 transition"
        >
          Continue Investigation →
        </button>
      </motion.div>
    </div>
  );
}
