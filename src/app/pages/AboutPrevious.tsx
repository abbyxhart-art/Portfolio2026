import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import gsap from "gsap";
import { motion, useAnimationControls } from "@/lib/motion";
import icons from "../../assets/icons/icons.json";
import ShortcutButton from "../components/ShortcutButton";
import { useIsMobile } from "../components/ui/use-mobile";
import { useKeySequence } from "../hooks/useKeySequence";
import SpotifyPlayer from "../components/about/SpotifyPlayer";
import configPhoto from "../../assets/project/about/config.JPG";
import sellingPhoto from "../../assets/project/about/art_1.JPG";
import visitingPhoto from "../../assets/project/about/visiting.JPG";
import runningPhoto from "../../assets/project/about/marathon.JPEG";
import posingPhoto from "../../assets/project/about/posing.JPEG";
import figmaingPhoto from "../../assets/project/about/about_3.png";

// Figma (About, 5964:1125). Spacing comes from a theoretical 12-column grid
// — 24px gutters, 24px side margins — but nothing is laid out with CSS
// Grid: blocks are sized and offset in whole columns with span()/offset()
// below. COL is one column's width, read off the page's content box
// (100cqw inside the container-type wrapper in About()).
const COLUMNS = 12;
const GUTTER = 24;
const SIDE_MARGIN = 24;
const COL = `((100cqw - ${GUTTER * (COLUMNS - 1)}px) / ${COLUMNS})`;
// Width of `n` columns plus the gutters between them.
const span = (n: number) => `calc(${COL} * ${n} + ${GUTTER * (n - 1)}px)`;
// Distance from the content's left edge to the start of column `n + 1`.
const offset = (n: number) => `calc(${COL} * ${n} + ${GUTTER * n}px)`;

// Figma: content starts 131px from the top and ends 150px from the bottom.
const ABOUT_TOP = 131;
const ABOUT_BOTTOM = 150;
const MOBILE_TOP = 120;
// Figma's 64px section gap (bio → contact/current → image).
const SECTION_GAP = "var(--gap-section)";

const FONT = "'SF Pro Display', sans-serif";
// Label/Small: "hi", "Contact", "Current".
const labelStyle: CSSProperties = { margin: 0, fontSize: 12, lineHeight: "20px", letterSpacing: 0.108 };
const paragraphStyle: CSSProperties = { margin: 0, fontSize: "var(--typography-body-default-font-size)", lineHeight: 1.5 };

// Sits one gutter left of the heading, centered on its line. Each hover
// spins it one full turn from 0, so it always settles back where it started.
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
        right: `calc(100% + ${GUTTER}px)`,
        top: "calc(50% - 22px)",
      }}
    >
      {icons.system.star.paths.map((p, i) => (
        <path key={i} d={p.d} fill="currentColor" />
      ))}
    </motion.svg>
  );
}

// "exciting" trades places with the next of these on each hover, cycling
// through them in order, and returns to "exciting" when the cursor leaves.
const RESTING_WORD = "exciting";
const SWAP_WORDS = ["challenging", "rewarding", "surprising"];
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
    // the hover area keeps the widest word's width — a short swap never
    // slides out from under the cursor and flickers back.
    <span
      style={{ display: "inline-grid", color: "var(--color-text-primary)" }}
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

function Bio({ showMark }: { showMark: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 17 }}>
      <p style={{ ...labelStyle, color: "var(--color-text-secondary)" }}>hi</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ position: "relative" }}>
          {showMark && <StarMark />}
          <p style={{ margin: 0, fontSize: 24, fontWeight: 400, lineHeight: 1.25, color: "var(--color-text-primary)" }}>
            i’m abby
          </p>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            color: "var(--color-text-secondary)",
          }}
        >
          <p style={paragraphStyle}>
            <span style={{ color: "var(--color-text-primary)" }}>i’m a product designer / creative technologist </span>
            shaping ideas into outcomes. <br /> my favorite creations feel considered, be it experiences or motion or dashboards!
          </p>
          <p style={paragraphStyle}>
            I think <em>a lot</em>. Design carries the weight of people, aesthetics, and functionality. <br />that's why i find it <SwapWord />
          </p>
          <p style={paragraphStyle}>
            I studied New Media Design at RIT + minors in Design &amp; Development and Fine Arts.
          </p>
        </div>
      </div>
    </div>
  );
}

const LINKEDIN_URL = "https://linkedin.com/in/abbyxhart";
const INSTAGRAM_URL = "https://instagram.com/abbyxhart";
const EMAIL_URL = `mailto:abbyxhart@gmail.com?subject=${encodeURIComponent("hi! let's chat about __")}`;
const openExternal = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

function ContactIcon({ icon, viewBox, stroke = false }: { icon: { viewBox: string; paths: { d: string }[] }; viewBox?: string; stroke?: boolean }) {
  return (
    <svg width="100%" height="100%" viewBox={viewBox ?? icon.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
      {icon.paths.map((p, i) =>
        stroke ? (
          <path key={i} d={p.d} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path key={i} d={p.d} fill="currentColor" />
        )
      )}
    </svg>
  );
}

// Keycaps keep their capitals despite the page-wide lowercase, matching
// Home's shortcut buttons.
const keycapCaseStyle: CSSProperties = { textTransform: "none" };

function Contact() {
  useKeySequence("h", "i", () => openExternal(EMAIL_URL));
  useKeySequence("c", "v", () => openExternal(LINKEDIN_URL));
  useKeySequence("a", "x", () => openExternal(INSTAGRAM_URL));

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 23 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
        <p style={{ ...labelStyle, color: "var(--color-text-secondary)" }}>Contact</p>
        <p style={{ ...labelStyle, color: "var(--color-text-tertiary)" }}>(most to least used)</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <ShortcutButton
          size="small"
          style={keycapCaseStyle}
          keys={["H", "I"]}
          aria-label="Email"
          onClick={() => openExternal(EMAIL_URL)}
          // Same viewBox crop as the Footer's email icon.
          icon={<ContactIcon icon={icons.social.email} viewBox="1 1 16 16" stroke />}
        />
        <ShortcutButton
          size="small"
          style={keycapCaseStyle}
          keys={["C", "V"]}
          aria-label="LinkedIn"
          onClick={() => openExternal(LINKEDIN_URL)}
          icon={<ContactIcon icon={icons.social.linkedin} />}
        />
        <ShortcutButton
          size="small"
          style={keycapCaseStyle}
          keys={["A", "X"]}
          aria-label="Instagram"
          onClick={() => openExternal(INSTAGRAM_URL)}
          // Same 18x18 crop as Home's Instagram button.
          icon={<ContactIcon icon={icons.social.instagram} viewBox="0 0 18 18" />}
        />
      </div>
    </div>
  );
}

// "Current" activities, in Figma's row-by-row order. Hovering one swaps the
// image placeholder below to its photo, or to its color if it has none.
// `caption` replaces the default image caption; `narrow` shrinks the
// rectangle to a two-column box for square/portrait content.
type CurrentItem = {
  label: string;
  color: string;
  photo?: string;
  alt?: string;
  caption?: ReactNode;
  narrow?: boolean;
};

const POSING_IG_URL = "https://www.instagram.com/leah__1314/";
const MIGGI_IG_URL = "https://www.instagram.com/instamiggi/";
// Highlighted handle in a caption, linking to that account.
const captionLinkStyle: CSSProperties = { color: "var(--color-text-primary)", textDecoration: "none" };

const CURRENT_ITEMS: CurrentItem[] = [
  {
    label: "visiting",
    color: "#009dff",
    photo: visitingPhoto,
    alt: "A group of friends outside in a city park",
    caption: "san francisco [config 2026]",
  },
  {
    label: "selling",
    color: "linear-gradient(to left, #364ef5, #23cb71, white)",
    photo: sellingPhoto,
    alt: "Hand-painted Nike sneakers",
    caption: "had a 5 star etsy",
    narrow: true,
  },
  {
    label: "running",
    color: "linear-gradient(to left, red, #ff6439, #ffefeb)",
    photo: runningPhoto,
    alt: "Ringing the finisher bell at the Cleveland Marathon",
    caption: "completed 26.2 miles",
  },
  {
    label: "figma-ing",
    color: "#c2a65a",
    photo: figmaingPhoto,
    alt: "Miggi and New Media Club",
    caption: (
      <>
        chilling with rit alum @{" "}
        <a href={MIGGI_IG_URL} target="_blank" rel="noopener noreferrer" style={captionLinkStyle}>
          miggi
        </a>
      </>
    ),
  },
  {
    label: "posing",
    color: "#ae77d5",
    photo: posingPhoto,
    alt: "Portrait photographed by @leah__1314",
    caption: (
      <>
        posing for @{" "}
        <a href={POSING_IG_URL} target="_blank" rel="noopener noreferrer" style={captionLinkStyle}>
          leah__1314
        </a>
      </>
    ),
  },
  { label: "listening", color: "#aeff00", caption: "best instrumentals for locking in", narrow: true },
];

// The last hovered item's color sticks until another item is hovered.
function Current({ onHover }: { onHover: (index: number) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 29 }}>
      <p style={{ ...labelStyle, color: "var(--color-text-secondary)" }}>Current</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, max-content)", columnGap: 50, rowGap: 18 }}>
        {CURRENT_ITEMS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            onMouseEnter={() => onHover(i)}
            onFocus={() => onHover(i)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: 0,
              border: "none",
              background: "none",
              cursor: "default",
              fontFamily: FONT,
              ...paragraphStyle,
              color: "var(--color-text-secondary)",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ width: 4, height: 4, flexShrink: 0, borderRadius: "50%", background: item.color }} />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const PLACEHOLDER_FILL = "#d9d9d9";
const PLACEHOLDER_FADE = "opacity 400ms cubic-bezier(0.33, 0, 0, 1)";
// "listening" swaps the rectangle for the playlist player. Items marked
// `narrow` shrink the rectangle to a two-column square-ish box, slid over to
// start on the caption's column.
const LISTENING_INDEX = CURRENT_ITEMS.findIndex(item => item.label === "listening");
// Caption for the default Config photo (shown if it's clicked before any
// Current item is hovered).
const DEFAULT_CAPTION = "me + troy + charlotte";
const PLACEHOLDER_RESIZE = "left 450ms cubic-bezier(0.33, 0, 0, 1), width 450ms cubic-bezier(0.33, 0, 0, 1)";
// Caption rises into its mask the way Home's masthead lines do (same
// rotation, duration and ease as Home's LETTER_* reveal).
const CAPTION_START_ROTATION = 10;
const CAPTION_DURATION = 0.3;
const CAPTION_EASE = "power4.out";

// Figma: title starts at the image's third column; placeholder is 566x275.
// One fill layer per Current item stacked over the default gray, so even
// the gradient fills crossfade. The caption stays hidden (its space still
// reserved) until the placeholder is clicked or a Current item is hovered,
// then stays up.
// One caption line: the item's dot color and caption (itemKey -1 = default).
// 8px dot gap, same as the Current items, so the caption's text lines up
// with theirs (Figma has 10).
function CaptionRow({ itemKey, rowRef }: { itemKey: number; rowRef: Ref<HTMLDivElement> }) {
  const item = itemKey >= 0 ? CURRENT_ITEMS[itemKey] : null;
  return (
    <div ref={rowRef} style={{ gridArea: "1 / 1", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 4, height: 4, flexShrink: 0, borderRadius: "50%", background: item?.color ?? PLACEHOLDER_FILL }} />
      <p style={{ ...paragraphStyle, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>
        {item?.caption ?? DEFAULT_CAPTION}
      </p>
    </div>
  );
}

function ImagePlaceholder({ active, mobile }: { active: number | null; mobile: boolean }) {
  const [clicked, setClicked] = useState(false);
  const captionShown = clicked || active !== null;
  const listening = active === LISTENING_INDEX;
  const activeItem = active !== null ? CURRENT_ITEMS[active] : null;
  const narrow = !!activeItem?.narrow && !mobile;
  const captionRef = useRef<HTMLDivElement>(null);

  // Caption flip: once the caption is up, switching items rises the new
  // caption into the mask while the old one rises out above it. -1 is the
  // default (nothing hovered yet) caption. The current/exiting pair is
  // updated during render, not in an effect, so the two rows can never
  // briefly share a key (which left orphaned rows stacked on fast hovers).
  const captionKey = active ?? -1;
  const [rows, setRows] = useState<{ current: number; exiting: number | null; shown: boolean }>({
    current: captionKey,
    exiting: null,
    shown: captionShown,
  });
  if (rows.current !== captionKey || rows.shown !== captionShown) {
    // The first reveal (below) brings the whole caption up instead.
    const flip = rows.current !== captionKey && rows.shown;
    setRows({ current: captionKey, exiting: flip ? rows.current : rows.exiting, shown: captionShown });
  }
  const enterRowRef = useRef<HTMLDivElement>(null);
  const exitRowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const { current, exiting } = rows;
    if (exiting === null) return;
    const tl = gsap.timeline({
      onComplete: () => setRows(r => (r.current === current && r.exiting === exiting ? { ...r, exiting: null } : r)),
    });
    tl.fromTo(
      enterRowRef.current,
      { yPercent: 100, rotation: CAPTION_START_ROTATION, opacity: 0 },
      { yPercent: 0, rotation: 0, opacity: 1, duration: CAPTION_DURATION, ease: CAPTION_EASE },
      0
    );
    // Leaves from wherever it is, in case it was still entering.
    tl.to(
      exitRowRef.current,
      { yPercent: -100, rotation: -CAPTION_START_ROTATION, opacity: 0, duration: CAPTION_DURATION, ease: CAPTION_EASE },
      0
    );
    return () => {
      tl.kill();
    };
  }, [rows.current, rows.exiting]);

  useEffect(() => {
    if (!captionShown || !captionRef.current) return;
    const tween = gsap.fromTo(
      captionRef.current,
      { yPercent: 100, rotation: CAPTION_START_ROTATION, opacity: 0 },
      { yPercent: 0, rotation: 0, opacity: 1, duration: CAPTION_DURATION, ease: CAPTION_EASE }
    );
    return () => {
      tween.kill();
    };
  }, [captionShown]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      <div style={{ overflow: "hidden", marginLeft: mobile ? 0 : offset(2) }} aria-hidden={!captionShown}>
        {/* Entering and exiting rows share one grid cell. */}
        <div ref={captionRef} style={{ display: "grid", opacity: 0 }}>
          {rows.exiting !== null && <CaptionRow key={rows.exiting} rowRef={exitRowRef} itemKey={rows.exiting} />}
          <CaptionRow key={rows.current} rowRef={enterRowRef} itemKey={rows.current} />
        </div>
      </div>
      {/* The outer box holds the full 566x275 slot so nothing below moves
          when the rectangle narrows. */}
      <div style={{ position: "relative", aspectRatio: "566 / 275" }}>
        <div
          onClick={() => setClicked(true)}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: narrow ? offset(2) : 0,
            width: narrow ? span(2) : "100%",
            borderRadius: 12,
            overflow: "hidden",
            background: PLACEHOLDER_FILL,
            transition: PLACEHOLDER_RESIZE,
          }}
        >
          {/* Default fill, before any Current item is hovered. */}
          <img
            src={configPhoto}
            alt="Abby, Troy, and Charlotte at Config"
            draggable={false}
            className="absolute inset-0 size-full object-cover"
            style={{ opacity: active === null ? 1 : 0, transition: PLACEHOLDER_FADE }}
          />
          {CURRENT_ITEMS.map((item, i) => (
            <div
              key={item.label}
              className="absolute inset-0"
              style={{ background: item.color, opacity: active === i ? 1 : 0, transition: PLACEHOLDER_FADE }}
            />
          ))}
          {CURRENT_ITEMS.map(
            (item, i) =>
              item.photo && (
                <div
                  key={item.label}
                  className="absolute inset-0 overflow-hidden"
                  style={{ opacity: active === i ? 1 : 0, transition: PLACEHOLDER_FADE }}
                >
                  <img
                    src={item.photo}
                    alt={item.alt}
                    draggable={false}
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
              )
          )}
          {/* Always mounted so the playlist keeps its track and playback
              while another item is showing. */}
          <div
            className="absolute inset-0"
            aria-hidden={!listening}
            style={{ opacity: listening ? 1 : 0, pointerEvents: listening ? "auto" : "none", transition: PLACEHOLDER_FADE }}
          >
            <SpotifyPlayer />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AboutPrevious() {
  const isMobile = useIsMobile();
  const [activeCurrent, setActiveCurrent] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: "var(--color-surface-primary)" }}>
      <div
        style={{
          containerType: "inline-size",
          padding: isMobile
            ? `${MOBILE_TOP}px ${SIDE_MARGIN}px ${MOBILE_TOP}px`
            : `${ABOUT_TOP}px ${SIDE_MARGIN}px ${ABOUT_BOTTOM}px`,
          fontFamily: FONT,
          // The whole page reads lowercase, labels included.
          textTransform: "lowercase",
        }}
      >
        {/* Desktop: everything starts on column 5 and is 4 columns wide;
            Contact and Current take 2 columns each. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: SECTION_GAP,
            marginLeft: isMobile ? 0 : offset(4),
            width: isMobile ? "100%" : span(4),
          }}
        >
          <Bio showMark={!isMobile} />
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? SECTION_GAP : GUTTER }}>
            <div style={{ width: isMobile ? "100%" : span(2), flexShrink: 0 }}>
              <Contact />
            </div>
            <div style={{ width: isMobile ? "100%" : span(2), flexShrink: 0 }}>
              <Current onHover={setActiveCurrent} />
            </div>
          </div>
          <ImagePlaceholder active={activeCurrent} mobile={isMobile} />
        </div>
      </div>
    </div>
  );
}
