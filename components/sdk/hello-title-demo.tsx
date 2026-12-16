"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { HelloTitle } from "./hello-title";

const LEAD = "A system of reusable components and interaction patterns for building conversational commerce experiences across web and mobile.";
const PLATFORMS = ["Web", "Android", "iOS", "Flutter", "React Native"];

// Playground only: the Overview header (desktop and mobile) with a replay button.
export function HelloTitleDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <button
        onClick={() => setRun((n) => n + 1)}
        className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-[13px] font-medium text-white"
      >
        <RotateCcw className="size-3.5" />
        Replay
      </button>

      <div key={run} className="flex w-full flex-col gap-6 lg:flex-row">
        {/* Desktop header */}
        <div className="min-h-[220px] flex-1 rounded-[24px] bg-white p-10 text-neutral-900 ring-1 ring-black/[0.06]">
          <p className="mb-6 text-[12px] font-medium text-neutral-400">Desktop</p>
          <HelloTitle size={48}>
            <p className="mt-3 max-w-[540px] text-[17px] leading-relaxed text-neutral-500">{LEAD}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {PLATFORMS.map((p) => (
                <span key={p} className="rounded-full px-3 py-1 text-[12.5px] text-neutral-700 ring-1 ring-inset ring-neutral-200">
                  {p}
                </span>
              ))}
            </div>
          </HelloTitle>
        </div>

        {/* Mobile header */}
        <div className="mx-auto w-[390px] max-w-full rounded-[24px] bg-white px-5 py-10 text-center text-neutral-900 ring-1 ring-black/[0.06]">
          <p className="mb-6 text-[12px] font-medium text-neutral-400">Mobile</p>
          <p className="text-[13px] font-medium text-neutral-400">Getting started</p>
          <HelloTitle size={40} align="center" className="mt-2.5">
            <p className="mt-3 text-[17px] leading-relaxed text-neutral-500">{LEAD}</p>
          </HelloTitle>
        </div>
      </div>
    </div>
  );
}
