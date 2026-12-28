import type Lenis from "lenis";

// Locks page scroll while a sheet/popup is open; returns the unlock.
//
// Desktop: lenis.stop() plus overflow:hidden on <html>/<body> as a fallback.
//
// Mobile: never touches <html>/<body> overflow. Toggling it makes iOS
// Safari recompute its toolbar backing, and on unlock it can leave a solid
// strip behind the bottom toolbar until the next scroll. Instead, touch
// scrolling is cancelled at the source: every touchmove outside the
// `allow`ed elements (e.g. a popup's own scroller) is prevented.
export function lockPageScroll({
  lenis,
  isMobile,
  allow = () => [],
}: {
  lenis: Lenis | null;
  isMobile: boolean;
  allow?: () => (Element | null | undefined)[];
}): () => void {
  lenis?.stop();

  if (!isMobile) {
    const html = document.documentElement.style.overflow;
    const body = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = html;
      document.body.style.overflow = body;
      lenis?.start();
    };
  }

  const blockTouchScroll = (e: TouchEvent) => {
    const target = e.target as Node;
    if (allow().some((el) => el?.contains(target))) return;
    if (e.cancelable) e.preventDefault();
  };
  document.addEventListener("touchmove", blockTouchScroll, { passive: false });
  return () => {
    document.removeEventListener("touchmove", blockTouchScroll);
    lenis?.start();
  };
}
