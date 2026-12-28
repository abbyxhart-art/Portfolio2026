// Whether the mobile case-study section navigation (SectionNavigation's
// Overview + Back to top pills) is showing. SectionNavigation writes it;
// the mobile MainNavigation reads it to collapse into its Home circle so
// the two share the bottom row (Figma 6477:3831).
import { useSyncExternalStore } from "react";

// Shared timing for the row swap, so the main nav's shrink and the Overview
// pill's growth move as one: Figma's 0.397s width tween (6477:4225). On the
// way in, the shrink waits ROW_SWAP_COLLAPSE_DELAY so the nav's text can
// start lifting out first (the expand played backwards).
export const ROW_SWAP = { duration: 0.397, ease: [0.7, 0, 0.3, 1] as const };
export const ROW_SWAP_COLLAPSE_DELAY = 0.07;

let shown = false;
const listeners = new Set<() => void>();

export function setMobileSectionNavShown(next: boolean) {
  if (shown === next) return;
  shown = next;
  listeners.forEach((l) => l());
}

export function useMobileSectionNavShown() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => shown,
  );
}
