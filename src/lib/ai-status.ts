/**
 * Whether the AI buttons (Enhance, stack suggestion, refine) can work right now. Server-only: it reads the
 * environment. Kept apart from ai.ts so routes that only report the state don't pull in the AI SDK.
 */
export function aiAvailable(s: { ai_enabled?: unknown; maintenance_mode?: unknown }): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY) && Boolean(s.ai_enabled) && !s.maintenance_mode;
}
