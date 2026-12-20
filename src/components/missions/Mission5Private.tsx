"use client";

import React, { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck } from "lucide-react";
import { DEMO_ADDRESSES } from "@/lib/game/missions";
import {
  buildZip321Uri,
  getUtf8ByteLength,
  ZCASH_MEMO_MAX_BYTES,
} from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onInteract: () => void;
}

const CANDIDATE_ADDRESSES = [
  {
    id: "transparent",
    label: "Public Transparent Address (t1)",
    address: DEMO_ADDRESSES.exposedTransparent,
  },
  {
    id: "unified_testnet",
    label: "Testnet Unified Address (utest1 · Shielded)",
    address: DEMO_ADDRESSES.merchantTestnetUnified,
  },
];

export function Mission5Private({ onSolve, onWrong, onInteract }: Props) {
  const [selectedAddrId, setSelectedAddrId] = useState<string>("unified_testnet");
  const [amountStr, setAmountStr] = useState<string>("0.025");
  const [memo, setMemo] = useState<string>("GRANT-2026-07");

  const chosen =
    CANDIDATE_ADDRESSES.find((c) => c.id === selectedAddrId) ??
    CANDIDATE_ADDRESSES[1];
  const amountNum = Number(amountStr);
  const memoBytes = getUtf8ByteLength(memo);

  const built = useMemo(
    () =>
      buildZip321Uri({
        address: chosen.address,
        amountZec: amountNum,
        memo,
        label: "ZecHunt Grant",
      }),
    [chosen.address, amountNum, memo]
  );

  const handleSubmit = () => {
    if (selectedAddrId !== "unified_testnet") {
      onWrong(
        "Never select a transparent t1 address for a private payment — it leaks amounts publicly and cannot carry encrypted memos."
      );
      return;
    }
    if (Math.abs(amountNum - 0.025) > 1e-9) {
      onWrong("Set the exact requested grant amount to 0.025 TAZ.");
      return;
    }
    if (!memo.trim()) {
      onWrong("Include a short, non-personal grant reference memo (e.g. GRANT-2026-07).");
      return;
    }
    if (memoBytes > ZCASH_MEMO_MAX_BYTES) {
      onWrong(`Memo exceeds Zcash's 512-byte limit (${memoBytes} bytes).`);
      return;
    }
    if (/@|passport|\+?\d{9,}/i.test(memo)) {
      onWrong(
        "Your memo looks like it contains PII (email, phone, or passport). Keep shielded memos minimal!"
      );
      return;
    }
    if (!built.valid) {
      onWrong(built.errors[0] ?? "Invalid ZIP-321 request.");
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="min-w-0 md:col-span-7 space-y-4 rounded-lg border border-stone-300 bg-white p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              1. Choose Recipient Address
            </p>
            <div className="mt-2 space-y-2">
              {CANDIDATE_ADDRESSES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onInteract();
                    setSelectedAddrId(c.id);
                  }}
                  className={`w-full min-w-0 overflow-hidden rounded-lg border p-2.5 text-left transition ${
                    selectedAddrId === c.id
                      ? "border-stone-900 bg-stone-900 text-parchment-50"
                      : "border-stone-300 bg-parchment-50 text-stone-800 hover:border-stone-500"
                  }`}
                >
                  <p className="text-xs font-semibold">{c.label}</p>
                  <p className="mt-0.5 break-all font-mono text-[10px] opacity-75">
                    {c.address}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-semibold text-stone-700">
                Amount (TAZ · Target: 0.025)
              </span>
              <input
                type="number"
                step="0.001"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-stone-700">Minimal Memo</span>
                <span className="font-mono text-[11px] text-stone-500">
                  {memoBytes}/{ZCASH_MEMO_MAX_BYTES}B
                </span>
              </div>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="e.g. GRANT-2026-07"
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
              />
            </label>
          </div>

          {built.errors.length > 0 && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-2.5 text-xs text-red-900">
              {built.errors.join(" ")}
            </div>
          )}
        </div>

        {/* Live Generated ZIP-321 QR Card */}
        <div className="md:col-span-5 flex flex-col items-center justify-between rounded-lg border border-stone-800 bg-desk-900 p-4 text-center text-parchment-100">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-brass-400">
            <ShieldCheck className="h-4 w-4" />
            Live ZIP-321 QR Output
          </div>

          <div className="my-3 rounded-lg bg-white p-3">
            {built.valid ? (
              <QRCodeSVG value={built.uri} size={148} level="M" />
            ) : (
              <div className="flex h-[148px] w-[148px] items-center justify-center text-xs text-red-700 font-mono">
                Fix errors to render QR
              </div>
            )}
          </div>

          <p className="w-full break-all rounded bg-black/40 p-2 font-mono text-[9px] text-stone-300">
            {built.uri}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-lg bg-stone-900 px-4 py-3 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
      >
        Seal Valid ZIP-321 Request &amp; Complete Investigation
      </button>
    </div>
  );
}
