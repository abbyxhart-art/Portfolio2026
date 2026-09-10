import { motion } from "@/lib/motion";
import { useState, useEffect, useRef, useCallback, memo, type ReactNode, type CSSProperties } from "react";
import { useIsMobile } from "../components/ui/use-mobile";
import icons from "../../assets/icons/icons.json";
import { useNavigate } from "react-router";
import ShortcutButton from "../components/ShortcutButton";
import ToggleIconButton from "../components/ToggleIconButton";
import aixelsVideo from "../../assets/project/aixels/Aixels_1920x960_29.99fps.mp4";
import gmVideo from "../../assets/project/gentlemonster/gentlemonster-cover-01.mp4";
import figbuildVideo from "../../assets/project/figbuild/figbuild-cover-01.mp4";
import capitolVideo from "../../assets/project/capitol/Demo_1920x960_V1.mp4";
import texasIdVideo from "../../assets/project/texasid/FullPrototype_1200x600_30fps.mp4";
import gentlemonsterCover from "../../assets/project/gentlemonster/gentlemonster-cover.jpg";
import capitolCover from "../../assets/project/capitol/captiol-cover.jpg";
import figbuildCover from "../../assets/project/figbuild/figbuild-cover.jpg";
import aixelsCover from "../../assets/project/aixels/aixels-cover.jpg";
import texasIdCover from "../../assets/project/texasid/texid-cover.jpg";

import MobileCasestudyNav from "../components/layout/MobileCasestudyNav";
import { NAV_TOP_REST } from "../navPosition";

// Fires `onComplete` once a two-key sequence (e.g. "c" then "v") is typed in
// order, anywhere on the page — mirrors the keycap badges the masthead's
// shortcut buttons display below.
function useKeySequence(first: string, second: string, onComplete: () => void) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let lastKey = "";
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === first.toLowerCase()) {
        lastKey = first.toLowerCase();
      } else if (key === second.toLowerCase() && lastKey === first.toLowerCase()) {
        onCompleteRef.current();
        lastKey = "";
      } else {
        lastKey = "";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [first, second]);
}



type CardData = {
  title: string;
  tag1: string;
  tag2: string;
  tag3?: string;
  description: string;
  readTime: string;
  path: string;
  video?: string;
  cover: string;
};

const CARD_DATA: CardData[] = [
  {
    title: "Gentle Monster",
    tag1: "Kiosk Design",
    tag2: "UX Research",
    description: "Reducing 15 minute decision paralysis to a 2 minute experience",
    readTime: "5 min read",
    path: "/casestudy/gentle-monster",
    video: gmVideo,
    cover: gentlemonsterCover,
  },
  {
    title: "Capitol",
    tag1: "Product Design Co-op",
    tag2: "Summer 2024",
    tag3: "shipped",
    description: "Calming brand chaos into consistency",
    readTime: "4 min read",
    path: "/casestudy/capitol-aluminum",
    video: capitolVideo,
    cover: capitolCover,
  },
  {
    title: "FigBuild",
    tag1: "Brand Activation",
    tag2: "Design Lead",
    tag3: "shipped",
    description: "Building a playground for student expression",
    readTime: "3 min read",
    path: "/casestudy/figma-rit",
    video: figbuildVideo,
    cover: figbuildCover,
  },
  {
    title: "Aixels",
    tag1: "Team Lead",
    tag2: "Designathon Winner",
    tag3: "shipped",
    description: "Bringing 5 hours of fun to students",
    readTime: "3 min read",
    path: "/casestudy/aixels",
    video: aixelsVideo,
    cover: aixelsCover,
  },
  {
    title: "Texas Mobile",
    tag1: "Product Design",
    tag2: "2024",
    description: "Replacing fragmented tools into one responsive interface",
    readTime: "4 min read",
    path: "/casestudy/texas-mobile",
    video: texasIdVideo,
    cover: texasIdCover,
  },
];

// Shared "title lives inside the card" header -- Figma node 5745:642
// ("Image"): a logo-tile slot beside a title/description column, both 24px
// inset from the card's top-left corner. `showFigmaLogo` swaps the empty
// reserved-slot placeholder for a fixed 40x40 black tile with the Figma
// brand mark -- on for every real casestudy card, off for row 3's blank
// placeholder tiles (nothing to mark yet). Used by every
// card in the grid (StyledCard's Gentle Monster hero card and every
// EditorialGridTile) so the title treatment -- and the read-time animation
// -- is identical everywhere. Title and description share the body/default
// text style (size and weight both), told apart only by color -- title is
// #fff, description sits at 80% opacity. Both description and the
// hover-fade read-time below it are
// text/primary at 80% opacity (not a flat text/secondary color) -- read-time
// keeps its own smaller size and sits left-aligned with title/description
// as a third stacked line in the same column, rather than an indented row
// offset to clear the logo tile beside them.
function CardTitleBlock({ title, description, readTime, hovered, showFigmaLogo = false, brandIcon }: { title: string; description?: string; readTime?: string; hovered?: boolean; showFigmaLogo?: boolean; brandIcon?: { viewBox?: string; d?: string; background: string; transform?: string; letter?: string } }) {
  const secondaryTextColor = "rgba(252, 251, 255, 0.55)"; // --color-text-primary at 55%, shared by description and read-time
  return (
    <div style={{ position: "absolute", top: 16, left: 16, right: 16, display: "flex", flexDirection: "column", gap: 2 }}>
      {/* This row holds only the logo + title/description -- read-time
          (when the logo is the fixed-size Figma tile) renders as a separate
          line below instead of a third child in the column here, so the
          tile centers (alignItems: "center") against just title+description
          instead of stretching to match a taller column that includes
          read-time too. Non-figma cards keep the original single-row
          layout (alignItems: "stretch") since their placeholder tile relies
          on stretching to the full column, read-time included. */}
      <div style={{ display: "flex", alignItems: showFigmaLogo ? "center" : "stretch", gap: 16 }}>
        {showFigmaLogo ? (
          /* Figma brand mark -- a fixed 40x40 surface/primary tile.
             Uses icons.json's own viewBox (0 0 24 24) unmodified -- the
             glyph itself just sits off-center within that box (bounding
             box x:[0.75,14.75], y:[0.75,21.75], not symmetric around the
             24x24 center), so instead of cropping the viewBox, the path's
             own transform recenters its bounding-box center (7.75, 11.25)
             onto the viewBox's actual center (12, 12) -- a (4.25, 0.75)
             shift. */
          <div style={{ width: 40, height: 40, borderRadius: 8, background: brandIcon ? brandIcon.background : "#4E4AFD", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {brandIcon ? (
              brandIcon.letter ? (
                <span style={{ fontFamily: "'SF Pro Display', sans-serif", fontSize: 18, fontWeight: 600, lineHeight: 1, color: "#fff" }}>
                  {brandIcon.letter}
                </span>
              ) : brandIcon.d ? (
                <svg width="60%" height="60%" viewBox={brandIcon.viewBox} xmlns="http://www.w3.org/2000/svg">
                  <path d={brandIcon.d} fill="#fff" transform={brandIcon.transform} />
                </svg>
              ) : null
            ) : (
              <svg width="60%" height="60%" viewBox={icons.brands.figma.viewBox} xmlns="http://www.w3.org/2000/svg">
                <path transform="translate(4.25, 0.75)" d={icons.brands.figma.paths[0].d} stroke="#fff" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            )}
          </div>
        ) : (
          /* Logo tile -- reserved slot for a future per-project mark, not
             wired up yet. Square (aspect-ratio: 1/1), height stretched to
             match the title+description+read-time column's own height
             (align-items: stretch above) with width following from that
             via the aspect ratio. */
          <div style={{ aspectRatio: "1 / 1", borderRadius: 8, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", flexShrink: 0 }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 0, minWidth: 0, maxWidth: "min(480px, 100%)" }}>
          <p style={{ margin: 0, color: "#fff", fontSize: "var(--typography-body-default-font-size)", fontWeight: "var(--typography-body-default-font-weight)", lineHeight: 1.4 }}>{title}</p>
          {description && (
            <p style={{ margin: 0, marginTop: -2, color: secondaryTextColor, fontSize: "var(--typography-body-default-font-size)", fontWeight: 400, lineHeight: 1.4 }}>
              {description}
            </p>
          )}
          {!showFigmaLogo && readTime && (
            <motion.p
              animate={hovered ? "visible" : "hidden"}
              initial="hidden"
              variants={{ visible: { transition: { staggerChildren: 0.03 } }, hidden: {} }}
              style={{ margin: 0, color: secondaryTextColor, fontSize: 12, fontWeight: 400, lineHeight: 1.4, whiteSpace: "nowrap" }}
            >
              {readTime.split("").map((char, i) => (
                <motion.span
                  key={i}
                  variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.075, ease: "easeIn" } } }}
                  style={{ display: "inline-block" }}
                >
                  {char === " " ? " " : char}
                </motion.span>
              ))}
            </motion.p>
          )}
        </div>
      </div>
      {/* Read-time, Figma-tile cards only -- a separate line below the row
          above, marginLeft matched to that row's fixed 40px tile + 16px gap
          so it still lands flush under title/description's left edge. */}
      {showFigmaLogo && readTime && (
        <motion.p
          animate={hovered ? "visible" : "hidden"}
          initial="hidden"
          variants={{ visible: { transition: { staggerChildren: 0.03 } }, hidden: {} }}
          style={{ margin: 0, marginLeft: 56, color: secondaryTextColor, fontSize: 12, fontWeight: 400, lineHeight: 1.4, whiteSpace: "nowrap" }}
        >
          {readTime.split("").map((char, i) => (
            <motion.span
              key={i}
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.075, ease: "easeIn" } } }}
              style={{ display: "inline-block" }}
            >
              {char === " " ? " " : char}
            </motion.span>
          ))}
        </motion.p>
      )}
    </div>
  );
}

// StyledCard is only ever used for CARD_DATA[0] (Gentle Monster) now, as
// row 1's standalone full-width hero card -- HERO_ROW_HEIGHT (below) matches
// row 2/3's own cell height. On mobile there's no `height`
// at all: the video renders at its own natural size (position: static,
// height: auto) instead of being cover-cropped into a fixed box, so it
// keeps its real aspect ratio rather than being forced into a shape tuned
// for desktop's 3-column grid.
function StyledCard({ initialHovered = false, onInitialLeave, data, isMobile = false, showFigmaLogo, brandIcon }: { initialHovered?: boolean; onInitialLeave?: () => void; data: CardData; isMobile?: boolean; showFigmaLogo?: boolean; brandIcon?: { viewBox?: string; d?: string; background: string; transform?: string; letter?: string } }) {
  const [hovered, setHovered] = useState(initialHovered);
  const initialHoverActive = useRef(initialHovered);
  const navigate = useNavigate();
  const height = isMobile ? undefined : HERO_ROW_HEIGHT;
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        if (initialHoverActive.current) {
          initialHoverActive.current = false;
          onInitialLeave?.();
        }
      }}
      onClick={() => navigate(data.path)}
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: "var(--radius-component-card)",
        overflow: "hidden",
        cursor: "pointer",
        backgroundColor: "#35353b",
        fontFamily: "'SF Pro Display', sans-serif",
      }}
    >
      {data.video && (
        <video
          src={data.video}
          autoPlay
          loop
          muted
          playsInline
          style={height ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" } : { position: "static", width: "100%", height: "auto", display: "block" }}
        />
      )}
      <CardTitleBlock title={data.title} description={data.description} readTime={data.readTime} hovered={hovered} showFigmaLogo={showFigmaLogo} brandIcon={brandIcon} />
    </div>
  );
}

// Shared gutter for the editorial grid below (row-to-row and column-to-
// column) so every gap in the system — vertical and horizontal — matches.
const GRID_GUTTER = 16;

// Row 1 (Gentle Monster) matches row 2/3's own height: a 1/3-width cell is
// GRID_CELL_ASPECT_RATIO (3/4) tall relative to its own width, so this
// derives the same height from the full-width row's content width (viewport
// minus the page's 24px side padding, minus the two 16px gutters a 1/3 cell
// sits between) instead of hardcoding a separate value that could drift out
// of sync with the grid below.
const HERO_ROW_HEIGHT = `calc((100vw - ${24 * 2 + GRID_GUTTER * 2}px) * 4 / 9)`;

// Base unit for rows 2/3's grid: every 1/3-width cell is exactly a 300x400
// (3:4) box. A 2/3-width cell (Capitol) gets no aspect-ratio of its own --
// it's left to CSS Grid's default `align-items: stretch`, which fills it to
// match whatever height the row's 1/3 cells establish. That's deliberate:
// a fixed aspect-ratio for the 2/3 cell would have to bake in GRID_GUTTER's
// exact px value to land on the same height as a 300x400 cell (width scales
// 2x + one gap, but height should only scale by the gap-free 2x), which
// drifts at any viewport width other than the one it was tuned for. Letting
// it stretch is exact at every width instead of merely close.
const GRID_CELL_ASPECT_RATIO = "3 / 4";

// Editorial grid tile -- a bare image/video block (no card padding or
// hover-expand frame, unlike the old StyledCard) whose title sits inside
// the card via the same CardTitleBlock treatment as the Gentle Monster hero
// card (Figma node 5745:642), instead of a caption below the media. Reused
// for every cell in the rows-2/3 grid, so a tile's look never depends on
// which column span it happens to be sitting in. On mobile, media falls
// back to its own natural aspect ratio (position: static, height: auto)
// instead of being cover-cropped into a fixed box -- or, if there's no
// media at all (Row 3's blank cells), a fixed 3:4 placeholder ratio, since
// there's no intrinsic ratio to fall back to. `video`/`cover`/`onSelect`
// are all optional so the same component can render those blank cells too.
function EditorialGridTile({ video, cover, title, description, readTime, aspectRatio, isMobile, onSelect, showFigmaLogo, brandIcon }: { video?: string; cover?: string; title: string; description?: string; readTime?: string; aspectRatio?: string; isMobile?: boolean; onSelect?: () => void; showFigmaLogo?: boolean; brandIcon?: { viewBox?: string; d?: string; background: string; transform?: string; letter?: string } }) {
  const [hovered, setHovered] = useState(false);
  const mediaStyle = !isMobile
    ? { position: "absolute" as const, inset: 0, width: "100%", height: "100%", objectFit: "cover" as const, display: "block" }
    : { position: "static" as const, width: "100%", height: "auto", display: "block" };
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
      style={{
        position: "relative",
        width: "100%",
        // Capitol (the 2/3 cell) is passed no `aspectRatio` at all, relying
        // on the grid's own `align-items: stretch` to size its *wrapper*
        // to the row's height (see the render below). But this div's own
        // content is entirely absolutely-positioned, so without an
        // explicit height it has zero intrinsic size of its own and
        // collapses to nothing even inside a correctly-stretched wrapper --
        // height: 100% is what actually makes it fill that wrapper.
        height: !isMobile && !aspectRatio ? "100%" : undefined,
        aspectRatio: !isMobile ? aspectRatio : (!video && !cover ? GRID_CELL_ASPECT_RATIO : undefined),
        backgroundColor: "#35353b",
        borderRadius: "var(--radius-component-card)",
        overflow: "hidden",
        cursor: onSelect ? "pointer" : "default",
      }}
    >
      {video ? (
        <video src={video} autoPlay loop muted playsInline style={mediaStyle} />
      ) : (
        cover && <img src={cover} alt={title} style={mediaStyle} />
      )}
      <CardTitleBlock title={title} description={description} readTime={readTime} hovered={hovered} showFigmaLogo={showFigmaLogo} brandIcon={brandIcon} />
    </div>
  );
}

// Bar fades from white to the same gray as the card's own hover-frame
// background (--color-surface-layer1) as it dissolves. Hardcoded rather than
// var(...) since framer-motion can't interpolate raw custom-property
// references — same reason ThemeContext.tsx duplicates SURFACE_PRIMARY as a
// literal. Site is dark-only right now (light mode's toggle is off); keep in
// sync with tokens.css's dark values if that ever changes.
const BAR_COLOR_LOADING = "#FAF9FF"; // --color-text-primary, dark
const BAR_COLOR_FADE = "rgba(46,45,50,0.9)"; // --color-surface-layer1, dark

// How "thick" the hero card is treated as, in px, for the loading-bar phase.
// A flat (zero-thickness) plane rotated to near-90° under CSS perspective
// doesn't foreshorten evenly — the pivot edge stays full width while the far
// edge recedes in Z and gets perspective-scaled down, so the sliver you'd
// see is a tapered trapezoid, not a clean rectangle. Giving the card a real
// box thickness sidesteps that: the loading "bar" is a separate face
// (EDGE_THICKNESS tall) pre-rotated 90° in local space so the group's own
// rotation cancels it out near rotateX -90 — it's viewed dead-on, not at a
// raking angle, so it renders as a clean rectangle instead of a taper.
const CARD_EDGE_THICKNESS = 4;

// How long the card's loading bar holds its initial flat-growth phase
// before it starts flipping open (see RevealCard's rotateX delay below).
const BAR_FLAT_DURATION = 0.4;
// The card's own reveal (rotateX unfold, below) takes this long. Name
// plate/subtext/LinkedIn all start fading in the moment it begins and fade
// over this same duration, landing together with the reveal's own end.
const CARD_REVEAL_DURATION = 1.2;
// Mirrors MainNavigation.tsx's own BALL_EXPAND_DURATION (a separate file
// this task doesn't otherwise touch) — kept in sync by hand. Used by
// Masthead's INTRO_START_DELAY to time Introduction's start off how long
// the nav's own morph actually takes, not the card reveal.
const NAV_BALL_EXPAND_DURATION = 0.5;
// Standard "easeInOutCubic" — a punchier, more pronounced cubic ease-in-out,
// used only for the reveal ensemble above (card flip, hero-group rise, and
// the chrome that lands with them).
const CARD_REVEAL_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

// Each card is a thin 3D box with two faces sharing one rotateX timeline: an
// edge face (the bar) and the real card content as the front face. Closed
// (rotateX ~-90°), the edge face faces the camera dead-on and reads as the
// bar; open (rotateX 0°), the front face does. Only one face is ever meant
// to be visible at a time, and which one is just a function of the same
// rotation both share — so the bar isn't handing off to the card, it's the
// same box the whole time, seen from a different side. transformOrigin is
// pinned to the left edge (rather than centered) so both the bar's own
// growth and the flip's pivot read as loading left-to-right instead of
// expanding outward from the middle.
function RevealCard({ start, revealed, children }: { start: boolean; revealed: boolean; children: ReactNode }) {
  return (
    <div style={{ perspective: "1200px", perspectiveOrigin: "0% 0%" }}>
      {/* scaleX and rotateX are each ONE continuous tween triggered once by
          `start`, not a phase machine re-triggering a fresh animation
          partway through — that restart (plus rotateX's old ease, which had
          a fast initial ramp rather than a true zero-velocity start) is what
          read as "loading bar, [snap], card" instead of one motion.
          rotateX's own `delay` is what holds it flat for the bar's full
          width-growth before it starts easing open, all inside a single
          tween. */}
      <motion.div
        initial={{ scaleX: 0, rotateX: -89.5 }}
        animate={{ scaleX: start ? 1 : 0, rotateX: start ? 0 : -89.5 }}
        transition={{
          scaleX: { duration: BAR_FLAT_DURATION + CARD_REVEAL_DURATION, ease: [0.4, 0, 0.2, 1] },
          rotateX: { duration: CARD_REVEAL_DURATION, delay: start ? BAR_FLAT_DURATION : 0, ease: CARD_REVEAL_EASE },
        }}
        style={{ position: "relative", transformStyle: "preserve-3d", transformOrigin: "top left" }}
      >
        {/* Front face — the real card, pushed forward by half the box's
            thickness. Hidden via opacity rather than left to
            backface-visibility: at rotateX -89.5 it hasn't crossed the 90°
            cutoff that would cull it, so left alone it would render as the
            same tapered sliver the edge face exists to avoid, doubled up
            underneath it. Fades in with a delay so it only becomes visible
            once the box is already mostly open. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: 1.2, delay: revealed ? 0.4 : 0, ease: [0.33, 0, 0, 1] }}
          style={{ transform: `translateZ(${CARD_EDGE_THICKNESS / 2}px)`, backfaceVisibility: "hidden" }}
        >
          {children}
        </motion.div>

        {/* Edge face — the box's actual top edge, a real flat surface
            pre-rotated 90° in local space so the group's rotation cancels it
            out right when the group is closed. That's what keeps it a clean
            rectangle instead of a raking near-90° view of a zero-thickness
            plane: it's only ever seen dead-on (closed) or rotating away
            (opening), never held at an oblique angle. Fades white -> gray in
            the tail of the bar's own growth (delay tuned to land exactly as
            BAR_FLAT_DURATION ends), so it's already gray by the time
            the unfold starts, rather than fading mid-rotation. */}
        <motion.div
          initial={{ backgroundColor: BAR_COLOR_LOADING }}
          animate={{ backgroundColor: start ? BAR_COLOR_FADE : BAR_COLOR_LOADING }}
          transition={{ backgroundColor: { duration: 0.2, delay: start ? BAR_FLAT_DURATION - 0.2 : 0, ease: "easeOut" } }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: CARD_EDGE_THICKNESS,
            borderRadius: "var(--radius-component-card)",
            transform: `rotateX(90deg) translateZ(${CARD_EDGE_THICKNESS / 2}px)`,
            backfaceVisibility: "hidden",
          }}
        />
      </motion.div>
    </div>
  );
}

function IntroCard({ data, isMobile, start, onReveal }: { data: CardData; isMobile: boolean; start: boolean; onReveal: () => void }) {
  const [staysHovered, setStaysHovered] = useState(true);
  // True once the unfold (rotateX) actually begins — BAR_FLAT_DURATION
  // after `start`, matching where the single continuous scaleX/rotateX track
  // in RevealCard crosses from "still a flat bar" into "now visibly
  // opening". Driven by a timer rather than onAnimationComplete because that
  // track is one uninterrupted animation (see RevealCard) that never
  // re-triggers partway through, so there's no natural JS callback at that
  // internal crossover.
  const [revealed, setRevealed] = useState(false);

  // Kicks off the instant the hero headline above starts expanding (Figma's
  // "Home Page Start"/"Middle" intro) — same trigger, same
  // BAR_FLAT_DURATION, so both land their own end at the same moment.
  useEffect(() => {
    if (!start) return;
    const t = setTimeout(() => setRevealed(true), BAR_FLAT_DURATION * 1000);
    return () => clearTimeout(t);
  }, [start]);

  // Nav/name-plate/subtext start fading in the instant the card begins its
  // reveal — their own duration is tuned to land at the same moment the
  // reveal itself finishes, so everything ends together.
  useEffect(() => {
    if (revealed) onReveal();
  }, [revealed, onReveal]);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <RevealCard start={start} revealed={revealed}>
        <StyledCard
          initialHovered={staysHovered}
          onInitialLeave={() => setStaysHovered(false)}
          data={data}
          isMobile={isMobile}
          showFigmaLogo
          brandIcon={{ viewBox: icons.brands.gentlemonster.viewBox, d: icons.brands.gentlemonster.paths[0].d, background: "var(--color-surface-primary)" }}
        />
      </RevealCard>
    </div>
  );
}

function SocialIcon({ icon, viewBox }: { icon: { viewBox: string; paths: { d: string }[] }; viewBox?: string }) {
  return (
    <svg width="100%" height="100%" viewBox={viewBox ?? icon.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
      {icon.paths.map((p, i) => (
        <path key={i} d={p.d} fill="currentColor" />
      ))}
    </svg>
  );
}

// Masthead lands MASTHEAD_TOP below the viewport's top edge, roughly
// matching the nav's own resting top (NAV_TOP_REST) plus half its row
// height, so its text baseline reads level with "Home"/"Lab"/"About" in
// the nav beside it. Now that the masthead is position: fixed (see below),
// this is also its clearance from the viewport, not just from a scrolling
// parent.
const MASTHEAD_TOP = NAV_TOP_REST + 12;

// Figma node 5839:3004 "Top Screen": every section's 2nd row starts exactly
// MASTHEAD_ROW below that section's own top, regardless of how tall its
// row 1 content happens to be — each row 1 sits in its own fixed-height
// slot (row1Style, below) rather than being spaced by a gap computed from
// its own content, which is what keeps every section's row 2 landing on
// the same line as its neighbors'.
const MASTHEAD_ROW = 50;
// Figma states 98px for its tallest sections (Introduction/Experience), but
// Introduction's subtitle here is long enough to wrap past what Figma's
// flat mock assumed — padded well past 98 so the intro card below always
// clears it regardless of exactly how many lines that wraps to.
const MASTHEAD_CONTENT_HEIGHT = 140;
const MASTHEAD_BOTTOM_PAD = 24;
// Total fixed masthead height — content below it needs at least this much
// clearance so it doesn't sit underneath the fixed masthead.
const MASTHEAD_HEIGHT = MASTHEAD_TOP + MASTHEAD_CONTENT_HEIGHT + MASTHEAD_BOTTOM_PAD;

// Multi-line labels use a `lineHeight: 0` wrapper around per-line <p>s
// (each given their own explicit line-height, margins zeroed) rather than
// a single <p> with <br /> — the same technique Figma itself uses for every
// multi-line label in the masthead. A <br />-joined paragraph left a
// visibly larger gap between its two lines than this (the extra
// half-leading a zero-line-height wrapper cancels out). Module-level (not
// local to Masthead) so IntroductionReveal, a separate component below,
// can share them too.
const stackStyle: CSSProperties = { lineHeight: 0 };
const lineStyle: CSSProperties = { margin: 0, lineHeight: 1.3 };
// Row 1 of every masthead section sits in its own fixed-height slot, so
// row 2 — regardless of how tall row 1's own content turns out to be —
// always starts at exactly MASTHEAD_ROW.
const row1Style: CSSProperties = { height: MASTHEAD_ROW };

// Introduction/Experience's shared letter-by-letter reveal timing (see
// useLineRevealAnimation).
const LETTER_DURATION = 0.3;
const LETTER_STAGGER = 0.015;
const LINE_STAGGER = 0.06;
const LETTER_START_ROTATION = 10;
const LETTER_EASE = "power4.out";

// Sequencing between the nav's own ball-into-pill morph and the masthead's
// reveals: nav starts essentially immediately (see Home()'s nav-morph
// effect), Introduction starts INTRO_START_DELAY after that — nav's own
// duration minus 100ms, so Introduction begins while the nav morph is
// still finishing rather than waiting for it — Experience starts
// EXPERIENCE_TRAIL_MS after Introduction (both counted from the same
// INTRO_START_DELAY point), so it trails just slightly rather than
// waiting for Introduction to nearly finish. The shortcut buttons + Next
// year are still keyed off Experience's own *actual* GSAP timeline
// duration at runtime (see Masthead's handleExperienceDuration) rather
// than a fixed trail — NEXTYEAR_LEAD_MS before Experience's own reveal
// ends, since unlike the fixed Introduction/Experience gap, guessing a
// fixed offset here would drift with how Experience's own content happens
// to size at the current viewport width.
const INTRO_START_DELAY = NAV_BALL_EXPAND_DURATION - 0.1;
const EXPERIENCE_TRAIL_MS = 50;
const NEXTYEAR_LEAD_MS = 425;

// Splits every <p> inside containerRef into lines (each auto-masked by
// SplitText's `overflow: hidden` wrapper) and, within each line, into
// individual characters, then reveals them with the masthead's shared
// letter-by-letter animation (see the timing constants above). Every
// character starts translated fully below its own mask (yPercent: 100,
// hidden), rotated LETTER_START_ROTATION degrees, and transparent; each
// rises, un-rotates, and fades in, staggered left-to-right within its line
// (LETTER_STAGGER) and line-to-line (LINE_STAGGER, layered on top so line 2
// starts while line 1 is still mid-reveal rather than waiting for it to
// finish). GSAP + SplitText (bundled free with GSAP 3.13+) rather than
// hand-splitting into spans, since SplitText's line detection is wrap-aware
// — several of the lines using this wrap across multiple rendered lines
// depending on viewport width, and only a real per-rendered-line
// measurement (not a per-<p> assumption) keeps each line's mask sized and
// positioned correctly.
//
// Every component that calls this must be wrapped in memo and isolated
// from any state that isn't `show` itself (see IntroductionReveal and
// ExperienceTitleText/ExperienceListText below for the pattern) — SplitText
// mutates the DOM directly (replacing the plain text with its own
// line/char markup), and if React re-rendered these <p> tags afterward for
// an unrelated reason, reconciliation would reset them back to plain text,
// undoing the split. This was the exact bug an earlier, non-isolated
// version of this reveal hit: any unrelated state change nearby (a hover, a
// scroll-driven prop) re-rendered the split subtree and reset it to hidden.
// onTimelineReady, if given, fires once with the built timeline's own total
// duration (seconds) — used by Masthead to schedule the shortcut buttons +
// Next year NEXTYEAR_LEAD_MS before Experience's *actual* reveal ends,
// since that depends on SplitText's runtime line/char count, not a fixed
// guess (Introduction -> Experience, by contrast, is a fixed trail —
// EXPERIENCE_TRAIL_MS — not tied to a reported duration at all). Not
// listed in the effect's deps — this is a one-shot reveal keyed only on
// `show`, and the callback identity is expected to stay stable (memoized
// with useCallback by the caller) for exactly that reason.
// Module-level so every caller shares one fetch, and so it can be kicked
// off well before any of them actually needs it (see preloadGsapModules
// and its call in Masthead) — otherwise the dynamic import's own
// fetch-and-parse time lands *after* the reveal's start delay instead of
// overlapping it, which was adding a visible extra gap on top of
// INTRO_START_DELAY before anything appeared.
let gsapModulesPromise: Promise<[typeof import("gsap"), typeof import("gsap/SplitText")]> | null = null;
function preloadGsapModules() {
  gsapModulesPromise ??= Promise.all([import("gsap"), import("gsap/SplitText")]);
  return gsapModulesPromise;
}

function useLineRevealAnimation(
  containerRef: React.RefObject<HTMLElement | null>,
  show: boolean,
  onTimelineReady?: (durationSec: number) => void
) {
  useEffect(() => {
    if (!show || !containerRef.current) return;
    const paragraphs = containerRef.current.querySelectorAll("p");
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    let split: { revert: () => void } | undefined;
    preloadGsapModules().then(([{ default: gsap }, { SplitText }]) => {
      if (cancelled) return;
      gsap.registerPlugin(SplitText);
      ctx = gsap.context(() => {
        split = SplitText.create(paragraphs, {
          type: "lines,chars",
          mask: "lines",
          charsClass: "char",
        });
        // SplitText's own line-wrap detection is measured on the ORIGINAL
        // text; the char spans that replace it can sum to a fractionally
        // different width (font kerning/sub-pixel rounding), occasionally
        // making a line's last word just barely re-wrap a second time
        // *inside* its own mask — which, since the mask isn't height-
        // constrained, silently grows to fit that extra row and visually
        // overlaps the next line's mask right below it. Forcing each mask
        // to a single row closes that gap: by definition every mask is
        // already exactly one detected line, so nothing legitimate should
        // ever need to wrap inside one.
        (split as unknown as { masks: HTMLElement[] }).masks.forEach(mask => {
          mask.style.whiteSpace = "nowrap";
        });
        // The container starts at opacity: 0 (see each caller's own root
        // style) specifically so there's nothing to reveal here: without
        // this, the plain, not-yet-split text would already be fully
        // visible the moment the container's own (separate, faster)
        // opacity fade finishes — SplitText only replaces it with the
        // hidden-by-default char spans once this dynamic import resolves,
        // which is slower. Flipping it back on right here, in the same
        // tick the split/timeline are actually ready, means visible text
        // and "ready to animate" always happen together.
        containerRef.current!.style.opacity = "1";
        const tl = gsap.timeline();
        (split as unknown as { lines: HTMLElement[] }).lines.forEach((line, i) => {
          const chars = line.querySelectorAll(".char");
          tl.from(
            chars,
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
        onTimelineReady?.(tl.duration());
      });
    });
    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, [show]);
}

const IntroductionReveal = memo(function IntroductionReveal({ show }: { show: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);

  return (
    // Starts invisible — see useLineRevealAnimation's own comment on why —
    // and stays that way until SplitText/GSAP are actually ready to
    // reveal it properly, rather than briefly showing the plain,
    // not-yet-split text first. Safe as a plain style prop (not fought by
    // React re-renders) since this component is memoized on stable props
    // and, having no state of its own, never re-renders after mount.
    <div ref={containerRef} style={{ transform: "translateX(3px)", opacity: 0 }}>
      <div style={row1Style}>
        <p style={{ margin: 0, fontSize: 24, lineHeight: 1.25 }}>Abby Hart</p>
      </div>
      <div style={stackStyle}>
        <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>Product designer testing ideas.</p>
        <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>
          I specialize in prototypes, movement, and new technology.
        </p>
        <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>Design is empathy.</p>
      </div>
    </div>
  );
});

// Experience's "This year" title — its own small reveal target, isolated
// from the toggle beside it (PrevYearToggle) so that toggle's own state
// changes (hover/click) never re-render this and reset its split.
const ExperienceTitleText = memo(function ExperienceTitleText({ show }: { show: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);

  return (
    // See IntroductionReveal's own comment on starting hidden.
    <div ref={containerRef} style={{ ...row1Style, opacity: 0 }}>
      <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>This year</p>
    </div>
  );
});

// Experience's "This year" list (Communities/Games) — same isolation as
// ExperienceTitleText, kept separate from PrevYearsList beside it.
// onRevealDuration reports this column's own reveal duration (the longer
// of Experience's two SplitText targets) up to Masthead, which uses it to
// schedule the shortcut buttons + Next year — see NEXTYEAR_LEAD_MS.
const ExperienceListText = memo(function ExperienceListText({
  show,
  onRevealDuration,
}: {
  show: boolean;
  onRevealDuration?: (durationSec: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show, onRevealDuration);

  return (
    // See IntroductionReveal's own comment on starting hidden.
    <div ref={containerRef} style={{ ...stackStyle, ...row1Style, opacity: 0 }}>
      <p style={lineStyle}>Communities, Figma Campus</p>
      <p style={lineStyle}>Games, Magic Spell Studios</p>
    </div>
  );
});

// The Last Year toggle (icon + "Prev." label). Its own component, separate
// from ExperienceTitleText/ExperienceListText, since it owns real
// interactive state (the click-driven `active`/`onToggle`) and needs to
// re-render freely on hover/click without disturbing its SplitText'd
// siblings. The hover color on "Prev." itself is a real CSS :hover rule
// (not React state) for the same reason — a JS-driven hover state here
// would just reintroduce the same re-render-resets-the-split problem one
// level down. `show` is a plain opacity fade (not SplitText'd, so no
// isolation concerns) timed to the same experienceShow as its siblings, so
// it appears alongside the rest of Experience instead of earlier, via the
// masthead's own container fade.
function PrevYearToggle({ active, onToggle, show }: { active: boolean; onToggle: () => void; show: boolean }) {
  return (
    <>
      <style>{`.prev-toggle-row:hover .prev-toggle-label { color: var(--color-text-between); }`}</style>
      <div
        className="prev-toggle-row"
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          cursor: "pointer",
          opacity: show ? 1 : 0,
          transition: "opacity var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)",
        }}
      >
        {/* No onClick here — the row above already handles it, and this
            button's own native click (mouse or keyboard Enter/Space) bubbles
            up to trigger it, so hovering/clicking "Prev." works the same as
            hovering/clicking the icon itself. */}
        <ToggleIconButton
          active={active}
          aria-pressed={active}
          aria-label="Show last year's experience"
        />
        <span
          className="prev-toggle-label"
          style={{
            color: "var(--color-text-secondary)",
            transition: "color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)",
          }}
        >
          Prev.
        </span>
      </div>
    </>
  );
}

// Previous years' list, revealed by PrevYearToggle — the same per-line,
// per-character reveal as ExperienceListText/useLineRevealAnimation
// (SplitText lines/chars, LINE_STAGGER between lines, LETTER_STAGGER within
// a line), just built as a paused timeline kept across toggles (via
// timelineRef) instead of useLineRevealAnimation's one-shot `tl.from`, so
// flipping `shown` back off can .reverse() it rather than snapping straight
// to hidden. SplitText's own per-line mask wrappers (mask: "lines") reserve
// each line's layout space regardless of play state, so no manual
// overflow-hidden wrapper is needed here. Opening plays at
// PREV_YEARS_OPEN_SPEED (faster than the shared LETTER_DURATION/EASE);
// closing resets to normal speed first so the reverse keeps the same pace
// as every other line reveal.
const PREV_YEARS_OPEN_SPEED = 1.4;

function PrevYearsList({ shown }: { shown: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<{ play: () => void; reverse: () => void; timeScale: (scale: number) => unknown } | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    preloadGsapModules().then(([{ default: gsap }, { SplitText }]) => {
      if (cancelled || !containerRef.current) return;
      if (!timelineRef.current) {
        gsap.registerPlugin(SplitText);
        const split = SplitText.create(containerRef.current.querySelectorAll("p"), {
          type: "lines,chars",
          mask: "lines",
          charsClass: "char",
        });
        (split as unknown as { masks: HTMLElement[] }).masks.forEach(mask => {
          mask.style.whiteSpace = "nowrap";
        });
        const tl = gsap.timeline({ paused: true });
        (split as unknown as { lines: HTMLElement[] }).lines.forEach((line, i) => {
          const chars = line.querySelectorAll(".char");
          tl.fromTo(
            chars,
            { yPercent: 100, rotation: LETTER_START_ROTATION, opacity: 0 },
            {
              yPercent: 0,
              rotation: 0,
              opacity: 1,
              duration: LETTER_DURATION,
              ease: LETTER_EASE,
              stagger: LETTER_STAGGER,
            },
            i * LINE_STAGGER
          );
        });
        timelineRef.current = tl;
      }
      timelineRef.current.timeScale(shown ? PREV_YEARS_OPEN_SPEED : 1);
      if (shown) timelineRef.current.play();
      else timelineRef.current.reverse();
    });
    return () => {
      cancelled = true;
    };
  }, [shown]);

  return (
    <div ref={containerRef} style={stackStyle}>
      <p style={{ ...lineStyle, color: "var(--color-text-primary)" }}>Visuals, RIT COS</p>
      <p style={{ ...lineStyle, color: "var(--color-text-primary)" }}>Systems, Capitol</p>
      <p style={{ ...lineStyle, color: "var(--color-text-primary)" }}>Brands, KaleidoscopeME</p>
    </div>
  );
}

// Experience as a whole (column 4) — owns prevYearShown (the only state
// this section needs now that "Prev."'s hover is pure CSS) and lays out
// the title/list sub-columns. Deliberately NOT memoized like its children:
// this component's own re-renders (from prevYearShown) are cheap since none
// of ITS OWN JSX is SplitText'd — only ExperienceTitleText/ExperienceListText
// are, and being memoized on `show` alone, they skip re-rendering when this
// re-renders for an unrelated reason.
function ExperienceReveal({
  show,
  onRevealDuration,
}: {
  show: boolean;
  onRevealDuration?: (durationSec: number) => void;
}) {
  const [prevYearShown, setPrevYearShown] = useState(false);

  return (
    <div style={{ display: "flex", gap: 16, transform: "translateX(-3px)" }}>
      <div style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
        <ExperienceTitleText show={show} />
        <PrevYearToggle active={prevYearShown} onToggle={() => setPrevYearShown(v => !v)} show={show} />
      </div>
      <div style={{ whiteSpace: "nowrap" }}>
        <ExperienceListText show={show} onRevealDuration={onRevealDuration} />
        <PrevYearsList shown={prevYearShown} />
      </div>
    </div>
  );
}

// The shortcut buttons' own reveal — not text, so it can't be SplitText'd,
// but built to move the same way one of the text reveal's lines does: a
// single GSAP tween (not a per-character stagger, since there's only one
// "line" here) using the exact same yPercent/rotation/opacity values,
// duration, and ease as a letter's own tween, wrapped in the same
// overflow-hidden mask technique. `fromTo` (not `from`) sets both ends
// explicitly through GSAP itself rather than trusting a plain CSS
// transform string as the implicit start state. Isolated/memoized on
// `show` alone, same reasoning as every other reveal here.
const ShortcutButtonsReveal = memo(function ShortcutButtonsReveal({ show }: { show: boolean }) {
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!show || !innerRef.current) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    preloadGsapModules().then(([{ default: gsap }]) => {
      if (cancelled || !innerRef.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          innerRef.current,
          { yPercent: 100, rotation: LETTER_START_ROTATION, opacity: 0 },
          { yPercent: 0, rotation: 0, opacity: 1, duration: LETTER_DURATION, ease: LETTER_EASE }
        );
      });
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [show]);

  return (
    <div style={{ overflow: "hidden" }}>
      <div
        ref={innerRef}
        style={{ display: "flex", justifyContent: "flex-end", alignItems: "flex-start", gap: 8, opacity: 0 }}
      >
        <ShortcutButton
          surface="background"
          size="small"
          keys={["C", "V"]}
          aria-label="LinkedIn"
          onClick={() => window.open("https://linkedin.com/in/abbyxhart", "_blank", "noopener,noreferrer")}
          icon={<SocialIcon icon={icons.social.linkedin} />}
        />
        <ShortcutButton
          surface="background"
          size="small"
          keys={["A", "X"]}
          aria-label="Instagram"
          onClick={() => window.open("https://instagram.com/abbyxhart", "_blank", "noopener,noreferrer")}
          // icons.json declares this path against a 24x24 viewBox, but its
          // glyph only actually fills a centered 18x18 area within that —
          // rendered at the stated 24x24 it reads noticeably smaller than
          // the LinkedIn glyph beside it, whose path does fill its own
          // declared box.
          icon={<SocialIcon icon={icons.social.instagram} viewBox="0 0 18 18" />}
        />
      </div>
    </div>
  );
});

// "Next year: Seeking 2027 ft / pt roles" — same letter-by-letter reveal
// and isolation pattern as Introduction/Experience (see IntroductionReveal
// and useLineRevealAnimation's own comments). The two labels sit side by
// side (a flex row, not stacked), but SplitText treats each <p> as its own
// line regardless of layout, so "Next year" and "Seeking..." still reveal
// with their own LINE_STAGGER offset.
const NextYearText = memo(function NextYearText({ show }: { show: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);

  return (
    <div
      ref={containerRef}
      style={{ display: "flex", justifyContent: "flex-end", gap: 8, whiteSpace: "nowrap", opacity: 0 }}
    >
      <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>Next year</p>
      <p style={{ margin: 0 }}>Seeking 2027 ft / pt roles</p>
    </div>
  );
});

// Masthead — Figma node 5839:3004 "Top Screen". A 6-column grid at the same
// gap as the 3-column card grid below (GRID_GUTTER, defined below) — with
// an unchanged gap, every adjacent pair of these 6 columns (1&2, 3&4, 5&6)
// sums to exactly one of that grid's column widths, so this still lines up
// with it even though it's now twice as fine-grained. Content fills
// columns 3 (Introduction), 4 (Experience), and 6 (Next year + the
// shortcut buttons) — column 1 is the nav's own space (a separate,
// globally-fixed element, not part of this grid) and columns 2/5 are left
// empty as breathing room. Fixed to the top of the viewport, like the nav
// beside it, rather than scrolling away with the page.
function Masthead({ show, cardVisible }: { show: boolean; cardVisible: boolean }) {
  useKeySequence("c", "v", () => window.open("https://linkedin.com/in/abbyxhart", "_blank", "noopener,noreferrer"));
  useKeySequence("a", "x", () => window.open("https://instagram.com/abbyxhart", "_blank", "noopener,noreferrer"));

  // Starts fetching GSAP/SplitText the moment the masthead mounts — well
  // before `show` (introStart) even fires, let alone INTRO_START_DELAY
  // after it — so the actual reveal effects below almost always find the
  // modules already loaded instead of paying their fetch-and-parse cost
  // on top of the intended start delay.
  useEffect(() => {
    preloadGsapModules();
  }, []);

  // Introduction starts INTRO_START_DELAY after `show` (the nav's own morph
  // starts right on `show` too — see Home()) so it begins while the nav is
  // still mid-morph rather than after. Experience starts on that same
  // clock, just EXPERIENCE_TRAIL_MS behind it — a fixed, small trail
  // rather than waiting for Introduction to nearly finish.
  const [introShow, setIntroShow] = useState(false);
  const [experienceShow, setExperienceShow] = useState(false);
  // The shortcut buttons + Next year — the sequence's last stage, once
  // Experience reports its own actual reveal duration (via
  // ExperienceListText/handleExperienceDuration) minus NEXTYEAR_LEAD_MS.
  const [nextYearShow, setNextYearShow] = useState(false);
  const nextYearTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!show) return;
    const introTimer = setTimeout(() => setIntroShow(true), INTRO_START_DELAY * 1000);
    const experienceTimer = setTimeout(() => setExperienceShow(true), INTRO_START_DELAY * 1000 + EXPERIENCE_TRAIL_MS);
    return () => {
      clearTimeout(introTimer);
      clearTimeout(experienceTimer);
      if (nextYearTimeoutRef.current) clearTimeout(nextYearTimeoutRef.current);
    };
  }, [show]);

  // Stable identity (empty deps) — see useLineRevealAnimation's own comment
  // on why onTimelineReady/onRevealDuration must not change identity across
  // renders (ExperienceListText is memoized on `show` alone; a fresh
  // function reference here every render would break that memoization and
  // reintroduce the reset-on-re-render bug this whole structure exists to
  // avoid).
  const handleExperienceDuration = useCallback((durationSec: number) => {
    const delayMs = Math.max(0, durationSec * 1000 - NEXTYEAR_LEAD_MS);
    nextYearTimeoutRef.current = setTimeout(() => setNextYearShow(true), delayMs);
  }, []);

  // Shared by both layers below (see the comment above their return) so
  // their 6 columns land on identical positions.
  const gridStyle: CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    gridTemplateColumns: "repeat(6, 1fr)",
    gap: GRID_GUTTER,
    alignItems: "start",
    // Same side padding as the card grid below, so column 6's right edge —
    // and the shortcut buttons pinned to it — line up with that grid's
    // edge instead of the raw viewport edge.
    paddingLeft: 24,
    paddingRight: 24,
    paddingTop: MASTHEAD_TOP,
    paddingBottom: MASTHEAD_BOTTOM_PAD,
    fontFamily: "'SF Pro Display', sans-serif",
    fontSize: "1rem",
    lineHeight: 1.3,
    color: "var(--color-text-primary)",
  };

  return (
    <>
  
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: show && cardVisible ? 1 : 0 }}
        transition={{ duration: 0.4, ease: CARD_REVEAL_EASE }}
        className="hidden md:grid w-full"
        style={{ ...gridStyle, zIndex: 0 }}
      >
        <div />
        <div />

        {/* Column 3 — Introduction. Nudged 3px right (inside
            IntroductionReveal's own root) — at this grid's exact math it
            should land flush with the case-study grid's middle column, but
            rendered a couple px past its left edge; this and Experience's
            opposite nudge below correct that. */}
        <IntroductionReveal show={introShow} />

        {/* Column 4 — Experience: a title sub-column ("This year" / the
            Prev. toggle) beside a list sub-column, each row landing on the
            same MASTHEAD_ROW slot as the title beside it. Nudged 3px left
            (see Introduction's opposite nudge above, inside
            ExperienceReveal's own root). */}
        <ExperienceReveal show={experienceShow} onRevealDuration={handleExperienceDuration} />

        <div />
        <div />
      </motion.div>

      {/* Foreground layer — the shortcut buttons + "Next year" text
          (column 6 only). Stays above scrolling content, like the nav
          beside it (z-index 40). The layer itself ignores pointer events
          (it's otherwise empty across 5 of its 6 columns, and would
          otherwise block clicks on cards scrolling underneath it) — only
          column 6's real content re-enables them. No layer-level fade —
          each piece inside animates itself, on nextYearShow. */}
      <div className="hidden md:grid w-full" style={{ ...gridStyle, zIndex: 40, pointerEvents: "none" }}>
        <div />
        <div />
        <div />
        <div />
        <div />

        {/* Column 6 — shortcut buttons (row 1) then "Next year: Seeking..."
            (row 2), both right-aligned to the column's own edge — the
            page's true right edge, since this is the last column. Both
            are the sequence's last stage (nextYearShow, above). */}
        <div style={{ pointerEvents: "auto" }}>
          <div style={row1Style}>
            <ShortcutButtonsReveal show={nextYearShow} />
          </div>
          <NextYearText show={nextYearShow} />
        </div>
      </div>
    </>
  );
}

export default function Home() {
  const isMobile = useIsMobile();
  const [introStart, setIntroStart] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const navigate = useNavigate();
  const introCardWrapperRef = useRef<HTMLDivElement>(null);
  const [introCardVisible, setIntroCardVisible] = useState(true);

  // The masthead has no letter-by-letter intro to cue off of (unlike the
  // old GSAP headline), so the card's own reveal chain — loading bar, flip
  // open, nav ball-into-pill morph — just starts a beat after mount instead.
  // Everything downstream (nav's morph, the masthead's Introduction ->
  // Experience cascade) is timed off this one moment, so this is the real
  // lever for "the whole thing starts sooner."
  useEffect(() => {
    const t = setTimeout(() => setIntroStart(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Tracks the Gentle Monster card's scroll position to drive Masthead's
  // own Intro/Experience text fade (its cardVisible prop) — the card itself
  // always stays visible; this doesn't touch its own opacity. Flips false
  // the moment the card's top edge hits the top of the viewport (rather
  // than waiting for it to scroll fully past), since the masthead text sits
  // underneath the card from that point on anyway. Coming back uses a
  // different, later threshold on the way up (at least half the card back
  // in view) rather than just the reverse of the hide check — a deliberate
  // gap between the two so it doesn't flicker right at a single boundary.
  // Desktop only — the masthead this is working around is itself
  // desktop-only (see Masthead).
  useEffect(() => {
    if (isMobile) {
      setIntroCardVisible(true);
      return;
    }
    const handleScroll = () => {
      const el = introCardWrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setIntroCardVisible(prevVisible => (prevVisible ? rect.top > 0 : rect.top >= -rect.height / 2));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  // Nav's own ball-into-pill morph (MainNavigation's `ballExpand`) now
  // leads the whole masthead sequence — it fires the instant the loading
  // bar itself starts (introStart), rather than waiting on the card's own
  // reveal. The masthead's Introduction/Experience reveals are timed off
  // this same moment too (see Masthead's INTRO_START_DELAY).
  useEffect(() => {
    if (!introStart) return;
    document.dispatchEvent(new CustomEvent("home:nav:expand"));
  }, [introStart]);

  return (
    <div className="relative min-h-screen">

      {/* Casestudy menu — mobile only; appears as soon as the page loads
          (introReady), matching the rest of the fixed mobile chrome. */}
      <MobileCasestudyNav show={introReady} />

      {/* Scrollable content */}
      <div style={{ position: "relative", zIndex: 1 }}>

      <Masthead show={introStart} cardVisible={introCardVisible} />

      {/* Mobile name plate — the masthead above is desktop-only (it leans on
          the 3-column grid and the nav's fixed top-left position); mobile
          keeps a simple centered name + tagline in its place. */}
      {isMobile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: introReady ? 1 : 0 }}
          transition={{ duration: CARD_REVEAL_DURATION, ease: CARD_REVEAL_EASE }}
          className="flex flex-col items-center text-center gap-[8px] px-[4.5vw]"
          style={{
            paddingTop: "calc(env(safe-area-inset-top) + 40px)",
            paddingBottom: 40,
            fontFamily: "'SF Pro Display', sans-serif",
            color: "var(--color-text-primary)",
          }}
        >
          <p style={{ margin: 0, fontSize: 24, fontWeight: 475 }}>Abby Hart</p>
          <p style={{ margin: 0, fontSize: 15, color: "var(--color-text-secondary)", lineHeight: 1.4 }}>
            Product designer testing ideas, focusing on visual systems
          </p>
        </motion.div>
      )}

      <div
        ref={introCardWrapperRef}
        style={{
          paddingLeft: 24,
          paddingRight: 24,
          marginTop: isMobile ? 0 : MASTHEAD_HEIGHT + 4,
        }}
      >
        <div style={{ position: "relative", width: "100%" }}>
          <IntroCard data={CARD_DATA[0]} isMobile={isMobile} start={introStart} onReveal={() => setIntroReady(true)} />
        </div>
      </div>
      <div
        style={{
          paddingLeft: 24,
          paddingRight: 24,
          marginTop: GRID_GUTTER,
          marginBottom: 100,
        }}
      >
    
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: introReady ? 1 : 0 }}
          transition={{ duration: 0.6, ease: [0.33, 0, 0, 1], delay: introReady ? 0.5 : 0 }}
          style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: GRID_GUTTER }}
        >
          <div style={{ gridColumn: !isMobile ? "span 2" : undefined }}>
            <EditorialGridTile
              video={CARD_DATA[1].video}
              cover={CARD_DATA[1].cover}
              title={CARD_DATA[1].title}
              description={CARD_DATA[1].description}
              readTime={CARD_DATA[1].readTime}
              isMobile={isMobile}
              showFigmaLogo
              brandIcon={{ background: "var(--color-surface-primary)", letter: "C" }}
              onSelect={() => navigate(CARD_DATA[1].path)}
            />
          </div>
          <div>
            <EditorialGridTile
              video={CARD_DATA[2].video}
              cover={CARD_DATA[2].cover}
              title={CARD_DATA[2].title}
              description={CARD_DATA[2].description}
              readTime={CARD_DATA[2].readTime}
              aspectRatio={GRID_CELL_ASPECT_RATIO}
              isMobile={isMobile}
              showFigmaLogo
              onSelect={() => navigate(CARD_DATA[2].path)}
            />
          </div>
          <div>
            <EditorialGridTile
              video={CARD_DATA[3].video}
              cover={CARD_DATA[3].cover}
              title={CARD_DATA[3].title}
              description={CARD_DATA[3].description}
              readTime={CARD_DATA[3].readTime}
              aspectRatio={GRID_CELL_ASPECT_RATIO}
              isMobile={isMobile}
              showFigmaLogo
              // No icon exists for Aixels -- pass a brandIcon with no
              // d/letter so the tile renders blank instead of falling back
              // to the generic Figma mark (which the other two do only
              // because they have no brandIcon at all).
              brandIcon={{ background: "var(--color-surface-primary)" }}
              onSelect={() => navigate(CARD_DATA[3].path)}
            />
          </div>
          <div>
            <EditorialGridTile
              video={CARD_DATA[4].video}
              cover={CARD_DATA[4].cover}
              title={CARD_DATA[4].title}
              description={CARD_DATA[4].description}
              readTime={CARD_DATA[4].readTime}
              aspectRatio={GRID_CELL_ASPECT_RATIO}
              isMobile={isMobile}
              showFigmaLogo
              brandIcon={{ viewBox: icons.brands.texid.viewBox, d: icons.brands.texid.paths[0].d, background: "var(--color-surface-primary)" }}
              onSelect={() => navigate(CARD_DATA[4].path)}
            />
          </div>
          {/* Intentionally blank -- nothing left to mark yet (see
              CardTitleBlock's showFigmaLogo=false placeholder-tile branch). */}
          <div>
            <EditorialGridTile title="Title" aspectRatio={GRID_CELL_ASPECT_RATIO} isMobile={isMobile} />
          </div>
        </motion.div>
      </div>

      </div> {/* end scrollable content */}

    </div>
  );
}
