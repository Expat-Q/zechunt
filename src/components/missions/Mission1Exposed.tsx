"use client";

import React, { useState } from "react";
import { Eye, Search, ShieldCheck, ShieldOff } from "lucide-react";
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
    label: "Receipt #A — Press Grant",
    amount: "1.40 ZEC",
    address: DEMO_ADDRESSES.journalistUnified,
    time: "22:14 UTC",
  },
  {
    id: "rcpt_b",
    label: "Receipt #B — Wharf Drop",
    amount: "0.85 ZEC",
    address: DEMO_ADDRESSES.exposedTransparent,
    time: "22:31 UTC",
  },
  {
    id: "rcpt_c",
    label: "Receipt #C — Legal Retainer",
    amount: "2.10 ZEC",
    address: DEMO_ADDRESSES.colleagueSapling,
    time: "22:47 UTC",
  },
];

const EXPOSURE_FIELDS = [
  { id: "recipient", label: "Recipient Address", exposedOnT: true },
  { id: "amount", label: "Exact ZEC Amount", exposedOnT: true },
  { id: "memo", label: "Encrypted Shielded Memo", exposedOnT: false },
  { id: "seed", label: "Sender's 24-Word Seed Phrase", exposedOnT: false },
];

export function Mission1Exposed({ onSolve, onWrong, onInteract }: Props) {
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [flaggedReceiptId, setFlaggedReceiptId] = useState<string | null>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  const inspectedReceipt = RECEIPTS.find((r) => r.id === inspectedId) ?? null;
  const decoded = inspectedReceipt
    ? inspectZcashAddress(inspectedReceipt.address)
    : null;

  const toggleField = (id: string) => {
    onInteract();
    setSelectedFields((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (flaggedReceiptId !== "rcpt_b") {
      onWrong(
        "Decode each receipt first — only one uses a public Base58Check transparent (t1) address."
      );
      return;
    }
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
      {/* Signature Interactive Privacy Visibility Lens */}
      <WhoCanSeeWhatLens onInteract={onInteract} />

      {/* Evidence Receipts */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Step 1 · Decode Each Receipt with the Zcash Address Forensics Tool
        </p>
        <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-3">
          {RECEIPTS.map((r) => {
            const isInspected = inspectedId === r.id;
            const isFlagged = flaggedReceiptId === r.id;
            return (
              <div
                key={r.id}
                className={`flex flex-col justify-between rounded-lg border p-3.5 transition ${
                  isFlagged
                    ? "border-red-700 bg-red-50 ring-2 ring-red-700/20"
                    : isInspected
                      ? "border-stone-800 bg-white"
                      : "border-stone-300 bg-parchment-50 hover:border-stone-500"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-sm font-bold text-stone-900">
                      {r.label}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-stone-500">
                      {r.time}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs font-semibold text-stone-800">
                    Amount: {r.amount}
                  </p>
                  <p className="mt-1.5 break-all rounded bg-stone-200/70 p-1.5 font-mono text-[10px] text-stone-700">
                    {r.address}
                  </p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onInteract();
                      setInspectedId(r.id);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-stone-400 bg-white px-2 py-1.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100"
                  >
                    <Search className="h-3 w-3" /> Decode
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onInteract();
                      setFlaggedReceiptId(r.id);
                    }}
                    className={`flex-1 rounded px-2 py-1.5 text-[11px] font-semibold transition ${
                      isFlagged
                        ? "bg-red-700 text-white"
                        : "bg-stone-900 text-parchment-100 hover:bg-stone-800"
                    }`}
                  >
                    {isFlagged ? "Flagged Leak" : "Flag as Leak"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Address Decoder Output */}
      <div className="rounded-lg border border-stone-800 bg-desk-900 p-4 text-parchment-100">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono uppercase tracking-wider text-brass-400">
            Live Zcash Address Forensic Decoder (bs58check + bech32m)
          </span>
          {decoded && (
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                decoded.isShielded
                  ? "bg-emerald-900/70 text-emerald-300"
                  : "bg-red-900/70 text-red-200"
              }`}
            >
              {decoded.isShielded ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <ShieldOff className="h-3.5 w-3.5" />
              )}
              {decoded.isShielded ? "SHIELDED" : "TRANSPARENT (PUBLIC)"}
            </span>
          )}
        </div>
        {decoded ? (
          <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <div>
              <span className="text-stone-400">Encoding:</span>{" "}
              <strong className="font-mono text-white">{decoded.encoding}</strong>
            </div>
            <div>
              <span className="text-stone-400">Pool:</span>{" "}
              <strong className="text-white">{decoded.poolLabel}</strong>
            </div>
            <div>
              <span className="text-stone-400">Encrypted Memo:</span>{" "}
              <strong className="text-white">
                {decoded.supportsMemo ? "Supported (512B)" : "Not Supported"}
              </strong>
            </div>
            <p className="sm:col-span-3 mt-1 rounded bg-black/30 p-2.5 font-mono text-[11px] text-stone-200">
              {decoded.publicExposureSummary}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-stone-400">
            Click &ldquo;Decode&rdquo; on any receipt above to run real
            Base58Check / Bech32 / Bech32m checksum validation.
          </p>
        )}
      </div>

      {/* Step 2: Select Publicly Exposed Fields */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Step 2 · Mark Exactly What Became Public On-Chain for the Leaked Receipt
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {EXPOSURE_FIELDS.map((f) => {
            const active = selectedFields.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleField(f.id)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "border-stone-900 bg-stone-900 text-parchment-50"
                    : "border-stone-300 bg-white text-stone-800 hover:border-stone-500"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5" />
                  {f.label}
                </span>
                <span className="font-mono text-[10px]">
                  {active ? "MARKED PUBLIC" : "UNMARKED"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-lg bg-stone-900 px-4 py-3 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
      >
        File Forensic Report &amp; Collect Clue 1
      </button>
    </div>
  );
}
