import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence, useIsPresent } from "@/lib/motion";
import type { Transition } from "motion/react";
import icons from "../assets/icons/icons.json";
import { LAB_CARD_COUNT } from "../app/labCardCount";
import { NAV_HEIGHT_HOME, NAV_HEIGHT_OTHER } from "../app/navPosition";
import { LETTER_DURATION, LETTER_STAGGER, LINE_STAGGER, LETTER_START_ROTATION, LETTER_EASE, preloadGsapModules } from "../app/textReveal";

// Home / Lab / About are laid out with real CSS flexbox (gap + align-items:
// center) rather than per-item absolute x offsets — the Home slot's width
// tween (46 <-> 108) reflows Lab/About automatically, no separate x track.
//
// Every animated value below is a *scalar* target (never a multi-point
// keyframes array), deliberately, not for simplicity. Two pitfalls made
// this necessary: (1) with `initial={false}`, a component that *mounts*
// directly into a state renders at a keyframes array's first literal value,
// not its resting (last) value — Home text was invisible on a fresh "/"
// load because its collapsed-direction array started at opacity 0. (2)
// mid-navigation, if the array's first element doesn't match the element's
// actual current value, Motion snaps to it instead of tweening from where
// it really is — the Home icon/pill visibly jumped on the way back to "/"
// for exactly this reason. Scalar targets have neither failure mode: Motion
// always animates from the live current value to the target.
// Body/Default: Home / Lab / About labels.
const LABEL = {
  fontFamily: "var(--typography-body-default-font-family)",
  fontSize: "var(--typography-body-default-font-size)",
  fontWeight: "var(--typography-body-default-font-weight)",
  lineHeight: "var(--typography-body-default-line-height)",
  letterSpacing: 0,
} as const;
// Off the home page the row reads "[Home pill] / Page Title" (Figma
// 5987:4759). Lab/About collapse out of the row and this breadcrumb opens
// in their place. Label/Default type for the slash and title (Figma 6108:5876).
const CRUMB_LABEL = {
  fontFamily: "var(--text-font\\/default)",
  fontSize: "var(--text-size\\/extra-small)",
  lineHeight: "20px",
  letterSpacing: 0,
} as const;
const CRUMB_GAP = 8;
// How far nav text travels vertically when it rises out of / drops into the
// row between Home and other pages (Home, Lab, About, and the breadcrumb).
const NAV_SHIFT_Y = 22;
// Figma "Home Navigation — Expand" (6265:3989) keyframes for Lab, About and
// the page title, as fractions of the expand timeline (scaled by EXPAND_DUR,
// like the pill's own 0.375 / 0.4975 marks). Going home plays them mirrored
// over DUR.
const LABS_OUT_START = 0.1913;
const LABS_OUT_END = 0.5722;
// Lab and About follow the "Home" label one after another, both ways:
// Home -> Lab -> About lifting out, and Home -> Lab -> About dropping in.
const NAV_STAGGER = 0.06;
// Gap between each one dropping back in going home.
const NAV_DROP_STAGGER = 0.04;
// How long Lab and About each take to drop back in.
const NAV_DROP_DURATION = 0.075;
// When the "Home" label starts dropping back in going home (matches its own
// transition below — DUR * 0.6875); Lab and About stagger after it.
const HOME_DROP_START_FRAC = 0.6875;
const LAB_RISE = 22;
const ABOUT_RISE = 24;
const CRUMB_IN_START = 0.5346;
// Page title's travel into place: from 15px left and 14px below.
const CRUMB_FROM_X = -15;
const CRUMB_FROM_Y = 14;
// Delay between each word of the breadcrumb title's reveal.
const CRUMB_WORD_STAGGER = 0.06;
// The Home pill sits in Figma's "surface one" variable mode, so its
// history-navigation tokens resolve via the [data-surface="1"] block.
const PILL_FILL = "var(--color-button-history-navigation-default-start)";
const PILL_FILL_HOVER = "var(--color-button-history-navigation-hover-end)";
const CHIP_FILL_HOVER = "var(--color-button-history-navigation-hover-start)";
const HOVER_TRANSITION = "var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)";
const PAD_RIGHT = { home: 24, other: 20 };
const PAGE_TITLES: Record<string, string> = {
  "/casestudy/gentle-monster": "Gentle Monster",
  "/casestudy/figma-rit": "FigBuild 2026",
  "/casestudy/aixels": "Aixels",
  "/casestudy/texas-mobile": "Texas Mobile",
  "/casestudy/capitol-aluminum": "Capitol",
  "/casestudy/fragrantica": "Fragrantica",
  "/about": "About",
  "/lab": "Lab",
  "/friends": "Friends",
  "/elsewhere": "Elsewhere",
};

// Collapse (other page -> home) duration. Expand uses EXPAND_DUR instead
// (below), synced to the load morph's pace so both "pill reveals itself"
// moments feel like the same motion language.
const DUR = 0.4;
const EASE_STD = [0.5, 0, 0.5, 1] as const;

const ROW_HEIGHT = { home: NAV_HEIGHT_HOME, other: NAV_HEIGHT_OTHER };
const PILL_HEIGHT = 36;
// home: the invisible slot holding the 14px Body/Default "Home" label (text
// starts at 24 and is ~38px wide, so 8 + 54 ends right where it does);
// ROW_GAP then matches Figma's 16px between nav items.
const PILL_WIDTH = { home: 54, other: 108 };
const ROW_GAP = 16;
const ROW_PADDING_LEFT = 8;
// Settled left edges of the overlaid groups (row padding + pill + gap).
const LABS_LEFT = ROW_PADDING_LEFT + PILL_WIDTH.home + ROW_GAP;
const CRUMB_LEFT = ROW_PADDING_LEFT + PILL_WIDTH.other + CRUMB_GAP;
const ICON_SIZE = 18;
const PILL_BORDER = 1;
const ICON_LOCAL_LEFT = 12;
// Icon/chips park below the pill (invisible) at rest on Home, and rise to
// true vertical center once expanded. Absolute offsets are measured from
// inside the 1px border, so center is (36 - 2 - 18) / 2 = 8.
const ICON_CHIPS_PARKED_TOP = 29;
const ICON_CHIPS_CENTERED_TOP = (PILL_HEIGHT - 2 * PILL_BORDER - ICON_SIZE) / 2;
const ICON_CHIPS_RISE = ICON_CHIPS_CENTERED_TOP - ICON_CHIPS_PARKED_TOP;
const FRAMES_LOCAL_LEFT = 42;

// Intro-only label reveal, played once on the home page's first load (Home
// dispatches "home:nav:expand", flipping `ballExpand` true). The pill keeps
// its full size throughout — RootLayout just fades it in — while every label
// (Home, Lab, its count, About) runs the shared per-character reveal, one
// label after another (LINE_STAGGER apart) in this order. Everywhere else
// `ballExpand` defaults true — labels already visible, no reveal.
const NAV_REVEAL_ORDER = ["home", "lab", "count", "about"];

// The Home-pill's "reveal itself" choreography runs on this duration when
// going home -> other page.
const EXPAND_DUR = 0.5;

// ms a label's hover lingers after the cursor leaves it (bridges the gaps
// between Home / Lab / About).
const NAV_HOVER_LEAVE_DELAY = 150;

const MainNavigation = forwardRef<HTMLDivElement, { ballExpand?: boolean }>(function MainNavigation(
  { ballExpand = true },
  shapeRef
) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const home = icons.navigation.home;

  const expanded = !isHome;
  const [homePillHovered, setHomePillHovered] = useState(false);
  // Hovering one label (Home / Lab / About) drops the others to
  // text/secondary; the hovered one goes text/primary. With nothing hovered,
  // the active page's label is primary and the rest secondary.
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const navColor = (key: string, isActive: boolean) =>
    (hoveredNav ? hoveredNav === key : isActive) ? "var(--color-text-primary)" : "var(--color-text-secondary)";
  // Going to text/primary is instant; fading down to text/secondary takes
  // 200ms ease-out. (A CSS transition uses the *new* state's value, so the
  // transition is picked from the target color.)
  const navTransition = (key: string, isActive: boolean) =>
    navColor(key, isActive) === "var(--color-text-primary)" ? "none" : "color 200ms ease-out";
  // Leaving a label waits briefly before clearing the hover, so crossing the
  // gap between labels (e.g. Lab -> About) goes straight from one hovered
  // label to the next instead of flashing the active page's label back to
  // primary in between.
  const navLeaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(navLeaveTimer.current), []);
  const navHover = (key: string) => ({
    onMouseEnter: () => {
      clearTimeout(navLeaveTimer.current);
      setHoveredNav(key);
    },
    onMouseLeave: () => {
      clearTimeout(navLeaveTimer.current);
      navLeaveTimer.current = setTimeout(() => setHoveredNav(h => (h === key ? null : h)), NAV_HOVER_LEAVE_DELAY);
    },
  });
  // Hold the last title while the breadcrumb collapses on the way home, so
  // its text doesn't vanish before its width does.
  const lastTitleRef = useRef("");
  const pageTitle = PAGE_TITLES[pathname];
  if (pageTitle) lastTitleRef.current = pageTitle;
  const crumbTitle = pageTitle ?? lastTitleRef.current;
  // Bumps each time the breadcrumb opens, so returning to the same page
  // from Home (e.g. Gentle Monster -> Home -> Gentle Monster) still remounts
  // the title and replays its reveal.
  const expandCountRef = useRef(0);
  const wasExpandedRef = useRef(expanded);
  const expandToggledThisRender = expanded !== wasExpandedRef.current;
  if (expanded && expandToggledThisRender) expandCountRef.current += 1;
  wasExpandedRef.current = expanded;

  // Lab/About keyframes (Figma 6265:3999 / 6265:3998): rise and fade over
  // the Figma segment length, staggered after the "Home" label.
  // `order` is 1 for Lab, 2 for About — each starts NAV_STAGGER after the
  // one before, with the "Home" label as step 0 (it lifts at t = 0 and drops
  // at DUR * HOME_DROP_START_FRAC).
  const labsTransition = (yEase: "linear" | [number, number, number, number], order: 1 | 2): Transition => {
    const outDur = EXPAND_DUR * (LABS_OUT_END - LABS_OUT_START);
    const inDur = NAV_DROP_DURATION;
    const delay = expanded ? NAV_STAGGER * order : DUR * HOME_DROP_START_FRAC + NAV_DROP_STAGGER * order;
    const duration = expanded ? outDur : inDur;
    return {
      y: { delay, duration, ease: yEase },
      opacity: { delay, duration, ease: [0.5, 0, 0.5, 1] },
    };
  };

  // Settled widths of what the spacer stands in for, so it always tweens
  // toward where it will end up instead of chasing a mid-animation width.
  // Lab/About is measured directly (offsetWidth ignores transforms); the
  // breadcrumb is "/" + gap + the title's intrinsic width (from CrumbTitle).
  const labsRef = useRef<HTMLDivElement>(null);
  const slashRef = useRef<HTMLSpanElement>(null);
  const [labsWidth, setLabsWidth] = useState<number | undefined>(undefined);
  const [slashWidth, setSlashWidth] = useState(0);
  const [titleWidth, setTitleWidth] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (slashRef.current) setSlashWidth(slashRef.current.offsetWidth);
    const labs = labsRef.current;
    if (!labs) return;
    setLabsWidth(labs.offsetWidth);
    const ro = new ResizeObserver(() => setLabsWidth(labs.offsetWidth));
    ro.observe(labs);
    return () => ro.disconnect();
  }, []);
  const slotWidth = expanded
    ? titleWidth === undefined
      ? undefined
      : CRUMB_GAP + slashWidth + CRUMB_GAP + titleWidth
    : labsWidth === undefined
      ? undefined
      : ROW_GAP + labsWidth;
  // First measured width applies instantly, so a fresh load doesn't tween
  // in from zero.
  const slotWidthReadyRef = useRef(false);
  const slotWidthInstant = slotWidth !== undefined && !slotWidthReadyRef.current;
  if (slotWidth !== undefined) slotWidthReadyRef.current = true;
  // True for the length of a Home <-> page swap (decided during render, so
  // the swap's first render already carries the pill-synced tween).
  const slotToggleUntilRef = useRef(0);
  if (expandToggledThisRender) {
    slotToggleUntilRef.current = performance.now() + (expanded ? EXPAND_DUR : DUR) * 1000 + 50;
  }
  const slotToggling = performance.now() < slotToggleUntilRef.current;

  // Labels stay hidden until their split/timeline is ready, so the plain
  // text never flashes before the reveal. The split is reverted once the
  // reveal finishes, handing the labels back to React as plain text.
  const navRootRef = useRef<HTMLDivElement>(null);
  const [labelsPending, setLabelsPending] = useState(!ballExpand);
  useEffect(() => {
    if (!ballExpand || !labelsPending || !navRootRef.current) return;
    const root = navRootRef.current;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    let split: { revert: () => void } | undefined;
    preloadGsapModules().then(([{ default: gsap }, { SplitText }]) => {
      if (cancelled) return;
      gsap.registerPlugin(SplitText);
      const targets = NAV_REVEAL_ORDER.map(key => root.querySelector<HTMLElement>(`[data-nav-reveal="${key}"]`)).filter(
        (el): el is HTMLElement => !!el
      );
      ctx = gsap.context(() => {
        split = SplitText.create(targets, { type: "lines,chars", mask: "lines", charsClass: "char" });
        (split as unknown as { masks: HTMLElement[] }).masks.forEach(mask => {
          mask.style.whiteSpace = "nowrap";
        });
        const tl = gsap.timeline({ onComplete: () => split?.revert() });
        (split as unknown as { lines: HTMLElement[] }).lines.forEach((line, i) => {
          tl.from(
            line.querySelectorAll(".char"),
            {
              yPercent: 100,
              rotation: LETTER_START_ROTATION,
              opacity: 0,
              duration: LETTER_DURATION,
              ease: LETTER_EASE,
              stagger: LETTER_STAGGER,
            },
            i * LINE_STAGGER
          );
        });
      });
      setLabelsPending(false);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, [ballExpand]);
  const labelStyle = labelsPending ? { opacity: 0 } : undefined;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "A") {
        // Drop focus from whatever was last clicked so the keypress doesn't
        // trigger its :focus-visible ring on the way home.
        (document.activeElement as HTMLElement | null)?.blur();
        navigate("/");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return (
    <div ref={navRootRef} className="hidden md:flex justify-start w-full">
      {/* Content-sized width, so it stays in lockstep with the Home pill's
          own width tween. Height is a plain smooth tween between the
          Home/other row heights, kept subtle on purpose. */}
      <motion.div
        ref={shapeRef}
        initial={false}
        animate={{ height: expanded ? ROW_HEIGHT.other : ROW_HEIGHT.home }}
        transition={{ height: { duration: expanded ? EXPAND_DUR : DUR, ease: EASE_STD } }}
        style={{
          position: "relative",
          borderRadius: "var(--radius-component-button)",
          background: "var(--color-button-primary-default)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          overflow: "hidden",
        }}
      >
        {/* Hovered row (Figma 6108:5890): right-to-left history-navigation
            gradient, faded in over the default fill (gradients can't tween). */}
        <span
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to left, var(--color-button-history-navigation-default-start), var(--color-button-history-navigation-default-end))",
            opacity: expanded && homePillHovered ? 1 : 0,
            transition: `opacity ${HOVER_TRANSITION}`,
          }}
        />
        <div
          className="relative flex items-center font-['Inter_Tight',sans-serif]"
          // height: 100% (not a literal 44/52) so this always matches the
          // outer shape's own animated height exactly, frame by frame.
          style={{
            height: "100%",
            paddingLeft: ROW_PADDING_LEFT,
            paddingRight: expanded ? PAD_RIGHT.other : PAD_RIGHT.home,
            transition: `padding-right ${expanded ? EXPAND_DUR : DUR}s cubic-bezier(${EASE_STD.join(",")})`,
          }}
        >
          {/* Invisible at rest on the home page; width holds until 37.5%
              then expands. Flex item (not absolutely positioned) so
              the rest of the row reflows with it. */}
          <motion.div
            data-surface="1"
            className="relative shrink-0 overflow-hidden"
            style={{
              height: PILL_HEIGHT,
              borderRadius: 24,
              // Outline only at rest, per Figma. Only shown once expanded — on
              // Home this box is the invisible "Home" text holder.
              border: `${PILL_BORDER}px solid ${expanded ? PILL_FILL : "transparent"}`,
              transition: expanded
                ? `border-color ${EXPAND_DUR * 0.125}s cubic-bezier(0.5,0,0.5,1) ${EXPAND_DUR * 0.375}s`
                : "border-color 0.4s cubic-bezier(0.5,0,0.5,1) 0s",
              // Only clickable/hoverable once expanded (icon visible) — when
              // collapsed on Home, this pill is the invisible "Home" text
              // holder and shouldn't intercept pointer events.
              pointerEvents: expanded ? "auto" : "none",
              cursor: expanded ? "pointer" : "default",
            }}
            onClick={() => expanded && navigate("/")}
            onMouseEnter={() => setHomePillHovered(true)}
            onMouseLeave={() => setHomePillHovered(false)}
            initial={false}
            // No opacity on this box itself — "Home" (below) lives inside
            // it and needs to stay fully visible when collapsed, so the
            // border/icon/frames each fade independently instead.
            animate={{ width: expanded ? PILL_WIDTH.other : PILL_WIDTH.home }}
            transition={{
              width: expanded
                ? { delay: EXPAND_DUR * 0.375, duration: EXPAND_DUR * (1 - 0.375), ease: EASE_STD }
                : { duration: DUR, ease: EASE_STD },
            }}
          >
            {/* Only shows once the pill is actually interactive (expanded/off-home). */}
            <span
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                background: PILL_FILL_HOVER,
                opacity: expanded && homePillHovered ? 1 : 0,
                transition: `opacity ${HOVER_TRANSITION}`,
              }}
            />
            {/* Constant local left, rises into true vertical center as it fades in. */}
            <motion.span
              className="absolute"
              style={{ left: ICON_LOCAL_LEFT, top: ICON_CHIPS_PARKED_TOP, width: ICON_SIZE, height: ICON_SIZE }}
              initial={false}
              animate={{
                opacity: expanded ? 1 : 0,
                y: expanded ? ICON_CHIPS_RISE : 0,
              }}
              transition={{
                opacity: expanded
                  ? { delay: EXPAND_DUR * 0.16, duration: EXPAND_DUR * (0.4975 - 0.16), ease: [0, 0, 0.2, 1] }
                  : { delay: DUR * 0.375, duration: DUR * (0.875 - 0.375), ease: [0, 0, 0.6, 1] },
                y: expanded
                  ? { delay: EXPAND_DUR * 0.16, duration: EXPAND_DUR * (0.4975 - 0.16), ease: [0, 0, 0.2, 1] }
                  : { delay: DUR * 0.375, duration: DUR * (0.875 - 0.375), ease: [0, 0, 0.6, 1] },
              }}
            >
              <svg width={ICON_SIZE} height={ICON_SIZE} viewBox={home.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d={home.paths[0].d}
                  stroke="var(--color-text-primary)"
                  // 1px at 18px rendered size, in the 24-unit viewBox.
                  strokeWidth={24 / ICON_SIZE}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.span>
            {/* Same rise as the icon, on its own slightly different curve. */}
            <motion.span
              className="absolute flex items-center"
              style={{ left: FRAMES_LOCAL_LEFT, top: ICON_CHIPS_PARKED_TOP, gap: 2, height: ICON_SIZE }}
              initial={false}
              animate={{
                opacity: expanded ? 1 : 0,
                y: expanded ? ICON_CHIPS_RISE : 0,
              }}
              transition={{
                opacity: expanded
                  ? { delay: EXPAND_DUR * 0.4975, duration: EXPAND_DUR * (1 - 0.4975), ease: [0, 0, 0.2, 1] }
                  : { delay: DUR * 0.125, duration: DUR * (0.5 - 0.125), ease: EASE_STD },
                y: expanded
                  ? { delay: EXPAND_DUR * 0.4975, duration: EXPAND_DUR * (1 - 0.4975), ease: [0, 0, 0.2, 1] }
                  : { delay: DUR * 0.125, duration: DUR * (0.5 - 0.125), ease: EASE_STD },
              }}
            >
              <span
                className="flex items-center justify-center shrink-0"
                style={{
                  width: 32,
                  height: 18,
                  borderRadius: 4,
                  background: homePillHovered ? CHIP_FILL_HOVER : PILL_FILL,
                  transition: `background ${HOVER_TRANSITION}`,
                }}
              >
                <span className="text-[12px] leading-none" style={{ color: "var(--color-text-primary)" }}>
                  shift
                </span>
              </span>
              <span
                className="flex items-center justify-center shrink-0"
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: homePillHovered ? CHIP_FILL_HOVER : PILL_FILL,
                  transition: `background ${HOVER_TRANSITION}`,
                }}
              >
                <span className="text-[12px] leading-none" style={{ color: "var(--color-text-primary)" }}>
                  A
                </span>
              </span>
            </motion.span>
          </motion.div>

          {/* Width spacer for the slot after the Home pill. Lab/About (Home)
              and "/ Page Title" (other pages) are overlaid on top of the row
              at fixed spots, as in Figma, so they never get pushed sideways
              while the row resizes. This spacer alone sizes the row, tweening
              between their measured widths on the same timing as the pill. */}
          <motion.div
            aria-hidden
            className="shrink-0"
            style={{ height: "100%" }}
            initial={false}
            animate={slotWidth === undefined ? undefined : { width: slotWidth }}
            transition={
              slotWidthInstant
                ? { width: { duration: 0 } }
                : slotToggling
                  ? expanded
                    ? { width: { delay: EXPAND_DUR * 0.375, duration: EXPAND_DUR * (1 - 0.375), ease: EASE_STD } }
                    : { width: { duration: DUR, ease: EASE_STD } }
                  : // Page -> page: same tween as the title slot's own width.
                    { width: { duration: DUR, ease: EASE_STD } }
            }
          />

          {/* Lab / About (Figma 6265:3999, 6265:3998): lift up and fade out
              after "Home", one by one; drop back in after it the same way. */}
          <div
            className="absolute top-0 bottom-0 flex items-center"
            style={{ left: LABS_LEFT, pointerEvents: expanded ? "none" : "auto" }}
            aria-hidden={expanded}
          >
            <div ref={labsRef} className="flex items-center" style={{ gap: ROW_GAP }}>
              <motion.span
                className="flex"
                initial={false}
                animate={{ y: expanded ? -LAB_RISE : 0, opacity: expanded ? 0 : 1 }}
                transition={labsTransition([0.5, 0, 0.5, 1], 1)}
              >
                <NavLink
                  to="/lab"
                  tabIndex={expanded ? -1 : undefined}
                  className="shrink-0 no-underline whitespace-nowrap flex items-center"
                  style={({ isActive }) => ({
                    ...LABEL,
                    gap: 4,
                    color: navColor("lab", isActive),
                    transition: navTransition("lab", isActive),
                  })}
                  {...navHover("lab")}
                >
                  <span data-nav-reveal="lab" style={labelStyle}>Lab</span>
                  <span
                    className="flex items-center justify-center shrink-0 h-[16px] px-[6px] rounded-[12px]"
                    style={{ background: "var(--color-surface-layer2)" }}
                  >
                    <span data-nav-reveal="count" className="text-[length:var(--typography-label-nav-font-size)] leading-none" style={{
                      // Lab hovered: count brightens to text/between instantly,
                      // then fades back down like the labels.
                      color: hoveredNav === "lab" ? "var(--color-text-between)" : "var(--color-text-secondary)",
                      transition: hoveredNav === "lab" ? "none" : "color 200ms ease-out",
                      ...labelStyle,
                    }}>{LAB_CARD_COUNT}</span>
                  </span>
                </NavLink>

              </motion.span>
              <motion.span
                className="flex"
                initial={false}
                animate={{ y: expanded ? -ABOUT_RISE : 0, opacity: expanded ? 0 : 1 }}
                transition={labsTransition("linear", 2)}
              >
                <NavLink
                  to="/about"
                  tabIndex={expanded ? -1 : undefined}
                  className="shrink-0 no-underline whitespace-nowrap"
                  style={({ isActive }) => ({
                    ...LABEL,
                    color: navColor("about", isActive),
                    transition: navTransition("about", isActive),
                  })}
                  {...navHover("about")}
                >
                  <span data-nav-reveal="about" style={labelStyle}>About</span>
                </NavLink>

              </motion.span>
            </div>
          </div>

          {/* "/ Page Title" (Figma 6265:4004): moves in from 15px left and
              14px below, settling vertically centered in the row; mirrored
              back out going home. */}
          <div
            className="absolute top-0 bottom-0 flex items-center"
            style={{ left: CRUMB_LEFT, pointerEvents: "none" }}
            aria-hidden={!expanded}
          >
            <motion.div
              className="flex items-center whitespace-nowrap"
              style={{ gap: CRUMB_GAP }}
              initial={false}
              animate={
                expanded
                  ? { x: 0, y: 0, opacity: 1 }
                  : { x: CRUMB_FROM_X, y: CRUMB_FROM_Y, opacity: 0 }
              }
              transition={
                expanded
                  ? {
                      x: { delay: EXPAND_DUR * CRUMB_IN_START, duration: EXPAND_DUR * (1 - CRUMB_IN_START), ease: [0.48, 0, 0.52, 1] },
                      y: { delay: EXPAND_DUR * CRUMB_IN_START, duration: EXPAND_DUR * (1 - CRUMB_IN_START), ease: [0.48, 0, 0.52, 1] },
                      opacity: { delay: EXPAND_DUR * CRUMB_IN_START, duration: EXPAND_DUR * (1 - CRUMB_IN_START), ease: [0.5, 0, 0.5, 1] },
                    }
                  : {
                      x: { duration: DUR * (1 - CRUMB_IN_START), ease: [0.48, 0, 0.52, 1] },
                      y: { duration: DUR * (1 - CRUMB_IN_START), ease: [0.48, 0, 0.52, 1] },
                      opacity: { duration: DUR * (1 - CRUMB_IN_START), ease: [0.5, 0, 0.5, 1] },
                    }
              }
            >
              <span ref={slashRef} style={{ ...CRUMB_LABEL, color: "var(--color-text-tertiary)" }}>/</span>
              <CrumbTitleSlot
                text={crumbTitle}
                revealKey={`${crumbTitle}-${expandCountRef.current}`}
                // Home -> page: the whole "/ title" group moves in per Figma,
                // so the title skips its own word reveal. Page -> page, the
                // group stays put and the new title reveals word by word.
                revealWords={!expandToggledThisRender}
                onWidth={setTitleWidth}
              />
            </motion.div>
          </div>
        </div>

        {/* A sibling of the row (not nested in Pill Home, whose own
            overflow-hidden and shifting width made it the wrong anchor).
            The inner motion.span only carries the animated fade + rise, so
            it never needs to mix a static transform with Motion's own. */}
        {/* Same font as the row (the labels don't set their own) and a
            block-level link, so "Home" shares Lab/About's 20px line box
            instead of sitting in the inherited body line height. */}
        <div
          className="absolute font-['Inter_Tight',sans-serif]"
          style={{ left: 24, top: "50%", transform: "translateY(-50%)", pointerEvents: expanded ? "none" : "auto" }}
        >
          <motion.span
            className="block whitespace-nowrap"
            initial={false}
            animate={{
              opacity: expanded ? 0 : 1,
              y: expanded ? -NAV_SHIFT_Y : 0,
            }}
            transition={{
              opacity: expanded
                ? { duration: EXPAND_DUR * 0.25, ease: [0.72, 0, 1, 1] }
                : { delay: DUR * 0.6875, duration: DUR * (1 - 0.6875), ease: [0.5, 0, 1, 1] },
              y: expanded
                ? { duration: EXPAND_DUR * 0.25, ease: [0.72, 0, 1, 1] }
                : { delay: DUR * 0.6875, duration: DUR * (1 - 0.6875), ease: [0.5, 0, 1, 1] },
            }}
          >
            <NavLink
              to="/"
              end
              className="block no-underline whitespace-nowrap"
              style={({ isActive }) => ({
                ...LABEL,
                color: navColor("home", isActive),
                transition: navTransition("home", isActive),
              })}
              {...navHover("home")}
            >
              <span data-nav-reveal="home" style={labelStyle}>Home</span>
            </NavLink>
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
});

// The page title next to the Home pill. Keyed by title, so every page
// change mounts a fresh one and replays the word reveal, timed to
// land as the pill finishes opening.
// Holds the breadcrumb title at a width that tweens between titles, rather
// than snapping. Case study -> case study, the old title fades up and out
// (popped out of layout) while the slot eases to the new title's width and
// the new one reveals word by word.
function CrumbTitleSlot({
  text,
  revealKey,
  revealWords,
  onWidth,
}: {
  text: string;
  revealKey: string;
  revealWords: boolean;
  onWidth: (w: number) => void;
}) {
  const [width, setWidthState] = useState<number | undefined>(undefined);
  const setWidth = (w: number) => {
    setWidthState(w);
    onWidth(w);
  };
  return (
    <motion.span
      className="relative inline-flex items-center"
      style={{ height: "100%" }}
      initial={false}
      animate={width === undefined ? undefined : { width }}
      transition={{ duration: DUR, ease: EASE_STD }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={revealKey}
          className="inline-flex items-center"
          style={{ height: "100%" }}
          exit={{ opacity: 0, y: -6, transition: { duration: DUR * 0.5, ease: EASE_STD } }}
        >
          <CrumbTitle text={text} revealWords={revealWords} onWidth={setWidth} />
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

function CrumbTitle({
  text,
  revealWords,
  onWidth,
}: {
  text: string;
  revealWords: boolean;
  onWidth: (w: number) => void;
}) {
  // Read once at mount — this component remounts per title.
  const [revealOnMount] = useState(revealWords);
  const ref = useRef<HTMLSpanElement>(null);
  const [pending, setPending] = useState(true);

  // Report the title's own (intrinsic) width up to the slot, including the
  // small change when SplitText swaps the text for per-word spans.
  // Only the incoming title drives the width — an exiting one stays quiet.
  const isPresent = useIsPresent();
  const onWidthRef = useRef(onWidth);
  onWidthRef.current = isPresent ? onWidth : () => {};
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const report = () => onWidthRef.current(el.getBoundingClientRect().width);
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!revealOnMount) {
      setPending(false);
      return;
    }
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    let split: { revert: () => void } | undefined;
    preloadGsapModules().then(([{ default: gsap }, { SplitText }]) => {
      if (cancelled) return;
      gsap.registerPlugin(SplitText);
      ctx = gsap.context(() => {
        split = SplitText.create(el, { type: "lines,words", mask: "lines", wordsClass: "word" });
        (split as unknown as { masks: HTMLElement[] }).masks.forEach(mask => {
          mask.style.whiteSpace = "nowrap";
        });
        // The split is deliberately NOT reverted when the reveal finishes:
        // un-splitting re-applies kerning and inline layout, which nudged
        // the letters and the pill's width a frame after they settled.
        // This component remounts per title, so the split never goes stale.
        // Word by word (not per letter like the nav labels) — same rise,
        // tilt, duration and ease, staggered per word.
        gsap.from(el.querySelectorAll(".word"), {
          yPercent: 100,
          rotation: LETTER_START_ROTATION,
          opacity: 0,
          duration: LETTER_DURATION,
          ease: LETTER_EASE,
          stagger: CRUMB_WORD_STAGGER,
          delay: EXPAND_DUR * 0.5,
        });
      });
      setPending(false);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, []);
  return (
    <span
      ref={ref}
      style={{
        ...CRUMB_LABEL,
        display: "inline-block",
        whiteSpace: "nowrap",
        color: "var(--color-text-between)",
        ...(pending ? { opacity: 0 } : undefined),
      }}
    >
      {text}
    </span>
  );
}

export default MainNavigation;
