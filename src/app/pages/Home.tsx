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
import texasIdVideo from "../../assets/project/texasid/texasid-cover-01.mp4";
import gentlemonsterCover from "../../assets/project/gentlemonster/gentlemonster-cover.jpg";
import capitolCover from "../../assets/project/capitol/captiol-cover.jpg";
import figbuildCover from "../../assets/project/figbuild/figbuild-cover.jpg";
import aixelsCover from "../../assets/project/aixels/aixels-cover.jpg";
import texasIdCover from "../../assets/project/texasid/texid-cover.jpg";

import MobileCasestudyNav from "../components/layout/MobileCasestudyNav";
import { NAV_TOP_REST } from "../navPosition";

// Fires `onComplete` once `first` then `second` are typed in order, anywhere
// on the page — mirrors the keycap badges the shortcut buttons display.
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



type BrandIcon = { viewBox?: string; d?: string; background: string; transform?: string; letter?: string };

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

// A project's brand mark on its colored tile — or, with no brandIcon, the
// Figma mark on Figma purple. A brandIcon with no d/letter renders blank.
// icons.json's figma glyph sits off-center in its own 24x24 viewBox
// (bounding box x:[0.75,14.75], y:[0.75,21.75]) — the path transform below
// recenters it rather than cropping the viewBox.
function CardIconTile({ size, radius, brandIcon }: { size: number; radius: number; brandIcon?: BrandIcon }) {
  return (
    <div style={{ width: size, height: size, borderRadius: radius, background: brandIcon ? brandIcon.background : "#4E4AFD", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {brandIcon ? (
        brandIcon.letter ? (
          <span style={{ fontFamily: "'SF Pro Display', sans-serif", fontSize: size * 22 / 48, fontWeight: 600, lineHeight: 1, color: "#fff" }}>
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
  );
}

// Mobile case-study card (Figma: Casestudy Image, 5894:3494): media fills
// the whole MOBILE_CARD_ASPECT_RATIO card, with the content (icon + title,
// description) laid over its bottom edge. The content block itself carries
// the black fade — at least MOBILE_CARD_FADE_HEIGHT tall, text pinned to its
// bottom — so no separate fade layer is needed. The Figma icon slot is a
// plain #4A4A4A square; projects with a mark show it there instead.
const MOBILE_CARD_FADE_HEIGHT = 200;
// Figma (Content, 5894:3571): 16px sides, 24px bottom, nothing on top —
// the fade's own min height supplies the space above the text.
const MOBILE_CARD_PADDING = "0 16px 24px";
const MOBILE_CARD_ICON_SIZE = 32;
const MOBILE_CARD_ICON_RADIUS = 8;
const MOBILE_CARD_TITLE_GAP = 16;
// Looser than Figma's 1.7 for easier reading at phone size.
const MOBILE_CARD_BODY_LINE_HEIGHT = 1.8;

function MobileCasestudyCard({ video, cover, title, description, showFigmaLogo, brandIcon, onSelect }: { video?: string; cover?: string; title: string; description?: string; showFigmaLogo?: boolean; brandIcon?: BrandIcon; onSelect?: () => void }) {
  const mediaStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" };
  return (
    <div
      onClick={onSelect}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: MOBILE_CARD_ASPECT_RATIO,
        backgroundColor: "#35353b",
        borderRadius: 12,
        overflow: "hidden",
        cursor: onSelect ? "pointer" : "default",
        fontFamily: "'SF Pro Display', sans-serif",
      }}
    >
      {video ? (
        <video src={video} autoPlay loop muted playsInline style={mediaStyle} />
      ) : (
        cover && <img src={cover} alt={title} style={mediaStyle} />
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          minHeight: MOBILE_CARD_FADE_HEIGHT,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 16,
          padding: MOBILE_CARD_PADDING,
          background: "linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.8))",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: MOBILE_CARD_TITLE_GAP }}>
          {showFigmaLogo ? (
            <CardIconTile size={MOBILE_CARD_ICON_SIZE} radius={MOBILE_CARD_ICON_RADIUS} brandIcon={brandIcon} />
          ) : (
            <div style={{ width: MOBILE_CARD_ICON_SIZE, height: MOBILE_CARD_ICON_SIZE, borderRadius: MOBILE_CARD_ICON_RADIUS, background: "#4A4A4A", flexShrink: 0 }} />
          )}
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1, color: "var(--color-text-primary)", whiteSpace: "nowrap" }}>{title}</p>
        </div>
        {description && (
          <p style={{ margin: 0, fontSize: 16, lineHeight: MOBILE_CARD_BODY_LINE_HEIGHT, color: "rgba(252,251,255,0.6)" }}>{description}</p>
        )}
      </div>
    </div>
  );
}

// Shared "title lives inside the card" header, reused by both StyledCard's
// hero card and every EditorialGridTile so the treatment is identical
// everywhere. `showFigmaLogo` swaps the empty reserved-slot placeholder for
// a fixed 48x48 tile with the brand mark.
function CardTitleBlock({ title, description, readTime, hovered, showFigmaLogo = false, brandIcon }: { title: string; description?: string; readTime?: string; hovered?: boolean; showFigmaLogo?: boolean; brandIcon?: BrandIcon }) {
  const secondaryTextColor = "rgba(252, 251, 255, 0.55)"; // --color-text-primary at 55%, shared by description and read-time
  return (
    <div style={{ position: "absolute", top: 16, left: 16, right: 16, display: "flex", flexDirection: "column", gap: 6 }}>
      {/* Figma-tile cards render read-time as a separate line below (so the
          tile centers against just title+description); non-figma cards keep
          it in this row so their placeholder tile stretches to match. */}
      <div style={{ display: "flex", alignItems: showFigmaLogo ? "center" : "stretch", gap: 16 }}>
        {showFigmaLogo ? (
          <CardIconTile size={48} radius={8} brandIcon={brandIcon} />
        ) : (
          /* Reserved slot for a future per-project mark, not wired up yet. */
          <div style={{ aspectRatio: "1 / 1", borderRadius: 8, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", flexShrink: 0 }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 4, minWidth: 0, maxWidth: "min(480px, 100%)" }}>
          <p style={{ margin: 0, color: "#fff", fontSize: "var(--typography-body-default-font-size)", fontWeight: "var(--typography-body-default-font-weight)", lineHeight: 1.4 }}>{title}</p>
          {description && (
            <p style={{ margin: 0, color: secondaryTextColor, fontSize: "var(--typography-body-default-font-size)", fontWeight: 400, lineHeight: 1.4 }}>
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
      {/* marginLeft matches the tile's 48px width + 16px gap above, so this
          still lands flush under title/description's left edge. */}
      {showFigmaLogo && readTime && (
        <motion.p
          animate={hovered ? "visible" : "hidden"}
          initial="hidden"
          variants={{ visible: { transition: { staggerChildren: 0.03 } }, hidden: {} }}
          style={{ margin: 0, marginLeft: 64, color: secondaryTextColor, fontSize: 12, fontWeight: 400, lineHeight: 1.4, whiteSpace: "nowrap" }}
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

// Only ever used for CARD_DATA[0] (Gentle Monster), as row 1's standalone
// full-width hero card. On mobile it renders as a MobileCasestudyCard like
// every other case-study card.
function StyledCard({ initialHovered = false, onInitialLeave, data, isMobile = false, showFigmaLogo, brandIcon }: { initialHovered?: boolean; onInitialLeave?: () => void; data: CardData; isMobile?: boolean; showFigmaLogo?: boolean; brandIcon?: BrandIcon }) {
  const [hovered, setHovered] = useState(initialHovered);
  const initialHoverActive = useRef(initialHovered);
  const navigate = useNavigate();
  if (isMobile) {
    return (
      <MobileCasestudyCard
        video={data.video}
        cover={data.cover}
        title={data.title}
        description={data.description}
        showFigmaLogo={showFigmaLogo}
        brandIcon={brandIcon}
        onSelect={() => navigate(data.path)}
      />
    );
  }
  const height = HERO_ROW_HEIGHT;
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
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      )}
      <CardTitleBlock title={data.title} description={data.description} readTime={data.readTime} hovered={hovered} showFigmaLogo={showFigmaLogo} brandIcon={brandIcon} />
    </div>
  );
}

const GRID_GUTTER = 16;

// Row 1 (Gentle Monster) matches row 2/3's own height: derives that height
// from the full-width row's own content width (viewport minus side padding
// and gutters) rather than hardcoding a value that could drift out of sync.
const HERO_ROW_HEIGHT = `calc((100vw - ${24 * 2 + GRID_GUTTER * 2}px) * 4 / 9)`;

// Every 1/3-width cell in rows 2/3 is a 300x400 (3:4) box. The 2/3-width
// cell (Capitol) gets no aspect-ratio of its own — left to CSS Grid's
// default `align-items: stretch` to match the 1/3 cells' height exactly at
// any viewport width, rather than baking in GRID_GUTTER's exact px value.
const GRID_CELL_ASPECT_RATIO = "3 / 4";

// Mobile's single column gives every case-study card's media (hero included)
// this one shared box, cover-cropped into it, so they all match in width and
// height. Change this to resize every mobile card's image at once.
const MOBILE_CARD_ASPECT_RATIO = "3 / 4";

// A bare image/video block (no card padding/hover-expand frame, unlike
// StyledCard) reused for every cell in the rows-2/3 grid. `video`/`cover`/
// `onSelect` are optional so this also renders Row 3's blank placeholder
// cells.
function EditorialGridTile({ video, cover, title, description, readTime, aspectRatio, isMobile, onSelect, showFigmaLogo, brandIcon }: { video?: string; cover?: string; title: string; description?: string; readTime?: string; aspectRatio?: string; isMobile?: boolean; onSelect?: () => void; showFigmaLogo?: boolean; brandIcon?: BrandIcon }) {
  const [hovered, setHovered] = useState(false);
  if (isMobile) {
    return (
      <MobileCasestudyCard
        video={video}
        cover={cover}
        title={title}
        description={description}
        showFigmaLogo={showFigmaLogo}
        brandIcon={brandIcon}
        onSelect={onSelect}
      />
    );
  }
  const mediaStyle = { position: "absolute" as const, inset: 0, width: "100%", height: "100%", objectFit: "cover" as const, display: "block" };
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
      style={{
        position: "relative",
        width: "100%",
        // Capitol (no aspectRatio) relies on the grid stretching its
        // wrapper to the row's height, but this div's content is entirely
        // absolutely-positioned — without height:100% it has no intrinsic
        // size and collapses even inside a correctly-stretched wrapper.
        height: !aspectRatio ? "100%" : undefined,
        aspectRatio,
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

// Hardcoded rather than var(...) since framer-motion can't interpolate raw
// custom-property references. Site is dark-only right now; keep in sync
// with tokens.css's dark values if that ever changes.
const BAR_COLOR_LOADING = "#FAF9FF"; // --color-text-primary, dark
const BAR_COLOR_FADE = "rgba(46,45,50,0.9)"; // --color-surface-layer1, dark

// A flat (zero-thickness) plane rotated to near-90° under CSS perspective
// foreshortens unevenly into a tapered trapezoid, not a clean rectangle.
// Giving the card a real box thickness sidesteps that — the loading "bar"
// is a separate face, pre-rotated 90° in local space, viewed dead-on when
// closed instead of at a raking angle.
const CARD_EDGE_THICKNESS = 4;

// How long the card's loading bar holds its flat-growth phase before it
// starts flipping open (see RevealCard's rotateX delay below).
const BAR_FLAT_DURATION = 0.4;
// The reveal (rotateX unfold) duration — name plate/subtext/LinkedIn fade in
// over this same span, landing together with the reveal's own end.
const CARD_REVEAL_DURATION = 1.2;
// Mirrors MainNavigation.tsx's own BALL_EXPAND_DURATION — kept in sync by
// hand. Times Masthead's Introduction start off the nav morph, not the card.
const NAV_BALL_EXPAND_DURATION = 0.5;
const CARD_REVEAL_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
// How far before the intro card's unfold ends the mobile nav pill starts
// its own fade/rise (see MobileMainNav's PILL_REVEAL_*).
const MOBILE_NAV_REVEAL_LEAD = 0.2;

// Each card is a thin 3D box with two faces sharing one rotateX timeline: an
// edge face (the bar) and the real card content as the front face. Only one
// is ever visible, as a function of the same shared rotation — the bar isn't
// handing off to the card, it's the same box seen from a different side.
function RevealCard({ start, revealed, children }: { start: boolean; revealed: boolean; children: ReactNode }) {
  return (
    <div style={{ perspective: "1200px", perspectiveOrigin: "0% 0%" }}>
      {/* scaleX and rotateX are each ONE continuous tween, not a phase
          machine re-triggering partway through — a restart there read as
          "loading bar, [snap], card" instead of one motion. rotateX's
          `delay` holds it flat for the bar's growth before easing open. */}
      <motion.div
        initial={{ scaleX: 0, rotateX: -89.5 }}
        animate={{ scaleX: start ? 1 : 0, rotateX: start ? 0 : -89.5 }}
        transition={{
          scaleX: { duration: BAR_FLAT_DURATION + CARD_REVEAL_DURATION, ease: [0.4, 0, 0.2, 1] },
          rotateX: { duration: CARD_REVEAL_DURATION, delay: start ? BAR_FLAT_DURATION : 0, ease: CARD_REVEAL_EASE },
        }}
        style={{ position: "relative", transformStyle: "preserve-3d", transformOrigin: "top left" }}
      >
        {/* Front face. Hidden via opacity rather than backface-visibility:
            at rotateX -89.5 it hasn't crossed the 90° cull cutoff, so left
            alone it would render as the same tapered sliver the edge face
            exists to avoid, doubled up underneath it. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: 1.2, delay: revealed ? 0.4 : 0, ease: [0.33, 0, 0, 1] }}
          style={{ transform: `translateZ(${CARD_EDGE_THICKNESS / 2}px)`, backfaceVisibility: "hidden" }}
        >
          {children}
        </motion.div>

        {/* Edge face — pre-rotated 90° in local space so the group's own
            rotation cancels it out while closed. Fades white -> gray timed
            to land exactly as BAR_FLAT_DURATION ends, not mid-rotation. */}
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
  // True once the unfold (rotateX) actually begins, BAR_FLAT_DURATION after
  // `start`. Driven by a timer rather than onAnimationComplete since the
  // scaleX/rotateX track (RevealCard) is one uninterrupted tween with no JS
  // callback at that internal crossover.
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!start) return;
    const t = setTimeout(() => setRevealed(true), BAR_FLAT_DURATION * 1000);
    return () => clearTimeout(t);
  }, [start]);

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

// Masthead lands MASTHEAD_TOP below the viewport's top edge — equal to
// NAV_TOP_REST so its text's top line lands flush with the nav pill's own
// top edge, rather than matching its baseline.
const MASTHEAD_TOP = NAV_TOP_REST;

// Every section's 2nd row starts exactly MASTHEAD_ROW below that section's
// own top — each row 1 sits in its own fixed-height slot (row1Style, below)
// instead of a gap computed from content. Sized to the tallest thing any
// section puts in that slot — Introduction's name line — via the
// type scale itself, rather than a flat px guess that could fall short.
const MASTHEAD_ROW = "calc(var(--typography-body-default-font-size) * var(--typography-body-default-line-height) * 2)";
// Pre-measurement estimate of the masthead's own content height, used only
// as the intro card's marginTop for the very first paint, before Masthead's
// ResizeObserver (onContentHeight) reports the real, viewport-dependent
// height.
const MASTHEAD_CONTENT_HEIGHT = 140;
const MASTHEAD_BOTTOM_PAD = 24;
// Masthead grid's side padding — same as the card grid below.
const GRID_SIDE_PAD = 24;
// Space between Experience and the Next year block when it stacks below.
const NEXTYEAR_STACKED_GAP = 24;

// Multi-line labels use per-line <p>s (each given an explicit line-height,
// margins zeroed) rather than a single <p> with <br />.
const lineStyle: CSSProperties = { margin: 0, lineHeight: "var(--typography-body-default-line-height)" };
const row1Style: CSSProperties = { height: MASTHEAD_ROW };

// Experience rows sit 28px apart (Figma: 16px leading-none lines, 12px gap).
// Lines keep the body line-height (24px) instead of leading-none so
// SplitText's overflow-hidden line masks don't clip descenders — the 4px gap
// makes up the rest of the 28px pitch.
const EXPERIENCE_ROW_GAP = 4;
// Two rows tall (56px) — "Earlier" and the Introduction's lines start level
// with the first earlier-years row.
const EXPERIENCE_ROW1_SLOT = `calc(${MASTHEAD_ROW} + ${EXPERIENCE_ROW_GAP * 2}px)`;
const experienceListStyle: CSSProperties = { display: "flex", flexDirection: "column", gap: EXPERIENCE_ROW_GAP };
// Figma: rows start 78px in; their right-aligned years end 365px in.
const EXPERIENCE_LABEL_COLUMN_WIDTH = 78;
const EXPERIENCE_ROW_WIDTH = 287;
// Years sit inside their own row (baseline-aligned) so they can't drift off
// it, but reveal on the Earlier toggle rather than with the row's text — the
// class lets the row reveals skip them and ExperienceReveal pick them up.
const EXPERIENCE_YEAR_CLASS = "experience-year";
const experienceRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  width: EXPERIENCE_ROW_WIDTH,
};
const yearStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-label-default-font-size)",
  lineHeight: 1,
  color: "var(--color-text-tertiary)",
};

// "Role / Company — year": role primary, slash light, company secondary,
// 4px apart; year tertiary, right-aligned.
function ExperienceLine({ role, company, year }: { role: string; company: string; year: string }) {
  return (
    <div style={experienceRowStyle}>
      <p style={lineStyle}>
        <span style={{ color: "var(--color-text-primary)" }}>{role}</span>
        <span style={{ color: "var(--color-text-light)", margin: "0 4px" }}>/</span>
        <span style={{ color: "var(--color-text-secondary)" }}>{company}</span>
      </p>
      <p className={EXPERIENCE_YEAR_CLASS} style={yearStyle}>
        {year}
      </p>
    </div>
  );
}

const LETTER_DURATION = 0.3;
const LETTER_STAGGER = 0.015;
const LINE_STAGGER = 0.06;
const LETTER_START_ROTATION = 10;
const LETTER_EASE = "power4.out";

// Introduction starts INTRO_START_DELAY after the nav morph begins (its
// duration minus 100ms, so Introduction begins while the morph is still
// finishing). Experience trails Introduction by a fixed EXPERIENCE_TRAIL_MS.
// The shortcut buttons + Next year, by contrast, are keyed off Experience's
// own *actual* GSAP timeline duration at runtime (handleExperienceDuration)
// — NEXTYEAR_LEAD_MS before it ends — since a fixed offset would drift with
// how Experience's content happens to size at the current viewport width.
const INTRO_START_DELAY = NAV_BALL_EXPAND_DURATION - 0.1;
const EXPERIENCE_TRAIL_MS = 50;
const NEXTYEAR_LEAD_MS = 425;

// Splits every <p> inside containerRef into lines then characters (GSAP
// SplitText, whose line detection is wrap-aware — plain per-<p> splitting
// isn't, and several of these lines wrap depending on viewport width), and
// reveals them staggered (LETTER_STAGGER within a line, LINE_STAGGER
// layered across lines).
//
// Every caller must be wrapped in memo and isolated from any state besides
// `show` (see IntroductionReveal/ExperienceTitleText/ExperienceListText) —
// SplitText mutates the DOM directly, and an unrelated re-render would have
// React reconciliation reset it back to plain text, undoing the split.
// onTimelineReady, if given, fires once with the built timeline's total
// duration — used to schedule the shortcut buttons + Next year relative to
// Experience's *actual* reveal length, not a fixed guess. Its identity must
// stay stable (useCallback by the caller) since it's not in the effect's
// deps.
// Module-level so every caller shares one fetch, and callers can kick it off
// before they actually need it (see Masthead) so the dynamic import's own
// fetch-and-parse time overlaps the reveal's start delay instead of adding
// to it.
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
    const paragraphs = containerRef.current.querySelectorAll(`p:not(.${EXPERIENCE_YEAR_CLASS})`);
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
        // SplitText's line-wrap detection is measured on the original text;
        // the char spans that replace it can sum to a fractionally different
        // width and re-wrap a second time inside their own (unconstrained)
        // mask, overlapping the next line. Forcing nowrap closes that gap.
        (split as unknown as { masks: HTMLElement[] }).masks.forEach(mask => {
          mask.style.whiteSpace = "nowrap";
        });
        // Container starts at opacity:0 (each caller's root style) so the
        // plain, not-yet-split text never flashes visible before SplitText's
        // hidden-by-default char spans are ready — flip it back on here, the
        // same tick the split/timeline are actually ready.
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
    <div ref={containerRef} style={{ transform: "translateX(3px)", opacity: 0 }}>
      {/* Slot and line gap match Experience's rows so these three lines sit
          level with the previous-year list beside them. */}
      <div style={{ height: EXPERIENCE_ROW1_SLOT }}>
        <p style={{ margin: 0, fontSize: 24, lineHeight: 1.25 }}>Abby Hart</p>
      </div>
      <div style={experienceListStyle}>
        <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>Product Designer</p>
        <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>
        Prototypes, research, new technology
        </p>
        <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>Design is empathy.</p>
      </div>
    </div>
  );
});

// Isolated from PrevYearToggle beside it so that toggle's hover/click state
// never re-renders this and resets its split.
const ExperienceTitleText = memo(function ExperienceTitleText({ show }: { show: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);

  return (
    <div ref={containerRef} style={{ height: EXPERIENCE_ROW1_SLOT, opacity: 0 }}>
      <p style={{ ...lineStyle, color: "var(--color-text-secondary)" }}>This Year</p>
    </div>
  );
});

// onRevealDuration reports this column's own reveal duration (the longer of
// Experience's two SplitText targets) up to Masthead, which schedules the
// shortcut buttons + Next year off it — see NEXTYEAR_LEAD_MS.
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
    <div ref={containerRef} style={{ ...experienceListStyle, opacity: 0 }}>
      <ExperienceLine role="Communities" company="Figma Campus" year="2026" />
      <ExperienceLine role="Games" company="Magic Studios" year="2026" />
    </div>
  );
});

// Its own component, separate from ExperienceTitleText/ExperienceListText,
// since it owns real interactive state and needs to re-render freely on
// hover/click without disturbing its SplitText'd siblings. The "Prev." hover
// color is a real CSS :hover rule rather than React state for the same
// reason — a JS-driven hover state here would reintroduce that same
// re-render-resets-the-split problem one level down.
function PrevYearToggle({ active, onToggle, show }: { active: boolean; onToggle: () => void; show: boolean }) {
  return (
    <>
      {/* The row owns the toggle's highlight: it stays unhighlighted (even
          while active) until the row — toggle or label — is hovered, then
          both light up together. Doubled class outranks the module's
          [data-active] rules. */}
      <style>{`
        .prev-toggle-row .prev-toggle-btn.prev-toggle-btn { background: transparent; }
        .prev-toggle-row .prev-toggle-btn.prev-toggle-btn svg { color: var(--color-text-secondary); }
        .prev-toggle-row:hover .prev-toggle-btn.prev-toggle-btn { background: var(--color-button-default-fill); }
        .prev-toggle-row:hover .prev-toggle-btn.prev-toggle-btn svg { color: var(--color-text-primary); }
        .prev-toggle-label { color: var(--color-text-secondary); }
        .prev-toggle-row:hover .prev-toggle-label { color: var(--color-text-primary); }
      `}</style>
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
        {/* No onClick here — the row above already handles it via bubbling. */}
        <ToggleIconButton
          className="prev-toggle-btn"
          active={active}
          aria-pressed={active}
          aria-label="Show earlier experience"
        />
        <span
          className="prev-toggle-label"
          style={{
            transition: "color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)",
          }}
        >
          Earlier
        </span>
      </div>
    </>
  );
}

// Same per-line, per-character reveal as ExperienceListText, but built as a
// paused timeline kept across toggles (rather than useLineRevealAnimation's
// one-shot `tl.from`) so flipping `shown` off can .reverse() it instead of
// snapping to hidden. Opens at PREV_YEARS_OPEN_SPEED, then resets to normal
// speed before reversing so the close matches every other line reveal's
// pace.
const PREV_YEARS_OPEN_SPEED = 1.4;

// With closeDuration set, closing reverses the reveal at whatever speed
// makes it take exactly that many seconds (rather than the default normal
// speed), so callers can time other motion against it.
function useToggleLineReveal(
  containerRef: React.RefObject<HTMLElement | null>,
  shown: boolean,
  selector = "p",
  closeDuration?: number
) {
  const timelineRef = useRef<ReturnType<typeof import("gsap").default.timeline> | null>(null);

  useEffect(() => {
    let cancelled = false;
    preloadGsapModules().then(([{ default: gsap }, { SplitText }]) => {
      if (cancelled || !containerRef.current) return;
      if (!timelineRef.current) {
        gsap.registerPlugin(SplitText);
        const split = SplitText.create(containerRef.current.querySelectorAll(selector), {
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
      const tl = timelineRef.current;
      if (shown) {
        tl.timeScale(PREV_YEARS_OPEN_SPEED).play();
      } else if (closeDuration !== undefined) {
        tl.timeScale(tl.duration() / closeDuration).reverse();
      } else {
        tl.timeScale(1).reverse();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [shown]);
}

function PrevYearsList({ shown }: { shown: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useToggleLineReveal(containerRef, shown, `p:not(.${EXPERIENCE_YEAR_CLASS})`);

  return (
    <div ref={containerRef} style={{ ...experienceListStyle, marginTop: EXPERIENCE_ROW_GAP }}>
      <ExperienceLine role="Visuals" company="RIT COS" year="2023 - 2026" />
      <ExperienceLine role="Product & Systems" company="Capitol" year="2024" />
      <ExperienceLine role="Brands" company="KaleidoscopeME" year="2022" />
    </div>
  );
}

// Deliberately NOT memoized like its children: its own re-renders (from
// prevYearShown) are cheap since none of its own JSX is SplitText'd — only
// ExperienceTitleText/ExperienceListText are, and being memoized on `show`
// alone, they skip re-rendering when this re-renders for an unrelated
// reason.
function ExperienceReveal({
  show,
  onRevealDuration,
}: {
  show: boolean;
  onRevealDuration?: (durationSec: number) => void;
}) {
  const [prevYearShown, setPrevYearShown] = useState(false);
  // Every row's year, this year's included — hidden until Earlier is on.
  const rootRef = useRef<HTMLDivElement>(null);
  useToggleLineReveal(rootRef, prevYearShown, `.${EXPERIENCE_YEAR_CLASS}`);

  return (
    <div ref={rootRef} style={{ display: "flex", transform: "translateX(-3px)" }}>
      <div style={{ width: EXPERIENCE_LABEL_COLUMN_WIDTH, flexShrink: 0, whiteSpace: "nowrap" }}>
        <ExperienceTitleText show={show} />
        <PrevYearToggle active={prevYearShown} onToggle={() => setPrevYearShown(v => !v)} show={show} />
      </div>
      <div style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
        <ExperienceListText show={show} onRevealDuration={onRevealDuration} />
        <PrevYearsList shown={prevYearShown} />
      </div>
    </div>
  );
}

// Not text, so it can't be SplitText'd — built to move the same way a
// single reveal line does: one GSAP tween with the same yPercent/rotation/
// opacity/duration/ease as a letter's own tween, in the same overflow-hidden
// mask.
const ShortcutButtonsReveal = memo(function ShortcutButtonsReveal({ show, alignStart }: { show: boolean; alignStart: boolean }) {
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
        style={{ display: "flex", justifyContent: alignStart ? "flex-start" : "flex-end", alignItems: "flex-start", gap: 8, opacity: 0 }}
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
          // icons.json declares this path against a 24x24 viewBox, but the
          // glyph only fills a centered 18x18 area — at 24x24 it reads
          // noticeably smaller than the LinkedIn glyph beside it.
          icon={<SocialIcon icon={icons.social.instagram} viewBox="0 0 18 18" />}
        />
      </div>
    </div>
  );
});

// SplitText treats each <p> as its own line regardless of layout, so
// "Next year" and "Seeking..." (a flex row, not stacked) still reveal with
// their own LINE_STAGGER offset.
const NextYearText = memo(function NextYearText({ show, alignStart }: { show: boolean; alignStart: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);

  return (
    <div
      ref={containerRef}
      style={{ display: "flex", justifyContent: alignStart ? "flex-start" : "flex-end", gap: 8, whiteSpace: "nowrap", opacity: 0 }}
    >
      <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>Next year</p>
      <p style={{ margin: 0 }}>Seeking 2027 ft / pt roles</p>
    </div>
  );
});

// A 6-column grid at the same gap as the 3-column card grid below
// (GRID_GUTTER) — every adjacent pair of these 6 columns sums to exactly one
// of that grid's column widths, so it still lines up despite being twice as
// fine-grained. Column 1 is the nav's own space; 2/5 are empty breathing
// room. Fixed to the top of the viewport, like the nav beside it.
function Masthead({ show, cardVisible, onContentHeight }: { show: boolean; cardVisible: boolean; onContentHeight: (height: number) => void }) {
  useKeySequence("c", "v", () => window.open("https://linkedin.com/in/abbyxhart", "_blank", "noopener,noreferrer"));
  useKeySequence("a", "x", () => window.open("https://instagram.com/abbyxhart", "_blank", "noopener,noreferrer"));

  // Reports this layer's real content height up to Home (ResizeObserver's
  // default contentRect excludes the div's own padding), which mirrors it
  // as the intro card's bottom margin so it matches MASTHEAD_TOP exactly
  // instead of a hardcoded guess. Re-fires on any resize that reflows text.
  // Takes the taller of the two layers, since the Next year block (overlay
  // layer) can sit below Experience when stacked (see nextYearStacked).
  const contentLayerRef = useRef<HTMLDivElement>(null);
  const overlayLayerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layers = [contentLayerRef.current, overlayLayerRef.current].filter((el): el is HTMLDivElement => !!el);
    if (!layers.length) return;
    const observer = new ResizeObserver(() => {
      const height = Math.max(...layers.map(el => el.getBoundingClientRect().height - MASTHEAD_TOP - MASTHEAD_BOTTOM_PAD));
      if (height > 0) onContentHeight(height);
    });
    layers.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [onContentHeight]);

  // Experience's fixed-width rows overflow its grid column at narrower
  // widths; once they'd run into the right-aligned Next year block, that
  // block moves under Experience instead. Both sides are measured at their
  // natural (max-content) widths, which don't change with the stacking, so
  // this can't flip back and forth.
  const experienceRef = useRef<HTMLDivElement>(null);
  const nextYearRef = useRef<HTMLDivElement>(null);
  const [nextYearStacked, setNextYearStacked] = useState(false);
  const [experienceHeight, setExperienceHeight] = useState(0);
  useEffect(() => {
    const measure = () => {
      const experience = experienceRef.current;
      const nextYear = nextYearRef.current;
      const layer = contentLayerRef.current;
      if (!experience || !nextYear || !layer) return;
      const experienceRight = experience.getBoundingClientRect().left + experience.scrollWidth;
      const nextYearLeft = layer.getBoundingClientRect().right - GRID_SIDE_PAD - nextYear.offsetWidth;
      setNextYearStacked(experienceRight + GRID_GUTTER > nextYearLeft);
      setExperienceHeight(experience.offsetHeight);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Starts fetching GSAP/SplitText the moment the masthead mounts, well
  // before `show`/INTRO_START_DELAY fire, so the reveal effects below almost
  // always find the modules already loaded.
  useEffect(() => {
    preloadGsapModules();
  }, []);

  const [introShow, setIntroShow] = useState(false);
  const [experienceShow, setExperienceShow] = useState(false);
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

  // Stable identity (empty deps) — ExperienceListText is memoized on `show`
  // alone, so a fresh function reference here every render would break that
  // memoization and reset its split (see useLineRevealAnimation).
  const handleExperienceDuration = useCallback((durationSec: number) => {
    const delayMs = Math.max(0, durationSec * 1000 - NEXTYEAR_LEAD_MS);
    nextYearTimeoutRef.current = setTimeout(() => setNextYearShow(true), delayMs);
  }, []);

  // Shared by both layers below so their 6 columns land on identical
  // positions.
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
    paddingLeft: GRID_SIDE_PAD,
    paddingRight: GRID_SIDE_PAD,
    paddingTop: MASTHEAD_TOP,
    paddingBottom: MASTHEAD_BOTTOM_PAD,
    fontFamily: "'SF Pro Display', sans-serif",
    fontSize: "var(--typography-body-default-font-size)",
    lineHeight: "var(--typography-body-default-line-height)",
    color: "var(--color-text-primary)",
  };

  return (
    <>
  
      <motion.div
        ref={contentLayerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: show && cardVisible ? 1 : 0 }}
        transition={{ duration: 0.4, ease: CARD_REVEAL_EASE }}
        className="hidden md:grid w-full"
        style={{ ...gridStyle, zIndex: 0 }}
      >
        <div />
        <div />

        {/* Nudged 3px right/left (Introduction/Experience) — at this grid's
            exact math each should land flush with the case-study grid's
            middle columns, but rendered a couple px off; these correct it. */}
        <IntroductionReveal show={introShow} />
        <div ref={experienceRef}>
          <ExperienceReveal show={experienceShow} onRevealDuration={handleExperienceDuration} />
        </div>

        <div />
        <div />
      </motion.div>

      {/* Column 6 only (or column 4, under Experience, when stacked), above
          scrolling content (z-index 40). Ignores pointer events across its
          empty columns so it doesn't block clicks on cards scrolling
          underneath — only the Next year block re-enables them. */}
      <div
        ref={overlayLayerRef}
        className="hidden md:grid w-full"
        style={{ ...gridStyle, zIndex: 40, pointerEvents: "none" }}
      >
        <div
          style={
            nextYearStacked
              ? {
                  gridColumn: 4,
                  justifySelf: "start",
                  marginTop: experienceHeight + NEXTYEAR_STACKED_GAP,
                  transform: "translateX(-3px)",
                  pointerEvents: "auto",
                }
              : { gridColumn: 6, justifySelf: "end", pointerEvents: "auto" }
          }
        >
          <div ref={nextYearRef} style={{ width: "max-content" }}>
            <div style={row1Style}>
              <ShortcutButtonsReveal show={nextYearShow} alignStart={nextYearStacked} />
            </div>
            <NextYearText show={nextYearShow} alignStart={nextYearStacked} />
          </div>
        </div>
      </div>
    </>
  );
}

// Mobile masthead (Figma: Home Scroll, 5894:3346 collapsed / 5894:3443
// expanded). Text reveals with the same GSAP per-character cascade as the
// desktop masthead, starting as the case-study loading bar appears. Earlier
// rows open in place with a height tween so the cards below slide down to
// make room; every row's year stays hidden until then.
const MOBILE_MASTHEAD_TOP = 48;
const MOBILE_MASTHEAD_BOTTOM = 40;
// Lines keep a 24px line-height (not Figma's leading-none) so SplitText's
// overflow-hidden line masks don't clip descenders — same trade as the
// desktop Experience rows. Gaps below are Figma's minus that extra leading,
// so the visual pitch still matches: 16px text + 16px gap = 24px + 8px.
const MOBILE_LINE_HEIGHT = "24px";
const MOBILE_EXPERIENCE_ROW_GAP = 8;
const MOBILE_EXPERIENCE_GAP = 16; // Figma 24
const MOBILE_INTRO_GAP = 50; // Figma 54
const MOBILE_EXPAND_TRANSITION = { duration: 0.3, ease: CARD_REVEAL_EASE };
// Hide plays the earlier rows' and every year's letter reveal backwards,
// slower than it opens (PREV_YEARS_OPEN_SPEED plays it in ~0.6s), over
// MOBILE_COLLAPSE_DURATION; the list's height closes the same length but
// starts MOBILE_COLLAPSE_HEIGHT_DELAY behind it, so the letters are seen
// leaving rather than just clipped off.
const MOBILE_COLLAPSE_DURATION = 0.8;
const MOBILE_COLLAPSE_HEIGHT_DELAY = 0.15;
const MOBILE_COLLAPSE_TRANSITION = { duration: MOBILE_COLLAPSE_DURATION, delay: MOBILE_COLLAPSE_HEIGHT_DELAY, ease: CARD_REVEAL_EASE };
const MOBILE_COLLAPSE_END = MOBILE_COLLAPSE_HEIGHT_DELAY + MOBILE_COLLAPSE_DURATION;
// Experience picks up where the intro's four lines leave off, so the cascade
// keeps flowing down the page instead of both blocks starting together.
const MOBILE_EXPERIENCE_DELAY_MS = 4 * LINE_STAGGER * 1000;

const MOBILE_THIS_YEAR = [
  { role: "Communities", company: "Figma Campus", year: "2026" },
  { role: "Games", company: "Magic Studios", year: "2026" },
];
const MOBILE_EARLIER = [
  { role: "Visuals", company: "RIT COS", year: "2023 - 2026" },
  { role: "Product & Systems", company: "Capitol", year: "2024" },
  { role: "Brands", company: "KaleidoscopeME", year: "2022" },
];

const mobileLabelStyle: CSSProperties = { margin: 0, fontSize: 16, lineHeight: MOBILE_LINE_HEIGHT, color: "var(--color-text-tertiary)", whiteSpace: "nowrap" };
const mobileRowListStyle: CSSProperties = { display: "flex", flexDirection: "column", gap: MOBILE_EXPERIENCE_ROW_GAP };

// Year carries EXPERIENCE_YEAR_CLASS so the row reveal skips it and
// MobileMasthead's own toggle reveal picks it up instead (see
// ExperienceLine for the desktop version of the same split).
function MobileExperienceLine({ role, company, year }: { role: string; company: string; year: string }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", width: "100%", whiteSpace: "nowrap" }}>
      <p style={{ margin: 0, fontSize: 16, lineHeight: MOBILE_LINE_HEIGHT }}>
        <span style={{ color: "var(--color-text-primary)" }}>{role}</span>
        <span style={{ color: "var(--color-text-light)", margin: "0 4px" }}>/</span>
        <span style={{ color: "var(--color-text-secondary)" }}>{company}</span>
      </p>
      <p className={EXPERIENCE_YEAR_CLASS} style={{ margin: 0, fontSize: 12, lineHeight: 1, color: "var(--color-text-tertiary)" }}>
        {year}
      </p>
    </div>
  );
}

// Each SplitText'd block is memoized on `show` alone and kept apart from
// MobileMasthead's `expanded` state — see useLineRevealAnimation.
const MobileIntroText = memo(function MobileIntroText({ show }: { show: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);
  return (
    <div ref={containerRef} style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 268, opacity: 0 }}>
      <p style={{ margin: 0, fontSize: 24, fontWeight: 400, lineHeight: 1.25 }}>Abby Hart</p>
      <div style={{ fontSize: 16, lineHeight: 1.7 }}>
        <p style={{ margin: 0 }}>Designer / Creative Tech</p>
        <p style={{ margin: 0 }}>I design and build digital products</p>
        <p style={{ margin: 0 }}>Prototypes, research, motion</p>
      </div>
    </div>
  );
});

const MobileThisYearText = memo(function MobileThisYearText({ show }: { show: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useLineRevealAnimation(containerRef, show);
  return (
    <div ref={containerRef} style={{ ...mobileRowListStyle, opacity: 0 }}>
      {MOBILE_THIS_YEAR.map(line => (
        <MobileExperienceLine key={line.role} {...line} />
      ))}
    </div>
  );
});

// "This year" <-> "Experience" and "Earlier" <-> "Hide": the first appearance
// uses the shared line reveal, then each toggle flips the current word into
// the next one letter at a time, left to right — each old letter turns
// straight into the new letter in its place (no random characters). React
// only ever renders the initial word — the flip owns the <p>'s text from
// then on, so React never tries to reconcile text it (or SplitText) has
// rewritten. On collapse the flip is delayed so it lands right as the list
// finishes closing (MOBILE_COLLAPSE_END).
const MOBILE_SCRAMBLE_DURATION = 0.25;
const MOBILE_SCRAMBLE_COLLAPSE_DELAY = MOBILE_COLLAPSE_END - MOBILE_SCRAMBLE_DURATION;

const MobileScrambleLabel = memo(function MobileScrambleLabel({ text, show, delay = 0 }: { text: string; show: boolean; delay?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const initialText = useRef(text).current;
  const isFirstText = useRef(true);
  useLineRevealAnimation(containerRef, show);

  useEffect(() => {
    if (isFirstText.current) {
      isFirstText.current = false;
      return;
    }
    let cancelled = false;
    let tween: { kill: () => void } | undefined;
    preloadGsapModules().then(([{ default: gsap }]) => {
      const el = textRef.current;
      if (cancelled || !el) return;
      const from = el.textContent ?? "";
      const length = Math.max(from.length, text.length);
      const progress = { flipped: 0 };
      tween = gsap.to(progress, {
        flipped: length,
        duration: MOBILE_SCRAMBLE_DURATION,
        delay,
        ease: "none",
        onUpdate: () => {
          const n = Math.round(progress.flipped);
          el.textContent = text.slice(0, n) + from.slice(n);
        },
      });
    });
    return () => {
      cancelled = true;
      tween?.kill();
    };
  }, [text]);

  return (
    <div ref={containerRef} style={{ opacity: 0 }}>
      <p ref={textRef} style={mobileLabelStyle}>{initialText}</p>
    </div>
  );
});

// Always mounted (rather than AnimatePresence'd) so its paused timeline can
// .reverse() on Hide, same as the desktop PrevYearsList.
function MobileEarlierList({ shown }: { shown: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useToggleLineReveal(containerRef, shown, `p:not(.${EXPERIENCE_YEAR_CLASS})`, MOBILE_COLLAPSE_DURATION);
  return (
    <div ref={containerRef} style={{ ...mobileRowListStyle, paddingTop: MOBILE_EXPERIENCE_ROW_GAP }}>
      {MOBILE_EARLIER.map(line => (
        <MobileExperienceLine key={line.role} {...line} />
      ))}
    </div>
  );
}

function MobileMasthead({ show }: { show: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [experienceShow, setExperienceShow] = useState(false);
  // Every row's year, this year's included — hidden until Earlier is on.
  const experienceRef = useRef<HTMLDivElement>(null);
  useToggleLineReveal(experienceRef, expanded, `.${EXPERIENCE_YEAR_CLASS}`, MOBILE_COLLAPSE_DURATION);

  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setExperienceShow(true), MOBILE_EXPERIENCE_DELAY_MS);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <div
      style={{
        paddingTop: MOBILE_MASTHEAD_TOP,
        paddingBottom: MOBILE_MASTHEAD_BOTTOM,
        paddingLeft: GRID_SIDE_PAD,
        paddingRight: GRID_SIDE_PAD,
        display: "flex",
        flexDirection: "column",
        gap: MOBILE_INTRO_GAP,
        fontFamily: "'SF Pro Display', sans-serif",
        color: "var(--color-text-primary)",
      }}
    >
      <MobileIntroText show={show} />

      <div ref={experienceRef} style={{ display: "flex", flexDirection: "column", gap: MOBILE_EXPERIENCE_GAP }}>
        <MobileScrambleLabel text={expanded ? "Experience" : "This year"} show={experienceShow} delay={expanded ? 0 : MOBILE_SCRAMBLE_COLLAPSE_DELAY} />

        <div>
          <MobileThisYearText show={experienceShow} />
          <motion.div
            initial={false}
            animate={{ height: expanded ? "auto" : 0 }}
            transition={expanded ? MOBILE_EXPAND_TRANSITION : MOBILE_COLLAPSE_TRANSITION}
            style={{ overflow: "hidden" }}
          >
            <MobileEarlierList shown={expanded} />
          </motion.div>
        </div>

        {/* Figma's toggle glyph points down while collapsed and up once
            expanded, tinted tertiary to match its label — the wrapper does the
            rotation since ToggleIconButton's own Active state only turns a
            quarter and adds a fill. */}
        <style>{`
          .mobile-exp-toggle .mobile-exp-toggle-btn.mobile-exp-toggle-btn { background: transparent; }
          .mobile-exp-toggle .mobile-exp-toggle-btn.mobile-exp-toggle-btn svg { color: var(--color-text-tertiary); }
        `}</style>
        <div
          className="mobile-exp-toggle"
          onClick={() => setExpanded(v => !v)}
          style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer", alignSelf: "flex-start" }}
        >
          <motion.span
            initial={false}
            animate={{ rotate: expanded ? -90 : 90, opacity: experienceShow ? 1 : 0 }}
            transition={{ rotate: MOBILE_EXPAND_TRANSITION, opacity: { duration: LETTER_DURATION, delay: experienceShow ? 3 * LINE_STAGGER : 0 } }}
            style={{ display: "flex" }}
          >
            {/* No onClick — the row above handles it via bubbling. */}
            <ToggleIconButton
              className="mobile-exp-toggle-btn"
              aria-expanded={expanded}
              aria-label={expanded ? "Hide earlier experience" : "Show earlier experience"}
            />
          </motion.span>
          <MobileScrambleLabel text={expanded ? "Hide" : "Earlier"} show={experienceShow} delay={expanded ? 0 : MOBILE_SCRAMBLE_COLLAPSE_DELAY} />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const isMobile = useIsMobile();
  const [introStart, setIntroStart] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  // Casestudies pill waits for the intro card's unfold to finish —
  // introReady fires as it begins, CARD_REVEAL_DURATION before it lands.
  const [introCardSettled, setIntroCardSettled] = useState(false);
  // 1-based index of the case-study card in view, for MobileCasestudyNav's
  // "N of M" counter.
  const [activeCasestudy, setActiveCasestudy] = useState(1);
  const navigate = useNavigate();
  const introCardWrapperRef = useRef<HTMLDivElement>(null);
  const [introCardVisible, setIntroCardVisible] = useState(true);
  // Masthead's own real content height (see its onContentHeight); starts at
  // MASTHEAD_CONTENT_HEIGHT's estimate so the very first paint (before the
  // ResizeObserver has measured anything) has a sensible clearance rather
  // than collapsing to 0.
  const [mastheadContentHeight, setMastheadContentHeight] = useState(MASTHEAD_CONTENT_HEIGHT);

  // Everything downstream (nav morph, masthead Introduction -> Experience
  // cascade) is timed off this one moment.
  useEffect(() => {
    const t = setTimeout(() => setIntroStart(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Drives Masthead's cardVisible text fade: false once the card's top edge
  // hits the viewport top; back true only once at least half the card is
  // back in view — an asymmetric threshold so it doesn't flicker at one
  // boundary.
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

  useEffect(() => {
    if (!introReady) return;
    const t = setTimeout(() => setIntroCardSettled(true), CARD_REVEAL_DURATION * 1000);
    // MobileMainNav's pill + social buttons start rising in just before the
    // unfold lands and finish shortly after it.
    const navTimer = setTimeout(
      () => document.dispatchEvent(new CustomEvent("home:mobile-nav:reveal")),
      (CARD_REVEAL_DURATION - MOBILE_NAV_REVEAL_LEAD) * 1000
    );
    return () => {
      clearTimeout(t);
      clearTimeout(navTimer);
    };
  }, [introReady]);

  // A card counts as "in view" once its top edge passes the middle of the
  // screen; the last such card (in page order) is the current one.
  useEffect(() => {
    if (!isMobile) return;
    const handleScroll = () => {
      const cards = document.querySelectorAll<HTMLElement>("[data-casestudy-card]");
      const threshold = window.innerHeight / 2;
      let active = 1;
      cards.forEach((card, i) => {
        if (card.getBoundingClientRect().top <= threshold) active = i + 1;
      });
      setActiveCasestudy(active);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  // Nav's ball-into-pill morph fires the instant the loading bar starts,
  // rather than waiting on the card's own reveal.
  useEffect(() => {
    if (!introStart) return;
    document.dispatchEvent(new CustomEvent("home:nav:expand"));
  }, [introStart]);

  return (
    <div className="relative min-h-screen">

      <MobileCasestudyNav show={introCardSettled} current={activeCasestudy} total={CARD_DATA.length} />

      <div style={{ position: "relative", zIndex: 1 }}>

      <Masthead show={introStart} cardVisible={introCardVisible} onContentHeight={setMastheadContentHeight} />

      {/* Masthead above is desktop-only (leans on the 3-column grid and the
          nav's fixed position); mobile gets its own stacked version. */}
      {isMobile && <MobileMasthead show={introStart} />}

      <div
        ref={introCardWrapperRef}
        style={{
          paddingLeft: 24,
          paddingRight: 24,
          // MASTHEAD_TOP twice: once for the masthead's own top clearance,
          // once mirrored below its real (measured) content, so the card's
          // top margin matches the masthead text's exactly.
          marginTop: isMobile ? 0 : MASTHEAD_TOP * 2 + mastheadContentHeight,
        }}
      >
        <div data-casestudy-card style={{ position: "relative", width: "100%" }}>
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
          <div data-casestudy-card style={{ gridColumn: !isMobile ? "span 2" : undefined }}>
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
          <div data-casestudy-card>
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
          <div data-casestudy-card>
            <EditorialGridTile
              video={CARD_DATA[3].video}
              cover={CARD_DATA[3].cover}
              title={CARD_DATA[3].title}
              description={CARD_DATA[3].description}
              readTime={CARD_DATA[3].readTime}
              aspectRatio={GRID_CELL_ASPECT_RATIO}
              isMobile={isMobile}
              showFigmaLogo
              // No icon for Aixels — a brandIcon with no d/letter renders
              // blank instead of falling back to the generic Figma mark.
              brandIcon={{ background: "var(--color-surface-primary)" }}
              onSelect={() => navigate(CARD_DATA[3].path)}
            />
          </div>
          <div data-casestudy-card>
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
