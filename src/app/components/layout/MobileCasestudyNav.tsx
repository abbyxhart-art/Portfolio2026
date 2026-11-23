import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence, useDragControls } from "@/lib/motion";
import { useLenis } from "../../context/LenisContext";
import { CASE_STUDIES } from "../../data/casestudies";
import icons from "../../../assets/icons/icons.json";
import { STICKY_WIDGET_BOTTOM, MOBILE_PAGE_MARGIN } from "./mobileNavLayout";

const VISITED_KEY = "visited_casestudies";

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
const OPEN_HEIGHT = 311;

// Dark chrome, always — matches MobileMainNav's own drink/social chrome, not
// the light/dark theme tokens. rgb(22,22,23) is --color-surface-primary's
// dark value, reused literally rather than via var() for the same reason.
const SURFACE_PRIMARY_RGB = "22,22,23";

// Figma (Home Nav - Static): the closed pill is a flat Button/Default/Fill
// with no outline — --color-button-primary-default's dark value, literal for
// the same reason. The open sheet keeps its top-edge border.
const BORDER_OPEN = "rgba(174,171,185,0.15)";
const BORDER_CLOSED = "rgba(174,171,185,0)";

// Home page only — see MobileMainNav for the persistent Home/About/Lab chrome
// that renders on every mobile page.
// `current`/`total` drive the closed pill's "N of M" counter — Home tracks
// which case-study card is in view and passes it down.
export default function MobileCasestudyNav({ show, current, total }: { show: boolean; current: number; total: number }) {
  const navigate = useNavigate();
  const lenis = useLenis();
  const [isOpen, setIsOpen] = useState(false);
  const [spawnFinished, setEntranceDone] = useState(false);
  // With the spawn switched off, the pill is treated as already assembled.
  const entranceDone = spawnFinished || !SPAWN_ANIMATION_ENABLED;
  const [visited, setVisited] = useState<string[]>([]);
  const [fullWidth, setFullWidth] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(false);
  const blockNextClickRef = useRef(false);
  const dragControls = useDragControls();

  // Closed pill sits MOBILE_PAGE_MARGIN from each edge; the open panel goes edge-to-edge instead.
  const closedWidth = fullWidth - MOBILE_PAGE_MARGIN * 2;
  const CLOSED_STATE = { bottom: STICKY_WIDGET_BOTTOM, height: CLOSED_HEIGHT, width: closedWidth, borderRadius: 24 };
  const OPEN_STATE = { bottom: 0, height: OPEN_HEIGHT, width: fullWidth, borderRadius: "12px 12px 0px 0px" };

  useEffect(() => { isOpenRef.current = isOpen; }, [isOpen]);

  useEffect(() => {
    const update = () => setFullWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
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
    try {
      const stored = localStorage.getItem(VISITED_KEY);
      if (stored) setVisited(JSON.parse(stored));
    } catch {}
  }, [isOpen]);

  // Locks background scroll while open — otherwise a drag-down gesture is
  // ambiguous with a page-scroll gesture, and Lenis's own smooth scroll wins,
  // swallowing the drag before Framer's handler sees it.
  useEffect(() => {
    if (!isOpen) return;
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

  const unvisited = CASE_STUDIES.filter(cs => !visited.includes(cs.path));
  const alreadyVisited = CASE_STUDIES.filter(cs => visited.includes(cs.path));

  const labelTextStyle: React.CSSProperties = { fontFamily: "var(--text-font\\/default)", fontSize: "var(--typography-label-nav-font-size)", letterSpacing: "0.009em", color: "#908e99", lineHeight: 1, margin: "0 0 16px", textAlign: "center" };
  const linkTextStyle: React.CSSProperties = { fontFamily: "var(--text-font\\/default)", fontSize: "var(--typography-body-default-font-size)", color: "#faf9ff", lineHeight: 1, margin: 0, whiteSpace: "nowrap", cursor: "pointer", textAlign: "center" };

  return (
    <AnimatePresence>
      {show && fullWidth > 0 && [
        // Dims the page to 40% while open. Visual only — the capture-phase
        // outside-tap handler above already closes the widget. Each of these
        // two is its own direct AnimatePresence child (not nested in a
        // shared wrapper) — a shared opacity-animated ancestor would create
        // its own stacking context mid-fade and trap these fixed, z-indexed
        // elements inside it, stacking by DOM order instead of z-index,
        // which made this widget paint underneath the casestudy cards above it.
        <motion.div
          key="dim"
          className="md:hidden fixed inset-0 z-[69]"
          style={{ background: "#000", pointerEvents: "none" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isOpen ? 0.6 : 0 }}
          exit={{ opacity: 0 }}
          transition={TOGGLE_TRANSITION}
        />,

        <motion.div
          key="sheet"
          ref={sheetRef}
          className="md:hidden fixed"
          onPointerDown={(e) => { if (isOpen) dragControls.start(e); }}
          onClick={() => { if (!isOpen && entranceDone) setIsOpen(true); }}
          drag={isOpen ? "y" : false}
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.6 }}
          dragSnapToOrigin
          onDragEnd={(_e, info) => {
            if (info.offset.y > 80 || info.velocity.y > 500) setIsOpen(false);
          }}
          // Starts anchored at its resting bottom position — only size/color
          // animate in, so the spawn grows in place low on the screen.
          initial={SPAWN_ANIMATION_ENABLED ? { width: 38, height: 38, bottom: STICKY_WIDGET_BOTTOM, background: "rgba(46,45,50,0)", borderColor: "rgba(174,171,185,0)" } : false}
          // Exit collapses back to the same tiny FAB the spawn grew from —
          // the reverse of the entrance — rather than a plain fade.
          exit={SPAWN_ANIMATION_ENABLED ? { width: 38, height: 38, borderRadius: 24, background: "rgba(46,45,50,0)", borderColor: "rgba(174,171,185,0)", opacity: 0 } : undefined}
          animate={
            !entranceDone
              ? {
                  width: [38, closedWidth],
                  height: [38, CLOSED_HEIGHT],
                  bottom: STICKY_WIDGET_BOTTOM,
                  borderRadius: 24,
                  background: ["rgba(46,45,50,0)", "rgba(46,45,50,0.9)", "rgba(46,45,50,0.9)"],
                  borderColor: BORDER_CLOSED,
                }
              : {
                  ...(isOpen ? OPEN_STATE : CLOSED_STATE),
                  opacity: 1,
                  background: "rgba(46,45,50,0.9)",
                  borderColor: isOpen ? BORDER_OPEN : BORDER_CLOSED,
                }
          }
          transition={
            !entranceDone
              ? {
                  width: { duration: SPAWN_DURATION, ease: SPAWN_EASE },
                  height: { duration: SPAWN_DURATION, ease: SPAWN_EASE },
                  background: { duration: SPAWN_DURATION, times: [0, 0.11, 1], ease: [SPAWN_COLOR_EASE, "linear"] },
                  borderColor: { duration: SPAWN_DURATION },
                }
              : TOGGLE_TRANSITION
          }
          style={{
            left: 0,
            right: 0,
            margin: "0 auto",
            zIndex: 70,
            overflow: "hidden",
            boxSizing: "border-box",
            touchAction: "none",
            backdropFilter: "blur(5px)",
            WebkitBackdropFilter: "blur(5px)",
            cursor: isOpen ? "default" : "pointer",
            borderStyle: "solid",
            // Border only on top once expanded.
            borderTopWidth: 0.75,
            borderRightWidth: isOpen ? 0 : 0.75,
            borderBottomWidth: isOpen ? 0 : 0.75,
            borderLeftWidth: isOpen ? 0 : 0.75,
            transition: "border-width 0.3s cubic-bezier(0.457,0,0.58,1)",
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
            style={{ position: "absolute", top: 10, left: "50%", marginLeft: -20, width: 40, height: 3, borderRadius: 2, background: "rgba(144,142,153,0.4)", pointerEvents: "none" }}
          />

          {/* Closed trigger row — text/icon 16px from each edge. */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: CLOSED_HEIGHT, padding: "0 16px", boxSizing: "border-box", pointerEvents: isOpen ? "none" : "auto" }}>
            <motion.span
              initial={SPAWN_ANIMATION_ENABLED ? { opacity: 0 } : false}
              animate={!entranceDone ? { opacity: [0, 0, 1, 1] } : { opacity: isOpen ? 0 : 1 }}
              transition={
                !entranceDone
                  ? { duration: SPAWN_DURATION, times: [0, 0.2494, 0.3867, 1], ease: ["linear", SPAWN_COLOR_EASE, "linear"] }
                  : { duration: 0.15 }
              }
              style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: "var(--text-font\\/default)", fontSize: "var(--typography-body-default-font-size)", fontWeight: 400, lineHeight: "20px", whiteSpace: "nowrap" }}
            >
              <span style={{ color: "#fff" }}>Casestudies</span>
              <span style={{ color: "var(--color-text-tertiary)" }}>/</span>
              <span style={{ color: "var(--color-text-secondary)" }}>{current} of {total}</span>
            </motion.span>
            <motion.svg
              width="16"
              height="16"
              viewBox={icons.navigation.chevron.viewBox}
              fill="none"
              initial={SPAWN_ANIMATION_ENABLED ? { opacity: 0 } : false}
              animate={!entranceDone ? { opacity: [0, 0, 1] } : { opacity: isOpen ? 0 : 1 }}
              transition={
                !entranceDone
                  ? { duration: SPAWN_DURATION, times: [0, 0.8, 1], ease: ["linear", SPAWN_COLOR_EASE] }
                  : { duration: 0.15 }
              }
            >
              <path d={icons.navigation.chevron.paths[0].d} stroke="#faf9ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          </div>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, delay: 0.15 }}
                style={{ position: "absolute", left: 0, right: 0, top: 16, bottom: 0, padding: "8px 16px 16px", boxSizing: "border-box", overflow: "auto" }}
              >
                <p style={{ textAlign: "center", fontFamily: "var(--text-font\\/default)", fontSize: "var(--typography-label-nav-font-size)", letterSpacing: "0.009em", color: "#908e99", lineHeight: 1, margin: "0 0 32px" }}>
                  Casestudy Navigation
                </p>
                <div style={{ display: "flex", gap: 24, justifyContent: "center" }}>
                  {alreadyVisited.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <p style={labelTextStyle}>Already Visited</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
                        {alreadyVisited.map(({ label, path }) => (
                          <p key={path} onClick={() => { navigate(path); setIsOpen(false); }} style={linkTextStyle}>
                            {label}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <p style={labelTextStyle}>Casestudies</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
                      {(unvisited.length > 0 ? unvisited : CASE_STUDIES).map(({ label, path }) => (
                        <p key={path} onClick={() => { navigate(path); setIsOpen(false); }} style={linkTextStyle}>
                          {label}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Blends toward the bottom edge once open, so MobileMainNav's
              Home/About/Lab above reads clearly against a solid backdrop. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={TOGGLE_TRANSITION}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 96,
              pointerEvents: "none",
              background: `linear-gradient(to bottom, rgba(${SURFACE_PRIMARY_RGB},0) 0%, rgba(${SURFACE_PRIMARY_RGB},1) 100%)`,
            }}
          />
        </motion.div>,
      ]}
    </AnimatePresence>
  );
}
