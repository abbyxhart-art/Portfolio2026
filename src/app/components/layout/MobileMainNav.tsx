import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router";
import icons from "../../../assets/icons/icons.json";
import { MAIN_NAV_ROW_BOTTOM, MAIN_NAV_PILL_HEIGHT, MAIN_NAV_PILL_GAP, MOBILE_PAGE_MARGIN } from "./mobileNavLayout";
import { LAB_CARD_COUNT } from "../../labCardCount";
import { motion } from "@/lib/motion";

// Pill order (Figma: Home Nav - Static).
const PILL_NAV_LINKS = [
  { label: "Work",  to: "/",      end: true },
  { label: "Lab",   to: "/lab",   end: false },
  { label: "About", to: "/about", end: false },
  { label: "Friends", to: "/friends", end: false },
];

// Round buttons beside the pill. icons.json's instagram path is drawn on an
// 18x18 canvas despite its declared 24x24 viewBox (same as Home.tsx's
// ShortcutButton), hence the override.
const PILL_SOCIAL_LINKS = [
  { key: "linkedin",  href: "https://linkedin.com/in/abbyxhart",  label: "LinkedIn",  icon: icons.social.linkedin,  iconViewBox: icons.social.linkedin.viewBox },
  { key: "instagram", href: "https://instagram.com/abbyxhart",    label: "Instagram", icon: icons.social.instagram, iconViewBox: "0 0 18 18" },
];

// Pill row's entrance on Home — fades in while rising PILL_REVEAL_RISE px
// into its resting spot. Timed from Home (see its MOBILE_NAV_REVEAL_LEAD).
const PILL_REVEAL_RISE = 16;
const PILL_REVEAL_DURATION = 0.6;
const PILL_REVEAL_EASE: [number, number, number, number] = [0.33, 0, 0, 1];

// Casestudy pages (Figma: In Page Navigation — Closed): the socials
// collapse to zero width off the right edge so the pill spans the full row.
// Plays on route change, alongside the page crossfade.
const SOCIALS_WIDTH = PILL_SOCIAL_LINKS.length * MAIN_NAV_PILL_HEIGHT + (PILL_SOCIAL_LINKS.length - 1) * MAIN_NAV_PILL_GAP;
const SOCIALS_COLLAPSE_DURATION = 0.6;
const SOCIALS_COLLAPSE_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

const pillSurfaceStyle: React.CSSProperties = {
  background: "var(--color-button-primary-default)",
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
};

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

  useEffect(() => {
    const reveal = () => setPillRevealed(true);
    document.addEventListener("home:mobile-nav:reveal", reveal);
    return () => document.removeEventListener("home:mobile-nav:reveal", reveal);
  }, []);

  useEffect(() => {
    if (pathname !== "/") setPillRevealed(true);
  }, [pathname]);

  const socialsHidden = pathname.startsWith("/casestudy/");

  return (
    <>
      <nav className="md:hidden sticky bottom-0 left-0 right-0 z-[65] h-[110px]">
        {/* Progressive blur + gradient — extends 80px above the bar, not clipped */}
        <div className="absolute left-0 right-0 pointer-events-none" style={{ top: -80, bottom: 0 }}>
          <div className="absolute inset-0" style={{ backdropFilter: "blur(1px)", WebkitBackdropFilter: "blur(1px)", maskImage: "linear-gradient(to bottom, transparent 0%, black 25%, transparent 50%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 25%, transparent 50%)" }} />
          <div className="absolute inset-0" style={{ backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)", maskImage: "linear-gradient(to bottom, transparent 30%, black 55%, transparent 80%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 30%, black 55%, transparent 80%)" }} />
          <div className="absolute inset-0" style={{ backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", maskImage: "linear-gradient(to bottom, transparent 55%, black 100%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 55%, black 100%)" }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(22,22,23,0) 0%, rgba(22,22,23,0.04) 20%, rgba(22,22,23,0.12) 35%, rgba(22,22,23,0.28) 48%, rgba(22,22,23,0.52) 60%, rgba(22,22,23,0.74) 72%, rgba(22,22,23,0.90) 84%, rgba(22,22,23,0.97) 100%)" }} />
        </div>
      </nav>

      {/* Figma: Home Nav - Static. Pill stretches to fill whatever the two
          round social buttons leave, all 16px apart and MOBILE_PAGE_MARGIN
          from each screen edge — on casestudies the socials collapse away
          and the pill takes the whole row. Rendered outside the nav's z-[65] stacking
          context so it can sit at z-75, above both SectionNavigation's sheet
          and MobileCasestudyNav's open panel (both z-70).
          On a fresh Home load it starts hidden and fades/rises in on Home's
          "home:mobile-nav:reveal" (fired as the intro card finishes opening). */}
      <motion.div
        initial={false}
        animate={{ opacity: pillRevealed ? 1 : 0, y: pillRevealed ? 0 : PILL_REVEAL_RISE }}
        transition={{ duration: PILL_REVEAL_DURATION, ease: PILL_REVEAL_EASE }}
        className="md:hidden fixed flex items-center"
        style={{ left: MOBILE_PAGE_MARGIN, right: MOBILE_PAGE_MARGIN, bottom: MAIN_NAV_ROW_BOTTOM, height: MAIN_NAV_PILL_HEIGHT, zIndex: 75, pointerEvents: pillRevealed ? "auto" : "none" }}
      >
        <div
          className="flex items-center justify-between h-full px-[32px] rounded-[100px] overflow-clip"
          style={{ flex: 1, minWidth: 0, ...pillSurfaceStyle }}
        >
          {PILL_NAV_LINKS.map(({ label, to, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className="flex items-center gap-[4px] font-['SF_Pro_Display',sans-serif] text-[14px] leading-[20px] no-underline whitespace-nowrap"
              style={({ isActive }) => ({
                color: isActive ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                transition: "color 0.15s ease",
              })}
            >
              <span>{label}</span>
              {to === "/lab" && (
                <span
                  className="flex items-center justify-center shrink-0 h-[16px] px-[6px] rounded-[12px] text-[length:var(--typography-label-nav-font-size)] leading-none"
                  style={{ background: "rgba(63,62,71,0.5)", color: "var(--color-text-secondary)" }}
                >
                  {LAB_CARD_COUNT}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        {/* marginLeft (not the row's gap) carries the 16px spacing so it
            can collapse too, letting the pill reach the right margin. */}
        <motion.div
          initial={false}
          animate={{
            width: socialsHidden ? 0 : SOCIALS_WIDTH,
            marginLeft: socialsHidden ? 0 : MAIN_NAV_PILL_GAP,
            opacity: socialsHidden ? 0 : 1,
          }}
          transition={{ duration: SOCIALS_COLLAPSE_DURATION, ease: SOCIALS_COLLAPSE_EASE }}
          aria-hidden={socialsHidden}
          className="flex items-center shrink-0 h-full overflow-hidden"
          style={{ gap: MAIN_NAV_PILL_GAP, pointerEvents: socialsHidden ? "none" : "auto" }}
        >
          {PILL_SOCIAL_LINKS.map(({ key, href, label, icon, iconViewBox }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              tabIndex={socialsHidden ? -1 : undefined}
              className="flex items-center justify-center shrink-0 p-[8px] rounded-[50px]"
              style={{ width: MAIN_NAV_PILL_HEIGHT, height: MAIN_NAV_PILL_HEIGHT, background: "var(--color-button-primary-default)" }}
            >
              <svg width="24" height="24" viewBox={iconViewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
                {icon.paths.map((p, i) => (
                  <path key={i} d={p.d} fill="var(--color-text-secondary)" />
                ))}
              </svg>
            </a>
          ))}
        </motion.div>
      </motion.div>
    </>
  );
}
