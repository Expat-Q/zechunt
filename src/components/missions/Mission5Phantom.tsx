"use client";

import React, { useState } from "react";
import { CheckSquare, Lock, Pin, Square } from "lucide-react";
import {
  EVIDENCE_CLUES,
  SUSPECTS,
  evaluateAccusation,
  type ClueId,
  type SuspectId,
} from "@/lib/game/phantom";
import type { MissionId } from "@/lib/game/missions";

interface Props {
  collectedClues: ClueId[];
  onSolve: (culprit: SuspectId) => void;
  onWrong: (msg: string) => void;
  onInteract: () => void;
  onJumpToMission: (id: MissionId) => void;
}

export function Mission5Phantom({
  collectedClues,
  onSolve,
  onWrong,
  onInteract,
  onJumpToMission,
}: Props) {
  const [selectedSuspect, setSelectedSuspect] = useState<SuspectId | null>(null);
  const [selectedClues, setSelectedClues] = useState<ClueId[]>([]);

  const toggleClue = (id: ClueId) => {
    if (!collectedClues.includes(id)) return;
    onInteract();
    setSelectedClues((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAccuse = () => {
    if (!selectedSuspect) {
      onWrong("Select one of the four suspects first before filing your accusation.");
      return;
    }
    const res = evaluateAccusation(
      selectedSuspect,
      selectedClues,
      collectedClues
    );
    if (!res.correct) {
      onWrong(`${res.headline} ${res.explanation}`);
      return;
    }
    onSolve(selectedSuspect);
  };

  const missingCount = EVIDENCE_CLUES.length - collectedClues.length;

  return (
    <div className="space-y-6">
      {missingCount > 0 && (
        <div className="rounded-lg border border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950">
          <strong>{collectedClues.length}/4 Clues Collected.</strong> You need
          at least 2 incriminating clues to unmask The Phantom. Solve earlier
          cases to unlock locked evidence pins below!
        </div>
      )}

      {/* Step 1: Four Suspect Dossiers */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Step 1 · Cross-Examine the Four Suspects &amp; Select The Phantom
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SUSPECTS.map((s) => {
            const picked = selectedSuspect === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onInteract();
                  setSelectedSuspect(s.id);
                }}
                className={`flex gap-3 rounded-xl border-2 p-3 text-left transition ${
                  picked
                    ? "border-red-700 bg-red-50/90 shadow-md"
                    : "border-stone-300 bg-white hover:border-stone-600"
                }`}
              >
                <img
                  src={s.portrait}
                  alt={`${s.name} (${s.species})`}
                  className="h-20 w-20 shrink-0 rounded-lg border border-stone-300 object-cover bg-[#101624]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-base font-black text-stone-900">
                      {s.name}
                    </span>
                    <span className="rounded bg-stone-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-700">
                      {s.species}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-teal-900 font-semibold">
                    {s.occupation}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-stone-700">
                    &ldquo;{s.statement}&rdquo;
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-stone-500">
                    Alibi: {s.alibi}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Select Supporting Evidence Clues */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          Step 2 · Pin at Least 2 Collected Clues Contradicting Their Alibi
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {EVIDENCE_CLUES.map((clue) => {
            const owned = collectedClues.includes(clue.id);
            const checked = selectedClues.includes(clue.id);

            if (!owned) {
              return (
                <button
                  key={clue.id}
                  type="button"
                  onClick={() => onJumpToMission(clue.unlockedBy)}
                  className="flex items-center justify-between rounded-lg border border-dashed border-stone-400 bg-stone-200/60 p-3 text-left text-xs text-stone-600 hover:bg-stone-200"
                >
                  <span className="flex items-center gap-2 font-mono font-bold">
                    <Lock className="h-3.5 w-3.5" /> {clue.shortTag} (Locked)
                  </span>
                  <span className="underline">Solve case →</span>
                </button>
              );
            }

            return (
              <button
                key={clue.id}
                type="button"
                onClick={() => toggleClue(clue.id)}
                className={`rounded-lg border p-3 text-left transition ${
                  checked
                    ? "border-stone-900 bg-stone-900 text-parchment-50"
                    : "border-stone-300 bg-white text-stone-800 hover:border-stone-600"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold">
                    <Pin className="h-3 w-3 text-[#F4C44E]" />
                    {clue.title}
                  </span>
                  {checked ? (
                    <CheckSquare className="h-4 w-4 text-[#F4C44E]" />
                  ) : (
                    <Square className="h-4 w-4 opacity-50" />
                  )}
                </div>
                <p
                  className={`mt-1 text-[11px] leading-relaxed ${
                    checked ? "text-stone-300" : "text-stone-600"
                  }`}
                >
                  {clue.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleAccuse}
        className="w-full rounded-lg bg-red-800 px-4 py-3.5 font-serif text-base font-black tracking-wide text-parchment-50 shadow-md hover:bg-red-700 transition"
      >
        Unmask The Phantom &amp; Close Investigation
      </button>
    </div>
  );
}
