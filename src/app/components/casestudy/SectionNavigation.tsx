import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence, useDragControls } from "@/lib/motion";
import icons from "../../../assets/icons/icons.json";
import { useIsMobile } from "../ui/use-mobile";
import { MOBILE_PAGE_MARGIN, STICKY_WIDGET_BOTTOM } from "../layout/mobileNavLayout";
import { useLenis } from "../../context/LenisContext";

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
// Choreography around the morph: the closed pill's contents clear out
// first, the sheet's contents settle in once the shape is mostly open
// (staggered top to bottom), and the reverse on close.
const OPEN_FADE_OUT = { duration: 0.15, ease: EASE_SYM };
const OPEN_CONTENT_DELAY = 0.2;
const OPEN_CONTENT_STAGGER = 0.04;
const OPEN_CONTENT_DURATION = 0.3;
const OPEN_CONTENT_RISE = 8;
const CLOSED_CONTENT_DELAY = 0.3;
const openContentTransition = (isOpen: boolean, order: number) =>
  isOpen
    ? { duration: OPEN_CONTENT_DURATION, delay: OPEN_CONTENT_DELAY + order * OPEN_CONTENT_STAGGER, ease: EASE_SYM }
    : { duration: 0.12, ease: EASE_SYM };
const closedContentTransition = (isOpen: boolean) =>
  isOpen ? OPEN_FADE_OUT : { duration: 0.2, delay: CLOSED_CONTENT_DELAY, ease: EASE_SYM };
// 350/852 — 852 is iPhone 14 Pro's logical viewport height (the frame this
// was designed at) — applied as a ratio to the real viewport instead of
// hardcoded.
const OPEN_HEIGHT_RATIO = 350 / 852;

// Figma (In Page Navigation — Closed): the closed pill rests 16px above
// MobileMainNav's permanent Home/Lab/About pill.
const SECTION_NAV_CLOSED_BOTTOM = STICKY_WIDGET_BOTTOM;
// Fallback only, for a single frame before viewportWidth is measured — the
// real closed width is computed to fill whatever the "Back to top" pill
// leaves (see overviewWidth).
const SECTION_NAV_CLOSED_WIDTH = 233;
const SECTION_NAV_PILL_GAP = 4;
// Figma: both closed pills are 48px tall (32px ring + 8px padding each
// side); outer corners 24px, the two facing corners 8px.
const SECTION_NAV_CLOSED_HEIGHT = 48;
const SECTION_NAV_OUTER_RADIUS = 24;
const SECTION_NAV_INNER_RADIUS = 8;
// The entrance's radius mid-keyframe (5.271) was authored against a final
// inner radius of 4 — kept at the same relative point between 24 and the
// new inner radius so the eased curve is unchanged.
const SECTION_NAV_INNER_RADIUS_MID =
  SECTION_NAV_INNER_RADIUS + (SECTION_NAV_OUTER_RADIUS - SECTION_NAV_INNER_RADIUS) * ((5.271 - 4) / (24 - 4));
// Narrower than Figma's 155 so longer section labels (e.g. "Core Flows") fit
// in the pill beside it — still clears the arrow + label + padding.
const BACK_TO_TOP_WIDTH = 142;
// The entrance's mid-keyframe width (105.824) was authored against a true
// final width of 259, not the static layout's 222 — reused as a ratio so
// the same eased growth curve scales to whatever width the viewport computes.
const OVERVIEW_WIDTH_MID_RATIO = 105.824 / 259;
// Close to but distinct from ENTER_STANDARD's [0.4, 0, 0.2, 1].
const BACK_TO_TOP_X_EASE: [number, number, number, number] = [0.132, 0, 0.2, 1];

// Extra room reserved below the section list when sizing the open sheet.
// The in-sheet "Back to Top" button is pinned to the sheet's bottom edge
// independent of the list's own flow — once a page has enough sections that
// the content-height floor takes over from OPEN_HEIGHT_RATIO (e.g.
// Capitol's 8), that floor previously only added 16px bottom padding, not
// enough clearance, and the button overlapped the last row(s).
const BACK_TO_TOP_CLEARANCE = 56;

// Real `position: fixed` — a JS-tracked `position: absolute` was tried and
// visibly lagged a frame behind Lenis's own scroll interpolation, causing a
// jitter/bounce; `fixed` is handled natively by the compositor instead.
const SIDE_NAV_LEFT = "24px";
const SIDE_NAV_TOP_OFFSET = 113;
const SIDE_NAV_WIDTH = 174;

// Fallback-only duration (no completion event exists for native
// scrollIntoView/scrollTo) for how long a jump is presumed still in flight
// on the rare frame before Lenis mounts — see runJumpScroll.
const JUMP_FALLBACK_MS = 1000;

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
  // Per-section scroll progress (0-1 each), fills each row's ring — see
  // growSectionProgress below for the update rules.
  const [sectionProgress, setSectionProgress] = useState<number[]>(() => sections.map(() => 0));
  const [backToTopHovered, setBackToTopHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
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
  // True for the duration of a click-triggered scrollTo. While true, onScroll
  // still updates activeIndex but skips writing to sectionProgress —
  // otherwise a jump from section 1 to 3 would fly through section 2's DOM
  // range and mark it fully read without the user ever scrolling through it.
  const isJumpingRef = useRef(false);
  // Bumped on every jump and closed over by that jump's completion callback,
  // so a stale callback from an earlier jump can't clear isJumpingRef out
  // from under a second jump still in flight (rapid clicks on two rows).
  const jumpTokenRef = useRef(0);
  // Explicit start (rather than Framer's default dragListener) so a
  // pointerdown anywhere on the open sheet, not just its handle, begins the
  // drag-to-collapse gesture — a nested button's own tap still fires onClick
  // normally since dragControls.start only engages past Framer's threshold.
  const dragControls = useDragControls();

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
  const [viewportHeight, setViewportHeight] = useState(0);
  useEffect(() => {
    if (!isMobile) return;
    const update = () => {
      setViewportWidth(window.innerWidth);
      setViewportHeight(window.innerHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isMobile]);

  // Safety floor only — if a page ever has enough sections to exceed the
  // Figma-proportioned sheet height, grow to fit instead of clipping content.
  const sheetContentRef = useRef<HTMLDivElement>(null);
  const [sheetContentHeight, setSheetContentHeight] = useState(0);
  useLayoutEffect(() => {
    if (!isMobile || !sheetContentRef.current) return;
    const el = sheetContentRef.current;
    const update = () => setSheetContentHeight(el.scrollHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile, sections, title]);

  useEffect(() => {
    // Monotonic: only ever grows toward 1, never drops back if the user
    // scrolls back up — reads as "furthest point reached", not "current
    // position". Suppressed during a click-triggered jump (isJumpingRef) so
    // flying through an intermediate section doesn't mark it read.
    const growSectionProgress = (i: number, value: number) => {
      if (isJumpingRef.current) return;
      setSectionProgress((prev) => {
        const next = Math.max(prev[i] ?? 0, value);
        return next === prev[i] ? prev : prev.map((v, idx) => (idx === i ? next : v));
      });
    };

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
          growSectionProgress(i, p);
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
  useEffect(() => {
    if (!isMobile || !isOpen) return;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      lenis?.start();
    };
  }, [isMobile, isOpen, lenis]);

  // Routed through Lenis when mounted — calling the native scroll APIs
  // directly fights Lenis's own rAF-driven loop, causing a visible
  // bounce/jitter. Shared by scrollToSection/scrollToTop so the
  // isJumpingRef/jumpTokenRef bookkeeping lives in one place.
  const runJumpScroll = (target: number | string) => {
    isJumpingRef.current = true;
    const token = ++jumpTokenRef.current;
    const endJump = () => { if (jumpTokenRef.current === token) isJumpingRef.current = false; };
    if (lenis) {
      lenis.scrollTo(target, { onComplete: endJump });
    } else {
      if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
      else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      window.setTimeout(endJump, JUMP_FALLBACK_MS);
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
    const closedLeft = MOBILE_PAGE_MARGIN;
    const closedBottom = SECTION_NAV_CLOSED_BOTTOM;
    const openWidth = viewportWidth || SECTION_NAV_CLOSED_WIDTH;
    // Fills the space between the left margin and the "Back to top" pill
    // (BACK_TO_TOP_WIDTH wide, SECTION_NAV_PILL_GAP to the right), so that
    // pill's right edge lands exactly MOBILE_PAGE_MARGIN from the viewport edge.
    const overviewWidth = viewportWidth
      ? viewportWidth - MOBILE_PAGE_MARGIN * 2 - BACK_TO_TOP_WIDTH - SECTION_NAV_PILL_GAP
      : SECTION_NAV_CLOSED_WIDTH;
    const openHeight = viewportHeight ? viewportHeight * OPEN_HEIGHT_RATIO : 350;
    // +32 = sheet's own 16px top/bottom padding; +BACK_TO_TOP_CLEARANCE keeps
    // the pinned button clear of the last row; Math.max is a floor only, for
    // pages with enough sections to need more room than OPEN_HEIGHT_RATIO gives.
    const sheetHeight = Math.max(openHeight, sheetContentHeight + 32 + BACK_TO_TOP_CLEARANCE, SECTION_NAV_CLOSED_HEIGHT);

    return (
      <AnimatePresence>
        {visible && (
          <div ref={containerRef}>
            {/* Visual only — the outside-pointerdown listener already closes
                the sheet. Sits below the nav's Home/About/Lab (z-75) and
                above ordinary page content, so those links stay visible. */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  className="fixed inset-0"
                  style={{ background: "#000", pointerEvents: "none", zIndex: 62 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: OPEN_DURATION, ease: OPEN_EASE }}
                />
              )}
            </AnimatePresence>

            {/* This element IS both the closed pill and, when open, the
                full-bleed bottom sheet. */}
            <motion.div
              onClick={() => { if (!isOpen) setIsOpen(true); }}
              onPointerDown={(e) => { if (isOpen) dragControls.start(e); }}
              drag={isOpen ? "y" : false}
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              dragSnapToOrigin
              onDragEnd={(_e, info) => {
                if (info.offset.y > 80 || info.velocity.y > 500) setIsOpen(false);
              }}
              initial={{
                left: closedLeft, bottom: closedBottom,
                width: SECTION_NAV_CLOSED_HEIGHT, height: SECTION_NAV_CLOSED_HEIGHT, x: 165, y: -53,
                borderTopLeftRadius: 24, borderBottomLeftRadius: 24,
                borderTopRightRadius: 24, borderBottomRightRadius: 24,
              }}
              animate={{
                left: isOpen ? 0 : closedLeft,
                bottom: isOpen ? 0 : closedBottom,
                height: isOpen ? sheetHeight : SECTION_NAV_CLOSED_HEIGHT,
                borderTopLeftRadius: 24,
                borderBottomLeftRadius: isOpen ? 0 : 24,
                width: !entranceDone
                  ? [SECTION_NAV_CLOSED_HEIGHT, overviewWidth * OVERVIEW_WIDTH_MID_RATIO, overviewWidth, overviewWidth]
                  : (isOpen ? openWidth : overviewWidth),
                borderTopRightRadius: !entranceDone
                  ? [24, SECTION_NAV_INNER_RADIUS_MID, SECTION_NAV_INNER_RADIUS, SECTION_NAV_INNER_RADIUS]
                  : (isOpen ? 24 : SECTION_NAV_INNER_RADIUS),
                borderBottomRightRadius: !entranceDone
                  ? [24, SECTION_NAV_INNER_RADIUS_MID, SECTION_NAV_INNER_RADIUS, SECTION_NAV_INNER_RADIUS]
                  : (isOpen ? 0 : SECTION_NAV_INNER_RADIUS),
                x: [165, 170, 0, 0],
                // Kept as a plain 0 (not omitted) once entranceDone: removing
                // a key from `animate` snaps it back to `initial` (-53)
                // rather than freezing it in place, causing the pill to
                // drift back up after settling.
                y: !entranceDone ? [-53, 0, 0] : 0,
              }}
              transition={{
                left: { duration: OPEN_DURATION, ease: OPEN_EASE },
                bottom: { duration: OPEN_DURATION, ease: OPEN_EASE },
                height: { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderTopLeftRadius: { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderBottomLeftRadius: { duration: OPEN_DURATION, ease: OPEN_EASE },
                width: !entranceDone
                  ? { duration: ENTER_DURATION, times: [0, 0.4317, 0.8333, 1], ease: ["linear", ENTER_STANDARD, "linear"] }
                  : { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderTopRightRadius: !entranceDone
                  ? { duration: ENTER_DURATION, times: [0, 0.6678, 0.8333, 1], ease: [ENTER_SYM, ENTER_STANDARD, "linear"] }
                  : { duration: OPEN_DURATION, ease: OPEN_EASE },
                borderBottomRightRadius: !entranceDone
                  ? { duration: ENTER_DURATION, times: [0, 0.6678, 0.8333, 1], ease: [ENTER_STANDARD, ENTER_STANDARD, "linear"] }
                  : { duration: OPEN_DURATION, ease: OPEN_EASE },
                x: { duration: ENTER_DURATION, times: [0, 0.3333, 0.8333, 1], ease: [ENTER_ACCEL, ENTER_STANDARD, "linear"] },
                y: { duration: ENTER_DURATION, times: [0, 0.3333, 1], ease: [ENTER_ACCEL, ENTER_STANDARD] },
              }}
              style={{
                position: "fixed",
                zIndex: 70,
                maxWidth: "100vw",
                maxHeight: "70vh",
                background: !entered ? "transparent" : "var(--color-button-primary-default)",
                // One solid fill for both the pill and the open sheet; this
                // transition only drives the entrance's fade-in.
                transition: "background-color 200ms cubic-bezier(0.5,0,0.5,1) 200ms",
                backdropFilter: "blur(5px)",
                WebkitBackdropFilter: "blur(5px)",
                overflowX: "hidden",
                overflowY: isOpen ? "auto" : "hidden",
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

              {/* Sheet content — drag handle, optional title, section list,
                  back to top. Inert/invisible when closed; fades in as the
                  sheet opens. Measured to size the sheet's own height. */}
              <div
                ref={sheetContentRef}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  padding: 16,
                  boxSizing: "border-box",
                  pointerEvents: isOpen ? "auto" : "none",
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: OPEN_CONTENT_RISE }}
                  animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : OPEN_CONTENT_RISE }}
                  transition={openContentTransition(isOpen, 0)}
                  style={{
                    width: 40, height: 3, borderRadius: 2,
                    background: "var(--color-surface-fill2)", margin: "0 auto 12px",
                    cursor: isOpen ? "grab" : "default",
                    touchAction: "none",
                  }}
                />

                {title && (
                  <motion.p
                    initial={{ opacity: 0, y: OPEN_CONTENT_RISE }}
                    animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : OPEN_CONTENT_RISE }}
                    transition={openContentTransition(isOpen, 1)}
                    style={{
                      margin: "0 0 12px",
                      textAlign: "center",
                      fontFamily: "'Inter Tight', sans-serif",
                      fontSize: 10,
                      lineHeight: 1,
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    {title}
                  </motion.p>
                )}

                <motion.div
                  initial={{ opacity: 0, y: OPEN_CONTENT_RISE }}
                  animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : OPEN_CONTENT_RISE }}
                  transition={openContentTransition(isOpen, 2)}
                  style={{ display: "flex", flexDirection: "column", gap: 2 }}
                >
                  {sections.map((s, i) => {
                    const isCurrent = i === activeIndex;
                    const isHov = hoveredRow === i;
                    return (
                      <button
                        key={s.id}
                        onClick={() => scrollToSection(s.id)}
                        onMouseEnter={() => setHoveredRow(i)}
                        onMouseLeave={() => setHoveredRow(null)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "8px 4px",
                          width: "100%",
                          background: isCurrent ? "var(--color-surface-fill3)" : "none",
                          border: "none",
                          borderRadius: 4,
                          cursor: "pointer",
                          textAlign: "left",
                          fontFamily: "var(--typography-label-nav-font-family)",
                          fontSize: "var(--typography-label-nav-font-size)",
                          fontWeight: 400,
                          boxSizing: "border-box",
                        }}
                      >
                        <span style={{ width: 8, textAlign: "center", color: isHov ? "var(--color-text-secondary)" : "var(--color-text-tertiary)", transition: "color 150ms ease", lineHeight: 1 }}>
                          {i + 1}
                        </span>
                        <span style={{ color: isCurrent || isHov ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color 150ms ease", lineHeight: 1, whiteSpace: "nowrap" }}>
                          {s.label}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              </div>

              {/* Pinned to the sheet's bottom-right corner rather than
                  flowing after the list, so it stays put regardless of
                  section count. */}
              <motion.button
                onClick={(e) => { e.stopPropagation(); scrollToTop(); }}
                initial={{ opacity: 0 }}
                animate={{ opacity: isOpen ? 1 : 0 }}
                transition={openContentTransition(isOpen, 3)}
                style={{
                  position: "absolute",
                  right: 16,
                  // Rests just above MobileMainNav's pill (z-75), which
                  // would otherwise cover it.
                  bottom: STICKY_WIDGET_BOTTOM,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 40,
                  height: 40,
                  borderRadius: 24,
                  background: "var(--color-button-primary-default)",
                  boxSizing: "border-box",
                  cursor: "pointer",
                  pointerEvents: isOpen ? "auto" : "none",
                }}
              >
                <svg width="16" height="16" viewBox={icons.navigation.arrowUp.viewBox} fill="none">
                  <path
                    d={icons.navigation.arrowUp.paths[0].d}
                    stroke="var(--color-text-primary)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.button>
            </motion.div>

            {/* Persistent Back to Top pill — fades away while the sheet
                above is open. */}
            <motion.div
              onClick={scrollToTop}
              initial={{ width: SECTION_NAV_CLOSED_HEIGHT, x: -10, opacity: 0, borderTopLeftRadius: 24, borderBottomLeftRadius: 24 }}
              animate={{
                width: [SECTION_NAV_CLOSED_HEIGHT, SECTION_NAV_CLOSED_HEIGHT, BACK_TO_TOP_WIDTH, BACK_TO_TOP_WIDTH],
                borderTopLeftRadius: [24, 24, SECTION_NAV_INNER_RADIUS, SECTION_NAV_INNER_RADIUS],
                borderBottomLeftRadius: [24, 24, SECTION_NAV_INNER_RADIUS, SECTION_NAV_INNER_RADIUS],
                opacity: !entranceDone ? [0, 0, 1, 1] : (isOpen ? 0 : 1),
                x: !entranceDone ? [-10, -10, 0, 0] : 0,
              }}
              transition={{
                width: { duration: ENTER_DURATION, times: [0, 0.5833, 0.8333, 1], ease: ["linear", ENTER_STANDARD, "linear"] },
                borderTopLeftRadius: { duration: ENTER_DURATION, times: [0, 0.5833, 0.8333, 1], ease: ["linear", ENTER_STANDARD, "linear"] },
                borderBottomLeftRadius: { duration: ENTER_DURATION, times: [0, 0.5833, 0.8333, 1], ease: ["linear", ENTER_STANDARD, "linear"] },
                opacity: !entranceDone
                  ? { duration: ENTER_DURATION, times: [0, 0.4902, 0.5833, 1], ease: ["linear", ENTER_SYM, "linear"] }
                  : closedContentTransition(isOpen),
                x: !entranceDone
                  ? { duration: ENTER_DURATION, times: [0, 0.5833, 0.8333, 1], ease: ["linear", BACK_TO_TOP_X_EASE, "linear"] }
                  : { duration: 0 },
              }}
              style={{
                position: "fixed",
                left: closedLeft + overviewWidth + SECTION_NAV_PILL_GAP,
                bottom: closedBottom,
                zIndex: 70,
                height: SECTION_NAV_CLOSED_HEIGHT,
                borderTopRightRadius: 24,
                borderBottomRightRadius: 24,
                background: "var(--color-surface-layer1)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
                overflow: "hidden",
                cursor: "pointer",
                userSelect: "none",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                pointerEvents: isOpen ? "none" : "auto",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "0 16px", whiteSpace: "nowrap" }}>
                <svg width="20" height="20" viewBox={icons.navigation["arrow-narrow-up"].viewBox} fill="none" style={{ flexShrink: 0 }}>
                  <path
                    d={icons.navigation["arrow-narrow-up"].paths[0].d}
                    stroke="var(--color-text-secondary)"
                    strokeWidth="1.33333"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0, 1, 1] }}
                  transition={{ duration: ENTER_DURATION, times: [0, 0.724, 0.7837, 1], ease: ["linear", "easeIn", "linear"] }}
                  style={{ fontFamily: "'SF Pro Display', sans-serif", fontSize: 14, lineHeight: "20px", color: "var(--color-text-secondary)" }}
                >
                  Back to top
                </motion.span>
              </div>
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

  // Same dasharray/dashoffset technique as the mobile `statusRing` above,
  // driven per-row by sectionProgress[i] instead of a single shared value.
  const SIDE_RING_R = 10.6;
  const SIDE_RING_C = 2 * Math.PI * SIDE_RING_R;

  return (
    <AnimatePresence>
      {desktopVisible && (
        <motion.div
          ref={containerRef}
          className="fixed z-50 flex flex-col gap-[16px]"
          style={{ left: SIDE_NAV_LEFT, top: SIDE_NAV_TOP_OFFSET }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Back to top — pinned to the top of the list (per request),
              rather than living inline inside the old toggle pill. */}
          <motion.button
            onClick={scrollToTop}
            onMouseEnter={() => setBackToTopHovered(true)}
            onMouseLeave={() => setBackToTopHovered(false)}
            initial={{ opacity: 0, y: SIDE_NAV_RISE }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_SYM }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: 0,
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Inter Tight', sans-serif",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, flexShrink: 0 }}>
              <svg width="18" height="18" viewBox={icons.navigation.arrowUp.viewBox} fill="none">
                <path
                  d={icons.navigation.arrowUp.paths[0].d}
                  stroke={backToTopHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)"}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transition: "stroke 0.15s ease" }}
                />
              </svg>
            </div>
            <span style={{ fontFamily: "var(--typography-label-nav-font-family)", fontSize: "var(--typography-label-nav-font-size)", lineHeight: "var(--typography-label-nav-line-height)", color: backToTopHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color 0.15s ease" }}>
              Back to top
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 18, borderRadius: 4, background: "var(--color-surface-fill2)", fontFamily: "var(--typography-label-nav-font-family)", fontSize: "var(--typography-label-nav-font-size)", lineHeight: "var(--typography-label-nav-line-height)", color: backToTopHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color 0.15s ease" }}>
                shift
              </span>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, borderRadius: 4, background: "var(--color-surface-fill2)", fontFamily: "var(--typography-label-nav-font-family)", fontSize: "var(--typography-label-nav-font-size)", lineHeight: "var(--typography-label-nav-line-height)", color: backToTopHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color 0.15s ease" }}>
                E
              </span>
            </span>
          </motion.button>

          {/* Each ring fills 0% -> 100% as the user scrolls through that
              section (sectionProgress[i]). A section skipped entirely (e.g.
              clicking straight from "Overview" to "Heuristics") stays at 0
              instead of being marked complete. */}
          {sections.map((s, i) => {
            const isCurrent = i === activeIndex;
            const rowProgress = sectionProgress[i] ?? 0;
            const isReached = isCurrent || rowProgress > 0;
            const isHov = hoveredRow === i;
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
                  gap: 8,
                  width: SIDE_NAV_WIDTH,
                  padding: 0,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "'Inter Tight', sans-serif",
                }}
              >
                <div style={{ position: "relative", flexShrink: 0, width: 24, height: 24 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
                    <circle
                      cx="12" cy="12" r={SIDE_RING_R}
                      fill="none"
                      stroke="var(--color-surface-tertiary)"
                      strokeWidth="1.3"
                      opacity={isReached ? 0.3 : 0}
                      style={{ transition: "opacity 0.2s ease" }}
                    />
                    <circle
                      cx="12" cy="12" r={SIDE_RING_R}
                      fill="none"
                      stroke={isCurrent ? "var(--color-text-primary)" : "var(--color-text-secondary)"}
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeDasharray={SIDE_RING_C}
                      strokeDashoffset={SIDE_RING_C * (1 - rowProgress)}
                      opacity={isReached ? 1 : 0}
                      style={{ transition: "opacity 0.2s ease, stroke 0.15s ease" }}
                    />
                  </svg>
                  <span
                    style={{
                      position: "absolute", inset: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10.5, lineHeight: 1,
                      color: isCurrent ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
                      transition: "color 0.15s ease",
                    }}
                  >
                    {i + 1}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: "var(--typography-label-nav-font-family)", fontSize: "var(--typography-label-nav-font-size)", lineHeight: "var(--typography-label-nav-line-height)", width: 130,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    color: isCurrent || isHov ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                    transition: "color 0.15s ease",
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
