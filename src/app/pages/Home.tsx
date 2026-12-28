import { motion } from "@/app/lib/motion";
import { useState, useEffect, type ReactNode, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { useIsMobile } from "../hooks/useIsMobile";
import { useNavigate } from "react-router";
import CursorTag, { CursorFollow, LinkPreview } from "../components/interactions/CursorTag";
import { LocationTimeMark, MobileCornerMarks } from "../components/layout/CornerMarks";
import { CASESTUDY_MEDIA } from "../data/casestudyMedia";
import Icon from "../lib/Icon";

import MobileCasestudyNav from "../components/layout/MobileCasestudyNav";
import { MASTHEAD_SPACE, MASTHEAD_TOP } from "../lib/navPosition";
import { INTRO_NAV_ANIMATION } from "../lib/textReveal";

type CardData = {
  title: string;
  tag1: string;
  tag2: string;
  tag3?: string;
  description: string;
  // No path = not clickable yet; no video/cover = placeholder media box.
  path?: string;
  video?: string;
  cover?: string;
  // Hidden from the home page (and the mobile "N of M" count) for now.
  hidden?: boolean;
};


// Gentle Monster and Texas Mobile open locally (npm run dev) but show
// "coming soon" and stay closed on the live site (production build).
const CASESTUDIES_OPEN = import.meta.env.DEV;

const CARD_DATA: CardData[] = [
  {
    title: "Gentle Monster Kiosk",
    tag1: "Kiosk Design",
    tag2: "UX Research",
    description: "Reducing 15 minute decision paralysis to a 2 minute experience.",
    path: "/casestudy/gentle-monster",
    ...CASESTUDY_MEDIA["/casestudy/gentle-monster"],
  },
  {
    title: "Kandi",
    tag1: "Magic Spells Studios",
    tag2: "Producer",
    description: "Producing and designing a full body 1v1 game based on rave culture.",
    hidden: true,
  },
  {
    title: "FigBuild Badges",
    tag1: "Brand Activation",
    tag2: "Design Lead",
    tag3: "shipped",
    description: "A digital playground for students.",
    path: "/casestudy/figma-rit",
    ...CASESTUDY_MEDIA["/casestudy/figma-rit"],
  },
  {
    title: "Aixels",
    tag1: "Team Lead",
    tag2: "Designathon Winner",
    tag3: "shipped",
    description: "Bringing 5 hours of fun to students.",
    path: "/casestudy/aixels",
    ...CASESTUDY_MEDIA["/casestudy/aixels"],
  },
  {
    title: "Texas Mobile",
    tag1: "Product Design",
    tag2: "2024",
    description: "Replacing fragmented tools into one responsive interface.",
    path: "/casestudy/texas-mobile",
    ...CASESTUDY_MEDIA["/casestudy/texas-mobile"],
  },
];

// Case-study card (desktop Figma "Casestudy Frame", 6351:2803; mobile's
// equivalent is Home Scroll's "Casestudy 1", 6475:2498): media on top with
// the caption below it, gap/text-blocks apart — "title / tag" row, then the
// description in text/primary. Mobile uses the same card; only its media
// box (one shared MOBILE_CARD_ASPECT_RATIO, 12px corners) differs, and it
// skips the hover cursor tag.
const CARD_MEDIA_RADIUS = "var(--border-radius-default)"; // 24px
const CARD_CAPTION_GAP = "var(--gap-text-blocks)"; // Figma gap/text-blocks (16)
const CARD_CAPTION_ROW_GAP = 4; // Figma 6351:2814 "Text": title row to description
const CARD_CAPTION_LINE_HEIGHT = "21px"; // Figma Body/Default
// Mobile (Figma Home Scroll): every card's media is 408 × 246, 12px corners.
const MOBILE_CARD_ASPECT_RATIO = "408 / 246";
const MOBILE_CARD_RADIUS = 12;

// Desktop media is cover-cropped into the shared CARD_ASPECT_RATIO box, or
// `mediaAspectRatio`, which overrides the shared crop for one card.
function CasestudyCard({ video, cover, title, tag, description, isMobile, mediaAspectRatio, onSelect, hoverTag }: { video?: string; cover?: string; title: string; tag?: string; description?: string; isMobile?: boolean; mediaAspectRatio?: string; onSelect?: () => void; hoverTag?: string }) {
  const mediaStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" };
  const card = (
    <div
      onClick={onSelect}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: CARD_CAPTION_GAP,
        cursor: onSelect ? "pointer" : "default",
        fontFamily: "var(--text-font\\/default)",
        fontSize: "var(--typography-body-default-font-size)",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: isMobile ? MOBILE_CARD_ASPECT_RATIO : mediaAspectRatio ?? CARD_ASPECT_RATIO,
          borderRadius: isMobile ? MOBILE_CARD_RADIUS : CARD_MEDIA_RADIUS,
          overflow: "hidden",
          backgroundColor: "#35353b",
        }}
      >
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
              <p style={{ margin: 0, lineHeight: CARD_CAPTION_LINE_HEIGHT, color: "var(--color-text-secondary)" }}>{tag}</p>
            </>
          )}
        </div>
        {description && <p style={{ margin: 0, lineHeight: CARD_CAPTION_LINE_HEIGHT, color: "var(--color-text-primary)" }}>{description}</p>}
      </div>
    </div>
  );
  // Clickable cards get the "open" cursor tag; unclickable ones can still
  // show a tag (e.g. "coming soon") via hoverTag; placeholders stay plain.
  const label = hoverTag ?? (onSelect ? "open" : undefined);
  return label && !isMobile ? <CursorTag label={label} style={{ display: "block" }}>{card}</CursorTag> : card;
}

// One theoretical desktop grid shared by the masthead and the case-study
// cards: 12 columns, 16px gutters, GRID_SIDE_PAD on each side. Cards span
// 8 or 4 columns; masthead blocks start on its column lines.
const GRID_COLUMNS = 12;
const GRID_GUTTER = 16;
const GRID_SIDE_PAD = 24;
const gridTemplate = `repeat(${GRID_COLUMNS}, 1fr)`;
// Mobile's single column: cards gap/images apart (Figma Casestudy Scroll).
const MOBILE_CARD_GAP = "var(--gap-images)";

// Default box every case-study card's media is cover-cropped into, on
// desktop and mobile alike, unless a card sets its own mediaAspectRatio.
const CARD_ASPECT_RATIO = "3 / 4";

// FigBuild's media box on desktop (width:height).
const FIGBUILD_ASPECT_RATIO = "544 / 390";
// Desktop: the top two cards start at this scale and grow to full size as
// they rise in.
const TOP_CARD_START_SCALE = 0.85;

// How long after FigBuild starts fading in the page counts its intro card
// as settled (mobile case-study counter and nav pill key off this).
const CARD_REVEAL_DURATION = 1.4;

// Desktop intro choreography: one sequence rather than separate animations
// handed off one after another. Each beat's start time is placed along an
// ease-in-out curve spanning INTRO_SPAN — beats start sparsely, crowd
// together through the middle, then thin out again — so the page arriving
// as a whole accelerates in and settles out like a single eased motion.
// Every beat's own animation is longer than the gap to the next, so they
// always overlap and nothing waits on anything else to finish.
// The nav only takes a beat when it animates in (INTRO_NAV_ANIMATION);
// otherwise the sequence opens on the text. The masthead fades up on the
// "text" beat, FigBuild on "leftCard", the rest on "restCards".
// "shortcut" and "rightCard" no longer drive anything but keep their slots
// so the beats' timing is unchanged.
const ALL_INTRO_BEATS = ["nav", "text", "shortcut", "leftCard", "rightCard", "restCards"] as const;
type IntroBeat = (typeof ALL_INTRO_BEATS)[number];
const INTRO_BEATS: readonly IntroBeat[] = INTRO_NAV_ANIMATION
  ? ALL_INTRO_BEATS
  : ALL_INTRO_BEATS.filter(beat => beat !== "nav" && beat !== "shortcut");
const INTRO_SPAN = 1.6;
function introBeatAt(beat: IntroBeat) {
  const index = INTRO_BEATS.indexOf(beat);
  if (index < 0) return 0;
  const progress = index / (INTRO_BEATS.length - 1);
  // Inverse of easeInOutSine: the time at which that share of the beats
  // has started.
  return (INTRO_SPAN * Math.acos(1 - 2 * progress)) / Math.PI;
}
// How far before the FigBuild card's fade-in ends the mobile nav pill
// starts its own fade/rise (see MobileMainNav's PILL_REVEAL_*).
const MOBILE_NAV_REVEAL_LEAD = 0.2;
// Mobile cards' plain fade; the rest follow FigBuild's by this delay.
const MOBILE_CARD_FADE_DURATION = 0.6;
const MOBILE_REST_CARDS_DELAY = 0.5;

// Desktop layout (Figma: Home Navigation, 6113:1878). Everything below the
// nav sits in grid columns 3–10 as one stack: the masthead, then a
// two-column masonry of 4-column cards (FigBuild opens the left column).
// The stack's top is level with the nav's (fixed at NAV_TOP_HOME in
// columns 1–2).
const LAYOUT_GAP = 48;
const DESKTOP_CONTENT_COLUMNS = "3 / span 8";

// Masthead (Figma 6192:3870): the Abby ribbon, then "Abby Hart" and the
// bio below it — gap/text apart — then the "This year / Open to roles!"
// details row a section gap below.
const MASTHEAD_RIBBON_SIZE = 24;
const MASTHEAD_RIBBON_TO_NAME_GAP = 16; // Figma gap/text
const MASTHEAD_NAME_GAP = 8; // Figma gap/extra-small
const MASTHEAD_BIO_WIDTH = 402;
const MASTHEAD_NAME_TO_DETAILS_GAP = "var(--gap-section)";
// Open space above and below the masthead: nav pill (44px tall, fixed at
// NAV_TOP_HOME) to the ribbon, and the details row to the first case study.
// MASTHEAD_SPACE and MASTHEAD_TOP (nav top + pill + space) live in
// navPosition.ts, shared with the case study pages.
const DESKTOP_CONTENT_TOP = MASTHEAD_TOP;
const MASTHEAD_LABEL_GAP = 8; // Figma gap/extra-small: label to its rows
const MASTHEAD_ROW_GAP = 4; // Figma gap/extra-extra-small: between rows
const MASTHEAD_COLUMN_GAP = 24; // Figma: "This year" to "Open to roles!"
const MASTHEAD_THIS_YEAR_WIDTH = 260;
const MASTHEAD_OPEN_WIDTH = 245;

const EMAIL = "abbyxhart@gmail.com";
const EMAIL_URL = `mailto:${EMAIL}`;
const LINKEDIN_URL = "https://linkedin.com/in/abbyxhart";
const FIGMA_CAMPUS_URL = "https://www.instagram.com/figmacampusleaders/";

const mastheadTextStyle: CSSProperties = {
  fontFamily: "var(--text-font\\/default)",
  fontSize: "var(--typography-body-default-font-size)",
  lineHeight: 1.45, // Figma Body/Default
  color: "var(--color-text-primary)",
};

// Two-row label block: secondary label, then its rows MASTHEAD_LABEL_GAP below, MASTHEAD_ROW_GAP apart.
function MastheadList({ label, width, children }: { label: string; width: number; children: ReactNode }) {
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: MASTHEAD_LABEL_GAP, whiteSpace: "nowrap" }}>
      <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>{label}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: MASTHEAD_ROW_GAP }}>{children}</div>
    </div>
  );
}

const MASTHEAD_THIS_YEAR: { role: string; company: string; href?: string }[] = [
  { role: "Campus Leader @ RIT", company: "Figma", href: FIGMA_CAMPUS_URL },
  { role: "Designer", company: "Magic Spells Studios" },
];

// The masthead (title and details row together) fades in while rising a
// subtle MASTHEAD_RISE px once `show` flips (the intro's "text" beat). The
// fade runs longer than the rise, so it reads mostly as a fade.
const MASTHEAD_RISE = 20;
// The masthead text itself starts lower than the cards' rise, so it drops
// in and travels up a little further.
const MASTHEAD_TEXT_RISE = 40;
const MASTHEAD_RISE_DURATION = 1.3;
const MASTHEAD_FADE_DURATION = 1.6;
const MASTHEAD_RISE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const MASTHEAD_FADE_EASE: [number, number, number, number] = [0.33, 0, 0.2, 1];

// Hovering the Figma link shows a preview box (Figma 6143:3963) that follows
// the cursor via CursorFollow. Instagram can't be embedded, so it's a
// placeholder fill until a screenshot goes in.
const linkPreview = <LinkPreview />;

// Mobile (Figma Home Scroll "Mast", 6471:2396) is the same masthead: the bio
// narrows to MOBILE_MASTHEAD_BIO_WIDTH and the two lists stack,
// MASTHEAD_COLUMN_GAP apart, instead of sitting side by side.
const MOBILE_MASTHEAD_BIO_WIDTH = 307;

function Masthead({ show, isMobile = false }: { show: boolean; isMobile?: boolean }) {
  const [emailCopied, setEmailCopied] = useState(false);
  const copyEmail = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    // Flip to "copied" right away so the link and tag change together.
    setEmailCopied(true);
    navigator.clipboard.writeText(EMAIL);
  };
  const mastheadRise = {
    initial: { opacity: 0, y: MASTHEAD_TEXT_RISE },
    animate: show ? { opacity: 1, y: 0 } : { opacity: 0, y: MASTHEAD_TEXT_RISE },
    transition: {
      opacity: { duration: MASTHEAD_FADE_DURATION, ease: MASTHEAD_FADE_EASE, delay: introBeatAt("text") },
      y: { duration: MASTHEAD_RISE_DURATION, ease: MASTHEAD_RISE_EASE, delay: introBeatAt("text") },
    },
  };
  return (
    // The stack's LAYOUT_GAP sits below this block; the margin tops it up so
    // the details row clears the first case study by MASTHEAD_SPACE.
    <div style={{ ...mastheadTextStyle, display: "flex", flexDirection: "column", gap: MASTHEAD_NAME_TO_DETAILS_GAP, marginBottom: isMobile ? 0 : MASTHEAD_SPACE - LAYOUT_GAP }}>
      <motion.div {...mastheadRise} style={{ width: isMobile ? undefined : MASTHEAD_BIO_WIDTH, maxWidth: isMobile ? MOBILE_MASTHEAD_BIO_WIDTH : undefined, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: MASTHEAD_RIBBON_TO_NAME_GAP }}>
        <Icon name="marks.abby-ribbon" width={MASTHEAD_RIBBON_SIZE} />
        <div style={{ display: "flex", flexDirection: "column", gap: MASTHEAD_NAME_GAP }}>
          <p style={{ margin: 0, fontWeight: 500, lineHeight: 1.75 }}>Abby Hart</p>
          {/* text-wrap: pretty evens out the last line where supported; the
              non-breaking spaces keep "more thoughtful and responsive."
              together everywhere else, so it never ends on a lone word. */}
          <p style={{ margin: 0, color: "var(--color-text-between)", textWrap: "pretty" }}>
            A product designer building detailed systems. <br></br> She follows ideas across mediums and practices; crafting interactions to make life more{"\u00A0"}thoughtful{"\u00A0"}and{"\u00A0"}responsive.
          </p>
            {/* <p style={{ margin: 0, color: "var(--color-text-between)", textWrap: "pretty" }}>
            A product designer following ideas across mediums and practices. She is interested in building interactions to make life more{"\u00A0"}thoughtful{"\u00A0"}and{"\u00A0"}responsive.
          </p> */}
        </div>
      </motion.div>
      <motion.div {...mastheadRise} style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: MASTHEAD_COLUMN_GAP }}>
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
            <CursorTag label="new tab">
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link-highlight">LinkedIn</a>
            </CursorTag>
          </p>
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
        </MastheadList>
      </motion.div>
    </div>
  );
}

// Desktop masonry's note card (Figma 6128:3122), under the first row of case studies: a note on the
// surface-1 tile rather than a case study. The 51×40 block is Figma's own
// image placeholder.
const SHOW_WELCOME_CARD = false;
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
        fontFamily: "var(--text-font\\/default)",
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

// Mobile top of Home (Figma Home Scroll, 6471:2336): the "Header Area" row
// — mobile's in-flow version of desktop's corner marks — then the shared
// Masthead, then the first card, each MOBILE_BLOCK_GAP apart.
const MOBILE_SIDE_PAD = 16;
const MOBILE_HEADER_TOP = 16;
const MOBILE_BLOCK_GAP = 52;

function MobileMasthead({ show }: { show: boolean }) {
  return (
    <div
      style={{
        paddingTop: MOBILE_HEADER_TOP,
        paddingBottom: MOBILE_BLOCK_GAP,
        paddingLeft: MOBILE_SIDE_PAD,
        paddingRight: MOBILE_SIDE_PAD,
        display: "flex",
        flexDirection: "column",
        gap: MOBILE_BLOCK_GAP,
      }}
    >
      <MobileCornerMarks />
      <Masthead show={show} isMobile />
    </div>
  );
}

export default function Home() {
  const isMobile = useIsMobile();
  const [introStart, setIntroStart] = useState(false);
  // True once FigBuild starts fading in; drives the rest of the intro.
  const [introReady, setIntroReady] = useState(false);
  // Desktop intro beats for the cards (see INTRO_BEATS).
  const [leftCardStart, setLeftCardStart] = useState(false);
  const [restCardsShow, setRestCardsShow] = useState(false);
  // 1-based index of the case-study card in view, for MobileCasestudyNav's
  // "N of M" counter.
  const [activeCasestudy, setActiveCasestudy] = useState(1);
  const navigate = useNavigate();

  // Everything downstream (nav morph, masthead Introduction -> Experience
  // cascade) is timed off this one moment.
  // Started on an animation frame after a short settle, so the first frame
  // of the bar lines up with a paint instead of landing mid-frame.
  useEffect(() => {
    let raf = 0;
    const t = setTimeout(() => {
      raf = requestAnimationFrame(() => setIntroStart(true));
    }, 100);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, []);

  // FigBuild starts fading in on mobile's introStart / desktop's leftCard
  // beat; that moment is introReady.
  useEffect(() => {
    if (isMobile ? introStart : leftCardStart) setIntroReady(true);
  }, [isMobile, introStart, leftCardStart]);

  useEffect(() => {
    if (!introReady) return;
    // MobileMainNav's pill + social buttons start rising in just before
    // FigBuild's unfold lands and finish shortly after it.
    const navTimer = setTimeout(
      () => document.dispatchEvent(new CustomEvent("home:mobile-nav:reveal")),
      (CARD_REVEAL_DURATION - MOBILE_NAV_REVEAL_LEAD) * 1000
    );
    return () => clearTimeout(navTimer);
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
      // FigBuild's loading bar starts with the masthead's fade-up, so the
      // two read as one opening gesture.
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
  // follow FigBuild's unfold.
  const restCardsVisible = isMobile ? introReady : restCardsShow;
  // Desktop: the remaining cards arrive in the masthead's own language — the
  // same long fade and subtle rise (MASTHEAD_*) — so text and cards
  // feel like one continuous motion. Mobile keeps its plain fade.
  const fadeIn = (visible: boolean, mobileDelay = 0) =>
    isMobile
      ? {
          initial: { opacity: 0 },
          animate: { opacity: visible ? 1 : 0 },
          transition: { duration: MOBILE_CARD_FADE_DURATION, ease: [0.33, 0, 0, 1] as const, delay: visible ? mobileDelay : 0 },
        }
      : {
          initial: { opacity: 0, y: MASTHEAD_RISE },
          animate: visible ? { opacity: 1, y: 0 } : { opacity: 0, y: MASTHEAD_RISE },
          transition: {
            opacity: { duration: MASTHEAD_FADE_DURATION, ease: MASTHEAD_FADE_EASE },
            y: { duration: MASTHEAD_RISE_DURATION, ease: MASTHEAD_RISE_EASE },
          },
        };
  const cardFade = fadeIn(restCardsVisible, MOBILE_REST_CARDS_DELAY);
  // FigBuild fades in like the other cards (no loading bar / flip), first.
  const figbuildShown = isMobile ? introStart : leftCardStart;
  // Desktop: the two top cards (FigBuild, Gentle Monster) arrive together on
  // FigBuild's beat, starting small and growing to full size as they rise.
  const topCardIn = (mobileVisible: boolean, mobileDelay = 0) =>
    isMobile
      ? fadeIn(mobileVisible, mobileDelay)
      : {
          initial: { opacity: 0, y: MASTHEAD_RISE, scale: TOP_CARD_START_SCALE },
          animate: leftCardStart
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: MASTHEAD_RISE, scale: TOP_CARD_START_SCALE },
          transition: {
            opacity: { duration: MASTHEAD_FADE_DURATION, ease: MASTHEAD_FADE_EASE },
            y: { duration: MASTHEAD_RISE_DURATION, ease: MASTHEAD_RISE_EASE },
            scale: { duration: MASTHEAD_RISE_DURATION, ease: MASTHEAD_RISE_EASE },
          },
        };

  // Each card is built once and placed by the layout below: desktop's
  // masonry (Figma 6113:1878) or mobile's single column.
  // FigBuild opens the left column and fades in first; its fade-in
  // (introReady) drives the rest of the page's timing.
  const figbuildCard = (
    <div data-casestudy-card>
      <motion.div {...topCardIn(figbuildShown)}>
        <CasestudyCard
          video={CARD_DATA[2].video}
          cover={CARD_DATA[2].cover}
          title="FigBuild Badges"
          tag="Shipped 2026"
          description="Creating a space for student connection"
          isMobile={isMobile}
          mediaAspectRatio={isMobile ? undefined : FIGBUILD_ASPECT_RATIO}
          onSelect={() => navigate(CARD_DATA[2].path)}
        />
      </motion.div>
    </div>
  );
  const gentleMonsterCard = (
    <motion.div data-casestudy-card {...topCardIn(restCardsVisible, MOBILE_REST_CARDS_DELAY)}>
      <CasestudyCard
        video={CARD_DATA[0].video}
        cover={CARD_DATA[0].cover}
        title={CARD_DATA[0].title}
        tag="Handed Off 2024"
        description={CARD_DATA[0].description}
        isMobile={isMobile}
        // Desktop: a 16:9 (width:height) box — 1080:1920 height:width.
        mediaAspectRatio={isMobile ? "4 / 3" : "16 / 9"}
        {...(CASESTUDIES_OPEN
          ? { onSelect: () => navigate(CARD_DATA[0].path) }
          : { hoverTag: "coming soon" })}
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
        {...(CASESTUDIES_OPEN
          ? { onSelect: () => navigate(CARD_DATA[4].path) }
          : { hoverTag: "coming soon" })}
      />
    </motion.div>
  );
  // Kandi has no media or case-study page yet: placeholder box, not clickable.
  const kandiCard = (
    <motion.div data-casestudy-card {...cardFade}>
      <CasestudyCard
        title={CARD_DATA[1].title}
        tag="Magic Spells Studios"
        description={CARD_DATA[1].description}
        isMobile={isMobile}
        mediaAspectRatio="3 / 2"
      />
    </motion.div>
  );

  const masonryColumn: CSSProperties = { flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: LAYOUT_GAP };

  return (
    <div className="relative min-h-screen">

      <MobileCasestudyNav show current={activeCasestudy} total={CARD_DATA.filter((c) => !c.hidden).length} />

      <div style={{ position: "relative", zIndex: 1 }}>

      {isMobile ? (
        <>
          <MobileMasthead show={introStart} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: MOBILE_CARD_GAP,
              paddingLeft: MOBILE_SIDE_PAD,
              paddingRight: MOBILE_SIDE_PAD,
              marginBottom: 100,
            }}
          >
            {figbuildCard}
            {gentleMonsterCard}
            {aixelsCard}
            {texasCard}
            {!CARD_DATA[1].hidden && kandiCard}
          </div>
        </>
      ) : (
        <>
          <LocationTimeMark />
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
              <div style={{ display: "flex", alignItems: "flex-start", gap: GRID_GUTTER }}>
                <div style={masonryColumn}>
                  {figbuildCard}
                  {aixelsCard}
                  {/* Welcome note hidden for now. */}
                  {SHOW_WELCOME_CARD && (
                    <motion.div {...cardFade}>
                      <WelcomeCard />
                    </motion.div>
                  )}
                  {!CARD_DATA[1].hidden && kandiCard}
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
