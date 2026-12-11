import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence, useIsPresent } from "@/lib/motion";
import type { Transition } from "motion/react";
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
// Colors per Figma 6357:3475 (rest) and 6357:3462 (hovered): the row is
// surface/1 either way; the Home pill is a text/light outline at rest and
// fills with surface/2 on hover, its outline turning surface/2 too; the
// shift/A chips go surface/3 → history-navigation hover-start; icon and chip
// text go text/secondary → text/between; the "/" is always text/light.
const ROW_FILL = "var(--color-surface-layer1)";
const PILL_BORDER_COLOR = "var(--color-text-light)";
const PILL_FILL_HOVER = "var(--color-surface-layer2)";
const CHIP_FILL = "var(--color-surface-layer3)";
const CHIP_FILL_HOVER = "var(--color-button-history-navigation-hover-start)";
const PILL_CONTENT = "var(--color-text-secondary)";
const PILL_CONTENT_HOVER = "var(--color-text-between)";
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
// home: the invisible slot holding the 14px Body/Default "Work" label.
// The text starts at 24 (row padding 8 + 16), so the slot is 16 + the
// label's measured width and ends right where the text does; this is the
// fallback until it's measured. ROW_GAP then matches Figma's 16px between
// nav items.
const HOME_LABEL_INSET = 16;
// The Abby ribbon (abby-ribbon.svg) inlined so the pill can tint it like
// the old Home icon: text/secondary at rest, text/primary on hover.
const RIBBON_PATH = "M10.5861 0.146147C12.0472 -0.211149 13.337 0.0945925 14.3096 0.976654C15.2269 1.80866 15.7325 3.03566 15.9678 4.29779C16.1441 5.24292 16.1838 6.28559 16.0951 7.34946C16.8229 6.79178 17.5784 6.33955 18.317 6.02036C19.3636 5.56805 20.5194 5.32167 21.5671 5.58211C22.7191 5.86848 23.5493 6.7216 23.8712 8.0104C24.1861 9.27096 23.9066 10.4255 23.2176 11.3491C22.5563 12.2355 21.5627 12.8564 20.4894 13.2481C19.691 13.5396 18.2092 13.8413 17.2809 13.9033C17.6071 14.5792 18.2638 15.8721 18.578 16.5613C19.1809 17.884 19.6741 19.2908 20.0468 20.6318C20.1806 21.1131 19.8583 21.5961 19.3703 21.6661L18.7364 21.7569C18.314 21.8175 17.9163 21.5437 17.8019 21.1267C17.4577 19.8724 16.9979 18.5505 16.4369 17.3197C15.7223 15.752 14.9789 14.447 14.2255 13.5769C13.97 14.7057 13.9272 16.2124 14.0328 17.9363C14.1317 19.5529 14.4186 21.2141 14.7884 22.6703C14.8949 23.0897 14.686 23.5292 14.2903 23.6917L13.6906 23.938C13.2339 24.1256 12.7168 23.872 12.5954 23.3875C12.2025 21.8192 11.9004 20.0451 11.7937 18.3014C11.7473 17.5435 11.736 16.7651 11.769 15.997C10.5002 17.1684 9.03596 18.1943 7.60959 18.8924C6.23852 19.5634 4.74941 20.0085 3.40862 19.8642C2.71835 19.7899 2.04262 19.5557 1.46435 19.0918C0.883481 18.6259 0.469578 17.983 0.219641 17.2061C-0.307388 15.5679 0.156862 14.1244 1.15534 13.033C2.10004 12.0005 3.50492 11.2865 4.97178 10.8273C6.4589 10.3618 8.12196 10.1228 9.69602 10.1186C9.72441 10.1185 9.7528 10.1185 9.78119 10.1185C8.94919 9.03572 8.29471 7.8149 7.90437 6.62973C7.48931 5.36951 7.32017 3.99384 7.69366 2.77939C8.0938 1.4783 9.07311 0.51613 10.5861 0.146147ZM9.70214 12.4397C8.3366 12.4434 6.90023 12.6527 5.64623 13.0453C4.37199 13.4441 3.39398 13.9979 2.83203 14.6121C2.32385 15.1676 2.15767 15.7499 2.39443 16.4859C2.52639 16.896 2.70685 17.1296 2.88324 17.2711C3.06222 17.4147 3.30665 17.5191 3.64998 17.556C4.3764 17.6342 5.40819 17.3928 6.61564 16.8018C8.53313 15.8634 10.5075 14.2376 11.7825 12.6127C11.1573 12.4977 10.4528 12.4376 9.70214 12.4397ZM21.0227 7.83652C20.6522 7.74441 20.0357 7.80047 19.2135 8.1558C17.9278 8.71143 16.4879 9.85091 15.3945 11.2994C16.8922 11.625 18.4805 11.5147 19.715 11.0641C20.5175 10.7712 21.0804 10.3679 21.3934 9.94825C21.6788 9.5658 21.7914 9.13237 21.6536 8.58062C21.5229 8.05712 21.2889 7.90271 21.0227 7.83652ZM11.1221 2.40264C10.3541 2.59045 10.0267 2.9857 9.87755 3.47074C9.70174 4.04243 9.74069 4.88164 10.0741 5.89409C10.6137 7.53229 11.7862 9.2168 13.1165 10.2605C13.8045 8.44834 14.0224 6.3515 13.72 4.72925C13.5362 3.74371 13.1874 3.07221 12.7849 2.70712C12.4375 2.39209 11.942 2.20215 11.1221 2.40264Z";
const PILL_WIDTH = { home: 50, other: 108 };
const ROW_GAP = 16;
const ROW_PADDING_LEFT = 8;
// Settled left edges of the overlaid groups (row padding + pill + gap).
const CRUMB_LEFT = ROW_PADDING_LEFT + PILL_WIDTH.other + CRUMB_GAP;
const ICON_SIZE = 18;
// The ribbon draws a little smaller than the 18px icon slot, centered in it.
const RIBBON_SIZE = 16;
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
  // Home slot width follows the "Work" label's real rendered width.
  const homeLabelRef = useRef<HTMLDivElement>(null);
  const [homeSlotWidth, setHomeSlotWidth] = useState(PILL_WIDTH.home);
  // A width change from measuring the label (first measure, font load)
  // snaps instead of tweening, so the pill never visibly shrinks from the
  // fallback on load. Page-change tweens are unaffected.
  const [snapHomeWidth, setSnapHomeWidth] = useState(true);
  useLayoutEffect(() => {
    const el = homeLabelRef.current;
    if (!el) return;
    let raf = 0;
    // offsetWidth ignores the label's reveal transforms.
    const measure = () => {
      const next = Math.ceil(HOME_LABEL_INSET + el.offsetWidth);
      setHomeSlotWidth(prev => {
        if (prev !== next) {
          setSnapHomeWidth(true);
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => requestAnimationFrame(() => setSnapHomeWidth(false)));
        }
        return next;
      });
    };
    measure();
    raf = requestAnimationFrame(() => requestAnimationFrame(() => setSnapHomeWidth(false)));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);
  const labsLeft = ROW_PADDING_LEFT + homeSlotWidth + ROW_GAP;

  const expanded = !isHome;
  const [homePillHovered, setHomePillHovered] = useState(false);
  // Once the pill has finished expanding, its border color follows hover on
  // the hover timing instead of the expand's delayed fade-in.
  const [pillSettled, setPillSettled] = useState(false);
  useEffect(() => {
    if (!expanded) {
      setPillSettled(false);
      return;
    }
    const t = setTimeout(() => setPillSettled(true), EXPAND_DUR * 1000);
    return () => clearTimeout(t);
  }, [expanded]);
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
          background: ROW_FILL,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          overflow: "hidden",
        }}
      >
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
              // text/light outline at rest; on hover it matches the surface/2
              // fill so the pill reads as one solid shape. Only shown once
              // expanded — on Home this box is the invisible "Home" text holder.
              border: `${PILL_BORDER}px solid ${expanded ? (homePillHovered ? PILL_FILL_HOVER : PILL_BORDER_COLOR) : "transparent"}`,
              transition: expanded
                ? pillSettled
                  ? `border-color ${HOVER_TRANSITION}`
                  : `border-color ${EXPAND_DUR * 0.125}s cubic-bezier(0.5,0,0.5,1) ${EXPAND_DUR * 0.375}s`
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
            animate={{ width: expanded ? PILL_WIDTH.other : homeSlotWidth }}
            transition={{
              width: expanded
                ? { delay: EXPAND_DUR * 0.375, duration: EXPAND_DUR * (1 - 0.375), ease: EASE_STD }
                : snapHomeWidth
                  ? { duration: 0 }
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
              <svg width={RIBBON_SIZE} height={RIBBON_SIZE} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", margin: (ICON_SIZE - RIBBON_SIZE) / 2 }}>
                <path
                  d={RIBBON_PATH}
                  // text/secondary at rest, text/between while hovered.
                  fill={homePillHovered ? PILL_CONTENT_HOVER : PILL_CONTENT}
                  style={{ transition: `fill ${HOVER_TRANSITION}` }}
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
                  background: homePillHovered ? CHIP_FILL_HOVER : CHIP_FILL,
                  transition: `background ${HOVER_TRANSITION}`,
                }}
              >
                <span className="text-[length:var(--typography-label-nav-font-size)] leading-none" style={{ fontFamily: "var(--typography-label-nav-font-family)", color: homePillHovered ? PILL_CONTENT_HOVER : PILL_CONTENT, transition: `color ${HOVER_TRANSITION}` }}>
                  shift
                </span>
              </span>
              <span
                className="flex items-center justify-center shrink-0"
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: homePillHovered ? CHIP_FILL_HOVER : CHIP_FILL,
                  transition: `background ${HOVER_TRANSITION}`,
                }}
              >
                <span className="text-[length:var(--typography-label-nav-font-size)] leading-none" style={{ fontFamily: "var(--typography-label-nav-font-family)", color: homePillHovered ? PILL_CONTENT_HOVER : PILL_CONTENT, transition: `color ${HOVER_TRANSITION}` }}>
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
              // On Home, Lab/About's width only changes outside a toggle when
              // the web font swaps in or the window resizes — snap to it so
              // the pill doesn't visibly slide wider on load.
              slotWidthInstant || (!expanded && !slotToggling)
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
            style={{ left: labsLeft, pointerEvents: expanded ? "none" : "auto" }}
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
              <span ref={slashRef} style={{ ...CRUMB_LABEL, color: "var(--color-text-light)" }}>/</span>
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
          ref={homeLabelRef}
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
              <span data-nav-reveal="home" style={labelStyle}>Work</span>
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
        color: "var(--color-text-primary)",
        ...(pending ? { opacity: 0 } : undefined),
      }}
    >
      {text}
    </span>
  );
}

export default MainNavigation;
