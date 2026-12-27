import { useSyncExternalStore } from "react";

export const MODES = ["ask", "own", "demo"] as const;

export type Mode = (typeof MODES)[number];

export const START_LINK = "#start";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const readMode = () =>
  MODES.find((mode) => window.location.hash === `#${mode}`);

/**
 * The mode lives in the address, so the back button works and a link can open
 * the demo directly. No mode means the visitor has not chosen yet.
 */
export function useMode(): Mode | undefined {
  return useSyncExternalStore(subscribe, readMode, () => undefined);
}
