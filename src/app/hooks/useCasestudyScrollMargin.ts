import { useEffect } from "react";

// Scroll distance (as a fraction of the viewport height) over which the case
// study margins shrink from Home's 24px to 10vw.
const SCROLL_RANGE_VH = 0.5;

// Drives --casestudy-scroll-progress (0 → 1) on <html>, which theme.css uses to
// interpolate the case study side margins. Reset to 0 on unmount so the next
// page starts at Home's margins.
export function useCasestudyScrollMargin() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      const range = window.innerHeight * SCROLL_RANGE_VH;
      const progress = Math.min(Math.max(window.scrollY / range, 0), 1);
      root.style.setProperty("--casestudy-scroll-progress", String(progress));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty("--casestudy-scroll-progress");
    };
  }, []);
}
