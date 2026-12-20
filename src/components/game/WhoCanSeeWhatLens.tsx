"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import {
  PERSPECTIVE_META,
  WHO_CAN_SEE_WHAT_SCENARIOS,
  type ObserverPerspective,
  type TxPoolFlow,
} from "@/lib/game/phantom";

interface Props {
  onInteract?: () => void;
}

const PERSPECTIVES: ObserverPerspective[] = [
  "public_chain",
  "sender",
  "recipient_vk",
  "external_provider",
];

export function WhoCanSeeWhatLens({ onInteract }: Props) {
  const [flow, setFlow] = useState<TxPoolFlow>("z_to_z");
  const [perspective, setPerspective] =
    useState<ObserverPerspective>("public_chain");

  const scenario =
    WHO_CAN_SEE_WHAT_SCENARIOS.find((s) => s.id === flow) ??
    WHO_CAN_SEE_WHAT_SCENARIOS[3];
  const fields = scenario.perspectives[perspective];

  return (
    <div className="rounded-xl border-2 border-stone-800 bg-[#101624] p-4 text-parchment-100 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4C44E]">
            INTERACTIVE PRIVACY LENS · EDUCATIONAL SIMULATION
          </span>
          <h3 className="font-serif text-base font-bold text-white">
            Who Can See What?
          </h3>
        </div>
        <span className="rounded bg-teal-950 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-300">
          {scenario.shortTag}
        </span>
      </div>

      {/* Transaction Flow Selector (t->t, t->z, z->t, z->z) */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {WHO_CAN_SEE_WHAT_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => {
              onInteract?.();
              setFlow(sc.id);
            }}
            className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
              flow === sc.id
                ? "bg-[#F4C44E] text-stone-950"
                : "bg-white/5 text-stone-300 hover:bg-white/10"
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-stone-300">
        {scenario.summary}
      </p>

      {/* Observer Perspective Switcher */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {PERSPECTIVES.map((p) => {
          const meta = PERSPECTIVE_META[p];
          const active = perspective === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => {
                onInteract?.();
                setPerspective(p);
              }}
              className={`rounded-lg border p-2 text-left transition ${
                active
                  ? "border-teal-400 bg-teal-950/70 text-white"
                  : "border-white/10 bg-black/25 text-stone-400 hover:border-white/25 hover:text-stone-200"
              }`}
            >
              <p className="font-mono text-[11px] font-bold">{meta.label}</p>
              <p className="mt-0.5 text-[10px] opacity-75">{meta.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Live Field Visibility Matrix */}
      <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {fields.map((f) => (
          <div
            key={f.label}
            className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-xs transition ${
              f.visible
                ? "border-amber-400/35 bg-amber-950/25 text-parchment-50"
                : "border-emerald-500/30 bg-emerald-950/25 text-emerald-100"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider opacity-80">
                {f.visible ? (
                  <Eye className="h-3 w-3 text-amber-300" />
                ) : (
                  <EyeOff className="h-3 w-3 text-emerald-400" />
                )}
                <span>{f.label}</span>
              </div>
              <p
                className={`mt-1 font-mono text-xs font-bold ${
                  f.visible ? "text-amber-200" : "text-emerald-300"
                }`}
              >
                {f.visible ? (
                  f.value
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" /> {f.value}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-[10px] text-stone-400">{f.reason}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-stone-400">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-400" />
        Notice: Even in fully shielded (z → z) transactions, txid, confirmation
        block, and network fee remain public — and querying an external API
        exposes your lookup metadata.
      </p>
    </div>
  );
}
