import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { motion, useAnimationControls } from "@/lib/motion";
import icons from "../../assets/icons/icons.json";
import SpotifyPlayer, { PillLink } from "../components/about/SpotifyPlayer";
import config from "../../assets/project/about/config.JPG";
import art1 from "../../assets/project/about/art_1.JPG";
import about3 from "../../assets/project/about/about_3.png";
import eye3 from "../../assets/project/about/eye_3.png";

// Same 6-column grid as Home's masthead (GRID_SIDE_PAD / GRID_GUTTER there),
// so the bio's columns 3–4 line up with Home's Introduction/Experience.
const GRID_SIDE_PAD = 24;
const GRID_GUTTER = 16;
// Figma (About, 5914:4549): heading sits 188px from the top.
const ABOUT_TOP = 188;
const ABOUT_BOTTOM = 188;
// One gap for everything in the bio — heading to first paragraph and
// paragraph to paragraph.
const BIO_GAP = 16;

const gridStyle: CSSProperties = {
  gridTemplateColumns: "repeat(6, 1fr)",
  gap: GRID_GUTTER,
  alignItems: "start",
  paddingLeft: GRID_SIDE_PAD,
  paddingRight: GRID_SIDE_PAD,
  paddingTop: ABOUT_TOP,
  paddingBottom: 0,
};

// Photo panel (Figma: 5928:5066). Three cards on the 6-column grid —
// a square in column 2, a 3:2 across 3–4 (left edge on the bio's), and a
// square in column 5 — inside a panel with "Series" tabs that swap
// every card at once. The panel's fill and tabs stay hidden until the
// visitor first hovers the photos, then stay for the rest of the visit;
// they always take up their space, so revealing them never moves a card.
const PHOTO_ROW_TOP = "14vh";
const PANEL_PAD = 24;
// Same fill as the main navigation pill (SectionNavigation).
const PANEL_FILL = "var(--color-button-default-fill)";
const PANEL_REVEAL = "400ms cubic-bezier(0.33, 0, 0, 1)";
// The panel's grid area is columns 2–6 (5 columns + 4 gaps); its right
// margin trims it back to 24px past the right card, which ends at column
// 5's right edge — one column (plus the last gap) short of that area.
const PANEL_RIGHT_TRIM = `calc((100% - ${GRID_GUTTER * 4}px) / 5 + ${GRID_GUTTER - PANEL_PAD}px)`;
// One page column, from inside the panel's content box (4 columns + 3 gaps).
const PANEL_COL = `calc((100% - ${GRID_GUTTER * 3}px) / 4)`;

// Each card holds one layer per series, stacked; only the current series'
// layer shows, crossfading on change. Every layer stays mounted, so the
// playlist keeps playing while it's hidden.
type PhotoLayer = { content: ReactNode; caption?: string };
const SET_FADE = "opacity 1000ms cubic-bezier(0.33, 0, 0, 1)";

function PhotoCard({ style, layers, set }: { style: CSSProperties; layers: PhotoLayer[]; set: number }) {
  return (
    <figure
      style={{
        margin: 0,
        position: "relative",
        overflow: "hidden",
        borderRadius: 12,
        background: "var(--color-surface-layer1)",
        ...style,
      }}
    >
      {layers.map((layer, i) => (
        <div
          key={i}
          className="absolute inset-0"
          aria-hidden={i !== set}
          style={{ opacity: i === set ? 1 : 0, pointerEvents: i === set ? "auto" : "none", transition: SET_FADE }}
        >
          {layer.content}
          {/* Matches SpotifyPlayer's own "The BEST instrumental playlist"
              label — same inset, font, size and leading. The scrim uses the
              stronger of SpotifyPlayer's two top gradients (its darkHeader
              one), since these photos are brighter up top than album art. */}
          {layer.caption && (
            <>
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 50%)" }}
              />
              <figcaption
                className="absolute font-['Inter_Tight',sans-serif] font-normal leading-[1.35]"
                style={{ top: 9, left: 8, right: 8, margin: 0, fontSize: 14, color: "#fff" }}
              >
                {layer.caption}
              </figcaption>
            </>
          )}
        </div>
      ))}
    </figure>
  );
}

const photoImgClass = "absolute inset-0 size-full object-cover";
const photo = (src: string, alt: string) => (
  <img src={src} alt={alt} loading="lazy" draggable={false} className={photoImgClass} style={{ opacity: 0.9 }} />
);

const SERIES = ["Series 1", "Series 2"];
const VIDEO_URL = "https://youtu.be/BClnBeCDG98?si=0cI1bRgA-bWZyt6f";
const VIDEO_THUMB = "https://i.ytimg.com/vi/BClnBeCDG98/maxresdefault.jpg";

// One list per card, one layer per series (Series 1, 2).
const LEFT_LAYERS: PhotoLayer[] = [
  // SpotifyPlayer already labels itself in its top-left corner.
  { content: <SpotifyPlayer /> },
  {
    content: (
      <>
        {photo(VIDEO_THUMB, "")}
        {/* Same bottom scrim and pill link as SpotifyPlayer's own Spotify
            button, bottom-right. */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 100%)" }}
        />
        <div className="absolute" style={{ bottom: 12, right: 12 }}>
          <PillLink href={VIDEO_URL} label="Watch the video on YouTube">
            <svg width="18" height="18" viewBox={icons.social.youtube.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d={icons.social.youtube.paths[0].d} fill="white" />
            </svg>
          </PillLink>
        </div>
      </>
    ),
    caption: "A favorite YT video",
  },
];
const CENTER_LAYERS: PhotoLayer[] = [
  { content: photo(config, "Abby, Troy, and Charlotte at Config"), caption: "Me + Troy + Charlotte @ Config" },
  { content: photo(about3, "Miggi and New Media Club"), caption: "Miggi and New Media Club" },
];
const RIGHT_LAYERS: PhotoLayer[] = [
  { content: photo(art1, "Hand-painted Nike sneakers"), caption: "Had a 5 star Etsy" },
  { content: photo(eye3, "Cafe pastries"), caption: "Exploring new eats" },
];

function SeriesTabs({ series, onChange }: { series: number; onChange: (i: number) => void }) {
  return (
    <div role="tablist" className="flex" style={{ gap: 16 }}>
      {SERIES.map((label, i) => (
        <button
          key={label}
          role="tab"
          aria-selected={i === series}
          onClick={() => onChange(i)}
          className="whitespace-nowrap transition-colors duration-300 hover:text-[var(--color-text-primary)]"
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            fontFamily: "'SF Pro Display', sans-serif",
            fontSize: 16,
            lineHeight: 1.5,
            color: i === series ? "#fff" : "var(--color-text-secondary)",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function PhotoPanel({ mobile = false }: { mobile?: boolean }) {
  const [series, setSeries] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const reveal = () => setRevealed(true);

  // Desktop: the panel starts at grid column 2, pulled out by its own
  // padding so the cards land on the page's columns, and ends 24px past the
  // right card (column 5). Card widths are in page columns, worked back from
  // the panel's content width: 4 columns plus three 16px gaps.
  const cards = mobile ? (
    <div className="flex flex-col" style={{ gap: GRID_GUTTER }} onPointerEnter={reveal}>
      <PhotoCard style={{ aspectRatio: "1 / 1" }} layers={LEFT_LAYERS} set={series} />
      <PhotoCard style={{ aspectRatio: "3 / 2" }} layers={CENTER_LAYERS} set={series} />
      <PhotoCard style={{ aspectRatio: "1 / 1" }} layers={RIGHT_LAYERS} set={series} />
    </div>
  ) : (
    <div className="flex items-start" style={{ gap: GRID_GUTTER }} onPointerEnter={reveal}>
      <PhotoCard style={{ width: PANEL_COL, flexShrink: 0, aspectRatio: "1 / 1" }} layers={LEFT_LAYERS} set={series} />
      <PhotoCard
        style={{ width: `calc(${PANEL_COL} * 2 + ${GRID_GUTTER}px)`, flexShrink: 0, aspectRatio: "3 / 2" }}
        layers={CENTER_LAYERS}
        set={series}
      />
      <PhotoCard style={{ width: PANEL_COL, flexShrink: 0, aspectRatio: "1 / 1" }} layers={RIGHT_LAYERS} set={series} />
    </div>
  );

  return (
    <div
      style={{
        gridColumn: mobile ? undefined : "2 / span 5",
        margin: mobile ? `0 -${PANEL_PAD}px` : `0 ${PANEL_RIGHT_TRIM} 0 -${PANEL_PAD}px`,
        padding: PANEL_PAD,
        borderRadius: 24,
        display: "flex",
        flexDirection: "column",
        gap: 32,
        background: revealed ? PANEL_FILL : "transparent",
        transition: `background ${PANEL_REVEAL}`,
      }}
    >
      <div
        aria-hidden={!revealed}
        style={{
          opacity: revealed ? 1 : 0,
          pointerEvents: revealed ? "auto" : "none",
          transition: `opacity ${PANEL_REVEAL}`,
        }}
      >
        <SeriesTabs series={series} onChange={setSeries} />
      </div>
      {cards}
    </div>
  );
}

const paragraphStyle: CSSProperties = { margin: 0, fontSize: 16, lineHeight: 1.5 };

// Right-aligned into the column to the left, one gutter (GRID_GUTTER) off
// the heading, centered on its line. Each hover spins it one full turn from
// 0, so it always settles back where it started.
const STAR_SPIN_DURATION = 1.8;
const STAR_SPIN_EASE = [0.9, 0, 0.3, 1] as const;

function StarMark() {
  const controls = useAnimationControls();
  return (
    <motion.svg
      width={44}
      height={44}
      viewBox={icons.system.star.viewBox}
      aria-hidden="true"
      className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-500 ease-in-out"
      animate={controls}
      onMouseEnter={() =>
        controls.start({ rotate: [0, 360], transition: { duration: STAR_SPIN_DURATION, ease: STAR_SPIN_EASE } })
      }
      style={{
        position: "absolute",
        right: `calc(100% + ${GRID_GUTTER}px)`,
        top: "calc(50% - 22px)",
      }}
    >
      {icons.system.star.paths.map((p, i) => (
        <path key={i} d={p.d} fill="currentColor" />
      ))}
    </motion.svg>
  );
}

// "interesting" trades places with the next of these on each hover, cycling
// through them in order, and returns to "interesting" when the cursor leaves.
const RESTING_WORD = "interesting";
const SWAP_WORDS = ["challenging", "fun", "engaging", "exploratory"];
const ALL_WORDS = [RESTING_WORD, ...SWAP_WORDS];

// Same letter flip as Home's mobile "This year" <-> "Experience" label
// (MobileScrambleLabel there): the old word turns into the new one a letter
// at a time, left to right, each old letter becoming the new letter in its
// place — no random characters.
const SCRAMBLE_DURATION = 0.25;

function SwapWord() {
  const [hovered, setHovered] = useState(false);
  const [index, setIndex] = useState(0);
  const current = hovered ? SWAP_WORDS[index] : RESTING_WORD;
  const textRef = useRef<HTMLSpanElement>(null);
  const isFirstRender = useRef(true);

  // React only ever renders the resting word — the flip owns the span's
  // text from then on, so React never reconciles text GSAP has rewritten.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const el = textRef.current;
    if (!el) return;
    const from = el.textContent ?? "";
    const to = `${current}.`;
    const length = Math.max(from.length, to.length);
    const progress = { flipped: 0 };
    const tween = gsap.to(progress, {
      flipped: length,
      duration: SCRAMBLE_DURATION,
      ease: "none",
      onUpdate: () => {
        const n = Math.round(progress.flipped);
        el.textContent = to.slice(0, n) + from.slice(n);
      },
    });
    return () => {
      tween.kill();
    };
  }, [current]);

  return (
    // Invisible copies of every word share the visible one's grid cell, so
    // the hover area keeps the widest word's width — a short swap like "fun"
    // never slides out from under the cursor and flickers back.
    <span
      style={{ display: "inline-grid", color: "#d5d3dc" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setIndex(i => (i + 1) % SWAP_WORDS.length);
      }}
    >
      {ALL_WORDS.map(word => (
        <span key={word} aria-hidden="true" style={{ gridArea: "1 / 1", visibility: "hidden" }}>
          {word}.
        </span>
      ))}
      <span ref={textRef} style={{ gridArea: "1 / 1" }}>
        {`${RESTING_WORD}.`}
      </span>
    </span>
  );
}

function Bio({ showMark = false }: { showMark?: boolean }) {
  return (
    <div style={{ fontFamily: "'SF Pro Display', sans-serif" }}>
      <div style={{ position: "relative" }}>
        {showMark && <StarMark />}
        <p style={{ margin: 0, fontSize: 24, fontWeight: 400, lineHeight: 1.25, color: "var(--color-text-primary)" }}>
          Hi, I’m Abby!
        </p>
      </div>
      <div
        style={{
          marginTop: BIO_GAP,
          display: "flex",
          flexDirection: "column",
          gap: BIO_GAP,
          color: "var(--color-text-secondary)",
        }}
      >
        <p style={paragraphStyle}>I’m a product designer and creative technologist.</p>
        <p style={paragraphStyle}>My best work covers design and code, helping shape ideas into outcomes.</p>
        <p style={paragraphStyle}>
          I think <em>a lot</em>. Design carries the weight of people, aesthetic, and functionality.<br></br> These
          constraints are what makes design <SwapWord />
        </p>
        <p style={paragraphStyle}>Outside of design, you can find me running or at a pop-up event!</p>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: "var(--color-surface-primary)" }}>
      {/* Desktop/tablet: bio in columns 3–4 of the 6-column grid */}
      <div className="hidden md:grid w-full" style={gridStyle}>
        <div style={{ gridColumn: "3 / span 2" }}>
          <Bio showMark />
        </div>
      </div>
      <div className="hidden md:grid w-full" style={{ ...gridStyle, paddingTop: PHOTO_ROW_TOP, paddingBottom: ABOUT_BOTTOM }}>
        <PhotoPanel />
      </div>

      {/* Mobile: single column, same side padding */}
      <div className="md:hidden" style={{ padding: `120px ${GRID_SIDE_PAD}px 120px` }}>
        <Bio />
        <div style={{ marginTop: 64 }}>
          <PhotoPanel mobile />
        </div>
      </div>
    </div>
  );
}
