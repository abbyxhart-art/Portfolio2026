import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import MainNavigation from "./MainNavigation";
import { MAIN_NAV_ROW_BOTTOM, MOBILE_PAGE_MARGIN } from "./mobileNavLayout";
import { motion } from "@/app/lib/motion";
import { useCasestudyPopupOpen } from "../../state/casestudyPopupState";

// The row itself is desktop's MainNavigation: Home / Lab / About on the
// home page, morphing to "[Home pill] / Page Title" everywhere else (Figma
// In Page Navigation — Closed Left, 5894:3739) — same choreography as
// desktop, labelled "Home" here.

// Pill row's entrance on Home — fades in while rising PILL_REVEAL_RISE px
// into its resting spot. Timed from Home (see its MOBILE_NAV_REVEAL_LEAD).
const PILL_REVEAL_RISE = 16;
const PILL_REVEAL_DURATION = 0.6;
const PILL_REVEAL_EASE: [number, number, number, number] = [0.33, 0, 0, 1];
// Fade out/in as the Casestudies popup opens/closes — the popup's own
// toggle timing (MobileCasestudyNav's TOGGLE_TRANSITION).
const POPUP_FADE = { duration: 0.3, ease: [0.457, 0, 0.58, 1] as const };

// Persistent bottom chrome on every mobile page, casestudies included, so it
// stays put through page transitions instead of swapping out. The
// Casestudies(N) popover used to live here too — it's now
// MobileCasestudyNav, home-page only.
export default function MobileMainNav() {
  const { pathname } = useLocation();
  // Hidden only when the site is first opened on Home, until Home says the
  // intro card is done; any other page (or leaving Home early) shows it.
  // Now shown from the first paint everywhere — no entrance on Home. Flip
  // the initial value back to `pathname !== "/"` to restore the reveal.
  const [pillRevealed, setPillRevealed] = useState(true);
  // Fades out while the Casestudies popup is open — it covers this row.
  const casestudyPopupOpen = useCasestudyPopupOpen();
  const pillShown = pillRevealed && !casestudyPopupOpen;

  useEffect(() => {
    const reveal = () => setPillRevealed(true);
    document.addEventListener("home:mobile-nav:reveal", reveal);
    return () => document.removeEventListener("home:mobile-nav:reveal", reveal);
  }, []);

  useEffect(() => {
    if (pathname !== "/") setPillRevealed(true);
  }, [pathname]);


  return (
    <>
      {/* Plain in-flow spacer so page content can scroll clear of the
          floating pill. Deliberately NOT sticky/fixed to bottom: 0 — iOS
          Safari paints a solid strip behind its bottom toolbar when an
          element is pinned to the viewport's bottom edge. */}
      <div aria-hidden className="md:hidden h-[110px]" />

      {/* The nav hugs its contents at the left margin, MAIN_NAV_ROW_BOTTOM
          up; it grows upward (44 -> 52px) off the home page. z-75 keeps it above
          SectionNavigation's sheet and MobileCasestudyNav's open panel
          (both z-70). On a fresh Home load it can start hidden and
          fade/rise in on Home's "home:mobile-nav:reveal". */}
      <motion.nav
        data-mobile-main-nav
        initial={false}
        animate={{ opacity: pillShown ? 1 : 0, y: pillRevealed ? 0 : PILL_REVEAL_RISE }}
        transition={casestudyPopupOpen || pillRevealed ? POPUP_FADE : { duration: PILL_REVEAL_DURATION, ease: PILL_REVEAL_EASE }}
        className="md:hidden fixed"
        style={{
          left: MOBILE_PAGE_MARGIN,
          bottom: MAIN_NAV_ROW_BOTTOM,
          zIndex: 75,
          pointerEvents: pillShown ? "auto" : "none",
        }}
      >
        <MainNavigation homeLabel="Home" mobile />
      </motion.nav>
    </>
  );
}
