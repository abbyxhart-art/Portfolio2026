import { useEffect, useRef } from "react";

// Fires `onComplete` once `first` then `second` are typed in order, anywhere
// on the page — mirrors the keycap badges the shortcut buttons display.
export function useKeySequence(first: string, second: string, onComplete: () => void) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let lastKey = "";
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === first.toLowerCase()) {
        lastKey = first.toLowerCase();
      } else if (key === second.toLowerCase() && lastKey === first.toLowerCase()) {
        onCompleteRef.current();
        lastKey = "";
      } else {
        lastKey = "";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [first, second]);
}
