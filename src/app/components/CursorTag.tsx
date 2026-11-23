import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion } from "@/lib/motion";

// Distance (px) the follower sits right of and below the cursor.
const CURSOR_OFFSET = 20;

type CursorFollowProps = ComponentProps<"span"> & {
  /** What shows next to the cursor while the children are hovered. */
  follower: ReactNode;
};

/**
 * Wrap any element; while it's hovered, `follower` trails the cursor.
 *
 *   <CursorFollow follower={<img src={preview} />}>
 *     <a href="…">Figma</a>
 *   </CursorFollow>
 */
export function CursorFollow({ follower, children, onMouseEnter, onMouseLeave, ...rest }: CursorFollowProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const hovered = pos !== null;

  useEffect(() => {
    if (!hovered) return;
    const onMove = (e: MouseEvent) => {
      // Hide as soon as the cursor is off the trigger, so only one follower
      // is ever on screen even if a mouseleave gets missed.
      if (ref.current?.contains(e.target as Node)) setPos({ x: e.clientX, y: e.clientY });
      else setPos(null);
    };
    document.addEventListener("mousemove", onMove);
    return () => document.removeEventListener("mousemove", onMove);
  }, [hovered]);

  return (
    <span
      {...rest}
      ref={ref}
      onMouseEnter={(e) => {
        setPos({ x: e.clientX, y: e.clientY });
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setPos(null);
        onMouseLeave?.(e);
      }}
    >
      {children}
      {pos &&
        createPortal(
          <div
            style={{
              position: "fixed",
              left: pos.x + CURSOR_OFFSET,
              top: pos.y + CURSOR_OFFSET,
              zIndex: 9999,
              pointerEvents: "none",
            }}
          >
            {follower}
          </div>,
          document.body,
        )}
    </span>
  );
}

// Image card that trails the cursor over a link (Home masthead, Elsewhere's
// "@ cafe w"). Without `src` it shows the Figma placeholder fill.
const LINK_PREVIEW_WIDTH = 150;
const LINK_PREVIEW_HEIGHT = 100;
const LINK_PREVIEW_RADIUS = 12;

export function LinkPreview({ src }: { src?: string }) {
  return (
    <div
      aria-hidden
      style={{
        width: LINK_PREVIEW_WIDTH,
        height: LINK_PREVIEW_HEIGHT,
        borderRadius: LINK_PREVIEW_RADIUS,
        overflow: "hidden",
        background: "#D62BF1", // Figma placeholder fill (not the link pressed token)
      }}
    >
      {src && <img src={src} alt="" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />}
    </div>
  );
}

// Figma 6177:1974 timeline (400ms, once). Width 16 → fit and text x 0 → 8 both
// run over the first 37.5% (150ms) then hold; opacity 0 → 1 over the first
// 17.6% (~70ms). Figma's end width (120) is "open casestudy" — here it's "auto"
// so the pill fits any label.
const TAG_CLOSED_WIDTH = 16;
const TAG_PADDING_X = 8;
// Text starts this far left (clipped by the pill) and slides to TAG_PADDING_X.
// Figma starts it at 0; nudged left so the slide reads more.
const TAG_TEXT_START_X = -8;
// Experiment: false = text sits still at its padding and only fades in.
const TAG_TEXT_SLIDE = false;
// Whole open animation: 200ms (Figma: 150ms). Text fade keeps Figma's ratio to it.
const TAG_OPEN_DURATION = 0.2;
const TAG_OPEN_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];
const TAG_TEXT_FADE_DURATION = TAG_OPEN_DURATION * (0.176 / 0.375);
const TAG_TEXT_FADE_EASE: [number, number, number, number] = [0.5, 0, 0.5, 1];
// Pill fades in (not in Figma) so the 16px nub doesn't pop in at full color;
// shorter than the grow so the tag is solid well before it's fully open.
const TAG_FADE_DURATION = 0.1;

// Open animation (Figma 6177:1974): the pill grows from a 16px nub to fit
// its label while the text fades up (and slides, if TAG_TEXT_SLIDE). The
// label's width is measured so the pill animates to a real number — it also
// re-animates if the label changes (e.g. "copy email" → "copied :D").
function TagPill({ label }: { label: ReactNode }) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (textRef.current) setWidth(textRef.current.offsetWidth);
  }, [label]);

  return (
    <motion.div
      role="status"
      initial={{ width: TAG_CLOSED_WIDTH, opacity: 0 }}
      animate={{ width: width ?? TAG_CLOSED_WIDTH, opacity: 1 }}
      transition={{
        width: { duration: TAG_OPEN_DURATION, ease: TAG_OPEN_EASE },
        opacity: { duration: TAG_FADE_DURATION, ease: TAG_OPEN_EASE },
      }}
      style={{
        overflow: "hidden",
        padding: "4px 0",
        borderRadius: 8,
        // Always the hover colors: clicking doesn't recolor the tag (it was
        // more distracting than helpful). The label still changes, e.g.
        // "copy email" -> "copied :D".
        background: "var(--color-link-hover-background)",
        color: "var(--color-link-hover-foreground)",
        fontFamily: "var(--text-font\\/default)",
        fontSize: "var(--typography-body-default-font-size)",
        lineHeight: 1.6,
        whiteSpace: "nowrap",
      }}
    >
      {/* inline-block so it's measured at its own width, not the pill's.
          paddingRight = both 8px sides; x supplies the left one. */}
      <motion.span
        ref={textRef}
        initial={{ x: TAG_TEXT_SLIDE ? TAG_TEXT_START_X : TAG_PADDING_X, opacity: 0 }}
        animate={{ x: TAG_PADDING_X, opacity: 1 }}
        transition={{
          x: { duration: TAG_OPEN_DURATION, ease: "linear" },
          opacity: { duration: TAG_TEXT_FADE_DURATION, ease: TAG_TEXT_FADE_EASE },
        }}
        style={{ display: "inline-block", verticalAlign: "top", paddingRight: TAG_PADDING_X * 2 }}
      >
        {label}
      </motion.span>
    </motion.div>
  );
}

type CursorTagProps = {
  /** Text in the tag, e.g. "new tab" or "copy email". */
  label: ReactNode;
  onMouseLeave?: () => void;
  /** Style for the wrapper, e.g. { display: "block" } around a card. */
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * Small pill that follows the cursor while the children are hovered
 * (Figma 6143:3894). Colors come from the color.link hover tokens and
 * stay put on click.
 *
 *   <CursorTag label="new tab">
 *     <a href="…" target="_blank">LinkedIn</a>
 *   </CursorTag>
 */
export default function CursorTag({ label, onMouseLeave, style, children }: CursorTagProps) {
  return (
    <CursorFollow style={style} onMouseLeave={() => onMouseLeave?.()} follower={<TagPill label={label} />}>
      {children}
    </CursorFollow>
  );
}
