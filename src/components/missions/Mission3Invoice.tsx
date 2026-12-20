"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, FileCode2, ShieldAlert } from "lucide-react";
import { DEMO_ADDRESSES, MISSION3_TAMPERED_URI } from "@/lib/game/missions";
import { parseZip321Uri } from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onInteract: () => void;
}

export function Mission3Invoice({ onSolve, onWrong, onInteract }: Props) {
  const [stage, setStage] = useState<1 | 2>(1);
  const [parsedVisible, setParsedVisible] = useState(false);
  const [selectedRecipientIdx, setSelectedRecipientIdx] = useState<
    number | null
  >(null);
  const [verdict, setVerdict] = useState<string>("");

  const parsed = useMemo(() => parseZip321Uri(MISSION3_TAMPERED_URI), []);

  const handleFlagRecipient = () => {
    if (!parsedVisible) {
      onWrong("Click 'Run Live ZIP-321 Parser' first to reveal the hidden recipients.");
      return;
    }
    if (selectedRecipientIdx !== 1) {
      onWrong(
        "Select Recipient #1 (0.01 ZEC) — that's the unauthorized transparent address skimming funds."
      );
      return;
    }
    setStage(2);
  };

  const handleSubmit = () => {
    if (verdict !== "split_skim") {
      onWrong(
        "The total still equals 0.05 ZEC, but the URI silently splits 0.04 to Felix's bookstore and 0.01 to a transparent attacker address."
      );
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      {/* Clean 2-Step Indicator */}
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
          1. Parse &amp; Flag Rogue Recipient
        </button>
        <button
          type="button"
          onClick={() => {
            if (selectedRecipientIdx === 1) setStage(2);
          }}
          className={`rounded-md px-2.5 py-1 font-bold transition ${
            stage === 2 ? "bg-stone-900 text-[#F4C44E]" : "text-stone-500"
          }`}
        >
          2. Stamp Verdict
        </button>
      </div>

      {/* STAGE 1: COMPARE & PARSE */}
      {stage === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-stone-300 bg-white p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Expected Paper Invoice
              </p>
              <p className="mt-1 font-serif text-base font-bold text-stone-900">
                Velvet Ledger Books · Order #904
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-emerald-800">
                1 Recipient · Total: 0.05 ZEC
              </p>
              <p className="mt-2 truncate rounded bg-stone-100 px-2.5 py-1.5 font-mono text-[10px] text-stone-600">
                {DEMO_ADDRESSES.merchantUnified}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-stone-800 bg-[#101624] p-4 text-parchment-100">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F4C44E]">
                    Scanned Checkout QR
                  </p>
                  <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-stone-200">
                    Total: {parsed.totalAmountZec} ZEC
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 break-all font-mono text-[10px] text-stone-300">
                  {MISSION3_TAMPERED_URI}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setParsedVisible(true);
                }}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F4C44E] px-3 py-2 font-mono text-xs font-black text-stone-950 hover:bg-[#fbd471]"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                {parsedVisible ? "ZIP-321 Parsed Below ✓" : "Run Live ZIP-321 Parser"}
              </button>
            </div>
          </div>

          {parsedVisible && (
            <div className="space-y-3 rounded-xl border border-stone-300 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-stone-800">
                  Click the unauthorized recipient line:
                </p>
                <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                  <AlertTriangle className="h-3 w-3" /> {parsed.recipients.length}{" "}
                  recipients found
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {parsed.recipients.map((rec) => {
                  const selected = selectedRecipientIdx === rec.index;
                  return (
                    <button
                      key={rec.index}
                      type="button"
                      onClick={() => {
                        onInteract();
                        setSelectedRecipientIdx(rec.index);
                      }}
                      className={`rounded-xl border-2 p-3 text-left transition ${
                        selected
                          ? "border-red-700 bg-red-50"
                          : "border-stone-200 bg-parchment-50 hover:border-stone-500"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-stone-900">
                          Recipient #{rec.index} · {rec.amount} ZEC
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                            rec.addressInfo.isShielded
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-red-100 text-red-900"
                          }`}
                        >
                          {rec.addressInfo.isShielded ? "Unified" : "Transparent"}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate font-mono text-[10px] text-stone-600">
                        {rec.address}
                      </p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleFlagRecipient}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 font-serif text-sm font-bold text-parchment-50 hover:bg-stone-800 transition"
              >
                Flag Selected Recipient &amp; Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 2: IDENTIFY DISCREPANCY */}
      {stage === 2 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-950">
            <strong>Rogue Recipient Flagged:</strong> Recipient #1 diverts{" "}
            <span className="font-mono font-bold">0.01 ZEC</span> to a
            transparent <span className="font-mono font-bold">t1</span> address.
          </div>

          <p className="text-xs font-semibold text-stone-700">
            Select the exact attack pattern to stamp this invoice:
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              { id: "memo_overflow", label: "Memo exceeds 512 bytes" },
              {
                id: "split_skim",
                label:
                  "Split-recipient skim: 0.04 to store + 0.01 diverted to transparent attacker",
              },
              {
                id: "invalid_checksum",
                label: "Merchant Unified Address failed Bech32m checksum",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onInteract();
                  setVerdict(opt.id);
                }}
                className={`rounded-xl border-2 p-3.5 text-left text-xs font-medium transition ${
                  verdict === opt.id
                    ? "border-stone-900 bg-stone-900 text-parchment-50"
                    : "border-stone-300 bg-white text-stone-800 hover:border-stone-500"
                }`}
              >
                <ShieldAlert className="mb-1.5 h-3.5 w-3.5 opacity-70" />
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-xl bg-stone-900 px-4 py-3.5 font-serif text-sm font-bold text-parchment-50 hover:bg-stone-800 transition"
          >
            Quarantine Tampered QR &amp; Collect Clue 3
          </button>
        </div>
      )}
    </div>
  );
}
