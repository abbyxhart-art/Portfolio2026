import { useState } from "react";

// sessionStorage so the animation plays on every fresh page load but not on
// SPA navigations within the same session. Computed once via the useState
// initializer — re-reading sessionStorage on every render made shouldAnimate
// flip to false after the first render, cancelling entrance timers.
export function useNavEntrance() {
  const [shouldAnimate] = useState(() => {
    const key = "__portfolio_entrance__";
    const fresh = !sessionStorage.getItem(key);
    if (fresh) sessionStorage.setItem(key, "1");
    return fresh;
  });
  return shouldAnimate;
}
