// Whether the mobile Casestudies popup (MobileCasestudyNav) is open. It
// writes it; MobileMainNav reads it to fade the Home / Lab / About pill out
// while the popup shows.
import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();

export function setCasestudyPopupOpen(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((l) => l());
}

export function useCasestudyPopupOpen() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open,
  );
}
