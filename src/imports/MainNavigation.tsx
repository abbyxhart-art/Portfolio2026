import { forwardRef, useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { motion } from "@/lib/motion";
import icons from "../assets/icons/icons.json";
import { LAB_CARD_COUNT } from "../app/labCardCount";

// Home / Lab / About are laid out with real CSS flexbox (gap + align-items:
// center) rather than per-item absolute x offsets — the Home slot's width
// tween (59 <-> 108) reflows Lab/About automatically, no separate x track.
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
const LABEL = {
  fontSize: "1rem",
  lineHeight: "20px",
  letterSpacing: 0,
} as const;
// Lab/About drop to 12px off the home page so the expanded pill is smaller.
const LABEL_FONT_SIZE_OTHER = "0.75rem";

// Collapse (other page -> home) duration. Expand uses EXPAND_DUR instead
// (below), synced to the load morph's pace so both "pill reveals itself"
// moments feel like the same motion language.
const DUR = 0.4;
const EASE_STD = [0.5, 0, 0.5, 1] as const;

const ROW_HEIGHT = { home: 44, other: 52 };
const PILL_HEIGHT = 36;
const PILL_WIDTH = { home: 59, other: 108 };
const ROW_GAP = 24;
const ROW_PADDING_LEFT = 8;
const ICON_SIZE = 18;
const ICON_LOCAL_LEFT = 12;
// Icon/chips park below the pill (invisible) at rest on Home, and rise to
// true vertical center — (36 - 18) / 2 = 9 — once expanded.
const ICON_CHIPS_PARKED_TOP = 29;
const ICON_CHIPS_CENTERED_TOP = (PILL_HEIGHT - ICON_SIZE) / 2;
const ICON_CHIPS_RISE = ICON_CHIPS_CENTERED_TOP - ICON_CHIPS_PARKED_TOP;
const FRAMES_LOCAL_LEFT = 42;

// Intro-only ball -> pill morph, played once on the home page's first load
// (Home.tsx dispatches "home:nav:expand" once the hero card's own reveal is
// mostly done, timed so this morph's own end lands at the same moment).
// Width animates a literal 44 -> "auto" (not a hardcoded end pixel) so it
// settles on real flex-content size and later route-based expand/collapse
// tweens can keep driving it from there. Everywhere else `ballExpand`
// defaults true — already expanded, no morph.
const BALL_EXPAND_DURATION = 0.5;
const BALL_WIDTH_COLLAPSED = 44;

// The Home-pill's "reveal itself" choreography runs on this duration when
// going home -> other page — same value as BALL_EXPAND_DURATION, so it's
// paced identically to the load morph.
const EXPAND_DUR = BALL_EXPAND_DURATION;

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
  // Lab/About font-size eases on the same duration/curve as the outer
  // shape's height tween, so the text resizes in step with the pill.
  const labelFontSizeTransition = `font-size ${expanded ? EXPAND_DUR : DUR}s cubic-bezier(${EASE_STD.join(",")})`;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "A") navigate("/");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return (
    <div className="hidden md:flex justify-start w-full">
      {/* Width is only ever literal during the load morph and settles on
          "auto" — content-sized elsewhere so it stays in lockstep with the
          Home pill's own width tween. Height is a plain smooth tween
          between the Home/other row heights, kept subtle on purpose. */}
      <motion.div
        ref={shapeRef}
        initial={false}
        animate={{
          width: ballExpand ? "auto" : BALL_WIDTH_COLLAPSED,
          height: expanded ? ROW_HEIGHT.other : ROW_HEIGHT.home,
        }}
        transition={{
          width: { duration: BALL_EXPAND_DURATION * 0.5025, ease: "linear" },
          height: { duration: expanded ? EXPAND_DUR : DUR, ease: EASE_STD },
        }}
        style={{
          position: "relative",
          borderRadius: "var(--radius-component-button)",
          background: "var(--color-button-default-fill)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={false}
          animate={{ opacity: ballExpand ? 1 : 0 }}
          transition={{
            opacity: ballExpand
              ? { delay: BALL_EXPAND_DURATION * 0.2125, duration: BALL_EXPAND_DURATION * (0.5025 - 0.2125), ease: EASE_STD }
              : { duration: 0.15, ease: EASE_STD },
          }}
          className="flex items-center font-['Inter_Tight',sans-serif]"
          // height: 100% (not a literal 44/52) so this always matches the
          // outer shape's own animated height exactly, frame by frame.
          style={{ height: "100%", gap: ROW_GAP, paddingLeft: ROW_PADDING_LEFT, paddingRight: ROW_GAP }}
        >
          {/* Invisible at rest on the home page; width holds until 37.5%
              then expands. Flex item (not absolutely positioned) so
              Lab/About reflow with it. */}
          <motion.div
            className="relative shrink-0 overflow-hidden"
            style={{
              height: PILL_HEIGHT,
              borderRadius: 24,
              // Same value as the hover overlay below it, so the hover
              // overlay's own opacity toggle becomes a visual no-op. Only
              // shown once expanded — on Home this box is the invisible
              // "Home" text holder, and a fill would show through as a
              // stray rectangle inside the outer shape's background.
              background: expanded ? "var(--color-button-default-hover-fill)" : "transparent",
              transition: expanded
                ? `background ${EXPAND_DUR * 0.125}s cubic-bezier(0.5,0,0.5,1) ${EXPAND_DUR * 0.375}s`
                : "background 0.4s cubic-bezier(0.5,0,0.5,1) 0s",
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
                background: "var(--color-button-default-hover-fill)",
                opacity: expanded && homePillHovered ? 1 : 0,
                transition: "opacity var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)",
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
                  stroke={homePillHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)"}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transition: "stroke var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)" }}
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
                style={{ width: 32, height: 18, borderRadius: 4, background: "var(--color-surface-layer3)" }}
              >
                <span
                  className="text-[12px] leading-none"
                  style={{ color: homePillHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)" }}
                >
                  shift
                </span>
              </span>
              <span
                className="flex items-center justify-center shrink-0"
                style={{ width: 18, height: 18, borderRadius: 4, background: "var(--color-surface-layer3)" }}
              >
                <span
                  className="text-[12px] leading-none"
                  style={{ color: homePillHovered ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)" }}
                >
                  A
                </span>
              </span>
            </motion.span>
          </motion.div>

          {/* Always visible, plain flex child — the row's `gap` keeps it
              evenly spaced with no manual position math. */}
          <NavLink
            to="/lab"
            className="shrink-0 no-underline whitespace-nowrap flex items-center"
            style={({ isActive }) => ({
              ...LABEL,
              fontSize: expanded ? LABEL_FONT_SIZE_OTHER : LABEL.fontSize,
              gap: 4,
              color: isActive ? "var(--color-text-primary)" : "var(--color-text-secondary)",
              transition: `color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing), ${labelFontSizeTransition}`,
            })}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-text-primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = pathname === "/lab" ? "var(--color-text-primary)" : "var(--color-text-secondary)")}
          >
            <span>Lab</span>
            <span
              className="flex items-center justify-center shrink-0 h-[16px] px-[6px] rounded-[12px]"
              style={{ background: "var(--color-surface-layer2)" }}
            >
              <span className="text-[12px] leading-none" style={{ color: "var(--color-text-secondary)" }}>{LAB_CARD_COUNT}</span>
            </span>
          </NavLink>

          {/* Last in the row — the row's paddingRight gives it the same
              edge gap as the gap between items. */}
          <NavLink
            to="/about"
            className="shrink-0 no-underline whitespace-nowrap"
            style={({ isActive }) => ({
              ...LABEL,
              fontSize: expanded ? LABEL_FONT_SIZE_OTHER : LABEL.fontSize,
              color: isActive ? "var(--color-text-primary)" : "var(--color-text-secondary)",
              transition: `color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing), ${labelFontSizeTransition}`,
            })}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-text-primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = pathname === "/about" ? "var(--color-text-primary)" : "var(--color-text-secondary)")}
          >
            About
          </NavLink>
        </motion.div>

        {/* A sibling of the row (not nested in Pill Home, whose own
            overflow-hidden and shifting width made it the wrong anchor).
            The inner motion.span only carries the animated fade + rise, so
            it never needs to mix a static transform with Motion's own. */}
        <div
          className="absolute"
          style={{ left: 24, top: "50%", transform: "translateY(-50%)", pointerEvents: expanded ? "none" : "auto" }}
        >
          <motion.span
            className="block whitespace-nowrap"
            initial={false}
            animate={{
              opacity: expanded ? 0 : 1,
              y: expanded ? -22 : 0,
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
              className="no-underline whitespace-nowrap"
              style={({ isActive }) => ({
                ...LABEL,
                color: isActive ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                transition: "color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)",
              })}
            >
              Home
            </NavLink>
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
});

export default MainNavigation;
