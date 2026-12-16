"use client";

import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { useState } from "react";
import { MONETIZATION, PROJECT_CATEGORIES } from "@/lib/data";
import type { CoachResult } from "@/lib/input-coach";
import type { StudioState } from "@/lib/types";
import { InputCoach } from "./InputCoach";
import { Card, Input, Pill, SectionLabel, Spinner, StepHeader, Textarea, cx } from "./ui";
import { useT } from "./useT";

/** How many project types step 1 shows before "show all". */
const FIRST_TYPES = 12;

export function Step1Idea({
  s,
  patch,
  onProjectType,
  toggle,
  onEnhance,
  enhancing,
  cost = 1,
  onNotify,
  coach,
  onStep,
  aiOn = true,
  soonLabel = "",
}: {
  s: StudioState;
  patch: (p: Partial<StudioState>) => void;
  /** Picking a type loads its recommended stack, features and experts (handled by the Studio, with undo). */
  onProjectType: (id: string) => void;
  toggle: (key: "monetization", v: string) => void;
  onEnhance: () => void;
  enhancing: boolean;
  /** Credit cost of one Enhance call. */
  cost?: number;
  /** Studio toast (used by the Input Coach's example ideas). */
  onNotify?: (message: string, ms?: number) => void;
  /** The quality score and its checklist (shown by the Input Coach). */
  coach: CoachResult;
  onStep: (n: 1 | 2 | 3 | 4) => void;
  /** false while the AI buttons cannot work: Enhance is marked "soon" (a click explains instead of calling). */
  aiOn?: boolean;
  /** The word for "soon" on a paused AI button. */
  soonLabel?: string;
}) {
  const t = useT().step1;
  // Twelve types fit without scrolling; the rest open in place, so nothing depends on the side menu (hidden on phones).
  const [allTypes, setAllTypes] = useState(false);
  const types = PROJECT_CATEGORIES.flatMap((c) => c.items);
  const selectedIndex = types.findIndex((p) => p.id === s.projectType);
  const shownTypes = allTypes || selectedIndex >= FIRST_TYPES ? types : types.slice(0, FIRST_TYPES);
  return (
    <div className="space-y-6 animate-fade-in">
      <StepHeader icon="💡" title={t.title} subtitle={t.subtitle} />

      <div className="grid gap-4">
        <Card className="p-5 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="space-y-2 block">
              <SectionLabel>{t.name}</SectionLabel>
              <Input value={s.name} onChange={(e) => patch({ name: e.target.value })} placeholder={t.namePlaceholder} />
            </label>
            <label className="space-y-2 block">
              <SectionLabel>{t.pitch}</SectionLabel>
              <Input value={s.pitch} onChange={(e) => patch({ pitch: e.target.value })} placeholder={t.pitchPlaceholder} />
            </label>
          </div>
          <label className="space-y-2 block">
            <SectionLabel>{t.description}</SectionLabel>
            <div className="relative">
              <Textarea
                value={s.description}
                onChange={(e) => patch({ description: e.target.value })}
                rows={3}
                className={aiOn ? "pr-32" : "pr-40"}
                placeholder={t.descriptionPlaceholder}
              />
              <button
                type="button"
                onClick={onEnhance}
                disabled={enhancing}
                title={t.enhanceTitle}
                data-pm="enhance"
                className={cx(
                  "absolute right-2 top-2 h-7 px-3 rounded-lg bg-ink-600 border border-ink-400 text-[11px] font-medium flex items-center gap-1 disabled:opacity-60",
                  !aiOn && "text-zinc-400",
                )}
              >
                {enhancing ? <Spinner className="w-3 h-3" /> : <Sparkles className={cx("w-3 h-3", aiOn ? "text-lime" : "text-zinc-500")} aria-hidden />} {t.enhance}
                {aiOn ? (
                  <span className="text-zinc-500 font-normal" title={t.creditCost(cost)}>· {cost}</span>
                ) : (
                  <span className="ml-0.5 px-1.5 py-px rounded-full bg-ink-800 border border-ink-400 text-[9px] font-semibold text-zinc-400">{soonLabel}</span>
                )}
              </button>
            </div>
          </label>
        </Card>

        <InputCoach s={s} patch={patch} onNotify={onNotify} coach={coach} onStep={onStep} />

        <Card className="p-5">
          <SectionLabel className="mb-3">{t.projectType}</SectionLabel>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2" data-pm="type-grid">
            {shownTypes.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onProjectType(p.id)}
                aria-pressed={s.projectType === p.id}
                className={cx(
                  "text-left p-3 rounded-xl border transition",
                  s.projectType === p.id
                    ? "bg-ink-600 border-lime/50 shadow-[0_0_0_1px_rgba(163,255,18,0.2)]"
                    : "bg-ink-950 border-ink-600 hover:border-ink-400",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{p.icon}</span>
                  {p.badge && <span className="text-[9px] px-1 py-0.5 rounded bg-lime/20 text-lime">{p.badge}</span>}
                </div>
                <div className="text-[12px] font-medium mt-2">{p.name}</div>
              </button>
            ))}
          </div>
          {types.length > FIRST_TYPES && selectedIndex < FIRST_TYPES && (
            <button
              type="button"
              onClick={() => setAllTypes((v) => !v)}
              aria-expanded={allTypes}
              data-pm="all-types"
              className="mt-3 h-8 px-3 rounded-lg border border-ink-600 bg-ink-950 text-[11.5px] text-zinc-300 hover:border-ink-400 hover:text-white flex items-center gap-1.5 transition"
            >
              {allTypes ? <ChevronUp className="w-3.5 h-3.5" aria-hidden /> : <ChevronDown className="w-3.5 h-3.5" aria-hidden />}
              {allTypes ? t.showFewerTypes : t.showAllTypes(types.length)}
            </button>
          )}
        </Card>

        <div className="grid md:grid-cols-3 gap-4">
          <Card className="p-4 space-y-3">
            <SectionLabel>{t.audience}</SectionLabel>
            <Input variant="sm" value={s.audience.role} onChange={(e) => patch({ audience: { ...s.audience, role: e.target.value } })} placeholder={t.role} />
            <Input variant="sm" value={s.audience.pain} onChange={(e) => patch({ audience: { ...s.audience, pain: e.target.value } })} placeholder={t.pain} />
            <Input variant="sm" value={s.audience.budget} onChange={(e) => patch({ audience: { ...s.audience, budget: e.target.value } })} placeholder={t.budget} />
          </Card>
          <Card className="p-4 space-y-3">
            <SectionLabel>{t.competitors}</SectionLabel>
            {s.competitors.map((c, i) => (
              <Input
                key={i}
                variant="sm"
                value={c}
                placeholder={t.competitor(i + 1)}
                onChange={(e) => {
                  const next = [...s.competitors];
                  next[i] = e.target.value;
                  patch({ competitors: next });
                }}
              />
            ))}
          </Card>
          <Card className="p-4 space-y-3">
            <SectionLabel>{t.usp}</SectionLabel>
            <Textarea value={s.usp} onChange={(e) => patch({ usp: e.target.value })} rows={3} className="p-3 text-[12px] rounded-lg" placeholder={t.uspPlaceholder} />
            <div className="flex flex-wrap gap-1.5">
              {MONETIZATION.map((m) => (
                <Pill key={m} active={s.monetization.includes(m)} onClick={() => toggle("monetization", m)} tone="lime" className="px-2.5 py-1 text-[11px]">
                  {m}
                </Pill>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
