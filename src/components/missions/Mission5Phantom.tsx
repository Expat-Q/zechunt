"use client";

import React, { useState } from "react";
import { ArrowRight, CheckSquare, Lock, Pin, Square } from "lucide-react";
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
  const [stage, setStage] = useState<1 | 2>(1);
  const [selectedSuspect, setSelectedSuspect] = useState<SuspectId | null>(
    null
  );
  const [selectedClues, setSelectedClues] = useState<ClueId[]>([]);

  const chosenSuspectObj = SUSPECTS.find((s) => s.id === selectedSuspect);

  const toggleClue = (id: ClueId) => {
    if (!collectedClues.includes(id)) return;
    onInteract();
    setSelectedClues((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleContinueToClues = () => {
    if (!selectedSuspect) {
      onWrong("Select one of the four suspects first.");
      return;
    }
    setStage(2);
  };

  const handleAccuse = () => {
    if (!selectedSuspect) {
      setStage(1);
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
            1. Choose Suspect
          </button>
          <button
            type="button"
            onClick={handleContinueToClues}
            className={`rounded-md px-2.5 py-1 font-bold transition ${
              stage === 2 ? "bg-stone-900 text-[#F4C44E]" : "text-stone-500"
            }`}
          >
            2. Pin 2 Clues ({selectedClues.length}/2)
          </button>
        </div>
        <span className="font-mono text-xs font-bold text-stone-600">
          {collectedClues.length}/4 Clues Collected
        </span>
      </div>

      {/* STAGE 1: CHOOSE SUSPECT */}
      {stage === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                      ? "border-red-700 bg-red-50 shadow-md"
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
                    <p className="font-mono text-[10px] font-semibold text-teal-900">
                      {s.occupation}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-stone-700">
                      &ldquo;{s.statement}&rdquo;
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleContinueToClues}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 font-serif text-sm font-bold text-parchment-50 hover:bg-stone-800 transition"
          >
            {chosenSuspectObj
              ? `Accuse ${chosenSuspectObj.name} & Select Supporting Clues`
              : "Select a Suspect to Continue"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* STAGE 2: PIN 2 SUPPORTING CLUES */}
      {stage === 2 && (
        <div className="space-y-4">
          {chosenSuspectObj && (
            <div className="flex items-center justify-between rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs">
              <span>
                Accusing:{" "}
                <strong className="font-serif text-sm text-stone-900">
                  {chosenSuspectObj.name} ({chosenSuspectObj.species})
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setStage(1)}
                className="font-mono text-[11px] font-bold text-stone-600 underline hover:text-stone-900"
              >
                Change suspect
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {EVIDENCE_CLUES.map((clue) => {
              const owned = collectedClues.includes(clue.id);
              const checked = selectedClues.includes(clue.id);

              if (!owned) {
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={() => onJumpToMission(clue.unlockedBy)}
                    className="flex items-center justify-between rounded-xl border border-dashed border-stone-400 bg-stone-200/60 p-3 text-left text-xs text-stone-600 hover:bg-stone-200"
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
                  className={`rounded-xl border-2 p-3 text-left transition ${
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

          <button
            type="button"
            onClick={handleAccuse}
            className="w-full rounded-xl bg-red-800 px-4 py-3.5 font-serif text-base font-black tracking-wide text-parchment-50 shadow-md hover:bg-red-700 transition"
          >
            Unmask The Phantom &amp; Close Investigation
          </button>
        </div>
      )}
    </div>
  );
}
