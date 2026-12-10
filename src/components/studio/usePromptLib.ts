"use client";

import { useEffect, useSyncExternalStore } from "react";

/** The prompt engines, the knowledge base and the project-file exports (lib/prompt-lib.ts). */
export type PromptLib = typeof import("@/lib/prompt-lib");

type Snapshot = {
  /** null on the server and until the chunk has arrived. */
  lib: PromptLib | null;
  /** The last load gave up (offline, or a deploy replaced the chunk); `loadPromptLib()` tries again. */
  failed: boolean;
};

const EMPTY: Snapshot = { lib: null, failed: false };
/** Waits between the attempts of one load: three tries within about 3.5 s, then the caller is told. */
const RETRY_AFTER_MS = [800, 2500];
/** Latest moment the background load starts when the browser never reports an idle moment. */
const IDLE_TIMEOUT_MS = 1500;
/** Delay of the background load in browsers without requestIdleCallback (Safari). */
const NO_IDLE_API_DELAY_MS = 200;

let snapshot: Snapshot = EMPTY;
let pending: Promise<PromptLib> | null = null;
const listeners = new Set<() => void>();

function publish(next: Snapshot): void {
  snapshot = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function fetchLib(attempt = 0): Promise<PromptLib> {
  try {
    return await import("@/lib/prompt-lib");
  } catch (err) {
    const wait = RETRY_AFTER_MS[attempt];
    if (wait === undefined) throw err;
    await new Promise((resolve) => setTimeout(resolve, wait));
    return fetchLib(attempt + 1);
  }
}

/** Publishes how a load ended. It never rejects, so a load nobody awaits (the background one) fails quietly. */
async function settle(load: Promise<PromptLib>): Promise<void> {
  try {
    publish({ lib: await load, failed: false });
  } catch {
    pending = null;
    publish({ lib: null, failed: true });
  }
}

/**
 * Loads the engines once per tab. Callers that are about to build something await it; a load that failed is started
 * again by the next call.
 */
export function loadPromptLib(): Promise<PromptLib> {
  if (snapshot.lib) return Promise.resolve(snapshot.lib);
  if (!pending) {
    if (snapshot.failed) publish(EMPTY); // trying again: show "loading", not the old failure
    pending = fetchLib();
    void settle(pending);
  }
  return pending;
}

/** Starts the load when the browser has a quiet moment, so it never competes with making the page interactive. */
function loadWhenIdle(): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(() => void loadPromptLib(), { timeout: IDLE_TIMEOUT_MS });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(() => void loadPromptLib(), NO_IDLE_API_DELAY_MS);
  return () => window.clearTimeout(id);
}

/**
 * The engines for rendering: `lib` is null on the server and until the chunk arrives (a moment after the page becomes
 * interactive). Every component that calls this shares one load.
 */
export function usePromptLib(): Snapshot {
  const current = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => EMPTY,
  );
  useEffect(() => {
    if (snapshot.lib || pending) return;
    return loadWhenIdle();
  }, []);
  return current;
}
