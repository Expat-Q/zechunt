"use client";

import React, { useState } from "react";
import { MISSION4_CHAIN_DATA } from "@/lib/zcash/protocol";

interface Props {
  onSolve: () => void;
  onWrong: (msg: string) => void;
  onInteract: () => void;
}

export function Mission4Balance({ onSolve, onWrong, onInteract }: Props) {
  const [rescanHeight, setRescanHeight] = useState<number>(
    MISSION4_CHAIN_DATA.restoredWrongHeight
  );

  const {
    nu7Height,
    tipHeight,
    estimatedFirstUseHeight,
    restoredWrongHeight,
    safeMinHeight,
    safeMaxHeight,
  } = MISSION4_CHAIN_DATA;

  const minSlider = 3_480_000;
  const maxSlider = tipHeight;
  const pct = (h: number) =>
    Math.max(0, Math.min(100, ((h - minSlider) / (maxSlider - minSlider)) * 100));

  const isInSafeWindow =
    rescanHeight >= safeMinHeight && rescanHeight <= safeMaxHeight;
  const skipsFunds = rescanHeight > estimatedFirstUseHeight;

  const handleSubmit = () => {
    if (skipsFunds) {
      onWrong(
        `Height ${rescanHeight.toLocaleString()} is STILL after the Nov 20, 2026 funding block (~${estimatedFirstUseHeight.toLocaleString()}). Drag the slider earlier!`
      );
      return;
    }
    if (!isInSafeWindow) {
      if (rescanHeight > safeMaxHeight) {
        onWrong(
          `Height ${rescanHeight.toLocaleString()} is too close to the funding block without a multi-day safety buffer. Set it at or below ${safeMaxHeight.toLocaleString()}.`
        );
      } else {
        onWrong(
          `Height ${rescanHeight.toLocaleString()} scans before NU7 (${nu7Height.toLocaleString()}), wasting sync time on an era before the wallet existed. Stay between ${safeMinHeight.toLocaleString()} and ${safeMaxHeight.toLocaleString()}.`
        );
      }
      return;
    }
    onSolve();
  };

  return (
    <div className="space-y-5">
      {/* Shared ZecRecall Multi-Era Evidence Card */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-300 bg-white p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
            Wallet First Funded
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-stone-900">
            Nov 20, 2026
          </p>
          <p className="font-mono text-[11px] text-stone-600">
            Est. Block ~{estimatedFirstUseHeight.toLocaleString()} (25s era)
          </p>
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-red-700">
            User&rsquo;s Wrong Restore Height
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-red-900">
            Block {restoredWrongHeight.toLocaleString()}
          </p>
          <p className="font-mono text-[11px] text-red-700">
            Legacy 75s calculator error
          </p>
        </div>

        <div className="rounded-lg border border-stone-800 bg-desk-900 p-3.5 text-parchment-100">
          <p className="text-[10px] font-mono uppercase tracking-wider text-brass-400">
            Your Selected Rescan Height
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-white">
            Block {rescanHeight.toLocaleString()}
          </p>
          <p className="font-mono text-[11px] text-stone-300">
            {skipsFunds
              ? "STILL SKIPS FUNDING BLOCK!"
              : isInSafeWindow
                ? "COVERS WINDOW WITH SAFE BUFFER"
                : rescanHeight > safeMaxHeight
                  ? "NEEDS EARLIER SAFETY BUFFER"
                  : "BEFORE NU7 (EXTRA SCAN TIME)"}
          </p>
        </div>
      </div>

      {/* Interactive Timeline Scrubber */}
      <div className="rounded-lg border border-stone-300 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
          Drag the Rescan Marker Left to Recover the Skipped Post-NU7 Window
        </p>

        {/* Visual Track */}
        <div className="relative mt-6 mb-8 h-10 rounded-lg bg-stone-100 border border-stone-200">
          {/* Safe Window Highlight */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-500/20 border-x border-emerald-600/50"
            style={{
              left: `${pct(safeMinHeight)}%`,
              width: `${pct(safeMaxHeight) - pct(safeMinHeight)}%`,
            }}
          />

          {/* Skipped Window Highlight */}
          <div
            className="absolute top-2 bottom-2 bg-amber-500/35 border border-amber-600 rounded-sm"
            style={{
              left: `${pct(estimatedFirstUseHeight)}%`,
              width: `${pct(restoredWrongHeight) - pct(estimatedFirstUseHeight)}%`,
            }}
          />

          {/* NU7 Marker */}
          <div
            className="absolute -top-5 -translate-x-1/2 text-[10px] font-mono text-stone-600"
            style={{ left: `${pct(nu7Height)}%` }}
          >
            NU7 (25s)
          </div>

          {/* Funding Block Pin */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-stone-900"
            style={{ left: `${pct(estimatedFirstUseHeight)}%` }}
          />
          <div
            className="absolute -bottom-5 -translate-x-1/2 text-[10px] font-mono font-bold text-stone-900"
            style={{ left: `${pct(estimatedFirstUseHeight)}%` }}
          >
            Funded ~3.59M
          </div>

          {/* User's Current Slider Pin */}
          <div
            className={`absolute -top-1 -bottom-1 w-1.5 -translate-x-1/2 rounded-full ${
              skipsFunds ? "bg-red-600" : "bg-emerald-600"
            }`}
            style={{ left: `${pct(rescanHeight)}%` }}
          />
        </div>

        <input
          type="range"
          min={minSlider}
          max={maxSlider}
          step={1000}
          value={rescanHeight}
          onChange={(e) => {
            onInteract();
            setRescanHeight(Number(e.target.value));
          }}
          className="w-full accent-stone-900"
          aria-label="Rescan birthday height slider"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-stone-500">
          <span>3,480,000</span>
          <span>NU7: 3,543,405</span>
          <span>Tip: 3,696,933</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-lg bg-stone-900 px-4 py-3 font-serif text-sm font-bold tracking-wide text-parchment-50 hover:bg-stone-800 transition"
      >
        Execute Safe Rescan &amp; Close Case 04
      </button>
    </div>
  );
}
