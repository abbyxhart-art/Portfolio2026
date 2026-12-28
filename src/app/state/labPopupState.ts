// Whether a Lab project popup is open. Lab writes it; the app shell reads it
// to lift the global nav out while the popup shows its own copy.
import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();

export function setLabPopupOpen(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((l) => l());
}

export function useLabPopupOpen() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open,
  );
}
