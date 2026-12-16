"use client";

import { Cpu, Sparkles } from "lucide-react";
import { STACK, STACK_LABELS, STACK_SUGGESTIONS, type StackKey } from "@/lib/data";
import type { StudioState } from "@/lib/types";
import { Card, Pill, SectionLabel, Spinner, StepHeader, cx } from "./ui";
import { useT } from "./useT";

export function Step2Stack({
  s,
  toggle,
  onSuggest,
  suggesting,
  aiPicks,
  aiWhy,
  cost = 1,
  aiOn = true,
  soonLabel = "",
}: {
  s: StudioState;
  toggle: (key: StackKey, v: string) => void;
  onSuggest: () => void;
  suggesting: boolean;
  aiPicks: string[] | null;
  aiWhy: string;
  /** Credit cost of one stack suggestion. */
  cost?: number;
  /** false while the AI buttons cannot work: the button is marked "soon" (a click explains instead of calling). */
  aiOn?: boolean;
  soonLabel?: string;
}) {
  const t = useT().step2;
  // The badge says where a pick comes from: an AI suggestion made in this session, or the project type's own recommendation.
  const suggested = aiPicks ?? STACK_SUGGESTIONS[s.projectType] ?? STACK_SUGGESTIONS["saas-dash"];
  const badge = aiPicks ? t.aiPick : t.recommended;
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <StepHeader icon={<Cpu className="w-5 h-5 text-violet-400" aria-hidden />} title={t.title} subtitle={t.subtitle} />
        <button
          type="button"
          onClick={onSuggest}
          disabled={suggesting}
          data-pm="suggest"
          className={cx("h-9 px-3 rounded-lg bg-ink-800 border border-ink-400 text-[12px] font-medium flex items-center gap-1.5 disabled:opacity-60", !aiOn && "text-zinc-400")}
        >
          {suggesting ? <Spinner className="w-3.5 h-3.5" /> : <Sparkles className={cx("w-3.5 h-3.5", aiOn ? "text-lime" : "text-zinc-500")} aria-hidden />}
          {t.suggest}
          {aiOn ? (
            <span className="text-zinc-500 font-normal">{t.cost(cost)}</span>
          ) : (
            <span className="px-1.5 py-px rounded-full bg-ink-950 border border-ink-400 text-[9px] font-semibold text-zinc-400">{soonLabel}</span>
          )}
        </button>
      </div>
      {aiWhy && <p className="text-[12px] text-zinc-400 -mt-2">{aiWhy}</p>}

      {(Object.keys(STACK) as StackKey[]).map((key) => (
        <Card key={key} className="p-5">
          <div className="flex items-center justify-between mb-3">
            <SectionLabel>{STACK_LABELS[key]}</SectionLabel>
            <div className="text-[10px] text-zinc-500">{t.selected(s[key].length)}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            {STACK[key].map((opt) => (
              <Pill key={opt} active={s[key].includes(opt)} onClick={() => toggle(key, opt)}>
                {opt}
                {suggested.includes(opt) && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-lime text-black text-[9px] font-bold">{badge}</span>
                )}
              </Pill>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
