import { motion } from "@/lib/motion";
import { useState, useEffect, type ReactNode, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { useIsMobile } from "../components/ui/use-mobile";
import icons from "../../assets/icons/icons.json";
import { useNavigate } from "react-router";
import CursorTag, { CursorFollow } from "../components/CursorTag";
import { RoleMark } from "../components/layout/CornerMarks";
import ToggleIconButton from "../components/ToggleIconButton";
import aixelsVideo from "../../assets/project/aixels/SoundGrid_Match.mp4";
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
import { NAV_TOP_HOME } from "../navPosition";
import { INTRO_NAV_ANIMATION } from "../textReveal";

type BrandIcon = { viewBox?: string; d?: string; background: string; fill?: string; transform?: string; letter?: string };

type CardData = {
  title: string;
  tag1: string;
  tag2: string;
  tag3?: string;
  description: string;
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
    path: "/casestudy/capitol-aluminum",
    video: capitolVideo,
    cover: capitolCover,
  },
  {
    title: "FigBuild 2026",
    tag1: "Brand Activation",
    tag2: "Design Lead",
    tag3: "shipped",
    description: "A digital playground for students",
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
    path: "/casestudy/aixels",
    video: aixelsVideo,
    cover: aixelsCover,
  },
  {
    title: "Texas Mobile",
    tag1: "Product Design",
    tag2: "2024",
    description: "Replacing fragmented tools into one responsive interface",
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
            <path d={brandIcon.d} fill={brandIcon.fill ?? "#fff"} transform={brandIcon.transform} />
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
// the whole CARD_ASPECT_RATIO card, with the content (icon + title,
// description) laid over its bottom edge. The content block itself carries
// the black fade — at least MOBILE_CARD_FADE_HEIGHT tall, text pinned to its
// bottom — so no separate fade layer is needed. The Figma icon slot is a
// plain #4A4A4A square; projects with a mark show it there instead.
const MOBILE_CARD_FADE_HEIGHT = 200;
// 16px sides and bottom, matching the icon-to-title gap; nothing on top —
// the fade's own min height supplies the space above the text.
const MOBILE_CARD_PADDING = "0 16px 16px";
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
        aspectRatio: CARD_ASPECT_RATIO,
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
          <p style={{ margin: 0, fontSize: "var(--typography-body-default-font-size)", lineHeight: 1, color: "var(--color-text-primary)", whiteSpace: "nowrap" }}>{title}</p>
        </div>
        {description && (
          <p style={{ margin: 0, fontSize: "var(--typography-body-default-font-size)", lineHeight: MOBILE_CARD_BODY_LINE_HEIGHT, color: "rgba(252,251,255,0.6)" }}>{description}</p>
        )}
      </div>
    </div>
  );
}

// Desktop case-study card (Figma: Home Navigation — Static, 5979:4063):
// media on top with the caption below it — "title / tag" row, then the
// description at 50% — rather than laid over the media. On mobile it
// renders as a MobileCasestudyCard instead.
const CARD_MEDIA_HEIGHT = 600;
const CARD_MEDIA_RADIUS = 24;
const CARD_CAPTION_GAP = 16;
const CARD_CAPTION_ROW_GAP = 8; // Figma 6138:3152 "Titles": title row to description

// Desktop media is cover-cropped into the shared CARD_ASPECT_RATIO box —
// except `hero` (FigBuild's full-width card), which keeps a fixed
// CARD_MEDIA_HEIGHT — or `mediaAspectRatio`, which overrides the shared crop
// for one card.
function CasestudyCard({ video, cover, title, tag, description, isMobile, showFigmaLogo, brandIcon, hero, mediaAspectRatio, onSelect }: { video?: string; cover?: string; title: string; tag?: string; description?: string; isMobile?: boolean; showFigmaLogo?: boolean; brandIcon?: BrandIcon; hero?: boolean; mediaAspectRatio?: string; onSelect?: () => void }) {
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
  const mediaStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" };
  const card = (
    <div
      onClick={onSelect}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: CARD_CAPTION_GAP,
        cursor: onSelect ? "pointer" : "default",
        fontFamily: "'SF Pro Display', sans-serif",
        fontSize: "var(--typography-body-default-font-size)",
      }}
    >
      <div style={{ position: "relative", width: "100%", ...(hero ? { height: CARD_MEDIA_HEIGHT } : { aspectRatio: mediaAspectRatio ?? CARD_ASPECT_RATIO }), borderRadius: CARD_MEDIA_RADIUS, overflow: "hidden", backgroundColor: "#35353b" }}>
        {video ? (
          <video src={video} autoPlay loop muted playsInline style={mediaStyle} />
        ) : (
          cover && <img src={cover} alt={title} style={mediaStyle} />
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: CARD_CAPTION_ROW_GAP }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
          <p style={{ margin: 0, fontWeight: 500, lineHeight: 1.75, color: "var(--color-text-primary)" }}>{title}</p>
          {tag && (
            <>
              <p style={{ margin: 0, lineHeight: 1, color: "var(--color-text-light)" }}>/</p>
              <p style={{ margin: 0, lineHeight: 1.6, color: "var(--color-text-secondary)" }}>{tag}</p>
            </>
          )}
        </div>
        {description && <p style={{ margin: 0, lineHeight: 1, color: "#fff", opacity: 0.5 }}>{description}</p>}
      </div>
    </div>
  );
  // Clickable cards get the "open" cursor tag; placeholders stay plain.
  return onSelect ? <CursorTag label="open" style={{ display: "block" }}>{card}</CursorTag> : card;
}

// One theoretical desktop grid shared by the masthead and the case-study
// cards: 12 columns, 16px gutters, GRID_SIDE_PAD on each side. Cards span
// 8 or 4 columns; masthead blocks start on its column lines.
const GRID_COLUMNS = 12;
const GRID_GUTTER = 16;
const GRID_SIDE_PAD = 24;
const gridTemplate = `repeat(${GRID_COLUMNS}, 1fr)`;
// Mobile's single column keeps its own tighter gap between cards.
const MOBILE_CARD_GAP = 16;

// Every case-study card's media is cover-cropped into this one shared box so
// they all match — on mobile the hero included, on desktop all but the hero
// (see CasestudyCard). Change this to resize them all at once.
const CARD_ASPECT_RATIO = "3 / 4";

// The loading bar stays this one gray the whole time — the same fill as the
// card's media box, so bar and card read as one surface through the unfold.
const BAR_COLOR = "#35353b";
// As the unfold begins, the card's front face fades in over this, then the
// bar fades out over the same span, BAR_HANDOFF_OVERLAP in — the card is
// already solid underneath before the bar's edge goes, so neither shows
// through the other.
const BAR_HANDOFF_DURATION = 0.3;
const BAR_HANDOFF_OVERLAP = 0.15;

// A flat (zero-thickness) plane rotated to near-90° under CSS perspective
// foreshortens unevenly into a tapered trapezoid, not a clean rectangle.
// Giving the card a real box thickness sidesteps that — the loading "bar"
// is a separate face, pre-rotated 90° in local space, viewed dead-on when
// closed instead of at a raking angle.
const CARD_EDGE_THICKNESS = 4;

// How long the card's loading bar holds its flat-growth phase before it
// starts flipping open (see RevealCard's rotateX delay below).
const BAR_FLAT_DURATION = 0.7;
// The reveal (rotateX unfold) duration — name plate/subtext/LinkedIn fade in
// over this same span, landing together with the reveal's own end.
// Long and unhurried: the flip eases in gently, then spends most of its time
// settling (CARD_FLIP_EASE's long tail) rather than snapping flat.
const CARD_REVEAL_DURATION = 1.4;
const CARD_REVEAL_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const CARD_FLIP_EASE: [number, number, number, number] = [0.5, 0, 0.08, 1];
// The bar's growth: a soft start and a long, gliding finish.
const BAR_GROW_EASE: [number, number, number, number] = [0.45, 0, 0.12, 1];

// Desktop intro choreography: one sequence rather than separate animations
// handed off one after another. Each beat's start time is placed along an
// ease-in-out curve spanning INTRO_SPAN — beats start sparsely, crowd
// together through the middle, then thin out again — so the page arriving
// as a whole accelerates in and settles out like a single eased motion.
// Every beat's own animation is longer than the gap to the next, so they
// always overlap and nothing waits on anything else to finish.
// The nav and LinkedIn button only take beats when they animate in
// (INTRO_NAV_ANIMATION); otherwise the sequence opens on the text.
// The masthead fades up on the "text" beat. "shortcut" and "rightCard" no
// longer drive anything (there's no LinkedIn button, and only FigBuild
// unfolds) but keep their slots so the card beats' timing is unchanged.
const ALL_INTRO_BEATS = ["nav", "text", "shortcut", "leftCard", "rightCard", "restCards"] as const;
type IntroBeat = (typeof ALL_INTRO_BEATS)[number];
const INTRO_BEATS: readonly IntroBeat[] = INTRO_NAV_ANIMATION
  ? ALL_INTRO_BEATS
  : ALL_INTRO_BEATS.filter(beat => beat !== "nav" && beat !== "shortcut");
const INTRO_SPAN = 1.6;
// Desktop: FigBuild's unfold starts on the "text" beat, together with
// the masthead's fade-up, so the two read as one opening gesture. Its own
// "leftCard" beat (and "rightCard") no longer drive anything but keep their
// slots so the rest of the sequence's timing holds.
function introBeatAt(beat: IntroBeat) {
  const index = INTRO_BEATS.indexOf(beat);
  if (index < 0) return 0;
  const progress = index / (INTRO_BEATS.length - 1);
  // Inverse of easeInOutSine: the time at which that share of the beats
  // has started.
  return (INTRO_SPAN * Math.acos(1 - 2 * progress)) / Math.PI;
}
// How far before the intro card's unfold ends the mobile nav pill starts
// its own fade/rise (see MobileMainNav's PILL_REVEAL_*).
const MOBILE_NAV_REVEAL_LEAD = 0.2;

// Each card is a thin 3D box with two faces sharing one rotateX timeline: an
// edge face (the bar) and the real card content as the front face. Only one
// is ever visible, as a function of the same shared rotation — the bar isn't
// handing off to the card, it's the same box seen from a different side.
function RevealCard({ start, revealed, children }: { start: boolean; revealed: boolean; children: ReactNode }) {
  return (
    <div style={{ perspective: "1800px", perspectiveOrigin: "0% 0%" }}>
      {/* scaleX and rotateX are each ONE continuous tween, not a phase
          machine re-triggering partway through — a restart there read as
          "loading bar, [snap], card" instead of one motion. rotateX's
          `delay` holds it flat for the bar's growth before easing open. */}
      <motion.div
        initial={{ scaleX: 0, rotateX: -89.5 }}
        animate={{ scaleX: start ? 1 : 0, rotateX: start ? 0 : -89.5 }}
        transition={{
          scaleX: { duration: BAR_FLAT_DURATION + CARD_REVEAL_DURATION, ease: BAR_GROW_EASE },
          rotateX: { duration: CARD_REVEAL_DURATION, delay: start ? BAR_FLAT_DURATION : 0, ease: CARD_FLIP_EASE },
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
          transition={{ duration: BAR_HANDOFF_DURATION, ease: "easeOut" }}
          style={{ transform: `translateZ(${CARD_EDGE_THICKNESS / 2}px)`, backfaceVisibility: "hidden" }}
        >
          {children}
        </motion.div>

        {/* Edge face — pre-rotated 90° in local space so the group's own
            rotation cancels it out while closed. Hands off to the front face
            as the unfold begins (see BAR_HANDOFF_*), so its edge never
            lingers over the opening card. */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: revealed ? 0 : 1 }}
          transition={{ duration: BAR_HANDOFF_DURATION, delay: revealed ? BAR_HANDOFF_OVERLAP : 0, ease: "easeOut" }}
          style={{
            backgroundColor: BAR_COLOR,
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

// The intro (FigBuild) card's unfold; its onReveal drives the rest of the
// page's timing.
function IntroCard({ data, tag, brandIcon, isMobile, start, onReveal }: { data: CardData; tag?: string; brandIcon?: BrandIcon; isMobile: boolean; start: boolean; onReveal?: () => void }) {
  const navigate = useNavigate();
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
    if (revealed) onReveal?.();
  }, [revealed, onReveal]);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <RevealCard start={start} revealed={revealed}>
        <CasestudyCard
          video={data.video}
          cover={data.cover}
          title={data.title}
          tag={tag}
          description={data.description}
          isMobile={isMobile}
          showFigmaLogo
          brandIcon={brandIcon}
          hero
          onSelect={() => navigate(data.path)}
        />
      </RevealCard>
    </div>
  );
}

// Desktop layout (Figma: Home Navigation, 6113:1878). Everything below the
// nav sits in grid columns 3–10 as one stack, LAYOUT_GAP apart: masthead,
// FigBuild (8 columns), then a two-column masonry of 4-column cards.
// The stack's top is level with the nav's (fixed at NAV_TOP_HOME in
// columns 1–2).
const LAYOUT_GAP = 36;
const DESKTOP_CONTENT_COLUMNS = "3 / span 8";

// Name block (Figma 6139:3619): "Abby Hart" in Literata Light at 42px / 1.5, then the subtitle 8px below at 24px / 1.25.
// The block sits MASTHEAD_NAME_TO_DETAILS_GAP above the details row.
const MASTHEAD_NAME_FONT_FAMILY = "'Literata', Georgia, serif";
const MASTHEAD_NAME_FONT_SIZE = "2.625rem"; // 42px
const MASTHEAD_NAME_GAP = 8;
const MASTHEAD_NAME_TO_DETAILS_GAP = 64;
// One section gap, used twice so the rhythm matches: nav pill (44px tall,
// fixed at NAV_TOP_HOME) to the masthead, and the masthead's
// "This year / Open to roles!" rows to the FigBuild card. The nav and
// name mark stay put.
const SECTION_GAP = 80;
const NAV_PILL_HEIGHT = 44;
const DESKTOP_CONTENT_TOP = NAV_TOP_HOME + NAV_PILL_HEIGHT + SECTION_GAP;
const MASTHEAD_LABEL_GAP = 24; // Figma: label (leading-none) to its rows
const MASTHEAD_ROW_GAP = 7; // Figma: between rows
const MASTHEAD_COLUMN_GAP = 24; // Figma: "This year" to "Open to roles!"
const MASTHEAD_THIS_YEAR_WIDTH = 260;
const MASTHEAD_OPEN_WIDTH = 245;

const EMAIL = "abbyxhart@gmail.com";
const EMAIL_URL = `mailto:${EMAIL}`;
const LINKEDIN_URL = "https://linkedin.com/in/abbyxhart";
const FIGMA_CAMPUS_URL = "https://www.instagram.com/figmacampusleaders/";

const mastheadTextStyle: CSSProperties = {
  fontFamily: "'SF Pro Display', sans-serif",
  fontSize: "var(--typography-body-default-font-size)",
  lineHeight: 1.6,
  color: "var(--color-text-primary)",
};

// Two-row label block: secondary label, then its rows 24px below, 7px apart.
function MastheadList({ label, width, children }: { label: string; width: number; children: ReactNode }) {
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: MASTHEAD_LABEL_GAP, whiteSpace: "nowrap" }}>
      <p style={{ margin: 0, lineHeight: 1, color: "var(--color-text-secondary)" }}>{label}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: MASTHEAD_ROW_GAP }}>{children}</div>
    </div>
  );
}

const MASTHEAD_THIS_YEAR: { role: string; company: string; href?: string }[] = [
  { role: "Campus Leader", company: "Figma", href: FIGMA_CAMPUS_URL },
  { role: "Design Lead", company: "Magic Spell Studios" },
];

// The masthead (title and details row together) fades in while rising a
// subtle MASTHEAD_RISE px once `show` flips (the intro's "text" beat). The
// fade runs longer than the rise, so it reads mostly as a fade.
const MASTHEAD_RISE = 8;
const MASTHEAD_RISE_DURATION = 0.9;
const MASTHEAD_FADE_DURATION = 1.4;
const MASTHEAD_RISE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const MASTHEAD_FADE_EASE: [number, number, number, number] = [0.33, 0, 0.2, 1];

// Hovering the Figma link shows a preview box (Figma 6143:3963) that follows
// the cursor via CursorFollow. Instagram can't be embedded, so it's a
// placeholder fill until a screenshot goes in.
const LINK_PREVIEW_WIDTH = 150;
const LINK_PREVIEW_HEIGHT = 100;
const LINK_PREVIEW_RADIUS = 12;

const linkPreview = (
  <div
    aria-hidden
    style={{
      width: LINK_PREVIEW_WIDTH,
      height: LINK_PREVIEW_HEIGHT,
      borderRadius: LINK_PREVIEW_RADIUS,
      overflow: "hidden",
      background: "#D62BF1", // Figma placeholder fill (not the link pressed token)
    }}
  />
);

function Masthead({ show }: { show: boolean }) {
  const [emailCopied, setEmailCopied] = useState(false);
  const copyEmail = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    // Flip to "copied" right away so the link and tag change together.
    setEmailCopied(true);
    navigator.clipboard.writeText(EMAIL);
  };
  const mastheadRise = {
    initial: { opacity: 0, y: MASTHEAD_RISE },
    animate: show ? { opacity: 1, y: 0 } : { opacity: 0, y: MASTHEAD_RISE },
    transition: {
      opacity: { duration: MASTHEAD_FADE_DURATION, ease: MASTHEAD_FADE_EASE, delay: introBeatAt("text") },
      y: { duration: MASTHEAD_RISE_DURATION, ease: MASTHEAD_RISE_EASE, delay: introBeatAt("text") },
    },
  };
  return (
    // The stack's LAYOUT_GAP sits below this block; the margin tops it up so
    // the details row clears the first case study by SECTION_GAP.
    <div style={{ ...mastheadTextStyle, display: "flex", flexDirection: "column", gap: MASTHEAD_NAME_TO_DETAILS_GAP, marginBottom: SECTION_GAP - LAYOUT_GAP }}>
      <motion.div {...mastheadRise} style={{ display: "flex", flexDirection: "column", gap: MASTHEAD_NAME_GAP }}>
        <p style={{ margin: 0, fontFamily: MASTHEAD_NAME_FONT_FAMILY, fontWeight: 300, fontSize: "2.25rem", lineHeight: 1.5 }}>
          Abby Hart
        </p>
        <p style={{ margin: 0, fontSize: "1.125rem", lineHeight: 1.25, color: "var(--color-text-between)" }}>
          product designer following ideas across mediums and stages
        </p>
      </motion.div>
      <motion.div {...mastheadRise} style={{ display: "flex", gap: MASTHEAD_COLUMN_GAP }}>
        <MastheadList label="This year" width={MASTHEAD_THIS_YEAR_WIDTH}>
          {MASTHEAD_THIS_YEAR.map(({ role, company, href }) => (
            <p key={role} style={{ margin: 0 }}>
              <span style={{ color: "var(--color-text-between)" }}>{role}</span>
              <span style={{ color: "var(--color-text-light)", margin: "0 4px" }}>/</span>
              {href ? (
                <CursorFollow follower={linkPreview}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="link-highlight">
                    {company}
                  </a>
                </CursorFollow>
              ) : (
                <span style={{ color: "var(--color-text-between)" }}>{company}</span>
              )}
            </p>
          ))}
        </MastheadList>
        <MastheadList label="Open to roles!" width={MASTHEAD_OPEN_WIDTH}>
          <p style={{ margin: 0 }}>
            {/* Clicking copies the address instead of opening the mail
                client; the tag reads "copied :D" until the cursor leaves. */}
            <CursorTag
              label={emailCopied ? "copied :D" : "copy email"}
              onMouseLeave={() => setEmailCopied(false)}
            >
              <a
                href={EMAIL_URL}
                className="link-highlight"
                // Once copied, the link's fill matches the "copied :D" tag.
                style={emailCopied ? { background: "var(--color-link-pressed-background)" } : undefined}
                onClick={copyEmail}
              >
                Email
              </a>
            </CursorTag>
          </p>
          <p style={{ margin: 0 }}>
            <CursorTag label="new tab">
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link-highlight">LinkedIn</a>
            </CursorTag>
          </p>
        </MastheadList>
      </motion.div>
    </div>
  );
}

// Desktop masonry's opening card (Figma 6128:3122): a note on the
// surface-1 tile rather than a case study. The 51×40 block is Figma's own
// image placeholder.
function WelcomeCard() {
  return (
    <div
      style={{
        background: "var(--color-surface-layer1)",
        borderRadius: CARD_MEDIA_RADIUS,
        padding: 24,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 16,
        overflow: "hidden",
        fontFamily: "'SF Pro Display', sans-serif",
        fontSize: "var(--typography-body-default-font-size)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <p style={{ margin: 0, fontWeight: 500, lineHeight: 1.75, color: "var(--color-text-primary)" }}>
          Hi, welcome to my portfolio!
        </p>
        <p style={{ margin: 0, lineHeight: 1.6, color: "var(--color-text-secondary)" }}>
          My work spans products, visual identities, interactive exhibits, 3D... I like following ideas wherever they go and finding the right tools to make it happen.
        </p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
        <p style={{ margin: 0, fontWeight: 500, lineHeight: 1.75, color: "var(--color-text-between)" }}>Enjoy the scroll</p>
        <p style={{ margin: 0, lineHeight: 1, color: "var(--color-text-light)" }}>/</p>
        <p style={{ margin: 0, lineHeight: 1.6, color: "var(--color-text-secondary)" }}>Abby</p>
      </div>
    </div>
  );
}

// Mobile masthead (Figma: Home Scroll, 5894:3346 collapsed / 5894:3443
// expanded). Plain text, no reveal. Earlier rows open in place with a height
// tween so the cards below slide down to make room; every row's year stays
// hidden (faded out) until then.
const MOBILE_MASTHEAD_TOP = 48;
const MOBILE_MASTHEAD_BOTTOM = 40;
const MOBILE_LINE_HEIGHT = "24px";
const MOBILE_EXPERIENCE_ROW_GAP = 8;
const MOBILE_EXPERIENCE_GAP = 16; // Figma 24
const MOBILE_INTRO_GAP = 50; // Figma 54
const MOBILE_EXPAND_TRANSITION = { duration: 0.3, ease: CARD_REVEAL_EASE };
const MOBILE_COLLAPSE_TRANSITION = { duration: 0.5, ease: CARD_REVEAL_EASE };
const MOBILE_YEAR_FADE = "opacity 0.3s ease";

const MOBILE_THIS_YEAR = [
  { role: "Communities", company: "Figma Campus", year: "2026" },
  { role: "Games", company: "Magic Studios", year: "2026" },
];
const MOBILE_EARLIER = [
  { role: "Visuals", company: "RIT COS", year: "2023 - 2026" },
  { role: "Product & Systems", company: "Capitol", year: "2024" },
  { role: "Brands", company: "KaleidoscopeME", year: "2022" },
];

const mobileLabelStyle: CSSProperties = { margin: 0, fontSize: "var(--typography-body-default-font-size)", lineHeight: MOBILE_LINE_HEIGHT, color: "var(--color-text-tertiary)", whiteSpace: "nowrap" };
const mobileRowListStyle: CSSProperties = { display: "flex", flexDirection: "column", gap: MOBILE_EXPERIENCE_ROW_GAP };

function MobileExperienceLine({ role, company, year, yearShown }: { role: string; company: string; year: string; yearShown: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", width: "100%", whiteSpace: "nowrap" }}>
      <p style={{ margin: 0, fontSize: "var(--typography-body-default-font-size)", lineHeight: MOBILE_LINE_HEIGHT }}>
        <span style={{ color: "var(--color-text-primary)" }}>{role}</span>
        <span style={{ color: "var(--color-text-light)", margin: "0 4px" }}>/</span>
        <span style={{ color: "var(--color-text-secondary)" }}>{company}</span>
      </p>
      <p style={{ margin: 0, fontSize: 12, lineHeight: 1, color: "var(--color-text-tertiary)", opacity: yearShown ? 1 : 0, transition: MOBILE_YEAR_FADE }}>
        {year}
      </p>
    </div>
  );
}

function MobileMasthead() {
  const [expanded, setExpanded] = useState(false);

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
      <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 268 }}>
        <p style={{ margin: 0, fontSize: 24, fontWeight: 400, lineHeight: 1.25 }}>Abby Hart</p>
        <div style={{ fontSize: "var(--typography-body-default-font-size)", lineHeight: 1.7 }}>
          <p style={{ margin: 0 }}>Designer / Creative Tech</p>
          <p style={{ margin: 0 }}>I design and build digital products</p>
          <p style={{ margin: 0 }}>Prototypes, research, motion</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: MOBILE_EXPERIENCE_GAP }}>
        <p style={mobileLabelStyle}>{expanded ? "Experience" : "This year"}</p>

        <div>
          <div style={mobileRowListStyle}>
            {MOBILE_THIS_YEAR.map(line => (
              <MobileExperienceLine key={line.role} {...line} yearShown={expanded} />
            ))}
          </div>
          <motion.div
            initial={false}
            animate={{ height: expanded ? "auto" : 0 }}
            transition={expanded ? MOBILE_EXPAND_TRANSITION : MOBILE_COLLAPSE_TRANSITION}
            style={{ overflow: "hidden" }}
          >
            <div style={{ ...mobileRowListStyle, paddingTop: MOBILE_EXPERIENCE_ROW_GAP }}>
              {MOBILE_EARLIER.map(line => (
                <MobileExperienceLine key={line.role} {...line} yearShown={expanded} />
              ))}
            </div>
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
            animate={{ rotate: expanded ? -90 : 90 }}
            transition={MOBILE_EXPAND_TRANSITION}
            style={{ display: "flex" }}
          >
            {/* No onClick — the row above handles it via bubbling. */}
            <ToggleIconButton
              className="mobile-exp-toggle-btn"
              aria-expanded={expanded}
              aria-label={expanded ? "Hide earlier experience" : "Show earlier experience"}
            />
          </motion.span>
          <p style={mobileLabelStyle}>{expanded ? "Hide" : "Earlier"}</p>
        </div>
      </div>
    </div>
  );
}

export default function HomeTest() {
  const isMobile = useIsMobile();
  const [introStart, setIntroStart] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  // Desktop intro beats for the cards (see INTRO_BEATS).
  const [leftCardStart, setLeftCardStart] = useState(false);
  const [restCardsShow, setRestCardsShow] = useState(false);
  // Casestudies pill waits for the intro card's unfold to finish —
  // introReady fires as it begins, CARD_REVEAL_DURATION before it lands.
  const [introCardSettled, setIntroCardSettled] = useState(false);
  // 1-based index of the case-study card in view, for MobileCasestudyNav's
  // "N of M" counter.
  const [activeCasestudy, setActiveCasestudy] = useState(1);
  const navigate = useNavigate();

  // Everything downstream (nav morph, masthead Introduction -> Experience
  // cascade) is timed off this one moment.
  useEffect(() => {
    const t = setTimeout(() => setIntroStart(true), 100);
    return () => clearTimeout(t);
  }, []);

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

  useEffect(() => {
    if (!introStart) return;
    const timers = [
      setTimeout(() => setLeftCardStart(true), introBeatAt("text") * 1000),
      setTimeout(() => setRestCardsShow(true), introBeatAt("restCards") * 1000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [introStart]);

  // The nav is the intro's first beat — it appears the moment the
  // sequence starts.
  useEffect(() => {
    if (!introStart) return;
    document.dispatchEvent(new CustomEvent("home:nav:expand"));
  }, [introStart]);

  // Desktop: the remaining cards are the intro's last beat. Mobile: they
  // follow the FigBuild card's unfold, as before.
  const restCardsVisible = isMobile ? introReady : restCardsShow;
  // Desktop: the remaining cards arrive in the masthead's own language — the
  // same long fade and subtle rise (MASTHEAD_*) — so text, hero and cards
  // feel like one continuous motion. Mobile keeps its plain fade.
  const cardFade = isMobile
    ? {
        initial: { opacity: 0 },
        animate: { opacity: restCardsVisible ? 1 : 0 },
        transition: { duration: 0.6, ease: [0.33, 0, 0, 1] as const, delay: introReady ? 0.5 : 0 },
      }
    : {
        initial: { opacity: 0, y: MASTHEAD_RISE },
        animate: restCardsVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: MASTHEAD_RISE },
        transition: {
          opacity: { duration: MASTHEAD_FADE_DURATION, ease: MASTHEAD_FADE_EASE },
          y: { duration: MASTHEAD_RISE_DURATION, ease: MASTHEAD_RISE_EASE },
        },
      };

  // Each card is built once and placed by the layout below: desktop's
  // masonry (Figma 6113:1878) or mobile's single column.
  // FigBuild is the intro card (loading bar, then unfold); its onReveal
  // drives the rest of the page's timing.
  const figbuildCard = (
    <div data-casestudy-card>
      <IntroCard
        data={CARD_DATA[2]}
        tag={isMobile ? undefined : "Shipped 2026"}
        isMobile={isMobile}
        start={isMobile ? introStart : leftCardStart}
        onReveal={() => setIntroReady(true)}
      />
    </div>
  );
  // Only FigBuild unfolds; Gentle Monster just fades in with the rest.
  const gentleMonsterCard = (
    <motion.div data-casestudy-card {...cardFade}>
      <CasestudyCard
        video={CARD_DATA[0].video}
        cover={CARD_DATA[0].cover}
        title={CARD_DATA[0].title}
        tag="Handed Off 2024"
        description={CARD_DATA[0].description}
        isMobile={isMobile}
        showFigmaLogo
        brandIcon={{ viewBox: icons.brands.gentlemonster.viewBox, d: icons.brands.gentlemonster.paths[0].d, background: "var(--color-surface-primary)" }}
        mediaAspectRatio="400 / 230"
        onSelect={() => navigate(CARD_DATA[0].path)}
      />
    </motion.div>
  );
  const aixelsCard = (
    <motion.div data-casestudy-card {...cardFade}>
      <CasestudyCard
        video={CARD_DATA[3].video}
        cover={CARD_DATA[3].cover}
        title={CARD_DATA[3].title}
        tag="Hackathon Winner 2026"
        description={CARD_DATA[3].description}
        isMobile={isMobile}
        showFigmaLogo
        brandIcon={{ viewBox: icons.brands.aixels.viewBox, d: icons.brands.aixels.paths[0].d, background: "#2F0023", fill: "#FF00D0" }}
        mediaAspectRatio="1 / 1"
        onSelect={() => navigate(CARD_DATA[3].path)}
      />
    </motion.div>
  );
  const texasCard = (
    <motion.div data-casestudy-card {...cardFade}>
      <CasestudyCard
        video={CARD_DATA[4].video}
        cover={CARD_DATA[4].cover}
        title={CARD_DATA[4].title}
        description={CARD_DATA[4].description}
        isMobile={isMobile}
        showFigmaLogo
        brandIcon={{ viewBox: icons.brands.texid.viewBox, d: icons.brands.texid.paths[0].d, background: "var(--color-surface-primary)" }}
        onSelect={() => navigate(CARD_DATA[4].path)}
      />
    </motion.div>
  );
  const capitolCard = (
    <motion.div data-casestudy-card {...cardFade}>
      <CasestudyCard
        video={CARD_DATA[1].video}
        cover={CARD_DATA[1].cover}
        title={CARD_DATA[1].title}
        description={CARD_DATA[1].description}
        isMobile={isMobile}
        showFigmaLogo
        brandIcon={{ background: "var(--color-surface-primary)", letter: "C" }}
        onSelect={() => navigate(CARD_DATA[1].path)}
      />
    </motion.div>
  );

  const masonryColumn: CSSProperties = { flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: LAYOUT_GAP };

  return (
    <div className="relative min-h-screen">

      <MobileCasestudyNav show={introCardSettled} current={activeCasestudy} total={CARD_DATA.length} />

      <div style={{ position: "relative", zIndex: 1 }}>

      {isMobile ? (
        <>
          <MobileMasthead />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: MOBILE_CARD_GAP,
              paddingLeft: GRID_SIDE_PAD,
              paddingRight: GRID_SIDE_PAD,
              marginBottom: 100,
            }}
          >
            {figbuildCard}
            {gentleMonsterCard}
            {aixelsCard}
            {texasCard}
            {capitolCard}
            {/* Intentionally blank -- nothing left to mark yet. */}
            <motion.div {...cardFade}>
              <CasestudyCard title="Title" isMobile />
            </motion.div>
          </div>
        </>
      ) : (
        <>
          <RoleMark />
          {/* Same 12-column grid as before; everything lives in columns
              3–10. The masonry's two halves each span exactly four of
              those columns (8 columns minus one gutter, halved). */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: gridTemplate,
              columnGap: GRID_GUTTER,
              paddingLeft: GRID_SIDE_PAD,
              paddingRight: GRID_SIDE_PAD,
              paddingTop: DESKTOP_CONTENT_TOP,
              marginBottom: 100,
            }}
          >
            <div style={{ gridColumn: DESKTOP_CONTENT_COLUMNS, display: "flex", flexDirection: "column", gap: LAYOUT_GAP }}>
              <Masthead show={introStart} />
              {figbuildCard}
              <div style={{ display: "flex", alignItems: "flex-start", gap: GRID_GUTTER }}>
                <div style={masonryColumn}>
                  <motion.div {...cardFade}>
                    <WelcomeCard />
                  </motion.div>
                  {aixelsCard}
                  {capitolCard}
                </div>
                <div style={masonryColumn}>
                  {gentleMonsterCard}
                  {texasCard}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      </div> {/* end scrollable content */}

    </div>
  );
}
