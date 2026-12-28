import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useIsMobile } from "../hooks/useIsMobile";
import { NAV_HEIGHT_OTHER, NAV_TOP_HOME } from "../lib/navPosition";
import { ELSEWHERE_GALLERY, PEOPLE, SEARCH_SUGGESTIONS, SHOW_ALL_QUERIES, VISIBLE_SECTIONS, type GalleryItem, type GallerySection } from "../data/elsewhereGallery";
import { motion, AnimatePresence } from "@/app/lib/motion";
import { completionSuffix, keywordSearch, preloadSearchModel, semanticSearch } from "../data/elsewhereSearch";
import icons from "../../assets/icons/icons.json";
import SpotifyPlayer from "../components/about/SpotifyPlayer";
import YouTubePlayer from "../components/about/YouTubePlayer";
import CursorTag, { CursorFollow, LinkPreview } from "../components/interactions/CursorTag";
import { FOOTER_PADDING } from "../components/layout/SiteFooter";
import cafewCover from "../../assets/project/elsewhere/linkcover-cafew.png";

// Elsewhere (Figma 6236:1538): a photo gallery populated from
// src/app/elsewhereGallery.ts. Cards span 2 of Home's 12 columns; sizes use
// container query units (100cqw = page width) to track that grid exactly.
const GRID_GUTTER = 16;
const GRID_SIDE_PAD = 24;
const COL = `((100cqw - ${GRID_SIDE_PAD * 2}px - ${GRID_GUTTER * 11}px) / 12)`;
const CARD_WIDTH = `calc(2 * ${COL} + ${GRID_GUTTER}px)`;
const GRID_INSET = `calc(${GRID_SIDE_PAD}px + 2 * ${COL} + ${2 * GRID_GUTTER}px)`; // column 3
const FEATURED_INSET = `calc(${GRID_SIDE_PAD}px + 4 * ${COL} + ${4 * GRID_GUTTER}px)`; // column 5

const NAV_PILL_HEIGHT = 44;
const NAV_TO_CONTENT = 109;
const DESKTOP_CONTENT_TOP = NAV_TOP_HOME + NAV_PILL_HEIGHT + NAV_TO_CONTENT;
const MOBILE_CONTENT_TOP = 48;
const ROW_GAP = 72; // between every row, within and between sections
// The sign-off note sits NOTE_GAP below the last row AND NOTE_GAP above the
// footer's text (the footer adds its own FOOTER_PADDING on top), so it's
// centered in the space between them.
const NOTE_GAP = 96;
const CONTENT_BOTTOM = NOTE_GAP - FOOTER_PADDING;

const FEATURED_TITLE_GAP = 36;
const CAPTION_GAP = 16;
const CAPTION_LINE_GAP = 4;
const CARD_RADIUS = "var(--radius-component-image)";
const MOBILE_FEATURED_CARD_WIDTH = "45%";

const ASPECT = { portrait: "408 / 458", square: "1 / 1" } as const;

// Every file in the photo folder, keyed by filename.
const MEDIA = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../../assets/project/elsewhere/*", { eager: true, query: "?url", import: "default" })
  ).map(([path, url]) => [path.split("/").pop()!, url])
);
const isVideo = (name: string) => /\.(mp4|webm|mov)$/i.test(name);

const itemTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-body-default-font-size)",
  fontWeight: 500,
  lineHeight: 1.75,
  color: "var(--color-text-between)",
};
const subtitleStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-body-default-font-size)",
  fontWeight: 400,
  lineHeight: 1.45,
  color: "var(--color-text-secondary)",
};
const featuredTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-body-large-font-size)",
  fontWeight: 400,
  lineHeight: 1.5,
  color: "var(--color-text-between)",
};

// Highlights every "@ Name" in a subtitle. Names in PEOPLE match whole
// (longest first, so "@ Red Barn" is one mention); any other @ takes the
// single word after it.
const PEOPLE_NAMES = Object.keys(PEOPLE).sort((a, b) => b.length - a.length);
const MENTION_WORD = /^[\p{L}\p{N}][\p{L}\p{N}.'’-]*/u;
function Mentions({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let rest = text;
  for (let at = rest.indexOf("@"); at !== -1; at = rest.indexOf("@")) {
    const after = rest.slice(at + 1);
    const space = after.match(/^\s*/)![0];
    const body = after.slice(space.length);
    const known = PEOPLE_NAMES.find(
      n => body.slice(0, n.length).toLowerCase() === n.toLowerCase() && !/[\p{L}\p{N}]/u.test(body.charAt(n.length))
    );
    const name = known ?? body.match(MENTION_WORD)?.[0];
    if (!name) {
      parts.push(rest.slice(0, at + 1));
      rest = after;
      continue;
    }
    const end = at + 1 + space.length + name.length;
    // Always "@name" — any space typed after the @ ("@ Alicia") is dropped.
    const label = "@" + rest.slice(at + 1 + space.length, end);
    const url = known ? PEOPLE[known] : "";
    parts.push(
      rest.slice(0, at),
      <CursorTag key={parts.length} label={url ? "open link" : "no link yet"}>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="link-highlight elsewhere-mention">
            {label}
          </a>
        ) : (
          <span className="link-highlight elsewhere-mention">{label}</span>
        )}
      </CursorTag>
    );
    rest = rest.slice(end);
  }
  parts.push(rest);
  return <>{parts}</>;
}

function Card({ title, subtitle, media, aspect = "portrait", widget, video }: GalleryItem) {
  const src = media ? MEDIA[media] : undefined;
  if (media && !src && import.meta.env.DEV) {
    console.warn(`[Elsewhere] "${media}" not found in src/assets/project/elsewhere/`);
  }
  const mediaStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: CAPTION_GAP, minWidth: 0 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: CAPTION_LINE_GAP }}>
        <p style={itemTitleStyle}>{title}</p>
        {subtitle && <p style={subtitleStyle}><Mentions text={subtitle} /></p>}
      </div>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: ASPECT[aspect],
          borderRadius: CARD_RADIUS,
          overflow: "hidden",
          background: "var(--color-surface-layer1)",
        }}
      >
        {widget === "spotify" && <SpotifyPlayer />}
        {widget === "youtube" && video && <YouTubePlayer videoId={video} />}
        {!widget && src &&
          (isVideo(media!) ? (
            <video src={src} autoPlay loop muted playsInline preload="metadata" style={mediaStyle} />
          ) : (
            <img src={src} alt={title} loading="lazy" decoding="async" draggable={false} style={mediaStyle} />
          ))}
      </div>
    </div>
  );
}

function GridSection({ items, isMobile }: { items: GalleryItem[]; isMobile: boolean }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : `repeat(4, ${CARD_WIDTH})`,
        columnGap: GRID_GUTTER,
        rowGap: ROW_GAP,
        alignItems: "start",
        paddingLeft: isMobile ? GRID_SIDE_PAD : GRID_INSET,
        paddingRight: GRID_SIDE_PAD,
      }}
    >
      {items.map((item, i) => (
        <Card key={i} {...item} />
      ))}
    </div>
  );
}

// Mouse drag-to-scroll for the featured row (trackpads and touch scroll it
// natively). A press only becomes a drag past DRAG_THRESHOLD px, so clicks on
// links still work, and the click that ends a real drag is swallowed.
const DRAG_THRESHOLD = 4;
function useDragScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scrollLeft: number; active: boolean } | null>(null);
  const suppressClick = useRef(false);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return;
    drag.current = { x: e.clientX, scrollLeft: ref.current.scrollLeft, active: false };
    suppressClick.current = false;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !ref.current) return;
    const dx = e.clientX - d.x;
    if (!d.active) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.active = true;
      ref.current.setPointerCapture(e.pointerId);
    }
    ref.current.scrollLeft = d.scrollLeft - dx;
  };
  const end = () => {
    suppressClick.current = !!drag.current?.active;
    drag.current = null;
  };
  const onClickCapture = (e: MouseEvent) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };
  return { ref, onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onClickCapture };
}

function FeaturedSection({ title, subtitle, items, isMobile }: Extract<GallerySection, { layout: "featured" }> & { isMobile: boolean }) {
  const dragScroll = useDragScroll();
  const inset = isMobile ? `${GRID_SIDE_PAD}px` : FEATURED_INSET;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: FEATURED_TITLE_GAP }}>
      <div style={{ display: "flex", flexDirection: "column", gap: CAPTION_LINE_GAP, paddingLeft: inset, paddingRight: GRID_SIDE_PAD }}>
        <p style={featuredTitleStyle}>{title}</p>
        {subtitle && <p style={subtitleStyle}><Mentions text={subtitle} /></p>}
      </div>
      <div
        {...dragScroll}
        className="elsewhere-featured-row"
        style={{
          display: "flex",
          gap: GRID_GUTTER,
          alignItems: "flex-start",
          overflowX: "auto",
          overscrollBehaviorX: "contain",
          scrollbarWidth: "none",
          paddingLeft: inset,
          paddingRight: GRID_SIDE_PAD,
          cursor: isMobile ? undefined : "grab",
        }}
      >
        {items.map((item, i) => (
          <div key={i} style={{ flex: `0 0 ${isMobile ? MOBILE_FEATURED_CARD_WIDTH : CARD_WIDTH}` }}>
            <Card {...item} />
          </div>
        ))}
      </div>
    </div>
  );
}

// "show me ___ ↵" search pill (Figma 6439:1157 / searched 6439:1329). Fixed SEARCH_WIDTH;
// while empty and unfocused, the placeholder rolls through
// SEARCH_SUGGESTIONS.
const SUGGESTION_HOLD = 2.4; // seconds
const SUGGESTION_ROLL = 0.5;
const SUGGESTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
// Same height as the main nav pill off the home page (shared constant), so
// its top lines up with the nav's (no offset). Kept over Figma's 12px
// vertical padding on purpose so the two pills always match.
const SEARCH_HEIGHT = NAV_HEIGHT_OTHER;
const SEARCH_TOP_OFFSET = 0;
const SEARCH_WIDTH = 400;
// One action button, two states (Figma):
//   Return (6439:1161): 32px, button/primary/default fill (surface one),
//     16px corner-down-left at 1.5 stroke, button/primary/label.
//   Cancel (6439:1333): 20px, button/primary/label fill,
//     14px x at 1.5 stroke, #E1E1E1 @ 90%.
// Once a search runs the circle morphs 32 -> 20 (centered in a fixed 32px
// slot so the bar doesn't shift) while, inside it, the ↵ rises and fades out
// and the X rises into center; clearing or typing again reverses it (X falls
// and fades out, ↵ falls back into center).
const RETURN_SIZE = 32;
const CANCEL_SIZE = 20;
const RETURN_ICON_SIZE = 16;
const RETURN_ICON_STROKE = 1.5;
const CANCEL_ICON_SIZE = 14;
const CANCEL_ICON_STROKE = 1.5;
const ACTION_RISE = 8; // px each icon travels while fading — stays inside the circle
// Icons swap quickly; the circle's size and fill settle a little slower.
const ICON_TRANSITION = { duration: 0.2, ease: "easeInOut" } as const;
const FRAME_DURATION = 0.3; // seconds
const FRAME_TRANSITION = { duration: FRAME_DURATION, ease: "easeInOut" } as const;
const SEARCH_TO_CONTENT_MOBILE = 32;
const searchTextStyle: CSSProperties = {
  margin: 0,
  fontSize: 14,
  lineHeight: "20px",
  whiteSpace: "pre",
  fontFamily: "inherit",
};

function SearchPill({ value, onChange, onSubmit, onClear, isMobile }: { value: string; onChange: (v: string) => void; onSubmit: (fallback: string) => void; onClear: () => void; isMobile: boolean }) {
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const suggestion = SEARCH_SUGGESTIONS[suggestionIndex % SEARCH_SUGGESTIONS.length] ?? "";
  const rotating = !focused && !value && SEARCH_SUGGESTIONS.length > 1;
  // Grey guess after what's typed ("fo" -> "od"); Tab or → accepts it.
  const acceptGhost = () => onChange(value + ghost);

  useEffect(() => {
    if (!rotating) return;
    const t = setInterval(() => setSuggestionIndex(i => i + 1), SUGGESTION_HOLD * 1000);
    return () => clearInterval(t);
  }, [rotating]);

  // The text the last search ran on; the button is in its X state while the
  // bar still shows exactly that (typing or clearing flips it back to ↵).
  const [searchedValue, setSearchedValue] = useState<string | null>(null);
  const [actionHovered, setActionHovered] = useState(false);
  const searched = !!value && searchedValue === value;
  // Grey guess after what's typed; hidden once that text has been searched
  // (Enter on "new media" shouldn't keep offering "new media design").
  const ghost = focused && value && !searched ? completionSuffix(value) : "";
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searched) return onClear();
    // An empty bar searches the showing suggestion, which then fills the bar.
    setSearchedValue(value.trim() ? value : suggestion);
    onSubmit(suggestion);
  };
  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      style={{
        ...(isMobile
          ? { margin: `0 auto ${SEARCH_TO_CONTENT_MOBILE}px`, width: SEARCH_WIDTH, maxWidth: `calc(100% - ${GRID_SIDE_PAD * 2}px)` }
          : // Centered with auto margins, not translateX(-50%): a -50% shift
            // lands on a half pixel at odd viewport widths, which blurs the
            // icon strokes and knocks the X off-center.
            { position: "fixed", top: NAV_TOP_HOME + SEARCH_TOP_OFFSET, left: 0, right: 0, marginInline: "auto", zIndex: 50, width: SEARCH_WIDTH }),
        boxSizing: "border-box",
        height: SEARCH_HEIGHT,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 24,
        padding: "0 12px 0 20px", // height comes from SEARCH_HEIGHT; content is centered
        borderRadius: 100,
        background: "var(--color-button-primary-default)",
        // Same backdrop blur as the main navigation pill.
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <label style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0, cursor: "text" }}>
        <span style={{ ...searchTextStyle, color: "var(--color-text-secondary)" }}>show me</span>
        <span style={{ position: "relative", display: "block", flex: 1, height: 20, minWidth: 0, overflow: "hidden" }}>
          {!value && (
            <AnimatePresence initial={false}>
              <motion.span
                key={suggestionIndex}
                aria-hidden
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: SUGGESTION_ROLL, ease: SUGGESTION_EASE }}
                style={{ ...searchTextStyle, position: "absolute", left: 0, top: 0, color: "var(--color-text-primary)", pointerEvents: "none" }}
              >
                {suggestion}
              </motion.span>
            </AnimatePresence>
          )}
          {ghost && (
            <span aria-hidden style={{ ...searchTextStyle, position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
              <span style={{ visibility: "hidden" }}>{value}</span>
              {/* Completion chip: 2px after the typed text, surface-2 fill. */}
              <span
                style={{
                  display: "inline-block",
                  marginLeft: 2,
                  padding: "0 4px 0 0",
                  borderRadius: 4,
                  background: "var(--color-surface-layer2)",
                  color: "var(--color-text-secondary)",
                }}
              >
                {ghost}
              </span>
            </span>
          )}
          <input
            type="search"
            className="elsewhere-search-input"
            value={value}
            aria-label={`Search, for example ${suggestion}`}
            onFocus={() => {
              setFocused(true);
              void preloadSearchModel().catch(() => {});
            }}
            onBlur={() => setFocused(false)}
            onChange={e => onChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Escape") return onClear();
              const caretAtEnd = e.currentTarget.selectionStart === value.length && e.currentTarget.selectionEnd === value.length;
              if (ghost && caretAtEnd && (e.key === "Tab" || e.key === "ArrowRight")) {
                e.preventDefault();
                acceptGhost();
              }
            }}
            style={{
              ...searchTextStyle,
              position: "absolute",
              inset: 0,
              width: "100%",
              padding: 0,
              border: 0,
              outline: "none",
              background: "transparent",
              color: "var(--color-text-primary)",
            }}
          />
        </span>
      </label>
      <div style={{ width: RETURN_SIZE, height: RETURN_SIZE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <motion.button
          type="submit"
          aria-label={searched ? "Clear search" : "Search"}
          data-surface="1"
          onMouseEnter={() => setActionHovered(true)}
          onMouseLeave={() => setActionHovered(false)}
          initial={false}
          // The circle itself morphs 32 -> 20 (and its fill) between states.
          animate={{ width: searched ? CANCEL_SIZE : RETURN_SIZE, height: searched ? CANCEL_SIZE : RETURN_SIZE }}
          transition={FRAME_TRANSITION}
          style={{
            position: "relative",
            padding: 0,
            border: 0,
            borderRadius: 24,
            overflow: "hidden",
            // ↵: button/primary default -> hover. X: button/primary/label ->
            // label hover-press.
            background: searched
              ? actionHovered
                ? "var(--color-button-primary-label-hover-press)"
                : "var(--color-button-primary-label)"
              : actionHovered
                ? "var(--color-button-primary-hover)"
                : "var(--color-button-primary-default)",
            transition: `background ${FRAME_DURATION * 1000}ms ease-in-out`,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          {/* Only the icons move, inside the circle. Searching: ↵ rises up
              and fades out as the X rises into center. Clearing: the X falls
              down and fades out as ↵ falls back into center. Each sits in a
              full-size, flex-centered layer, so it stays centered at either
              circle size. */}
          <motion.span
            aria-hidden
            initial={false}
            animate={{ y: searched ? -ACTION_RISE : 0, opacity: searched ? 0 : 1 }}
            transition={ICON_TRANSITION}
            style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg width={RETURN_ICON_SIZE} height={RETURN_ICON_SIZE} viewBox={icons.navigation["corner-down-left"].viewBox} fill="none" style={{ display: "block" }}>
              <path
                d={icons.navigation["corner-down-left"].paths[0].d}
                stroke="var(--color-button-primary-label)"
                strokeWidth={RETURN_ICON_STROKE}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.span>
          <motion.span
            aria-hidden
            initial={false}
            animate={{ y: searched ? 0 : ACTION_RISE, opacity: searched ? 1 : 0 }}
            transition={ICON_TRANSITION}
            style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <svg width={CANCEL_ICON_SIZE} height={CANCEL_ICON_SIZE} viewBox={icons.navigation.x.viewBox} fill="none" style={{ display: "block" }}>
              <path
                d={icons.navigation.x.paths[0].d}
                stroke="#E1E1E1"
                strokeOpacity={0.9}
                strokeWidth={CANCEL_ICON_STROKE}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.span>
        </motion.button>
      </div>
    </form>
  );
}

const ALL_ITEMS = ELSEWHERE_GALLERY.flatMap(section => section.items);
// "all" / "all images": every photo (no widgets like the Spotify player).
const ALL_IMAGES = ALL_ITEMS.filter(item => !item.widget);
const isShowAll = (q: string) => SHOW_ALL_QUERIES.includes(q.trim().toLowerCase().replace(/\s+/g, " "));
const VISIBLE = ELSEWHERE_GALLERY.slice(0, VISIBLE_SECTIONS);

export default function Elsewhere() {
  const isMobile = useIsMobile();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GalleryItem[] | null>(null); // null = not searching
  const [searching, setSearching] = useState(false);
  const searchId = useRef(0);

  const clear = () => {
    searchId.current++;
    setQuery("");
    setResults(null);
    setSearching(false);
  };
  // Live results while typing: keyword hits only (instant, no AI). A partial
  // word uses its grey completion ("fo" -> "food"). No hits leaves the normal
  // gallery up rather than flashing "nothing" mid-word; Enter still runs the
  // full search (AI included).
  const handleType = (v: string) => {
    if (!v.trim()) return clear();
    setQuery(v);
    searchId.current++; // drop any AI search still in flight
    setSearching(false);
    if (isShowAll(v)) return setResults(ALL_IMAGES);
    let hits = keywordSearch(ALL_ITEMS, v);
    if (!hits.length) {
      const guess = completionSuffix(v);
      if (guess && isShowAll(v + guess)) return setResults(ALL_IMAGES);
      if (guess) hits = keywordSearch(ALL_ITEMS, v + guess);
    }
    setResults(hits.length ? hits.map(r => r.item) : null);
  };
  // An empty bar searches the suggestion it's showing. Tag/keyword hits are
  // the whole answer (instant); the AI models only run when nothing matches.
  const runSearch = async (fallback: string) => {
    const q = query.trim() || fallback.trim();
    if (!q) return clear();
    if (!query.trim()) setQuery(q);
    const id = ++searchId.current;
    if (isShowAll(q)) {
      setResults(ALL_IMAGES);
      return setSearching(false);
    }
    const keywordHits = keywordSearch(ALL_ITEMS, q);
    setResults(keywordHits.map(r => r.item));
    if (keywordHits.length) return setSearching(false);
    setSearching(true);
    try {
      const ranked = await semanticSearch(ALL_ITEMS, q);
      if (id === searchId.current) setResults(ranked.map(r => r.item));
    } catch (err) {
      console.warn("[Elsewhere] AI search unavailable", err);
    } finally {
      if (id === searchId.current) setSearching(false);
    }
  };
  return (
    <div
      className="relative min-h-screen"
      style={{
        containerType: "inline-size",
        fontFamily: "var(--text-font\\/default)",
        // Everything on Elsewhere reads lowercase.
        textTransform: "lowercase",
        paddingTop: isMobile ? MOBILE_CONTENT_TOP : DESKTOP_CONTENT_TOP,
        paddingBottom: CONTENT_BOTTOM,
      }}
    >
      <style>{`.elsewhere-featured-row::-webkit-scrollbar { display: none; }
.elsewhere-search-input::-webkit-search-cancel-button { display: none; }
.elsewhere-search-input, .elsewhere-search-input::placeholder { text-transform: lowercase; }
.elsewhere-mention { font-weight: 600; color: var(--color-text-secondary); }
.elsewhere-mention:hover:not(:active), .elsewhere-link-invert:hover:not(:active) { color: var(--color-surface-primary); }`}</style>
      <SearchPill value={query} onChange={handleType} onSubmit={runSearch} onClear={clear} isMobile={isMobile} />
      {results ? (
        <div style={{ display: "flex", flexDirection: "column", gap: CAPTION_GAP }}>
          {results.length === 0 && (
            <p style={{ ...subtitleStyle, paddingLeft: isMobile ? GRID_SIDE_PAD : GRID_INSET }}>
              {searching ? "Looking…" : `Nothing for “${query.trim()}” yet.`}
            </p>
          )}
          <GridSection items={results} isMobile={isMobile} />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: ROW_GAP }}>
          {VISIBLE.map((section, i) =>
            section.layout === "featured" ? (
              <FeaturedSection key={i} {...section} isMobile={isMobile} />
            ) : (
              <GridSection key={i} items={section.items} isMobile={isMobile} />
            )
          )}
        </div>
      )}
      <MadeWithNote />
    </div>
  );
}

// Sign-off under every gallery and search result (Figma 6265:3893).
// Label/Default 14/20, text/secondary, centered; "@cafe w" is semibold.
// Opts out of the page's lowercase so it always reads exactly as written.
const noteBold = (weight: number): CSSProperties => ({ fontWeight: weight });
function MadeWithNote() {
  return (
    <div
      style={{
        marginTop: NOTE_GAP,
        padding: `0 ${GRID_SIDE_PAD}px`,
        textAlign: "center",
        fontSize: "var(--text-size\\/extra-small)",
        lineHeight: "20px",
        color: "var(--color-text-secondary)",
        textTransform: "none",
      }}
    >
      <p style={{ margin: 0 }}>
        built in an afternoon{" "}
        {/* Same cursor image card as the Home masthead links. */}
        <CursorFollow follower={<LinkPreview src={cafewCover} />} style={noteBold(600)}>
          <a href="https://cafew.com/" target="_blank" rel="noopener noreferrer" className="link-highlight elsewhere-link-invert">
            @cafe w
          </a>
        </CursorFollow>
        , don’t mind the occasional odd search :D
      </p>
    </div>
  );
}
