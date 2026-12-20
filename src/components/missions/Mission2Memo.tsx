"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Eraser, Lock } from "lucide-react";
import { MISSION2_MEMO_TOKENS } from "@/lib/game/missions";
import { encodeZip321Memo, ZCASH_MEMO_MAX_BYTES } from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onRedact: () => void;
}

export function Mission2Memo({ onSolve, onWrong, onRedact }: Props) {
  const [stage, setStage] = useState<1 | 2>(1);
  const [redactedIds, setRedactedIds] = useState<string[]>([]);
  const [viewerAnswer, setViewerAnswer] = useState<string>("");

  const toggleToken = (id: string) => {
    onRedact();
    setRedactedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const survivingText = useMemo(
    () =>
      MISSION2_MEMO_TOKENS.filter((t) => !redactedIds.includes(t.id))
        .map((t) => t.text)
        .join(" | "),
    [redactedIds]
  );

  const encoded = useMemo(
    () => encodeZip321Memo(survivingText),
    [survivingText]
  );

  const validateRedaction = (): boolean => {
    const expectedRedacted = MISSION2_MEMO_TOKENS.filter(
      (t) => t.isSensitivePii
    ).map((t) => t.id);
    const missing = expectedRedacted.filter((id) => !redactedIds.includes(id));
    const over = MISSION2_MEMO_TOKENS.filter(
      (t) => t.isRequiredReference && redactedIds.includes(t.id)
    );

    if (missing.length > 0) {
      onWrong(
        "Personal data is still visible! Click Full Name, Passport #, and Home Address to redact them."
      );
      return false;
    }
    if (over.length > 0) {
      onWrong(
        "Keep INV-2026-4418 and Plan: Pro-Annual visible so the merchant can match the order."
      );
      return false;
    }
    return true;
  };

  const handleNextStage = () => {
    if (validateRedaction()) setStage(2);
  };

  const handleSubmit = () => {
    if (!validateRedaction()) {
      setStage(1);
      return;
    }
    if (viewerAnswer !== "recipient_and_vk") {
      onWrong(
        "Shielded memos are hidden from the public chain, but readable by the recipient AND anyone holding their Incoming or Full Viewing Key (IVK/FVK)."
      );
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      {/* Clean 2-Step Indicator */}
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
            1. Redact PII
          </button>
          <button
            type="button"
            onClick={handleNextStage}
            className={`rounded-md px-2.5 py-1 font-bold transition ${
              stage === 2
                ? "bg-stone-900 text-[#F4C44E]"
                : "text-stone-500"
            }`}
          >
            2. Confirm Who Can Read It
          </button>
        </div>
        <span className="font-mono text-xs font-bold text-stone-700">
          {encoded.byteLength} / {ZCASH_MEMO_MAX_BYTES} UTF-8 bytes
        </span>
      </div>

      {/* STAGE 1: REDACTION PEN */}
      {stage === 1 && (
        <div className="space-y-4">
          <p className="text-xs text-stone-600">
            Click the <strong>3 sensitive personal items</strong> to black them
            out while keeping the 2 order details intact.
          </p>

          <div className="rounded-xl border-2 border-dashed border-stone-400 bg-white p-4">
            <div className="flex flex-wrap gap-2.5">
              {MISSION2_MEMO_TOKENS.map((token) => {
                const isRedacted = redactedIds.includes(token.id);
                return (
                  <button
                    key={token.id}
                    type="button"
                    onClick={() => toggleToken(token.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs transition ${
                      isRedacted
                        ? "bg-stone-950 text-stone-950 line-through select-none hover:bg-stone-800"
                        : "border border-stone-300 bg-parchment-100 text-stone-900 hover:border-red-700 hover:bg-red-50"
                    }`}
                  >
                    <Eraser
                      className={`h-3.5 w-3.5 ${
                        isRedacted ? "text-[#F4C44E]" : "text-stone-500"
                      }`}
                    />
                    <span>{token.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-lg bg-[#101624] p-3 text-parchment-100">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#F4C44E]">
                <span>LIVE ZIP-321 BASE64URL MEMO</span>
                <span>{encoded.withinLimit ? "VALID <= 512B" : "OVER LIMIT"}</span>
              </div>
              <p className="mt-1 truncate font-mono text-[11px] text-stone-200">
                {encoded.base64url || "(empty memo)"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextStage}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 font-serif text-sm font-bold text-parchment-50 hover:bg-stone-800 transition"
          >
            Confirm Clean Memo &amp; Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* STAGE 2: WHO CAN DECRYPT */}
      {stage === 2 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-950">
            <strong>Clean Memo Ready ({encoded.byteLength} bytes):</strong>{" "}
            <span className="font-mono">{survivingText}</span>
          </div>

          <p className="text-xs font-semibold text-stone-700">
            Who can still decrypt this shielded memo on-chain?
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {
                id: "public",
                label: "Anyone browsing a public Zcash block explorer",
              },
              {
                id: "recipient_and_vk",
                label:
                  "The recipient AND anyone holding their Incoming / Full Viewing Key (IVK/FVK)",
              },
              {
                id: "nobody",
                label: "Nobody — shielded memos are permanently unreadable",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onRedact();
                  setViewerAnswer(opt.id);
                }}
                className={`rounded-xl border-2 p-3.5 text-left text-xs font-medium transition ${
                  viewerAnswer === opt.id
                    ? "border-stone-900 bg-stone-900 text-parchment-50"
                    : "border-stone-300 bg-white text-stone-800 hover:border-stone-500"
                }`}
              >
                <Lock className="mb-1.5 h-3.5 w-3.5 opacity-70" />
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-xl bg-stone-900 px-4 py-3.5 font-serif text-sm font-bold text-parchment-50 hover:bg-stone-800 transition"
          >
            Close Case 02 &amp; Collect Clue 2
          </button>
        </div>
      )}
    </div>
  );
}
