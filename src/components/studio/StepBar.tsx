"use client";

import type { CoachBand } from "@/lib/input-coach";
import { cx } from "./ui";
import { useT } from "./useT";

const STEP_NUMBERS = [1, 2, 3, 4] as const;

/**
 * Step circles, the current step's title and the quality meter. Only the current title is shown: next to the output
 * panel the column is 600 px wide, and four titles never fitted there (they pushed the meter out of view).
 */
export function StepBar({
  step,
  onStep,
  quality,
  band,
  onQuality,
}: {
  step: number;
  onStep: (n: 1 | 2 | 3 | 4) => void;
  /** The Input Coach score (0–100): one number for all four steps. */
  quality: number;
  band: CoachBand;
  /** Opens the Input Coach, where the score is broken down. */
  onQuality: () => void;
}) {
  const t = useT().stepBar;
  const steps = STEP_NUMBERS.map((n) => ({ n, t: t.steps[n - 1] }));
  const current = steps.find((s) => s.n === step) ?? steps[0];
  const tone = band === "excellent" || band === "good" ? "lime" : band === "fair" ? "amber" : "low";
  return (
    <div className="sticky top-[56px] z-30 bg-ink-950/90 backdrop-blur border-b border-ink-600">
      <div className="px-4 lg:px-8 py-4 flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {steps.map((s) => (
            <div key={s.n} className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => onStep(s.n)}
                aria-label={t.stepAria(s.n, s.t)}
                aria-current={step === s.n ? "step" : undefined}
                className={cx(
                  "w-8 h-8 rounded-full grid place-items-center text-[12px] font-bold border transition",
                  step === s.n
                    ? "bg-lime text-black border-lime shadow-[0_0_12px_rgba(163,255,18,0.5)]"
                    : step > s.n
                      ? "bg-ink-800 border-ink-400 text-lime"
                      : "bg-ink-800 border-ink-600 text-zinc-500",
                )}
              >
                {s.n}
              </button>
              {s.n < 4 && <div className={cx("w-4 lg:w-8 xl:w-4 2xl:w-10 h-px", step > s.n ? "bg-lime" : "bg-ink-600")} />}
            </div>
          ))}
        </div>
        <div className="hidden sm:block min-w-0 flex-1 text-[12px] font-semibold tracking-wide text-white whitespace-nowrap" data-pm="step-title" aria-hidden>
          {current.t}
        </div>
        <button
          type="button"
          onClick={onQuality}
          title={t.qualityTitle}
          aria-label={`${t.qualityTitle} ${quality}/100`}
          data-pm="quality"
          className="ml-auto shrink-0 flex items-center gap-2 rounded-lg px-2 py-1.5 -my-1.5 -mr-2 hover:bg-ink-800 transition"
        >
          <span className="hidden sm:inline xl:hidden 2xl:inline text-[11px] text-zinc-500" aria-hidden>
            {t.quality}
          </span>
          <span className="block w-14 sm:w-20 xl:w-14 2xl:w-20 h-1.5 rounded-full bg-ink-600 overflow-hidden" aria-hidden>
            <span
              className={cx("block h-full transition-[width] duration-300", tone === "lime" ? "bg-lime" : tone === "amber" ? "bg-amber-400" : "bg-zinc-500")}
              style={{ width: `${quality}%` }}
            />
          </span>
          <span className={cx("text-[11px] font-mono tabular-nums", tone === "lime" ? "text-lime" : tone === "amber" ? "text-amber-400" : "text-zinc-300")} data-pm="quality-value" aria-hidden>
            {quality}%
          </span>
        </button>
      </div>
    </div>
  );
}
