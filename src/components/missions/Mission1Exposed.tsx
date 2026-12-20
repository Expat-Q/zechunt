"use client";

import React, { useState } from "react";
import { ArrowRight, Eye, ShieldCheck, ShieldOff } from "lucide-react";
import { WhoCanSeeWhatLens } from "@/components/game/WhoCanSeeWhatLens";
import { DEMO_ADDRESSES } from "@/lib/game/missions";
import { inspectZcashAddress } from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onInteract: () => void;
}

const RECEIPTS = [
  {
    id: "rcpt_a",
    label: "Receipt #A",
    subtitle: "Press Grant",
    amount: "1.40 ZEC",
    address: DEMO_ADDRESSES.journalistUnified,
    time: "22:14 UTC",
  },
  {
    id: "rcpt_b",
    label: "Receipt #B",
    subtitle: "Wharf Drop",
    amount: "0.85 ZEC",
    address: DEMO_ADDRESSES.exposedTransparent,
    time: "22:31 UTC",
  },
  {
    id: "rcpt_c",
    label: "Receipt #C",
    subtitle: "Legal Retainer",
    amount: "2.10 ZEC",
    address: DEMO_ADDRESSES.colleagueSapling,
    time: "22:47 UTC",
  },
];

const EXPOSURE_FIELDS = [
  { id: "recipient", label: "Recipient Address" },
  { id: "amount", label: "Exact ZEC Amount" },
  { id: "memo", label: "Encrypted Shielded Memo" },
  { id: "seed", label: "Sender's 24-Word Seed Phrase" },
];

export function Mission1Exposed({ onSolve, onWrong, onInteract }: Props) {
  const [stage, setStage] = useState<1 | 2>(1);
  const [showLens, setShowLens] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("rcpt_a");
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  const activeReceipt =
    RECEIPTS.find((r) => r.id === selectedId) ?? RECEIPTS[0];
  const decoded = inspectZcashAddress(activeReceipt.address);

  const toggleField = (id: string) => {
    onInteract();
    setSelectedFields((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleFlagAndContinue = () => {
    onInteract();
    if (selectedId !== "rcpt_b") {
      onWrong(
        `${activeReceipt.label} is shielded (${decoded.poolLabel}). Tap the other receipts to find the public transparent (t1) address.`
      );
      return;
    }
    setStage(2);
  };

  const handleSubmit = () => {
    const exactMatch =
      selectedFields.length === 2 &&
      selectedFields.includes("recipient") &&
      selectedFields.includes("amount");
    if (!exactMatch) {
      onWrong(
        "Transparent (t1) transactions expose the Recipient Address and Exact ZEC Amount on-chain — they do NOT support encrypted memos and never expose seed phrases."
      );
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      {/* Clean 2-Step Progress Pill + Optional Privacy Lens Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-stone-200/80 p-1 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setStage(1)}
            className={`rounded-md px-2.5 py-1 font-bold transition ${
              stage === 1
                ? "bg-stone-900 text-[#F4C44E]"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            1. Find Leaked Receipt
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedId === "rcpt_b") setStage(2);
            }}
            className={`rounded-md px-2.5 py-1 font-bold transition ${
              stage === 2
                ? "bg-stone-900 text-[#F4C44E]"
                : "text-stone-500"
            }`}
          >
            2. Mark Public Data
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onInteract();
            setShowLens((v) => !v);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition ${
            showLens
              ? "border-teal-700 bg-teal-900 text-teal-100"
              : "border-stone-400 bg-white text-stone-800 hover:border-stone-800"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          {showLens ? "Hide Privacy Lens" : "Open Privacy Lens"}
        </button>
      </div>

      {/* Collapsible Who-Can-See-What Privacy Lens (Clean, On-Demand) */}
      {showLens && <WhoCanSeeWhatLens onInteract={onInteract} />}

      {/* STAGE 1: TAP A RECEIPT -> INSTANT AUTO-DECODE -> FLAG LEAK */}
      {stage === 1 && (
        <div className="space-y-4">
          <p className="text-xs font-medium text-stone-600">
            Tap each receipt to inspect its address automatically, then flag the
            one that leaked publicly on-chain.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {RECEIPTS.map((r) => {
              const active = selectedId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onInteract();
                    setSelectedId(r.id);
                  }}
                  className={`rounded-xl border-2 p-3.5 text-left transition ${
                    active
                      ? "border-stone-900 bg-white shadow-md"
                      : "border-stone-300 bg-parchment-50 hover:border-stone-500"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-sm font-bold text-stone-900">
                      {r.label}
                    </span>
                    <span className="font-mono text-[10px] text-stone-500">
                      {r.time}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">{r.subtitle}</p>
                  <p className="mt-1.5 font-mono text-xs font-bold text-stone-900">
                    {r.amount}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live Auto-Decoded Inspector for Selected Receipt */}
          <div className="rounded-xl border border-stone-800 bg-[#101624] p-4 text-parchment-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#F4C44E]">
                {activeReceipt.label} · {decoded.encoding}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                  decoded.isShielded
                    ? "bg-emerald-900/70 text-emerald-300"
                    : "bg-red-900/80 text-red-200"
                }`}
              >
                {decoded.isShielded ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <ShieldOff className="h-3.5 w-3.5" />
                )}
                {decoded.isShielded ? "SHIELDED" : "TRANSPARENT (PUBLIC)"}
              </span>
            </div>

            <p className="mt-2 break-all rounded bg-black/35 px-2.5 py-1.5 font-mono text-[11px] text-stone-300">
              {activeReceipt.address}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-200">
              {decoded.publicExposureSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={handleFlagAndContinue}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
          >
            Flag {activeReceipt.label} as the Public Leak
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* STAGE 2: MARK WHAT BECAME PUBLIC ON-CHAIN */}
      {stage === 2 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-950">
            <strong>Confirmed Leak:</strong> Receipt #B used a transparent{" "}
            <span className="font-mono font-bold">t1</span> address (0.85 ZEC).
            Select the <strong>2 fields</strong> that became publicly visible on
            the blockchain.
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {EXPOSURE_FIELDS.map((f) => {
              const active = selectedFields.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => toggleField(f.id)}
                  className={`flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-xs font-semibold transition ${
                    active
                      ? "border-stone-900 bg-stone-900 text-parchment-50"
                      : "border-stone-300 bg-white text-stone-800 hover:border-stone-500"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="font-mono text-[10px]">
                    {active ? "PUBLIC" : "—"}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-xl bg-stone-900 px-4 py-3.5 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
          >
            Close Case 01 &amp; Collect Clue 1
          </button>
        </div>
      )}
    </div>
  );
}
