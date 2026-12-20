"use client";

import React, { useMemo, useState } from "react";
import { Eraser, Lock } from "lucide-react";
import { MISSION2_MEMO_TOKENS } from "@/lib/game/missions";
import { encodeZip321Memo, ZCASH_MEMO_MAX_BYTES } from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onRedact: () => void;
}

export function Mission2Memo({ onSolve, onWrong, onRedact }: Props) {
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

  const handleSubmit = () => {
    const expectedRedacted = MISSION2_MEMO_TOKENS.filter((t) => t.isSensitivePii).map(
      (t) => t.id
    );
    const missingRedaction = expectedRedacted.filter(
      (id) => !redactedIds.includes(id)
    );
    const overRedacted = MISSION2_MEMO_TOKENS.filter(
      (t) => t.isRequiredReference && redactedIds.includes(t.id)
    );

    if (missingRedaction.length > 0) {
      onWrong(
        "Sensitive personal data is still unredacted! Black out the buyer's Full Name, Passport #, and Home Address."
      );
      return;
    }
    if (overRedacted.length > 0) {
      onWrong(
        "You redacted required invoice metadata! Keep INV-2026-4418 and Plan: Pro-Annual so the merchant can reconcile payment."
      );
      return;
    }
    if (viewerAnswer !== "recipient_and_vk") {
      onWrong(
        "Check who can decrypt a shielded memo: NOT the public blockchain, and NOT only the recipient — anyone holding the recipient's Incoming or Full Viewing Key (IVK/FVK) can decrypt it."
      );
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      {/* Interactive Archival Memo Redaction Slip */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Step 1 · Click Sensitive PII Tokens to Redact Them from the Shielded Memo
          </p>
          <span className="font-mono text-xs font-semibold text-stone-700">
            {encoded.byteLength} / {ZCASH_MEMO_MAX_BYTES} UTF-8 bytes
          </span>
        </div>

        <div className="mt-2 rounded-lg border-2 border-dashed border-stone-400 bg-white p-4">
          <div className="flex flex-wrap gap-2.5">
            {MISSION2_MEMO_TOKENS.map((token) => {
              const isRedacted = redactedIds.includes(token.id);
              return (
                <button
                  key={token.id}
                  type="button"
                  onClick={() => toggleToken(token.id)}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-2 font-mono text-xs transition ${
                    isRedacted
                      ? "bg-stone-950 text-stone-950 line-through select-none hover:bg-stone-800"
                      : "border border-stone-300 bg-parchment-100 text-stone-900 hover:border-red-700 hover:bg-red-50"
                  }`}
                  title={isRedacted ? "Click to unredact" : "Click to redact"}
                >
                  <Eraser
                    className={`h-3.5 w-3.5 ${
                      isRedacted ? "text-brass-400" : "text-stone-500"
                    }`}
                  />
                  <span>{token.text}</span>
                </button>
              );
            })}
          </div>

          {/* Live ZIP-321 Unpadded Base64url Preview */}
          <div className="mt-4 rounded bg-desk-900 p-3 text-parchment-100">
            <div className="flex items-center justify-between text-[11px] font-mono text-brass-400">
              <span>LIVE ZIP-321 UNPADDED BASE64URL MEMO</span>
              <span>{encoded.withinLimit ? "VALID <= 512B" : "OVER LIMIT"}</span>
            </div>
            <p className="mt-1.5 break-all font-mono text-[11px] text-stone-200">
              {encoded.base64url || "(empty memo)"}
            </p>
          </div>
        </div>
      </div>

      {/* Step 2: Protocol Accuracy Verification */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Step 2 · Who Can Decrypt a Zcash Shielded Memo On-Chain?
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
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
              className={`rounded-lg border p-3 text-left text-xs font-medium transition ${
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
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-lg bg-stone-900 px-4 py-3 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
      >
        Approve Redacted Memo &amp; Close Case 02
      </button>
    </div>
  );
}
