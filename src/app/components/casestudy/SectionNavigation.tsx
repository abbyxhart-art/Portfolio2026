import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence, useDragControls, useReducedMotion, useMotionValue } from "@/app/lib/motion";
import icons from "../../../assets/icons/icons.json";
import { useIsMobile } from "../../hooks/useIsMobile";
import { MOBILE_PAGE_MARGIN, MAIN_NAV_ROW_BOTTOM } from "../layout/mobileNavLayout";
import { setMobileSectionNavShown, ROW_SWAP, ROW_SWAP_COLLAPSE_DELAY } from "../../state/sectionNavState";
import { setCasestudyPopupOpen } from "../../state/casestudyPopupState";
import { useLenis } from "../../context/LenisContext";
import { lockPageScroll } from "../../lib/scrollLock";
import { NAV_TOP_HOME, NAV_HEIGHT_OTHER } from "../../lib/navPosition";

export type MiniMenuSection = { id: string; label: string };

const EASE_SYM:   [number, number, number, number] = [0.5, 0, 0.5, 1];

// Mobile entrance — a 600ms one-shot reveal that plays once whenever the
// nav mounts (i.e. each time it scrolls into view).
const ENTER_STANDARD: [number, number, number, number] = [0.4, 0, 0.2, 1];
const ENTER_SYM:      [number, number, number, number] = [0.5, 0, 0.5, 1];
const ENTER_ACCEL:    [number, number, number, number] = [0.4, 0, 1, 1];
const ENTER_DURATION = 0.6;

// Pill ↔ sheet morph — one symmetric ease-in-out curve shared by every
// geometry property (and the scrim) so they all move as a single shape.
const OPEN_DURATION = 0.5;
const OPEN_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
// The closed pill's contents clear out as it opens and settle back after.
const OPEN_FADE_OUT = { duration: 0.15, ease: EASE_SYM };
const CLOSED_CONTENT_DELAY = 0.3;
const closedContentTransition = (isOpen: boolean) =>
  isOpen ? OPEN_FADE_OUT : { duration: 0.2, delay: CLOSED_CONTENT_DELAY, ease: EASE_SYM };
// Figma (In Page Navigation — Closed Left, 6477:3831): the closed pills
// share the main nav's bottom row. The main nav collapses to a 52px Home
// circle at the left margin (MainNavigation, `mobile`), then — 4px apart —
// the Overview pill fills the row up to a 52px Back to top circle at the
// right margin. Every closed pill is fully rounded.
const SECTION_NAV_CLOSED_BOTTOM = MAIN_NAV_ROW_BOTTOM;
const SECTION_NAV_CLOSED_HEIGHT = 52;
const SECTION_NAV_PILL_GAP = 4;
const HOME_CIRCLE = NAV_HEIGHT_OTHER;
const BACK_TO_TOP_SIZE = 52;
const CLOSED_RADIUS = SECTION_NAV_CLOSED_HEIGHT / 2;
// Fallback only, for a single frame before viewportWidth is measured.
const SECTION_NAV_CLOSED_WIDTH = 233;
// Entrance: the Overview pill starts as a Back-to-top-sized circle tucked
// against the Back to top circle, then grows leftward into the space the
// main nav gives up while rising RISE px and fading in — on the nav's own
// shrink timing (ROW_SWAP, same delay), so the two edges travel together.
// Leaving plays it backwards: it shrinks back right and sinks as the nav
// grows out again. Back to top just rises/sinks with it.
const RISE = 24;
const RISE_TRANSITION = { ...ROW_SWAP, delay: ROW_SWAP_COLLAPSE_DELAY };
const SINK_TRANSITION = { ...ROW_SWAP };

// Open popup (Figma Popover Menu Casestudy, 6477:4470) — the home page's
// Casestudies popup layout: floats MOBILE_PAGE_MARGIN from the sides with
// its bottom POPUP_BOTTOM up (clear of the screen edge, where iOS Safari
// would paint a solid strip), 24px corners, surface/1, blurring only what's
// behind it. 64px header (drag handle + title) above a flat list of
// sections — no subsections on mobile — and 24px below.
const POPUP_BOTTOM = 24;
const POPUP_RADIUS = 24;
const POPUP_TOP_PAD = 64;
const POPUP_BOTTOM_PAD = 24;
const POPUP_BLUR = "blur(8px)";
// Rows: number, 42px thumbnail, label, 16px apart, 41px side padding, 4px
// above and below. The current section's thumbnail carries a surface/2 dot;
// a tapped row shows its selected style for SELECT_HOLD_MS, then scrolls.
const ROW_SIDE_PAD = 41;
const ROW_PAD = 4;
const ROW_GAP = 16;
const THUMB = 42;
const THUMB_DOT = 14;
const ROW_HEIGHT = THUMB + ROW_PAD * 2;
const SELECT_HOLD_MS = 150;
// Drag-to-close, as the home popup: light pull, damped snap, never more
// than MAX_DRAG_PUSH px down; closes on the finger's travel/velocity.
const DRAG_ELASTIC = 0.15;
const MAX_DRAG_PUSH = POPUP_BOTTOM - 4;
const DRAG_SNAP = { bounceStiffness: 500, bounceDamping: 40 };
const OPEN_CONTENT_DELAY = 0.2;
const OPEN_CONTENT_DURATION = 0.3;

// Real `position: fixed` — a JS-tracked `position: absolute` was tried and
// visibly lagged a frame behind Lenis's own scroll interpolation, causing a
// jitter/bounce; `fixed` is handled natively by the compositor instead.
const SIDE_NAV_LEFT = "24px";
// The list's top (Back to top's top edge) sits a fixed 100px below the main
// nav pill's bottom on case study pages (62 + 52 + 100 = 214px).
const SIDE_NAV_TOP_OFFSET = NAV_TOP_HOME + NAV_HEIGHT_OTHER + 100;
const SIDE_NAV_WIDTH = 174;

// Desktop Back to top (Figma 6439:1117 rest, 6439:1124 hover): a 30px
// bubble (8px padding around a 14px icon) → 96px pill (8px left, 14px icon,
// 8px gap, 52px shift/E chips, 14px right) over 200ms with an ease-in-out cubic-bezier.
const BACK_TO_TOP_BUBBLE = 30;
const BACK_TO_TOP_EXPANDED = 96;
const BACK_TO_TOP_ICON = 14;
// How far below center the shift/E chips start before rising into place.
const BACK_TO_TOP_CHIPS_RISE = 4;
const BACK_TO_TOP_HOVER_DURATION = 0.2;
const BACK_TO_TOP_HOVER_EASE: [number, number, number, number] = [0.48, 0, 0.52, 1];

const cssEase = ([x1, y1, x2, y2]: [number, number, number, number]) => `cubic-bezier(${x1},${y1},${x2},${y2})`;

// Figma: 30px ellipse, 1.75px stroke, inset 1px in a 32px box.
const RING_SIZE = 32;
const RING_R = 14.125;
const RING_C = 2 * Math.PI * RING_R;

export default function SectionNavigation({ sections, title }: { sections: MiniMenuSection[]; title?: string }) {
  const isMobile = useIsMobile();
  const lenis = useLenis();

  const [visible, setVisible] = useState(false);
  // Kept separate from `visible` (which also force-closes isOpen below) so
  // scrolling near the page bottom doesn't force-close the desktop dropdown.
  const [desktopVisible, setDesktopVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [backToTopHovered, setBackToTopHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  // Mobile popup: the row tapped (selected style before scrolling), and
  // whether to stay above the main nav until the close animation ends.
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [raised, setRaised] = useState(false);
  const dragY = useMotionValue(0);
  useEffect(
    () => dragY.on("change", (v) => { if (v > MAX_DRAG_PUSH) dragY.set(MAX_DRAG_PUSH); }),
    [dragY]
  );
  // Theme-aware CSS variables can't be Framer `animate` targets — its color
  // interpolator only understands literal rgb/rgba/hex, so a `var(--...)`
  // target just snaps instead of fading. Driven as a plain CSS transition
  // instead, flipped on right after mount.
  const [entered, setEntered] = useState(false);
  // Width/radii on the mobile pill are driven by the one-shot mount entrance
  // (keyframe arrays) until it finishes, then handed to plain isOpen-based
  // targets for the open/close sheet transition.
  const [entranceDone, setEntranceDone] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  // Explicit start (rather than Framer's default dragListener) so a
  // pointerdown anywhere on the open sheet, not just its handle, begins the
  // drag-to-collapse gesture — a nested button's own tap still fires onClick
  // normally since dragControls.start only engages past Framer's threshold.
  const dragControls = useDragControls();

  // Mobile: the open popup covers the nav row, so the main nav fades out
  // (casestudyPopupState) and the popup stays above it until closed.
  useEffect(() => {
    if (!isMobile) return;
    setCasestudyPopupOpen(isOpen);
    if (isOpen) {
      setRaised(true);
      setSelectedRow(null);
    }
  }, [isMobile, isOpen]);
  useEffect(() => () => setCasestudyPopupOpen(false), []);

  // Mobile: the main nav collapses to its Home circle while these pills show.
  useEffect(() => {
    setMobileSectionNavShown(isMobile && visible);
  }, [isMobile, visible]);
  useEffect(() => () => setMobileSectionNavShown(false), []);

  useEffect(() => {
    if (!visible) {
      // Only mobile's sheet force-closes here — desktop's own visibility
      // (desktopVisible) stays true near the bottom of the page.
      if (isMobile) setIsOpen(false);
      setEntered(false);
      setEntranceDone(false);
      return;
    }
    setEntered(true);
    const t = setTimeout(() => setEntranceDone(true), ENTER_DURATION * 1000);
    return () => clearTimeout(t);
  }, [visible, isMobile]);

  // Full-bleed open sheet needs the real viewport size — Framer can't tween
  // a px value to "100vw"/"100vh" since units must match on both ends of
  // the keyframe.
  const [viewportWidth, setViewportWidth] = useState(0);
  useEffect(() => {
    if (!isMobile) return;
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isMobile]);

  useEffect(() => {
    const onScroll = () => {
      // lenis.scroll is the exact value driving the current frame — the
      // native 'scroll' event can be coalesced/throttled by the browser, so
      // window.scrollY occasionally lags a frame behind, enough to make the
      // progress ring visibly stutter.
      const scrollY = lenis?.scroll ?? window.scrollY;
      const bottomMargin = 120;
      const nearBottom = scrollY + window.innerHeight >= document.documentElement.scrollHeight - bottomMargin;
      setVisible(scrollY > 200 && !nearBottom);
      setDesktopVisible(scrollY > 200);

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (scrollY >= top - window.innerHeight * 0.5) {
          setActiveIndex(i);
          const p = Math.min(Math.max((scrollY - top + window.innerHeight * 0.5) / el.offsetHeight, 0), 1);
          setProgress(p);
          return;
        }
      }
      setActiveIndex(0);
      setProgress(0);
    };

    // Prefer Lenis's own scroll event, in exact sync with the frame it
    // renders; native 'scroll' (fallback before Lenis mounts) fires at an
    // uneven cadence and jitters the progress ring.
    if (lenis) {
      lenis.on("scroll", onScroll);
      onScroll();
      return () => { lenis.off("scroll", onScroll); };
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections, lenis]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  // Locks background scroll while the mobile sheet is open. Lenis manages
  // its own scroll loop independent of native overflow, so CSS alone
  // (overflow:hidden) doesn't stop it — lenis.stop()/start() does the real
  // work; the CSS stays as a fallback for input Lenis doesn't intercept.
  // Mobile only — uses the touch lock, not overflow toggling (scrollLock.ts).
  useEffect(() => {
    if (!isMobile || !isOpen) return;
    return lockPageScroll({ lenis, isMobile: true });
  }, [isMobile, isOpen, lenis]);

  // Routed through Lenis when mounted — calling the native scroll APIs
  // directly fights Lenis's own rAF-driven loop, causing a visible
  // bounce/jitter. Shared by scrollToSection/scrollToTop.
  const runJumpScroll = (target: number | string) => {
    if (lenis) {
      lenis.scrollTo(target);
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToSection = (id: string) => {
    runJumpScroll(`#${id}`);
    setIsOpen(false);
  };

  const scrollToTop = () => {
    runJumpScroll(0);
    setIsOpen(false);
  };

  // Desktop-only "Back to Top" button carries a Shift+E hint chip, wired
  // here so the hint isn't purely decorative.
  useEffect(() => {
    if (isMobile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "E") scrollToTop();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobile]);

  const statusRing = (
    <div style={{ position: "relative", flexShrink: 0, width: RING_SIZE, height: RING_SIZE }}>
      <svg
        width={RING_SIZE}
        height={RING_SIZE}
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}
      >
        {/* Flash: a full circle in the primary text color fades out to reveal the track/progress rings beneath. */}
        <motion.circle
          cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_R}
          fill="var(--color-text-primary)"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.19, delay: 0.238, ease: EASE_SYM }}
        />
        <circle
          cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_R}
          fill="none"
          stroke="var(--color-surface-tertiary)"
          strokeWidth="1.75"
          opacity={0.85}
        />
        <circle
          key={activeIndex}
          cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_R}
          fill="none"
          stroke="var(--color-text-primary)"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C * (1 - progress)}
        />
      </svg>
      <span
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'SF Pro Display', sans-serif",
          fontSize: 14,
          lineHeight: 1,
          color: "var(--color-text-primary)",
          userSelect: "none",
        }}
      >
        {activeIndex + 1}
      </span>
    </div>
  );

  // ── Mobile ───────────────────────────────────────────────────────────────
  if (isMobile) {
    // Starts just right of the collapsed Home circle.
    const closedLeft = MOBILE_PAGE_MARGIN + HOME_CIRCLE + SECTION_NAV_PILL_GAP;
    const closedBottom = SECTION_NAV_CLOSED_BOTTOM;
    // Fills the row between the Home circle and the Back to top circle,
    // whose right edge lands exactly MOBILE_PAGE_MARGIN from the screen edge.
    const overviewWidth = viewportWidth
      ? viewportWidth - closedLeft - SECTION_NAV_PILL_GAP - BACK_TO_TOP_SIZE - MOBILE_PAGE_MARGIN
      : SECTION_NAV_CLOSED_WIDTH;
    // Entrance/exit start: a circle tucked against Back to top's left side.
    const tuckedLeft = closedLeft + overviewWidth - BACK_TO_TOP_SIZE;
    const popupWidth = viewportWidth ? viewportWidth - MOBILE_PAGE_MARGIN * 2 : SECTION_NAV_CLOSED_WIDTH;
    const popupHeight = POPUP_TOP_PAD + POPUP_BOTTOM_PAD + sections.length * ROW_HEIGHT;
    const selectRow = (i: number, id: string) => {
      setSelectedRow(i);
      setTimeout(() => scrollToSection(id), SELECT_HOLD_MS);
    };

    return (
      <AnimatePresence>
        {visible && (
          <div ref={containerRef}>
            {/* This element IS both the closed Overview pill and, when
                open, the floating popup — no overlay behind it. */}
            <motion.div
              onClick={() => { if (!isOpen) setIsOpen(true); }}
              onPointerDown={(e) => { if (isOpen) dragControls.start(e); }}
              drag={isOpen ? "y" : false}
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: DRAG_ELASTIC }}
              dragTransition={DRAG_SNAP}
              dragSnapToOrigin
              onAnimationComplete={() => { if (!isOpen) setRaised(false); }}
              onDragEnd={(_e, info) => {
                if (info.offset.y > 80 || info.velocity.y > 500) setIsOpen(false);
              }}
              initial={{
                left: tuckedLeft, bottom: closedBottom,
                width: BACK_TO_TOP_SIZE, height: SECTION_NAV_CLOSED_HEIGHT,
                borderTopLeftRadius: CLOSED_RADIUS, borderBottomLeftRadius: CLOSED_RADIUS,
                borderTopRightRadius: CLOSED_RADIUS, borderBottomRightRadius: CLOSED_RADIUS,
                marginBottom: -RISE, opacity: 0,
              }}
              animate={{
                left: isOpen ? MOBILE_PAGE_MARGIN : closedLeft,
                bottom: isOpen ? POPUP_BOTTOM : closedBottom,
                height: isOpen ? popupHeight : SECTION_NAV_CLOSED_HEIGHT,
                width: isOpen ? popupWidth : overviewWidth,
                borderTopLeftRadius: isOpen ? POPUP_RADIUS : CLOSED_RADIUS,
                borderTopRightRadius: isOpen ? POPUP_RADIUS : CLOSED_RADIUS,
                borderBottomLeftRadius: isOpen ? POPUP_RADIUS : CLOSED_RADIUS,
                borderBottomRightRadius: isOpen ? POPUP_RADIUS : CLOSED_RADIUS,
                marginBottom: 0,
                opacity: 1,
              }}
              exit={{ left: tuckedLeft, width: BACK_TO_TOP_SIZE, marginBottom: -RISE, opacity: 0, transition: SINK_TRANSITION }}
              transition={{
                left: entranceDone ? { duration: OPEN_DURATION, ease: OPEN_EASE } : RISE_TRANSITION,
                bottom: { duration: OPEN_DURATION, ease: OPEN_EASE },
                height: { duration: OPEN_DURATION, ease: OPEN_EASE },
                width: entranceDone ? { duration: OPEN_DURATION, ease: OPEN_EASE } : RISE_TRANSITION,
                borderTopLeftRadius: { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderTopRightRadius: { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderBottomLeftRadius: { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderBottomRightRadius: { duration: OPEN_DURATION, ease: OPEN_EASE },
                marginBottom: RISE_TRANSITION,
                opacity: RISE_TRANSITION,
              }}
              style={{
                position: "fixed",
                y: dragY,
                // Above the main nav (z-75) while open, as it covers that row.
                zIndex: isOpen || raised ? 80 : 70,
                maxWidth: "100vw",
                // surface/1, as the main nav's row.
                background: !entered ? "transparent" : "var(--color-navigation-row)",
                // One solid fill for both the pill and the open sheet; this
                // transition only drives the entrance's fade-in.
                transition: "background-color 200ms cubic-bezier(0.5,0,0.5,1) 200ms",
                backdropFilter: POPUP_BLUR,
                WebkitBackdropFilter: POPUP_BLUR,
                overflow: "hidden",
                touchAction: "none",
                cursor: isOpen ? "default" : "pointer",
                userSelect: "none",
                boxSizing: "border-box",
              }}
            >
              {/* Header — status ring, current section label, chevron.
                  Visible when closed; fades out as the sheet opens. */}
              <div
                style={{
                  position: "relative",
                  width: overviewWidth, maxWidth: "100%", height: SECTION_NAV_CLOSED_HEIGHT,
                  display: "flex", alignItems: "center", gap: 16, padding: "0 16px 0 8px",
                  boxSizing: "border-box", flexShrink: 0,
                  pointerEvents: isOpen ? "none" : "auto",
                }}
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={!entranceDone ? { opacity: [0, 1, 1] } : { opacity: isOpen ? 0 : 1 }}
                  transition={
                    !entranceDone
                      ? { duration: ENTER_DURATION, times: [0, 0.0833, 1], ease: [ENTER_SYM, "linear"] }
                      : closedContentTransition(isOpen)
                  }
                >
                  {statusRing}
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={
                    !entranceDone
                      ? { opacity: [0, 0, 1, 1], y: 0 }
                      : { opacity: isOpen ? 0 : 1, y: 0 }
                  }
                  transition={
                    !entranceDone
                      ? { opacity: { duration: ENTER_DURATION, times: [0, 0.3587, 0.5833, 1], ease: ["linear", ENTER_SYM, "linear"] } }
                      : closedContentTransition(isOpen)
                  }
                  style={{
                    margin: 0,
                    flex: 1,
                    minWidth: 0,
                    fontFamily: "'SF Pro Display', sans-serif",
                    fontSize: 14,
                    lineHeight: "20px",
                    color: "var(--color-text-primary)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {sections[activeIndex]?.label}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, x: -25.86 }}
                  animate={
                    !entranceDone
                      ? { opacity: [0, 0, 1, 1], x: [-25.86, -25.86, 0, 0] }
                      : { opacity: isOpen ? 0 : 1, x: 0 }
                  }
                  transition={
                    !entranceDone
                      ? { duration: ENTER_DURATION, times: [0, 0.7316, 0.8333, 1], ease: ["linear", ENTER_STANDARD, "linear"] }
                      : closedContentTransition(isOpen)
                  }
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 16, height: 16 }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox={icons.navigation.chevron.viewBox}
                    fill="none"
                    style={{ transition: `transform ${OPEN_DURATION}s ${cssEase(OPEN_EASE)}`, transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  >
                    <path
                      d={icons.navigation.chevron.paths[0].d}
                      stroke="var(--color-text-secondary)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* Popup content (Figma 6477:4470) — fades in once the shape
                  has mostly opened. */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ duration: OPEN_CONTENT_DURATION, delay: OPEN_CONTENT_DELAY, ease: EASE_SYM }}
                    style={{ position: "absolute", inset: 0, paddingTop: POPUP_TOP_PAD, paddingBottom: POPUP_BOTTOM_PAD, boxSizing: "border-box" }}
                  >
                    <div style={{ position: "absolute", top: 12, left: "50%", marginLeft: -50, width: 100, height: 3, borderRadius: 2, background: "var(--color-surface-layer3)" }} />
                    {title && (
                      <p style={{ position: "absolute", top: 30, left: 0, right: 0, margin: 0, textAlign: "center", fontFamily: "'Inter Tight', sans-serif", fontSize: 10, lineHeight: 1, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
                        {title}
                      </p>
                    )}
                    {sections.map((section, i) => {
                      const isCurrent = i === activeIndex;
                      const isSelected = selectedRow === i;
                      // Figma: Section Nav / Current, / Selected, / Default.
                      const numberColor = isSelected ? "var(--color-text-secondary)" : isCurrent ? "var(--color-text-primary)" : "var(--color-text-tertiary)";
                      const labelColor = isSelected ? "var(--color-text-between)" : isCurrent ? "var(--color-text-primary)" : "var(--color-text-secondary)";
                      const rowFill = isSelected ? "var(--color-surface-layer2)" : isCurrent ? "var(--color-navigation-row)" : "transparent";
                      return (
                        <div
                          key={section.id}
                          onClick={(e) => { e.stopPropagation(); selectRow(i, section.id); }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: ROW_GAP,
                            padding: `${ROW_PAD}px ${ROW_SIDE_PAD}px`,
                            background: rowFill,
                            cursor: "pointer",
                            fontFamily: "var(--text-font\\/default)",
                            fontSize: "var(--typography-body-default-font-size)",
                            lineHeight: "21px",
                          }}
                        >
                          <p style={{ margin: 0, color: numberColor, whiteSpace: "nowrap" }}>{i + 1}</p>
                          <div style={{ position: "relative", width: THUMB, height: THUMB, borderRadius: 4, background: "#545454", flexShrink: 0 }}>
                            {isCurrent && (
                              <span style={{ position: "absolute", top: "50%", left: "50%", width: THUMB_DOT, height: THUMB_DOT, margin: -THUMB_DOT / 2, borderRadius: "50%", background: "var(--color-surface-layer2)" }} />
                            )}
                          </div>
                          <p style={{ margin: 0, color: labelColor, whiteSpace: "nowrap" }}>{section.label}</p>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Persistent Back to top circle (Figma 6477:3852) — rises in
                with the Overview pill, fades away while the sheet is open. */}
            <motion.div
              onClick={scrollToTop}
              initial={{ opacity: 0, y: RISE }}
              animate={{ opacity: isOpen ? 0 : 1, y: 0 }}
              exit={{ opacity: 0, y: RISE, transition: SINK_TRANSITION }}
              transition={{
                opacity: entranceDone ? closedContentTransition(isOpen) : RISE_TRANSITION,
                y: RISE_TRANSITION,
              }}
              style={{
                position: "fixed",
                left: closedLeft + overviewWidth + SECTION_NAV_PILL_GAP,
                bottom: closedBottom,
                zIndex: 70,
                width: BACK_TO_TOP_SIZE,
                height: BACK_TO_TOP_SIZE,
                borderRadius: BACK_TO_TOP_SIZE / 2,
                background: "var(--color-navigation-row)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
                cursor: "pointer",
                userSelect: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: isOpen ? "none" : "auto",
              }}
              aria-label="Back to top"
            >
              <svg width="20" height="20" viewBox={icons.navigation["arrow-narrow-up"].viewBox} fill="none" style={{ flexShrink: 0 }}>
                <path
                  d={icons.navigation["arrow-narrow-up"].paths[0].d}
                  stroke="var(--color-text-secondary)"
                  strokeWidth="1.33333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }

  // ── Desktop ──────────────────────────────────────────────────────────────
  // A fixed vertical list of section rows — the list itself IS the nav, no
  // toggle/dropdown pill to open first.
  const SIDE_NAV_RISE = 12;
  const SIDE_NAV_STAGGER = 0.05;

  const SIDE_NAV_HOVER = "0.15s ease";

  return (
    <AnimatePresence>
      {desktopVisible && (
        <motion.div
          ref={containerRef}
          className="fixed z-50 flex flex-col gap-[var(--gap-text)]"
          style={{ left: SIDE_NAV_LEFT, top: SIDE_NAV_TOP_OFFSET }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Back to top — Figma "Button / Back to Top" (6439:1117): a 30px
              round bubble that widens to 96px on hover (6439:1124), revealing
              the Shift+E hint chips. Timing is the
              first 200ms of the Figma timeline (looped there as a preview). */}
          <motion.button
            // The pointer is still over the (fixed) button after clicking,
            // and the list unmounts near the top without a mouseleave — so
            // drop back to the default state on click.
            onClick={() => { setBackToTopHovered(false); scrollToTop(); }}
            onMouseEnter={() => setBackToTopHovered(true)}
            onMouseLeave={() => setBackToTopHovered(false)}
            aria-label="Back to top"
            initial={{ opacity: 0, y: SIDE_NAV_RISE, width: BACK_TO_TOP_BUBBLE }}
            animate={{ opacity: 1, y: 0, width: backToTopHovered ? BACK_TO_TOP_EXPANDED : BACK_TO_TOP_BUBBLE }}
            transition={{
              duration: 0.3,
              ease: EASE_SYM,
              width: { duration: reduceMotion ? 0 : BACK_TO_TOP_HOVER_DURATION, ease: BACK_TO_TOP_HOVER_EASE },
            }}
            style={{
              alignSelf: "flex-start",
              // List gap is gap/text (8px) between section rows; +16 here
              // keeps 24px between Back to top and the first row.
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
              height: BACK_TO_TOP_BUBBLE,
              // 14px icon centered in the 30px bubble: (30 - 14) / 2 = 8.
              padding: "0 8px",
              boxSizing: "border-box",
              overflow: "hidden",
              borderRadius: 24,
              border: "none",
              background: "var(--color-surface-layer1)",
              cursor: "pointer",
            }}
          >
            {/* download-02 (icons.json), rotated 180° to point up per Figma. */}
            <svg
              aria-hidden
              width={BACK_TO_TOP_ICON}
              height={BACK_TO_TOP_ICON}
              viewBox={icons.navigation["download-02"].viewBox}
              fill="none"
              style={{ display: "block", flexShrink: 0, transform: "rotate(180deg)" }}
            >
              <path
                d={icons.navigation["download-02"].paths[0].d}
                stroke={backToTopHovered ? "var(--color-button-back-to-top-icon-hover)" : "var(--color-button-back-to-top-icon)"}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transition: `stroke ${SIDE_NAV_HOVER}` }}
              />
            </svg>
            <motion.span
              aria-hidden
              initial={{ opacity: 0, y: BACK_TO_TOP_CHIPS_RISE }}
              animate={
                backToTopHovered
                  ? { opacity: 1, y: [BACK_TO_TOP_CHIPS_RISE, BACK_TO_TOP_CHIPS_RISE, 0] }
                  : { opacity: 0, y: BACK_TO_TOP_CHIPS_RISE }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : backToTopHovered
                    ? {
                        opacity: { duration: BACK_TO_TOP_HOVER_DURATION, ease: BACK_TO_TOP_HOVER_EASE },
                        // Holds at the start offset until 107.9ms, then linear to 0 at 200ms.
                        y: { duration: BACK_TO_TOP_HOVER_DURATION, times: [0, 0.5395, 1], ease: "linear" },
                      }
                    : { duration: BACK_TO_TOP_HOVER_DURATION, ease: BACK_TO_TOP_HOVER_EASE }
              }
              style={{ display: "flex", alignItems: "center", gap: 2, height: 18, flexShrink: 0 }}
            >
              {[{ key: "shift", width: 32 }, { key: "E", width: 18 }].map(({ key, width }) => (
                <span
                  key={key}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    width, height: 18, borderRadius: 4, flexShrink: 0,
                    background: backToTopHovered ? "var(--color-button-back-to-top-chip-hover)" : "var(--color-button-back-to-top-chip)",
                    fontFamily: "var(--typography-label-nav-font-family)", fontSize: "var(--typography-label-nav-font-size)", lineHeight: "normal",
                    color: "var(--color-text-primary)",
                    transition: `color ${SIDE_NAV_HOVER}, background ${SIDE_NAV_HOVER}`,
                  }}
                >
                  {key}
                </span>
              ))}
            </motion.span>
          </motion.button>

          {/* Section rows — text only. */}
          {sections.map((s, i) => {
            const isCurrent = i === activeIndex;
            // Selected: text/primary, medium weight. Hovered (not selected):
            // text/between — color only, so the weight/width never shifts.
            // Otherwise text/tertiary.
            const labelColor = isCurrent
              ? "var(--color-text-primary)"
              : hoveredRow === i
                ? "var(--color-text-between)"
                : "var(--color-text-tertiary)";
            return (
              <motion.button
                key={s.id}
                onClick={() => scrollToSection(s.id)}
                onMouseEnter={() => setHoveredRow(i)}
                onMouseLeave={() => setHoveredRow(null)}
                initial={{ opacity: 0, y: SIDE_NAV_RISE }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: (i + 1) * SIDE_NAV_STAGGER, ease: EASE_SYM }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  width: SIDE_NAV_WIDTH,
                  padding: 0,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span
                  style={{
                    // Body/Default.
                    fontFamily: "var(--typography-body-default-font-family)",
                    fontSize: "var(--typography-body-default-font-size)",
                    fontWeight: isCurrent ? "var(--typography-weight-medium)" : "var(--typography-body-default-font-weight)",
                    lineHeight: "var(--typography-body-default-line-height)",
                    width: "100%",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    color: labelColor,
                    transition: `color ${SIDE_NAV_HOVER}`,
                  }}
                >
                  {s.label}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
