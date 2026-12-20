"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, FileCode2, ShieldAlert } from "lucide-react";
import { DEMO_ADDRESSES, MISSION3_TAMPERED_URI } from "@/lib/game/missions";
import { parseZip321Uri } from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onInteract: () => void;
}

export function Mission3Invoice({ onSolve, onWrong, onInteract }: Props) {
  const [parsedVisible, setParsedVisible] = useState(false);
  const [selectedRecipientIdx, setSelectedRecipientIdx] = useState<number | null>(
    null
  );
  const [verdict, setVerdict] = useState<string>("");

  const parsed = useMemo(() => parseZip321Uri(MISSION3_TAMPERED_URI), []);

  const handleSubmit = () => {
    if (!parsedVisible) {
      onWrong("Run the live ZIP-321 parser first to inspect the hidden recipients.");
      return;
    }
    if (selectedRecipientIdx !== 1) {
      onWrong(
        "Select Recipient #1 (address.1) — that's the unauthorized second recipient skimming 0.01 ZEC to a transparent t1 address."
      );
      return;
    }
    if (verdict !== "split_skim") {
      onWrong(
        "The total still equals 0.05 ZEC, but the URI silently splits 0.04 to the store and 0.01 to an attacker's transparent address."
      );
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      {/* Paper Invoice vs Raw QR URI */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-stone-300 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Expected Paper Invoice
          </p>
          <p className="mt-1 font-serif text-base font-bold text-stone-900">
            Campus Bookstore · Order #904
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-emerald-800">
            1 Recipient · Total: 0.05 ZEC
          </p>
          <p className="mt-2 break-all rounded bg-stone-100 p-2 font-mono text-[10px] text-stone-700">
            {DEMO_ADDRESSES.merchantUnified}
          </p>
        </div>

        <div className="rounded-lg border border-stone-800 bg-desk-900 p-4 text-parchment-100">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-mono uppercase tracking-wider text-brass-400">
              Scanned Checkout QR (Raw ZIP-321 URI)
            </p>
            <span className="rounded bg-stone-800 px-2 py-0.5 font-mono text-[10px] text-stone-300">
              Total: {parsed.totalAmountZec} ZEC
            </span>
          </div>
          <p className="mt-2 break-all font-mono text-[10px] leading-relaxed text-stone-300">
            {MISSION3_TAMPERED_URI}
          </p>
          <button
            type="button"
            onClick={() => {
              onInteract();
              setParsedVisible(true);
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded bg-brass-500 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-brass-400"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            {parsedVisible ? "ZIP-321 Parsed Below" : "Run Live ZIP-321 Parser"}
          </button>
        </div>
      </div>

      {/* Live Parsed Recipient Table */}
      {parsedVisible && (
        <div className="space-y-3 rounded-lg border border-stone-300 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
              Step 1 · Click the Rogue Recipient Line Detected by ZIP-321 Parser
            </p>
            {parsed.warnings.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5" />
                {parsed.recipients.length} recipients detected
              </span>
            )}
          </div>

          <div className="space-y-2">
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
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    selected
                      ? "border-red-700 bg-red-50 ring-2 ring-red-700/20"
                      : "border-stone-200 bg-parchment-50 hover:border-stone-500"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-stone-900">
                      Recipient #{rec.index} · {rec.amount} ZEC
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        rec.addressInfo.isShielded
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-red-100 text-red-900"
                      }`}
                    >
                      {rec.addressInfo.poolLabel}
                    </span>
                  </div>
                  <p className="mt-1 break-all font-mono text-[10px] text-stone-600">
                    {rec.address}
                  </p>
                  {rec.memoDecodedUtf8 && (
                    <p className="mt-1 font-mono text-[10px] text-stone-500">
                      Decoded Memo: &ldquo;{rec.memoDecodedUtf8}&rdquo; ({rec.memoBytes} bytes)
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
              Step 2 · Identify the Exact Discrepancy
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {
                  id: "memo_overflow",
                  label: "Memo exceeds 512 bytes",
                },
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
                  className={`rounded-lg border p-3 text-left text-xs font-medium transition ${
                    verdict === opt.id
                      ? "border-stone-900 bg-stone-900 text-parchment-50"
                      : "border-stone-300 bg-parchment-50 text-stone-800 hover:border-stone-500"
                  }`}
                >
                  <ShieldAlert className="mb-1 h-3.5 w-3.5 opacity-70" />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-lg bg-stone-900 px-4 py-3 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
      >
        Quarantine Tampered QR &amp; Close Case 03
      </button>
    </div>
  );
}
