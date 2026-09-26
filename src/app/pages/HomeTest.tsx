import { motion, AnimatePresence } from "@/lib/motion";
import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useIsMobile } from "../components/ui/use-mobile";
import icons from "../../assets/icons/icons.json";
import { useNavigate } from "react-router";
import aixelsVideo from "../../assets/project/aixels/Aixels_1920x960_29.99fps.mp4";
import gmVideo from "../../assets/project/gentlemonster/GM_Teaser_2x1.mp4";
import figbuildVideo from "../../assets/project/figbuild/figbuild_macstudio_2x1.mp4";
import capitolVideo from "../../assets/project/capitol/Demo_1920x960_V1.mp4";
import gentlemonsterCover from "../../assets/project/gentlemonster/gentlemonster-cover.jpg";
import capitolCover from "../../assets/project/capitol/captiol-cover.jpg";
import figbuildCover from "../../assets/project/figbuild/figbuild-cover.jpg";
import aixelsCover from "../../assets/project/aixels/aixels-cover.jpg";

import MobileCasestudyNav from "../components/layout/MobileCasestudyNav";
import { NAV_TOP_REST, NAV_TOP_SCROLLED } from "../navPosition";
import VideoControls from "../components/VideoControls";

// Bottom-center "N of total" pill tracking which casestudy card is
// currently in view — desktop only.
const INDEX_PILL_EASE: [number, number, number, number] = [0.5, 0, 0.5, 1];
const INDEX_PILL_DURATION = 0.4;
const INDEX_PILL_TIMES: [number, number, number] = [0, 0.75, 1];
// Pill settles 16px above the viewport bottom, dropping in from 24px higher.
const INDEX_PILL_DROP = 24;

const CASESTUDY_MENU_EASE: [number, number, number, number] = [0.5, 0, 0.5, 1];
const CASESTUDY_MENU_DURATION = 0.3;
// Same localStorage key MobileCasestudyNav reads/writes, so "Already
// Visited" stays in sync between the mobile and desktop menus.
const CASESTUDY_VISITED_KEY = "visited_casestudies";

const ROW_GAP_EASE: [number, number, number, number] = [0.802, 0, 0.656, 1];
const ROW_GAP_TIMES: [number, number, number] = [0, 0.2193, 1];

function CasestudyMenuCover({ title, path, cover, tagGap, onSelect }: { title: string; path: string; cover: string; tagGap: number; onSelect: (path: string) => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div style={{ position: "relative", flexShrink: 0 }}>
      {/* Top-row covers use a taller tagGap so the tag clears the panel's
          own top edge; bottom-row covers use the tighter default since they
          land in the gap the divider frees up. */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            className="absolute left-1/2"
            initial={{ opacity: 0, x: "-50%" }}
            animate={{ opacity: 1, x: "-50%" }}
            exit={{ opacity: 0, x: "-50%" }}
            transition={{ duration: 0.15, ease: CASESTUDY_MENU_EASE }}
            style={{
              bottom: `calc(100% + ${tagGap}px)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 4px",
              borderRadius: 2,
              background: "var(--color-surface-primary)",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            <span style={{ fontFamily: "'SF Pro Display', sans-serif", fontSize: 12, lineHeight: "20px", color: "#fff", textTransform: "lowercase" }}>
              {title}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => onSelect(path)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "block",
          width: 46,
          height: 46,
          borderRadius: 8,
          border: "none",
          padding: 0,
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        <img src={cover} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </button>
    </div>
  );
}

function CasestudyMenuRow({ items, tagGap = 8, onSelect }: { items: CardData[]; tagGap?: number; onSelect: (path: string) => void }) {
  return (
    <motion.div
      initial={{ columnGap: "4px" }}
      animate={{ columnGap: ["4px", "4px", "8px"] }}
      transition={{ duration: CASESTUDY_MENU_DURATION, times: ROW_GAP_TIMES, ease: ["linear", ROW_GAP_EASE] }}
      style={{ display: "flex", alignItems: "flex-start", width: "100%" }}
    >
      {items.map(item => (
        <CasestudyMenuCover key={item.path} title={item.title} path={item.path} cover={item.cover} tagGap={tagGap} onSelect={onSelect} />
      ))}
    </motion.div>
  );
}

function CasestudyIndexPill({ activeIndex, total, show }: { activeIndex: number; total: number; show: boolean }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const [hovered, setHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CASESTUDY_VISITED_KEY);
      if (stored) setVisited(JSON.parse(stored));
    } catch {}
  }, [isOpen]);

  useEffect(() => {
    if (!show) setIsOpen(false);
  }, [show]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  const handleSelect = (path: string) => {
    setIsOpen(false);
    navigate(path);
  };

  const rawUnvisited = CARD_DATA.filter(c => !visited.includes(c.path));
  const rawAlreadyVisited = CARD_DATA.filter(c => visited.includes(c.path));
  // Once everything's visited, fall back to the single unified row instead
  // of a lone "Already Visited" row with nothing to divide it from.
  const allVisited = rawUnvisited.length === 0 && rawAlreadyVisited.length > 0;
  const unvisited = allVisited ? CARD_DATA : rawUnvisited;
  const alreadyVisited = allVisited ? [] : rawAlreadyVisited;
  const hasDivider = unvisited.length > 0 && alreadyVisited.length > 0;

  return (
    <div className="fixed inset-x-0 z-50 hidden md:flex justify-center pointer-events-none" style={{ bottom: 16 }}>
      <div ref={containerRef} className="relative">
        {/* Overflow left visible so a hover tag on a top-row cover (with no
            divider gap to sit in) can float above the panel itself. */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="absolute left-1/2"
              initial={{ opacity: 0, scaleX: 0.9, scaleY: 0.9, x: "-50%" }}
              animate={{ opacity: 1, scaleX: 1, scaleY: 1, x: "-50%" }}
              exit={{ opacity: 0, scaleX: 0.9, scaleY: 0.9, x: "-50%" }}
              transition={{ duration: CASESTUDY_MENU_DURATION, ease: CASESTUDY_MENU_EASE }}
              style={{
                bottom: "calc(100% + 8px)",
                transformOrigin: "50% 100%",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                padding: 16,
                borderRadius: "var(--radius-component-card)",
                background: "var(--color-surface-layer1)",
                border: "0.5px solid var(--color-border-default)",
                boxShadow: "0px 2px 4px rgba(0,0,0,0.05)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                boxSizing: "border-box",
                pointerEvents: "auto",
              }}
            >
              {unvisited.length > 0 && <CasestudyMenuRow items={unvisited} tagGap={24} onSelect={handleSelect} />}
              {hasDivider && <div style={{ width: "100%", height: 1, background: "var(--color-border-default)", flexShrink: 0 }} />}
              {alreadyVisited.length > 0 && <CasestudyMenuRow items={alreadyVisited} onSelect={handleSelect} />}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {show && (
            <motion.div
              onClick={() => setIsOpen(o => !o)}
              // Parent wrapper is pointer-events:none so empty space beside
              // the pill still passes hover through to the card behind it;
              // this shape re-enables hit-testing over its own bounds.
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              initial={{ width: 34, y: -INDEX_PILL_DROP }}
              animate={{ width: [34, 72, 72], y: [-INDEX_PILL_DROP, 0, 0] }}
              // Faster, decoupled exit — the entrance transition's full 0.4s
              // width tween would otherwise leave a shrinking "dot" on
              // screen well after the label's already faded out.
              exit={{ width: 34, y: -INDEX_PILL_DROP, transition: { duration: 0.15, ease: INDEX_PILL_EASE } }}
              transition={{
                width: { duration: INDEX_PILL_DURATION, times: INDEX_PILL_TIMES, ease: [INDEX_PILL_EASE, "linear"] },
                y: { duration: INDEX_PILL_DURATION, times: INDEX_PILL_TIMES, ease: [INDEX_PILL_EASE, "linear"] },
              }}
              style={{
                height: 34,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 20,
                background: hovered ? "var(--color-surface-fill3)" : "var(--color-button-default-fill)",
                border: "none",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                pointerEvents: "auto",
                cursor: "pointer",
                transition: "background-color 0.15s ease",
              }}
            >
              <motion.p
                initial={{ opacity: 0 }}
                // Text fade decoupled from the box's own width/y timing —
                // appears later on the way in, disappears faster on the way out.
                animate={{ opacity: 1, transition: { duration: 0.15, delay: 0.25, ease: INDEX_PILL_EASE } }}
                exit={{ opacity: 0, transition: { duration: 0.1, ease: INDEX_PILL_EASE } }}
                style={{
                  margin: 0,
                  padding: "0 16px",
                  fontFamily: "'SF Pro Display', sans-serif",
                  fontSize: 14,
                  fontWeight: 400,
                  lineHeight: 1,
                  color: "var(--color-text-primary)",
                  whiteSpace: "nowrap",
                }}
              >
                {activeIndex + 1} of {total}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function GlowLink({ children, path }: { children: ReactNode; path: string }) {
  const navigate = useNavigate();
  return (
    <span
      onClick={() => navigate(path)}
      style={{ color: "var(--color-text-primary)", cursor: "pointer" }}
    >
      {children}
    </span>
  );
}

function LinkedInButton({ show, navScrolled }: { show: boolean; navScrolled: boolean }) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let lastKey = "";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "c") {
        lastKey = "c";
      } else if (e.key.toLowerCase() === "v" && lastKey === "c") {
        window.open("https://linkedin.com/in/abbyxhart", "_blank", "noopener,noreferrer");
        lastKey = "";
      } else {
        lastKey = "";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const pillStyle = {
    backgroundColor: hovered ? "var(--color-surface-fill3)" : "var(--color-surface-layer1)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    transition: "background-color 0.15s ease",
  };

  // A 40px-tall pair matching the nav's (collapsed, home-page) height: the
  // status ticker and the shortcut button holding a centered LinkedIn icon
  // + C/V chips group.
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: CARD_REVEAL_DURATION, ease: CARD_REVEAL_EASE }}
      className="hidden md:flex fixed right-[32px] z-[100] items-center gap-[4px]"
      style={{
        top: `calc(env(safe-area-inset-top) + ${navScrolled ? NAV_TOP_SCROLLED : NAV_TOP_REST}px)`,
        height: 40,
        transition: "top 0.4s cubic-bezier(0.33,0,0,1)",
      }}
    >
      {/* Status ticker shares hover state with the shortcut button beside
          it so the two read as one paired pill. */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="hidden md:block overflow-hidden select-none cursor-pointer"
        style={{ ...pillStyle, width: 93, height: 40, borderRadius: "24px 4px 4px 24px" }}
      >
        <div
          className="flex items-center h-full"
          style={{
            whiteSpace: "nowrap",
            width: "max-content",
            animation: "statusTicker 16s linear infinite",
            fontFamily: "'SF Pro Display', sans-serif",
            fontSize: 14,
            lineHeight: "20px",
            color: "#FFFFFF",
          }}
        >
          <span style={{ padding: "0 10px" }}>Seeking fall internships or full time opportunities</span>
          <span style={{ padding: "0 10px" }}>Seeking fall internships or full time opportunities</span>
        </div>
        <style>{`@keyframes statusTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      </div>

      <button
        onClick={() => window.open("https://linkedin.com/in/abbyxhart", "_blank", "noopener,noreferrer")}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative shrink-0 cursor-pointer select-none"
        style={{
          ...pillStyle,
          width: 93,
          height: 40,
          borderRadius: "4px 24px 24px 4px",
          padding: 0,
          outline: "none",
        }}
      >
        <span
          className="absolute flex items-center"
          style={{ left: "calc(50% - 1.75px)", top: "50%", translate: "-50% -50%", gap: 8 }}
        >
          <span className="block shrink-0" style={{ width: 18, height: 18 }}>
            <svg width="18" height="18" viewBox={icons.social.linkedin.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d={icons.social.linkedin.paths[0].d} fill="var(--color-text-primary)" />
            </svg>
          </span>
          <span className="flex items-center" style={{ gap: 1.5 }}>
            {["C", "V"].map(key => (
              <span
                key={key}
                className="flex items-center justify-center shrink-0"
                style={{ width: 18, height: 18, borderRadius: 3, backgroundColor: "var(--color-surface-fill2)" }}
              >
                <span className="text-[9px] leading-none" style={{ color: hovered ? "var(--color-text-primary)" : "var(--color-text-secondary)", transition: "color 0.15s ease" }}>{key}</span>
              </span>
            ))}
          </span>
        </span>
      </button>
    </motion.div>
  );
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
    description: "Building a digital playground for students in 2 days",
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
];

// Shared "title lives inside the card" header, used by both StyledCard's
// Gentle Monster hero card and every EditorialGridTile so the treatment is
// identical everywhere.
function CardTitleBlock({ title, description, readTime, hovered }: { title: string; description?: string; readTime?: string; hovered?: boolean }) {
  return (
    <div style={{ position: "absolute", top: 16, left: 16, right: 16, display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 16 }}>
        {/* Reserved slot for a per-project mark, not wired up yet. */}
        <div style={{ aspectRatio: "1 / 1", borderRadius: 8, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)", flexShrink: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, minWidth: 0, maxWidth: "min(480px, 100%)" }}>
          <p style={{ margin: 0, color: "#fff", fontSize: "var(--text-size\\/body-large)", fontWeight: 500, lineHeight: 1.4 }}>{title}</p>
          {description && (
            <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--text-size\\/body-large)", fontWeight: 400, lineHeight: 1.4 }}>{description}</p>
          )}
        </div>
      </div>
      {readTime && (
        <motion.p
          animate={hovered ? "visible" : "hidden"}
          initial="hidden"
          variants={{ visible: { transition: { staggerChildren: 0.03 } }, hidden: {} }}
          style={{ margin: 0, marginLeft: 56, color: "var(--color-text-secondary)", fontSize: 12, fontWeight: 400, lineHeight: 1.4, whiteSpace: "nowrap" }}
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

// Only ever used for CARD_DATA[0] (Gentle Monster), as row 1's full-width
// hero card, deliberately taller than a grid cell's own 300x400-derived
// height (see HERO_ROW_HEIGHT). On mobile there's no `height` — the video
// renders at its natural size instead of being cover-cropped.
function StyledCard({ initialHovered = false, onInitialLeave, data, isMobile = false }: { initialHovered?: boolean; onInitialLeave?: () => void; data: CardData; isMobile?: boolean }) {
  const [hovered, setHovered] = useState(initialHovered);
  const initialHoverActive = useRef(initialHovered);
  const videoRef = useRef<HTMLVideoElement>(null);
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
        <>
          <video
            ref={videoRef}
            src={data.video}
            autoPlay
            loop
            muted
            playsInline
            style={height ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" } : { position: "static", width: "100%", height: "auto", display: "block" }}
          />
          <VideoControls videoRef={videoRef} />
        </>
      )}
      <CardTitleBlock title={data.title} description={data.description} readTime={data.readTime} hovered={hovered} />
    </div>
  );
}

const GRID_GUTTER = 16;

// Row 1 (Gentle Monster) is deliberately taller than a single grid "cell" —
// at that height the full-width hero read as too flat/long a strip for its
// own video's real proportions.
const HERO_ROW_HEIGHT = "clamp(320px, 34vw, 560px)";

// Every 1/3-width cell in rows 2/3 is a 300x400 (3:4) box. The 2/3-width
// cell (Capitol) gets no aspect-ratio of its own — left to CSS Grid's
// default `align-items: stretch` to match the 1/3 cells' height exactly at
// any viewport width, rather than baking in GRID_GUTTER's exact px value.
const GRID_CELL_ASPECT_RATIO = "3 / 4";

// A bare image/video block (no card padding/hover-expand frame, unlike
// StyledCard) reused for every cell in the rows-2/3 grid. `video`/`cover`/
// `onSelect` are optional so this also renders Row 3's blank placeholder
// cells.
function EditorialGridTile({ video, cover, title, description, readTime, aspectRatio, isMobile, onSelect }: { video?: string; cover?: string; title: string; description?: string; readTime?: string; aspectRatio?: string; isMobile?: boolean; onSelect?: () => void }) {
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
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
        // Capitol (no aspectRatio) relies on the grid stretching its
        // wrapper to the row's height, but this div's content is entirely
        // absolutely-positioned — without height:100% it has no intrinsic
        // size and collapses even inside a correctly-stretched wrapper.
        height: !isMobile && !aspectRatio ? "100%" : undefined,
        aspectRatio: !isMobile ? aspectRatio : (!video && !cover ? GRID_CELL_ASPECT_RATIO : undefined),
        backgroundColor: "#35353b",
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--radius-component-card)",
        overflow: "hidden",
        cursor: onSelect ? "pointer" : "default",
      }}
    >
      {video ? (
        <>
          <video ref={videoRef} src={video} autoPlay loop muted playsInline style={mediaStyle} />
          <VideoControls videoRef={videoRef} />
        </>
      ) : (
        cover && <img src={cover} alt={title} style={mediaStyle} />
      )}
      <CardTitleBlock title={title} description={description} readTime={readTime} hovered={hovered} />
    </div>
  );
}

// Row 3's two intentionally-empty cells — kept as data (not hardcoded JSX)
// so it stays obvious these are meant to be swapped for real casestudies
// later, not permanent copy.
const GRID_BLANK_TILES = ["Title", "Title"];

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

// Hero headline intro: the pixel mark grows from nothing to full size. At
// rest it's zero-width and invisible, reading as a normal space between
// "designer" and "who" — the mark's size and the gap around it animate
// open together, landing at a full 16px gap around the fully-grown mark.
const HEADLINE_EASE: [number, number, number, number] = [0.5, 0, 0.5, 1];
const HEADLINE_FIGMA_FONT = 42;
const HEADLINE_ICON_ASPECT = 13.333 / 8;
const HEADLINE_ICON_LARGE_H = 40;
const HEADLINE_GAP_REST = 4;
const HEADLINE_GAP_EXPANDED = 16;
const HEADLINE_FADE_DURATION = 0.8;
// Icon expand and the card's own loading bar share this duration and start
// at the same moment, so the two land their ends together.
const HEADLINE_EXPAND_DURATION = 0.6;
// The card's own reveal (rotateX unfold, below) takes this long. Nav/name
// plate/subtext/LinkedIn all start fading in the moment it begins and fade
// over this same duration, landing together with the reveal's own end.
const CARD_REVEAL_DURATION = 1;
// Standard "easeInOutCubic" — a punchier, more pronounced cubic ease-in-out
// than HEADLINE_EASE, used only for the reveal ensemble above (card flip,
// hero-group rise, and the chrome that lands with them).
const CARD_REVEAL_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

// The card is a thin 3D box with two faces sharing one rotateX timeline: an
// edge face (the bar) and the real StyledCard as the front face. Only one
// is ever visible, as a function of the same shared rotation — the bar
// isn't handing off to the card, it's the same box seen from a different
// side.
function IntroCard({ data, isMobile, start, onReveal }: { data: CardData; isMobile: boolean; start: boolean; onReveal: () => void }) {
  const [staysHovered, setStaysHovered] = useState(true);
  // True once the unfold (rotateX) actually begins, HEADLINE_EXPAND_DURATION
  // after `start`. Driven by a timer rather than onAnimationComplete since
  // the scaleX/rotateX track below is one uninterrupted tween with no JS
  // callback at that internal crossover.
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!start) return;
    const t = setTimeout(() => setRevealed(true), HEADLINE_EXPAND_DURATION * 1000);
    return () => clearTimeout(t);
  }, [start]);

  useEffect(() => {
    if (revealed) onReveal();
  }, [revealed, onReveal]);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div style={{ perspective: "1200px", perspectiveOrigin: "50% 0%" }}>
        {/* scaleX and rotateX are each ONE continuous tween, not a phase
            machine re-triggering partway through — a restart there read as
            "loading bar, [snap], card" instead of one motion. rotateX's
            `delay` holds it flat for the bar's growth before easing open. */}
        <motion.div
          initial={{ scaleX: 0, rotateX: -89.5 }}
          animate={{ scaleX: start ? 1 : 0, rotateX: start ? 0 : -89.5 }}
          transition={{
            scaleX: { duration: HEADLINE_EXPAND_DURATION + CARD_REVEAL_DURATION, ease: [0.4, 0, 0.2, 1] },
            rotateX: { duration: CARD_REVEAL_DURATION, delay: start ? HEADLINE_EXPAND_DURATION : 0, ease: CARD_REVEAL_EASE },
          }}
          style={{ position: "relative", transformStyle: "preserve-3d", transformOrigin: "top center" }}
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
            <StyledCard initialHovered={staysHovered} onInitialLeave={() => setStaysHovered(false)} data={data} isMobile={isMobile} />
          </motion.div>

          {/* Edge face — pre-rotated 90° in local space so the group's own
              rotation cancels it out while closed. Fades white -> gray timed
              to land exactly as HEADLINE_EXPAND_DURATION ends, not
              mid-rotation. */}
          <motion.div
            initial={{ backgroundColor: BAR_COLOR_LOADING }}
            animate={{ backgroundColor: start ? BAR_COLOR_FADE : BAR_COLOR_LOADING }}
            transition={{ backgroundColor: { duration: 0.2, delay: start ? HEADLINE_EXPAND_DURATION - 0.2 : 0, ease: "easeOut" } }}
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
    </div>
  );
}

// Frame 1 -> 2 and 2 -> 3 each hold 300ms; 3 -> 1 (the wrap back to rest) is
// a quicker 100ms.
const BLOB_FRAMES = ["/blob/blob-1.png", "/blob/blob-2.png", "/blob/blob-3.png"];
const BLOB_FRAME_DURATIONS = [300, 300, 100];

function BlobSprite() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setFrame(f => (f + 1) % BLOB_FRAMES.length), BLOB_FRAME_DURATIONS[frame]);
    return () => clearTimeout(t);
  }, [frame]);
  return (
    <img
      src={BLOB_FRAMES[frame]}
      alt=""
      style={{ width: "100%", height: "100%", objectFit: "contain", imageRendering: "pixelated", display: "block" }}
    />
  );
}

// Fades in first, then the pixel mark grows in place (pushing "a
// designer"/"who engineers" apart) at the same time as IntroCard's own
// loading bar (`onExpandStart`) and the nav's ball-into-pill morph. Phase
// advances are driven by onAnimationComplete rather than a setTimeout that
// merely approximates the fade's length, so expanding starts the instant
// the fade visually finishes.
function HeroHeadline({ isMobile, onExpandStart }: { isMobile: boolean; onExpandStart: () => void }) {
  const [phase, setPhase] = useState<"idle" | "compact" | "expanding">("idle");
  const [blobHovered, setBlobHovered] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setPhase("compact"), 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase === "expanding") onExpandStart();
  }, [phase, onExpandStart]);

  const expanding = phase === "expanding";
  const fontSize = isMobile ? 24 : 36;
  const scale = fontSize / HEADLINE_FIGMA_FONT;
  const iconH = expanding ? HEADLINE_ICON_LARGE_H * scale : 0;
  const iconW = expanding ? iconH * HEADLINE_ICON_ASPECT : 0;
  const gapPx = expanding ? HEADLINE_GAP_EXPANDED : HEADLINE_GAP_REST;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === "idle" ? 0 : 1 }}
      transition={{ duration: HEADLINE_FADE_DURATION, ease: HEADLINE_EASE }}
      onAnimationComplete={() => {
        if (phase === "compact") setPhase("expanding");
      }}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isMobile ? 2 : 3 }}
    >
      <motion.div
        animate={{ gap: `${gapPx}px` }}
        transition={{ duration: HEADLINE_EXPAND_DURATION, ease: HEADLINE_EASE }}
        className="flex items-center justify-center font-[475]"
        style={{ fontSize, color: "var(--color-text-primary)", lineHeight: 1.4 }}
      >
        <span>a designer</span>
        <motion.span
          animate={{ opacity: expanding ? 1 : 0, width: iconW, height: iconH }}
          transition={{ duration: HEADLINE_EXPAND_DURATION, ease: HEADLINE_EASE }}
          onMouseEnter={() => setBlobHovered(true)}
          onMouseLeave={() => setBlobHovered(false)}
          style={{ display: "inline-block", flexShrink: 0, position: "relative" }}
        >
          {/* Same treatment as CasestudyMenuCover's hover tags above. */}
          <AnimatePresence>
            {blobHovered && (
              <motion.div
                className="absolute left-1/2"
                initial={{ opacity: 0, x: "-50%" }}
                animate={{ opacity: 1, x: "-50%" }}
                exit={{ opacity: 0, x: "-50%" }}
                transition={{ duration: 0.15, ease: HEADLINE_EASE }}
                style={{
                  bottom: "calc(100% + 8px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 4px",
                  borderRadius: 2,
                  background: "var(--color-surface-primary)",
                  whiteSpace: "nowrap",
                  pointerEvents: "none",
                }}
              >
                <span style={{ fontFamily: "'SF Pro Display', sans-serif", fontSize: 12, lineHeight: "20px", color: "#fff", textTransform: "lowercase" }}>
                  blob coming soon
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <BlobSprite />
        </motion.span>
        <span>who engineers</span>
      </motion.div>
      <p className="text-center font-[475]" style={{ margin: 0, fontSize, color: "var(--color-text-primary)", lineHeight: 1.4 }}>
        focused on systems and execution
      </p>
    </motion.div>
  );
}

// Fixed gaps on both sides of the hero text, so the landing composition
// doesn't rely on measuring the nav's rendered height at runtime. Nav-to-hero
// is slightly larger than hero-to-card, nudging the header down a bit lower
// than dead-center between the two.
const HERO_TOP_GAP = 160;
const HERO_BOTTOM_GAP = 128;

export default function HomeTest() {
  const isMobile = useIsMobile();
  const [headlineExpanding, setHeadlineExpanding] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [cardShrunk, setCardShrunk] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showIndexPill, setShowIndexPill] = useState(false);
  const navigate = useNavigate();
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroGroupRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const [groupOffset, setGroupOffset] = useState(0);

  // The delta below centers the TEXT specifically (heroTextRef, not the
  // group as a whole); the card is carried along by that same amount rather
  // than being independently centered. useLayoutEffect (not useEffect) so
  // there's no flash of the group at its natural position before this applies.
  useLayoutEffect(() => {
    if (isMobile) {
      setGroupOffset(0);
      return;
    }
    const measure = () => {
      const el = heroTextRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // heroTextRef's box includes its paddingTop: HERO_TOP_GAP — without
      // subtracting it back out, "centering" the whole padded box leaves the
      // visible text sitting well below true center.
      const contentTop = rect.top + HERO_TOP_GAP;
      const contentHeight = rect.height - HERO_TOP_GAP;
      const desiredTop = (window.innerHeight - contentHeight) / 2;
      setGroupOffset(desiredTop - contentTop);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isMobile]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setNavScrolled(y > 10);
      setCardShrunk(y > 50);

      // Active card = the last one whose top has crossed the viewport's
      // vertical midpoint, same convention SectionNavigation uses.
      const viewportMid = window.innerHeight * 0.5;
      let active = 0;
      let lastBottom = -Infinity;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) active = i;
        lastBottom = Math.max(lastBottom, rect.bottom);
      });
      setActiveCardIndex(active);
      // lastBottom > 0: hidden once scrolled past every card into the footer.
      setShowIndexPill(y > 50 && lastBottom > 0);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [introReady]);

  // Nav's ball-into-pill morph plays in lockstep with the headline's icon
  // growing and the card's loading bar — all keyed off headlineExpanding,
  // not the later card-reveal moment.
  useEffect(() => {
    if (headlineExpanding) {
      document.dispatchEvent(new CustomEvent("home:nav:expand"));
    }
  }, [headlineExpanding]);

  return (
    <div className="relative min-h-screen">

      <LinkedInButton show={introReady} navScrolled={navScrolled} />

      <MobileCasestudyNav show={introReady} />
      <CasestudyIndexPill activeIndex={activeCardIndex} total={CARD_DATA.length} show={showIndexPill} />

      <div style={{ position: "relative", zIndex: 1 }}>

      <motion.div
        ref={heroGroupRef}
        initial={{ y: 0 }}
        animate={{ y: !isMobile && !introReady ? groupOffset : 0 }}
        transition={{ duration: introReady ? CARD_REVEAL_DURATION : 0, ease: CARD_REVEAL_EASE }}
      >
      {/* The headline (middle line) owns its own intro choreography (see
          HeroHeadline), so it isn't gated on introReady like the name plate
          and subtext above/below it. */}
      <div
        ref={heroTextRef}
        className="w-full flex flex-col items-center gap-[32px] px-[4.5vw] md:px-0"
        style={
          isMobile
            ? { paddingTop: "calc(env(safe-area-inset-top) + 40px)", paddingBottom: 72, fontFamily: "'SF Pro Display', sans-serif" }
            : { paddingTop: HERO_TOP_GAP, fontFamily: "'SF Pro Display', sans-serif" }
        }
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: introReady ? 1 : 0 }}
          transition={{ duration: CARD_REVEAL_DURATION, ease: CARD_REVEAL_EASE }}
          className="text-[15px] md:text-[length:var(--typography-body-default-font-size)] font-regular text-center"
          style={{ margin: 0, color: "var(--color-text-secondary)", lineHeight: 1.4 }}
        >
          Abby Hart
        </motion.p>

        <HeroHeadline isMobile={isMobile} onExpandStart={() => setHeadlineExpanding(true)} />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: introReady ? 1 : 0 }}
          transition={{ duration: CARD_REVEAL_DURATION, ease: CARD_REVEAL_EASE }}
          className="text-[15px] md:text-[length:var(--typography-body-default-font-size)] font-regular text-center md:whitespace-nowrap"
          style={{ color: "var(--color-text-secondary)", lineHeight: 1.4 }}
        >
          built community interfaces w/ <GlowLink path="/casestudy/figma-rit">Figma Edu</GlowLink><br className="md:hidden" /> + relaunched <GlowLink path="/casestudy/capitol-aluminum">Capitol</GlowLink>'s brand identity
        </motion.p>
      </div>

      {/* Rest of the cards live outside the hero group below, unaffected by
          its centering/rise. */}
      <div
        style={{
          paddingLeft: !isMobile && cardShrunk ? "10vw" : "4.5vw",
          paddingRight: !isMobile && cardShrunk ? "10vw" : "4.5vw",
          transition: "padding 0.5s cubic-bezier(0.33,0,0,1)",
          marginTop: isMobile ? 0 : HERO_BOTTOM_GAP,
        }}
      >
        <div ref={(el) => { cardRefs.current[0] = el; }} style={{ position: "relative", width: "100%" }}>
          <IntroCard data={CARD_DATA[0]} isMobile={isMobile} start={headlineExpanding} onReveal={() => setIntroReady(true)} />
        </div>
      </div>
      </motion.div>

      {/* Rows 2/3 of the same 3-column system as the intro card above. One
          persistent tree outside the hero group, so it never shares its
          centering/rise and playing videos never restart once mounted. */}
      <div
        style={{
          paddingLeft: !isMobile && cardShrunk ? "10vw" : "4.5vw",
          paddingRight: !isMobile && cardShrunk ? "10vw" : "4.5vw",
          transition: "padding 0.5s cubic-bezier(0.33,0,0,1)",
          marginTop: GRID_GUTTER,
          marginBottom: 100,
        }}
      >
        {/* One `repeat(3, 1fr)` grid (not two separate "2fr 1fr" / "1fr 1fr
            1fr" containers) so the "2/3" boundary lands at the same x in
            both rows — two grids with the same GRID_GUTTER subtract a
            different number of gaps before splitting the width, landing
            that boundary at different positions per row. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: introReady ? 1 : 0 }}
          transition={{ duration: 0.6, ease: [0.33, 0, 0, 1], delay: introReady ? 0.5 : 0 }}
          style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: GRID_GUTTER }}
        >
          <div ref={(el) => { cardRefs.current[1] = el; }} style={{ gridColumn: !isMobile ? "span 2" : undefined }}>
            <EditorialGridTile
              video={CARD_DATA[1].video}
              cover={CARD_DATA[1].cover}
              title={CARD_DATA[1].title}
              description={CARD_DATA[1].description}
              readTime={CARD_DATA[1].readTime}
              isMobile={isMobile}
              onSelect={() => navigate(CARD_DATA[1].path)}
            />
          </div>
          <div ref={(el) => { cardRefs.current[2] = el; }}>
            <EditorialGridTile
              video={CARD_DATA[2].video}
              cover={CARD_DATA[2].cover}
              title={CARD_DATA[2].title}
              description={CARD_DATA[2].description}
              readTime={CARD_DATA[2].readTime}
              aspectRatio={GRID_CELL_ASPECT_RATIO}
              isMobile={isMobile}
              onSelect={() => navigate(CARD_DATA[2].path)}
            />
          </div>
          <div ref={(el) => { cardRefs.current[3] = el; }}>
            <EditorialGridTile
              video={CARD_DATA[3].video}
              cover={CARD_DATA[3].cover}
              title={CARD_DATA[3].title}
              description={CARD_DATA[3].description}
              readTime={CARD_DATA[3].readTime}
              aspectRatio={GRID_CELL_ASPECT_RATIO}
              isMobile={isMobile}
              onSelect={() => navigate(CARD_DATA[3].path)}
            />
          </div>
          {GRID_BLANK_TILES.map((title, i) => (
            <EditorialGridTile key={`blank-${i}`} title={title} aspectRatio={GRID_CELL_ASPECT_RATIO} isMobile={isMobile} />
          ))}
        </motion.div>
      </div>

      </div> {/* end scrollable content */}

    </div>
  );
}
