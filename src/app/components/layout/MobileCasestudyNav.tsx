import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useDragControls, useMotionValue, useIsPresent } from "@/app/lib/motion";
import { useLenis } from "../../context/LenisContext";
import { lockPageScroll } from "../../lib/scrollLock";
import { setCasestudyPopupOpen } from "../../state/casestudyPopupState";
import { CASE_STUDIES } from "../../data/casestudies";
import icons from "../../../assets/icons/icons.json";
import { CASESTUDY_MEDIA } from "../../data/casestudyMedia";
import { MAIN_NAV_ROW_BOTTOM, MOBILE_PAGE_MARGIN } from "./mobileNavLayout";


// ── Spawn / entrance ──────────────────────────────────────────────────────
// A small FAB assembles into the closed pill as a one-shot mount entrance.
// Off for now — the pill just appears in place. Flip back to true to restore
// the FAB-to-pill spawn (and its matching collapse on exit); nothing below
// was removed.
const SPAWN_ANIMATION_ENABLED = false;
const SPAWN_DURATION = 0.3;
const SPAWN_EASE: [number, number, number, number] = [0.457, 0, 0.58, 1];
const SPAWN_COLOR_EASE: [number, number, number, number] = [0.5, 0, 0.5, 1];

// ── Open / close ──────────────────────────────────────────────────────────
// The same forward ease is applied to both open and close directions
// (rather than time-inverting it for close) so the feel stays ease-in/
// ease-out both ways, not the ease-out/ease-in a mirrored reversal would give.
const TOGGLE_EASE: [number, number, number, number] = [0.457, 0, 0.58, 1];
const TOGGLE_TRANSITION = { duration: 0.3, ease: TOGGLE_EASE };

const CLOSED_HEIGHT = 44; // Figma: 20px label line + 12px vertical padding each side
const CLOSED_LEFT_OFFSET = 8; // Figma: left = 50% + 8px
// On narrow phones 50% + 8px would run under the main nav pill (it hugs its
// labels, ~208px), so the pill never starts closer than this to its right
// edge — Figma's own gap between the two at 440px wide.
const NAV_ROW_MIN_GAP = 4;
// Chevron sits in its own 32px round button (8px padding round the 16px
// icon), CHEVRON_INSET in from the pill's right edge; pressing the pill
// fills it surface/2 (Figma 6477:3917).
const CHEVRON_INSET = 6;
const CHEVRON_PRESSED_FILL = "var(--color-surface-layer2)";
// Open popup (Figma Casetsudy Nav Popup, 6477:4125): floats MOBILE_PAGE_MARGIN
// from the sides with its bottom level with the nav row, 24px corners,
// surface/1. 64px header (drag handle + label) above the rows, 24px below.
const OPEN_TOP_PAD = 64;
const OPEN_BOTTOM_PAD = 24;
const OPEN_RADIUS = 24;
// The open popup's bottom sits this far above the screen's bottom edge —
// higher than the nav row (MAIN_NAV_ROW_BOTTOM, 8px): a wide fixed element
// hugging the bottom edge makes iOS Safari paint a solid strip behind its
// toolbar.
const OPEN_BOTTOM = 24;
// Each row: 4px above and below its thumbnail. Thumbnails keep their
// case study's own frame ratio — landscape 75×50, portrait 33×50, square
// 42×42 — centred in a THUMB_COLUMN-wide column 24px in; titles start
// 24px after that column.
const ROW_PAD = 4;
const THUMB_COLUMN = 75;
const ROW_SIDE_PAD = 24;
const THUMB_TO_TITLE_GAP = 24;
const THUMB_RADIUS = 4;
const THUMB_SIZE = {
  landscape: { width: 75, height: 50 },
  portrait: { width: 33, height: 50 },
  square: { width: 42, height: 42 },
} as const;
// Figma's order, each with its frame shape. Thumbnails show the same
// media as the Home cards (CASESTUDY_MEDIA): the video when there is one.
const POPUP_ROWS: { path: string; shape: keyof typeof THUMB_SIZE }[] = [
  { path: "/casestudy/gentle-monster", shape: "landscape" },
  { path: "/casestudy/figma-rit", shape: "square" },
  { path: "/casestudy/texas-mobile", shape: "portrait" },
  { path: "/casestudy/aixels", shape: "square" },
];
const OPEN_HEIGHT =
  OPEN_TOP_PAD + OPEN_BOTTOM_PAD + POPUP_ROWS.reduce((h, r) => h + THUMB_SIZE[r.shape].height + ROW_PAD * 2, 0);
// Drag-to-close: a light rubber-band pull with a well-damped snap-back
// (only a hint of bounce), and the popup never travels more than
// MAX_DRAG_PUSH px down, so it stays clear of the screen's bottom edge
// (touching it makes iOS Safari paint a solid strip behind its toolbar).
// The close still triggers on the finger's travel/velocity (onDragEnd).
const DRAG_ELASTIC = 0.15;
const MAX_DRAG_PUSH = OPEN_BOTTOM - 4;
const DRAG_SNAP = { bounceStiffness: 500, bounceDamping: 40 };
// Leaving Home: the pill fades out while rising EXIT_RISE px, inside the
// page crossfade's window (routes.tsx PAGE_FADE_DURATION, 0.45s), as the
// main nav morphs into its "[Home pill] / title" state.
const EXIT_RISE = 24;
const EXIT_TRANSITION = { duration: 0.3, ease: [0.5, 0, 0.5, 1] as const };
// How long a tapped row shows as selected before the page changes.
const SELECT_HOLD_MS = 150;
// The popup blurs only what's directly behind it.
const POPUP_BLUR = "blur(8px)";



// Home page only — see MobileMainNav for the persistent Home/About/Lab chrome
// that renders on every mobile page.
// `current`/`total` drive the closed pill's "N of M" counter — Home tracks
// which case-study card is in view and passes it down.
export default function MobileCasestudyNav({ show, current, total }: { show: boolean; current: number; total: number }) {
  const navigate = useNavigate();
  const lenis = useLenis();
  const [isOpen, setIsOpen] = useState(false);
  const [chevronPressed, setChevronPressed] = useState(false);
  const [spawnFinished, setEntranceDone] = useState(false);
  // With the spawn switched off, the pill is treated as already assembled.
  const entranceDone = spawnFinished || !SPAWN_ANIMATION_ENABLED;
  // Row tapped in the open popup — shown in its selected style
  // (Figma "Casestudy Nav / Selected") for a beat before navigating.
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  // Keeps the sheet above MobileMainNav (z-75) from opening until its close
  // animation has finished, since the open popup covers the nav row.
  const [raised, setRaised] = useState(false);  const [fullWidth, setFullWidth] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 0));
  // Main nav pill's right edge (MobileMainNav, [data-mobile-main-nav]).
  const [navRight, setNavRight] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(false);
  const blockNextClickRef = useRef(false);
  const dragControls = useDragControls();
  // False once Home is leaving (the route's AnimatePresence keeps the page
  // mounted through its fade) — drives the pill's rise-and-fade exit.
  const isPresent = useIsPresent();
  // The sheet's drag offset, clamped so it never reaches the bottom edge.
  const dragY = useMotionValue(0);
  useEffect(
    () => dragY.on("change", (v) => { if (v > MAX_DRAG_PUSH) dragY.set(MAX_DRAG_PUSH); }),
    [dragY]
  );

  // Closed pill (Figma Home Nav - Static V1, 6475:2533) shares the main
  // nav's row: it starts CLOSED_LEFT_OFFSET past the screen's centre and
  // runs to MOBILE_PAGE_MARGIN from the right edge. The open popup spans
  // both margins instead, so left and width animate together.
  const closedLeft = Math.max(fullWidth / 2 + CLOSED_LEFT_OFFSET, navRight + NAV_ROW_MIN_GAP);
  const closedWidth = fullWidth - closedLeft - MOBILE_PAGE_MARGIN;
  const CLOSED_STATE = { bottom: MAIN_NAV_ROW_BOTTOM, left: closedLeft, height: CLOSED_HEIGHT, width: closedWidth, borderRadius: 24 };
  const OPEN_STATE = { bottom: OPEN_BOTTOM, left: MOBILE_PAGE_MARGIN, height: OPEN_HEIGHT, width: fullWidth - MOBILE_PAGE_MARGIN * 2, borderRadius: OPEN_RADIUS };

  useEffect(() => { isOpenRef.current = isOpen; }, [isOpen]);
  useEffect(() => () => setCasestudyPopupOpen(false), []);

  // Layout effect, so the pill's first paint already has its final spot.
  useLayoutEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-mobile-main-nav]");
    const update = () => {
      setFullWidth(window.innerWidth);
      // offsetLeft/offsetWidth ignore the nav's reveal transform.
      if (nav) setNavRight(nav.offsetLeft + nav.offsetWidth);
    };
    update();
    const ro = nav ? new ResizeObserver(update) : null;
    if (nav) ro!.observe(nav);
    window.addEventListener("resize", update);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!show) {
      setEntranceDone(false);
      setIsOpen(false);
      return;
    }
    const t = setTimeout(() => setEntranceDone(true), SPAWN_DURATION * 1000);
    return () => clearTimeout(t);
  }, [show]);

  useEffect(() => {
    setCasestudyPopupOpen(isOpen);
    if (isOpen) {
      setRaised(true);
      setSelectedPath(null);
    }
  }, [isOpen]);

  // Locks background scroll while open — otherwise a drag-down gesture is
  // ambiguous with a page-scroll gesture, and Lenis's own smooth scroll wins,
  // swallowing the drag before Framer's handler sees it.
  // Mobile-only component, so the touch lock (no overflow toggling — see
  // scrollLock.ts) applies.
  useEffect(() => {
    if (!isOpen) return;
    return lockPageScroll({ lenis, isMobile: true });
  }, [isOpen, lenis]);

  // Tap-outside-to-close: capture phase so a tap on a link/card underneath
  // closes the widget instead of activating that link. Mounted once (not
  // re-attached per isOpen change) and reads isOpen from a ref — otherwise
  // re-attaching on every change would tear the listener down the instant
  // pointerdown's setIsOpen(false) commits, leaving the trailing click
  // unblocked. blockNextClickRef catches that same click, since by the time
  // it fires the ref has already flipped to false.
  useEffect(() => {
    const handleOutside = (e: Event) => {
      const outside = !!sheetRef.current && !sheetRef.current.contains(e.target as Node);
      if (e.type === "pointerdown") {
        if (isOpenRef.current && outside) {
          e.stopPropagation();
          e.preventDefault();
          setIsOpen(false);
          blockNextClickRef.current = true;
        }
        return;
      }
      // click
      if (outside && (isOpenRef.current || blockNextClickRef.current)) {
        e.stopPropagation();
        e.preventDefault();
      }
      blockNextClickRef.current = false;
    };
    document.addEventListener("pointerdown", handleOutside, { capture: true });
    document.addEventListener("click", handleOutside, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", handleOutside, { capture: true });
      document.removeEventListener("click", handleOutside, { capture: true });
    };
  }, []);

  const selectRow = (path: string) => {
    setSelectedPath(path);
    setTimeout(() => {
      navigate(path);
      setIsOpen(false);
    }, SELECT_HOLD_MS);
  };


  // Portaled to <body>, out of the page's fade wrapper — otherwise the
  // page crossfade would hide the pill before its own rise-and-fade exit
  // could be seen.
  return createPortal(
    <AnimatePresence>
      {show && fullWidth > 0 && [
        // No full-screen layer behind the open popup: only the popup
        // itself blurs what's under it (its own backdrop-filter). A
        // fixed inset-0 layer touching the viewport's bottom edge also
        // made iOS Safari paint a solid strip behind its toolbar.
        <motion.div
          key="sheet"
          ref={sheetRef}
          className="md:hidden fixed"
          onPointerDown={(e) => { if (isOpen) dragControls.start(e); else setChevronPressed(true); }}
          onPointerUp={() => setChevronPressed(false)}
          onPointerCancel={() => setChevronPressed(false)}
          onPointerLeave={() => setChevronPressed(false)}
          onClick={() => { if (!isOpen && entranceDone) setIsOpen(true); }}
          drag={isOpen ? "y" : false}
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: DRAG_ELASTIC }}
          dragTransition={DRAG_SNAP}
          dragSnapToOrigin
          onDragEnd={(_e, info) => {
            if (info.offset.y > 80 || info.velocity.y > 500) setIsOpen(false);
          }}
          // Starts anchored at its resting bottom position — only size/color
          // animate in, so the spawn grows in place low on the screen.
          initial={SPAWN_ANIMATION_ENABLED ? { width: 38, height: 38, bottom: MAIN_NAV_ROW_BOTTOM, left: closedLeft, background: "rgba(46,45,50,0)", borderColor: "rgba(174,171,185,0)" } : false}
          // Exit collapses back to the same tiny FAB the spawn grew from —
          // the reverse of the entrance — rather than a plain fade.
          exit={SPAWN_ANIMATION_ENABLED ? { width: 38, height: 38, borderRadius: 24, background: "rgba(46,45,50,0)", borderColor: "rgba(174,171,185,0)", opacity: 0 } : undefined}
          animate={
            !isPresent
              ? { ...CLOSED_STATE, bottom: MAIN_NAV_ROW_BOTTOM + EXIT_RISE, opacity: 0, background: "var(--color-navigation-row)" }
              : !entranceDone
              ? {
                  width: [38, closedWidth],
                  height: [38, CLOSED_HEIGHT],
                  bottom: MAIN_NAV_ROW_BOTTOM,
                  left: closedLeft,
                  borderRadius: 24,
                  background: ["rgba(46,45,50,0)", "rgba(46,45,50,0.9)", "rgba(46,45,50,0.9)"],
                }
              : {
                  ...(isOpen ? OPEN_STATE : CLOSED_STATE),
                  opacity: 1,
                  // surface/1, the main nav's own row fill, open and closed.
                  background: "var(--color-navigation-row)",
                }
          }
          transition={
            !isPresent
              ? EXIT_TRANSITION
              : !entranceDone
              ? {
                  width: { duration: SPAWN_DURATION, ease: SPAWN_EASE },
                  height: { duration: SPAWN_DURATION, ease: SPAWN_EASE },
                  background: { duration: SPAWN_DURATION, times: [0, 0.11, 1], ease: [SPAWN_COLOR_EASE, "linear"] },
                }
              : TOGGLE_TRANSITION
          }
          onAnimationComplete={() => { if (!isOpenRef.current) setRaised(false); }}
          style={{
            y: dragY,
            // Above the nav (z-75) while open, since it covers the nav row.
            zIndex: isOpen || raised ? 80 : 70,
            overflow: "hidden",
            boxSizing: "border-box",
            touchAction: "none",
            backdropFilter: POPUP_BLUR,
            WebkitBackdropFilter: POPUP_BLUR,
            cursor: isOpen ? "default" : "pointer",
          }}
        >
          {/* Visible while open, and briefly during the spawn before it
              settles into the closed pill. */}
          <motion.div
            initial={SPAWN_ANIMATION_ENABLED ? { opacity: 1, y: 0 } : false}
            animate={
              !entranceDone
                ? { opacity: [1, 0, 0], y: [0, -8.504, -8.504] }
                : { opacity: isOpen ? 1 : 0, y: 0 }
            }
            transition={
              !entranceDone
                ? { duration: SPAWN_DURATION, times: [0, 0.5, 1], ease: [SPAWN_COLOR_EASE, "linear"] }
                : { duration: 0.15 }
            }
            // Centered via left:50% + a fixed negative margin, not
            // `transform: translateX(-50%)` — this element also animates `y`
            // via Framer, which writes its own `transform` and would
            // silently overwrite a hand-set one instead of composing with it.
            style={{ position: "absolute", top: 12, left: "50%", marginLeft: -50, width: 100, height: 3, borderRadius: 2, background: "var(--color-surface-layer3)", pointerEvents: "none" }}
          />

          {/* Closed trigger row — text 16px in from the left, the chevron
              button CHEVRON_INSET from the right. */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: CLOSED_HEIGHT, padding: `0 ${CHEVRON_INSET}px 0 16px`, boxSizing: "border-box", pointerEvents: isOpen ? "none" : "auto" }}>
            <motion.span
              initial={SPAWN_ANIMATION_ENABLED ? { opacity: 0 } : false}
              animate={!entranceDone ? { opacity: [0, 0, 1, 1] } : { opacity: isOpen ? 0 : 1 }}
              transition={
                !entranceDone
                  ? { duration: SPAWN_DURATION, times: [0, 0.2494, 0.3867, 1], ease: ["linear", SPAWN_COLOR_EASE, "linear"] }
                  : { duration: 0.15 }
              }
              // Figma 6475:2534: Body/Default, 8px apart.
              style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--text-font\\/default)", fontSize: "var(--typography-body-default-font-size)", fontWeight: 400, lineHeight: "21px", whiteSpace: "nowrap" }}
            >
              <span style={{ color: "var(--color-text-between)" }}>Casestudies</span>
              <span style={{ color: "var(--color-text-tertiary)" }}>/</span>
              <span style={{ color: "var(--color-text-secondary)" }}>{current} of {total}</span>
            </motion.span>
            <motion.span
              style={{
                display: "flex",
                alignItems: "center",
                padding: 8,
                borderRadius: 100,
                background: chevronPressed || isOpen ? CHEVRON_PRESSED_FILL : "transparent",
                transition: "background-color 0.15s ease",
              }}
              initial={SPAWN_ANIMATION_ENABLED ? { opacity: 0 } : false}
              animate={!entranceDone ? { opacity: [0, 0, 1] } : { opacity: isOpen ? 0 : 1 }}
              transition={
                !entranceDone
                  ? { duration: SPAWN_DURATION, times: [0, 0.8, 1], ease: ["linear", SPAWN_COLOR_EASE] }
                  : { duration: 0.15 }
              }
            >
              {/* icons.json's 24px chevron, drawn at 16px — stroke scaled to Figma's 1.2px. */}
              <svg width={16} height={16} viewBox={icons.navigation.chevron.viewBox} fill="none" style={{ display: "block" }}>
                <path d={icons.navigation.chevron.paths[0].d} stroke="var(--color-text-secondary)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.span>
          </div>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, delay: 0.15 }}
                style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, paddingTop: OPEN_TOP_PAD, paddingBottom: OPEN_BOTTOM_PAD, boxSizing: "border-box" }}
              >
                {/* Figma 6477:4150: Inter Tight 10px, text/secondary, 30px down. */}
                <p style={{ position: "absolute", top: 30, left: 0, right: 0, margin: 0, textAlign: "center", fontFamily: "'Inter Tight', sans-serif", fontSize: 10, lineHeight: 1, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                  Casestudy Navigation
                </p>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {POPUP_ROWS.map(({ path, shape }) => {
                    const media = CASESTUDY_MEDIA[path];
                    const thumbStyle: React.CSSProperties = { ...THUMB_SIZE[shape], borderRadius: THUMB_RADIUS, objectFit: "cover", display: "block", background: "#545454" };
                    const label = CASE_STUDIES.find(cs => cs.path === path)?.label ?? path;
                    const selected = selectedPath === path;
                    return (
                      <div
                        key={path}
                        onClick={() => selectRow(path)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: THUMB_TO_TITLE_GAP,
                          padding: `${ROW_PAD}px ${ROW_SIDE_PAD}px`,
                          background: selected ? "var(--color-surface-layer2)" : "transparent",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ width: THUMB_COLUMN, display: "flex", justifyContent: "center", flexShrink: 0 }}>
                          {media?.video ? (
                            <video src={media.video} autoPlay loop muted playsInline style={thumbStyle} />
                          ) : (
                            <img src={media?.cover} alt="" style={thumbStyle} />
                          )}
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontFamily: "var(--text-font\\/default)",
                            fontSize: "var(--typography-body-default-font-size)",
                            lineHeight: "21px",
                            color: selected ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>,
      ]}
    </AnimatePresence>,
    document.body
  );
}
