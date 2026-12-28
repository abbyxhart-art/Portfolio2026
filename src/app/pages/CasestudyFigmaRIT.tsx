import { useEffect, useRef, type ReactNode } from "react";
import { useNavEntrance } from "../hooks/useNavEntrance";
import { useCasestudyScrollMargin } from "../hooks/useCasestudyScrollMargin";
import { MASTHEAD_TOP } from "../lib/navPosition";
import { motion } from "@/app/lib/motion";
import UpNext from "../components/casestudy/UpNext";
import SectionNavigation from "../components/casestudy/SectionNavigation";
import CasestudyIntro from "../components/casestudy/CasestudyIntro";
import SectionDivider from "../components/casestudy/SectionDivider";
import VideoControls from "../components/interactions/VideoControls";
import icons from "../../assets/icons/icons.json";
import imgApproval from "../../assets/project/figbuild/approval.png";
import imgFigmaFam from "../../assets/project/figbuild/figmafam.png";
import imgSlackInspired from "../../assets/project/figbuild/slack_inspired.png";
import imgSlackJoanna from "../../assets/project/figbuild/slack_joanna.png";
import imgGoalOne from "../../assets/project/figbuild/goal-one.png";
import imgGoalTwo from "../../assets/project/figbuild/goal-two.png";
import scopeBranchHistory from "../../assets/project/figbuild/scope-branch-history.png";
import scopeDesignSystem from "../../assets/project/figbuild/scope-design-system.png";
import scopeContext from "../../assets/project/figbuild/scope-context.png";
import badge01 from "../../assets/project/figbuild/badge01.png";
import badge02 from "../../assets/project/figbuild/badge02.png";
import badge03 from "../../assets/project/figbuild/badge03.png";
import badge04 from "../../assets/project/figbuild/badge04.png";
import badge05 from "../../assets/project/figbuild/badge05.png";
import badge06 from "../../assets/project/figbuild/badge06.png";
import badge07 from "../../assets/project/figbuild/badge07.png";
import badge08 from "../../assets/project/figbuild/badge08.png";
import badge09 from "../../assets/project/figbuild/badge09.png";
import badge10 from "../../assets/project/figbuild/badge10.png";
import badge11 from "../../assets/project/figbuild/badge11.png";

const figbuildMacstudioVideo = new URL("../../assets/project/figbuild/figbuild_macstudio_2x1.mp4", import.meta.url).href;
const stickerRollVideo = new URL("../../assets/project/figbuild/explore-sticker-roll.mp4", import.meta.url).href;
const mobileVideo = new URL("../../assets/project/figbuild/mobile.mp4", import.meta.url).href;
const testQuizVideo = new URL("../../assets/project/figbuild/test-quiz.mp4", import.meta.url).href;
const testScanBadgeVideo = new URL("../../assets/project/figbuild/test-scan-badge.mp4", import.meta.url).href;

// Figma "Case/Figbuild" (6343:1117). Side navigation: "Casestudy
// Navigation" (6343:1151).
const FIGMA_SECTIONS = [
  { id: "cs-overview", label: "Overview" },
  { id: "cs-impact", label: "Impact" },
  { id: "cs-exploration", label: "Exploration" },
  { id: "cs-reflection", label: "Reflection" },
];

// Case study type (theme.css), all Inter Display.
const FONT = "font-[family-name:var(--text-font-body)] not-italic [word-break:break-word]";
const SIZE_BODY = "text-[length:var(--text-size-body)]";
// Body/Default — 14px, 21px line height.
const BODY = `${FONT} ${SIZE_BODY} leading-[var(--line-height-body)]`;
// Body/Default I — 14px medium, 175% line height.
const BODY_I = `${FONT} ${SIZE_BODY} font-medium leading-[var(--line-height-body-intense)]`;
// Label/Default — 14px, 20px line height.
const LABEL = `${FONT} ${SIZE_BODY} leading-[var(--line-height-label)]`;
// Headline/Smallest 0 — 16px, 145% line height.
const HEADLINE = `${FONT} text-[length:var(--text-size-headline-smallest)] leading-[var(--line-height-tight)]`;
// Label/Small — 11px, 20px line height, 0.9% tracking.
const LABEL_SMALL = `${FONT} text-[length:var(--text-size-label-small)] leading-[20px] tracking-[0.099px]`;

const TEXT_PRIMARY = "text-[color:var(--color-text-primary)]";
const TEXT_BETWEEN = "text-[color:var(--color-text-between)]";
const TEXT_SECONDARY = "text-[color:var(--color-text-secondary)]";
const TEXT_TERTIARY = "text-[color:var(--color-text-tertiary)]";

// Figma gap/* variables (theme.css).
const GAP_TEXT = "gap-[var(--gap-text)]";
const GAP_TEXT_BLOCKS = "gap-[var(--gap-text-blocks)]";
const GAP_IMAGES = "gap-[var(--gap-images)]";
const GAP_TITLES = "gap-[var(--gap-titles)]";
const GAP_SECTION = "gap-[var(--gap-section)]";

// border-radius/round (24) and border-radius/default (16).
const RADIUS_ROUND = "rounded-[var(--radius-casestudy-image)]";
const RADIUS_DEFAULT = "rounded-[var(--radius-component-card)]";

// Surface 1 card: padding/medium (24) all round.
const CARD = `bg-[color:var(--color-surface-layer1)] ${RADIUS_ROUND} p-[24px] overflow-clip w-full`;
// Image slots that are still empty in Figma: surface/1, or Figma's #D9D9D9.
const PLACEHOLDER = "bg-[color:var(--color-surface-layer1)]";
const PLACEHOLDER_GRAY = "bg-[#d9d9d9]";

// Label, 16px headline and description (Figma "Title" / "Text Content").
function TextContent({ label, labelColor = TEXT_TERTIARY, title, description, descriptionColor = TEXT_SECONDARY, gap = GAP_TEXT }: {
  label: string;
  labelColor?: string;
  title: string;
  description: ReactNode;
  descriptionColor?: string;
  gap?: string;
}) {
  return (
    <div className={`flex flex-col ${gap} items-start w-full max-w-[651px]`}>
      <p className={`${BODY} ${labelColor}`}>{label}</p>
      <p className={`${HEADLINE} ${TEXT_PRIMARY}`}>{title}</p>
      <p className={`${BODY} ${descriptionColor}`}>{description}</p>
    </div>
  );
}

// Surface 1 card with a small label over a medium line (Timeline, Spring
// Break).
function NoteCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col ${GAP_TEXT} items-start ${CARD}`}>
      <p className={`${BODY} ${TEXT_SECONDARY} max-w-[619px]`}>{label}</p>
      <p className={`${BODY_I} ${TEXT_BETWEEN} max-w-[574px]`}>{children}</p>
    </div>
  );
}

// The Figma mark (icons.json brands.figma) as an outline, no fill. Dividers
// use it at 16px in surface/3; the masthead at 20px in Figma blue.
const FIGMA_BLUE = "#4D49FC";
function FigmaIcon({ size = 16, color = "var(--color-surface-layer3)", weight = 1.5 }: { size?: number; color?: string; weight?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox={icons.brands.figma.viewBox} fill="none" overflow="visible" style={{ display: "block", flexShrink: 0 }}>
      <path
        // The path is drawn at the viewBox's top-left; this centers it (same
        // offset as Home's Figma tile).
        transform="translate(4.25, 0.75)"
        d={icons.brands.figma.paths[0].d}
        fill="none"
        stroke={color}
        // Stroke in viewBox units: 1.5 (the path's own, ~1px at 16px) for
        // dividers; the masthead uses a heavier 2.25 (~1.9px at 20px).
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Troy's original concept video.
const FLOWERS_VIDEO_URL = "https://player.vimeo.com/video/1202348834?h=4c248626e0";

// The live badge builder ("Try it out").
const BADGE_BUILDER_URL = "https://axh2451.github.io/figbuildbadgegh/";

// LinkedIn posts for the Feedback slots (6343:1639, 6343:1644), from
// troyramiscal.com/work/figbuild-badges.
// `caption`: note 16px under the embed.
const LINKEDIN_EMBEDS: { src: string; caption?: string }[] = [
  {
    src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7431870276579184640?collapsed=1",
    caption: "Troy made the video promotion for our activation, which was shared across LinkedIn, Instagram, and other socials!",
  },
  { src: "https://www.linkedin.com/embed/feed/update/urn:li:share:7435480957136187392?collapsed=1" },
];

const BADGES = [badge01, badge02, badge03, badge04, badge05, badge06, badge07, badge08, badge09, badge10, badge11];
// Seconds for the marquee to scroll through one full set of badges.
const BADGE_LOOP_SECONDS = 30;

// Endless badge row: two copies of the set side by side, scrolled left by
// one set's width and wrapped. rAF-driven so hovering eases the speed down
// to a stop (and back up on leave) instead of snapping.
function BadgeMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let offset = 0;
    let speed: number | null = null;
    let last: number | null = null;
    let raf = 0;
    const tick = (time: number) => {
      // Half the track = one set (badges + their trailing gaps).
      const setWidth = track.scrollWidth / 2;
      const baseSpeed = setWidth / BADGE_LOOP_SECONDS;
      if (speed === null) speed = baseSpeed;
      const dt = last === null ? 0 : (time - last) / 1000;
      last = time;
      const target = hoveredRef.current ? 0 : baseSpeed;
      speed += (target - speed) * Math.min(dt * 5, 1);
      offset -= speed * dt;
      if (setWidth > 0 && offset <= -setWidth) offset += setWidth;
      track.style.transform = `translateX(${offset}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      className="w-full overflow-hidden"
      onMouseEnter={() => { hoveredRef.current = true; }}
      onMouseLeave={() => { hoveredRef.current = false; }}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {[...BADGES, ...BADGES].map((src, i) => (
          <img
            key={i}
            src={src}
            alt={i < BADGES.length ? `Badge ${i + 1}` : ""}
            aria-hidden={i >= BADGES.length || undefined}
            className="h-[123px] w-[98.507px] object-cover shrink-0 mr-[16px]"
          />
        ))}
      </div>
    </div>
  );
}

// Pixel Groups (6343:1652, 1660, 1667): 2:1 image on the left, text
// bottom-aligned beside it.
// `fit`: the frame takes the video's own proportions instead of the 567:284 crop.
const STICKER_ROWS: { title: string; description: string; video?: string; fit?: boolean }[] = [
  { video: stickerRollVideo, title: "Sticker rollout", description: "We tried to balance skeuomorphism and realism with the designs." },
  { video: mobileVideo, fit: true, title: "Mobile decisions", description: "On mobile, fitting everything was tough. We changed the badge view and added a bottom menu." },
];

// Looking back (6362:5380): 4:3 tiles of scrapped ideas, label 16px
// in from the top and left. A tile with a video plays it edge to edge.
// Each tile has its own title block above it (6366:6945, 6366:6940).
const SCRAPPED_IDEAS: { title: string; description: string; video: string }[] = [
  {
    title: "Quiz",
    description: "We proposed a quiz for students to connect and allow individual students find a team. Each badge design would let users add their badge to a directory and find matches.",
    video: testQuizVideo,
  },
  {
    title: "Scanning badges",
    description: "Our original proposal included a secondary flow; we had time constraints and weren’t able to work through issues with Claude identifying each sticker and duplicating the drawings.",
    video: testScanBadgeVideo,
  },
];

// "My role" cards: a 4:3 scope illustration filling the tile, its title
// 16px in from the top and left over the image's open top area.
const ROLE_CARDS = [
  { title: "Organizing branch history", image: scopeBranchHistory },
  { title: "Wireframing in Figma", image: scopeDesignSystem },
  { title: "Building context", image: scopeContext },
];

const GOALS: { text: string; image?: string }[] = [
  { text: "Grow and connect international student teams with Figma’s community, even without a physical badges", image: imgGoalOne },
  { text: "Solo participants or small teams post badges on LinkedIn, increasing visibility to teams seeking new members.", image: imgGoalTwo },
];

const REFLECTIONS = [
  { title: "Focus on the main deliverables", body: "During our two-day sprint, we focused on minimum viable product and cut some great ideas!" },
  { title: "Passion leads", body: "Being inspired by all my teammates helped us all push through! And we inspired some other schools to create too :D" },
];

export default function CasestudyFigmaRIT() {
  const shouldAnimate = useNavEntrance();
  useCasestudyScrollMargin();
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ backgroundColor: "var(--color-surface-primary)" }}>
      <SectionNavigation sections={FIGMA_SECTIONS} title="FigBuild Casestudy Navigation" />

      <motion.div
        initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        // Desktop: start level with Home's masthead text (MASTHEAD_TOP).
        style={{ "--masthead-top": `${MASTHEAD_TOP}px` } as React.CSSProperties}
        className={`flex flex-col ${GAP_SECTION} items-start px-[16px] md:pl-[var(--casestudy-padding-left)] md:pr-[var(--casestudy-padding-right)] pt-[20vh] md:pt-[var(--masthead-top)] pb-[15vh] relative z-[1]`}
      >
        {/* Overview (6355:2948): title block, hero 78px below. */}
        <div className="flex flex-col gap-[78px] items-start w-full">
          <CasestudyIntro
            // Figma mark above the title, like Aixels' brand mark.
            icon={<FigmaIcon size={20} color={FIGMA_BLUE} weight={2.25} />}
            title="Designing for students across the world"
            metaGap={24}
            paragraphs={[
              "We proposed a brand activation (big thanks to TK and Joanna) as RIT’s contribution toward FigBuild 2026. I kept our Figma Files neat, token system locked for Claude, and Github conflict free.",
            ]}
            meta={[
              { label: "Team", value: "Troy, Lasya, Charlotte" },
              { label: "Device", value: "Desktop, Mobile" },
            ]}
          />
          {/* Hero slot (6343:1123), 2:1. */}
          <div className={`relative aspect-[2/1] w-full overflow-hidden ${RADIUS_ROUND} ${PLACEHOLDER_GRAY}`}>
            <video ref={heroVideoRef} autoPlay loop muted playsInline className="w-full h-full object-cover" src={figbuildMacstudioVideo} />
            <VideoControls videoRef={heroVideoRef} />
          </div>
        </div>

        {/* Overview (6357:3299): the original concept, then my role. */}
        <div id="cs-overview" className={`flex flex-col gap-[64px] items-start w-full`}>
          <div className={`flex flex-col ${GAP_IMAGES} items-start w-full`}>
            <TextContent
              label="The original concept"
              labelColor={TEXT_SECONDARY}
              title="Flowers in Bloom"
              description="Troy envisioned a large scale activation that would bring students together, and inspire projects for the competition."
              descriptionColor={TEXT_BETWEEN}
            />
            <div className="flex flex-col gap-[16px] items-start w-full">
              {/* Troy's Flowers in Bloom concept video (Vimeo, 16:9). */}
              <iframe
                title="Flowers in Bloom concept video"
                src={FLOWERS_VIDEO_URL}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                allowFullScreen
                className={`aspect-video w-full border-0 overflow-hidden ${PLACEHOLDER} ${RADIUS_DEFAULT}`}
              />
              <NoteCard label="Spring Break">
                Figma for Edu liked the concept, but with spring break at RIT, students couldn’t use the activation. We shifted to Figma badges with new goals.
              </NoteCard>
            </div>
          </div>

          <div className={`flex flex-col ${GAP_IMAGES} items-start w-full`}>
            <TextContent
              label="My role"
              labelColor={TEXT_SECONDARY}
              title="I led prototypes, wireframes, and systems thinking"
              description={
                <>
                  I refined; taking what we <em>imagined</em> we could do, and building what was possible. I hosted and pushed to git with claude and kept our systems organized.
                </>
              }
              descriptionColor={TEXT_BETWEEN}
            />
            <div className={`flex ${GAP_TEXT_BLOCKS} items-start w-full`}>
              {ROLE_CARDS.map(({ title, image }) => (
                <div key={title} className={`relative flex-1 min-w-0 aspect-[4/3] overflow-hidden ${PLACEHOLDER} ${RADIUS_ROUND}`}>
                  <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  <p className={`relative p-[16px] ${BODY} ${TEXT_SECONDARY}`}>{title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Impact (6343:1459). */}
        <div id="cs-impact" className={`flex flex-col gap-[64px] items-start w-full`}>
          <TextContent
            label="The impact"
            title="690+ international teams formed, 2,000+ participants"
            description="The main goal was to reach international students, with social media expanding our reach and participation with a $100 LinkedIn giveaway prize!"
          />

          <div className={`flex flex-col ${GAP_IMAGES} items-start ${CARD}`}>
            <p className={`${BODY_I} ${TEXT_BETWEEN} max-w-[574px]`}>Students across the globe let out their creativity</p>
            <BadgeMarquee />
            {/* "Try it out" button (6355:2942). */}
            <a
              href={BADGE_BUILDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${LABEL_SMALL} ${TEXT_PRIMARY} no-underline px-[16px] py-[8px] rounded-[100px] bg-[color:var(--color-surface-layer2)] backdrop-blur-[6px]`}
            >
              Try it out
            </a>
          </div>

          {/* Feedback (6343:1634): two LinkedIn post embeds; posts taller
              than the square scroll inside their frame. */}
          <div className="grid grid-cols-2 gap-x-[16px] gap-y-[32px] w-full">
            {LINKEDIN_EMBEDS.map(({ src, caption }) => (
              <div key={src} className={`flex flex-col ${GAP_TEXT_BLOCKS} items-start min-w-0`}>
                <iframe
                  src={src}
                  title="Embedded LinkedIn post"
                  loading="lazy"
                  allowFullScreen
                  className={`aspect-square w-full border-0 ${PLACEHOLDER} ${RADIUS_ROUND}`}
                />
                {caption && <p className={`${BODY} ${TEXT_SECONDARY}`}>{caption}</p>}
              </div>
            ))}
          </div>
        </div>

        <SectionDivider icon={<FigmaIcon />} />

        {/* Exploration (6343:1339). */}
        <div id="cs-exploration" className={`flex flex-col ${GAP_SECTION} items-start w-full`}>
          <NoteCard label="Timeline">
            We had around a week to build a concept, and around 2 days to build after brand approval
          </NoteCard>

          {/* Goals (6343:1483). */}
          <div className="flex gap-[16px] items-start w-full">
            {GOALS.map(({ text, image }, i) => (
              <div key={text} className={`flex flex-col flex-1 min-w-0 ${GAP_IMAGES} items-start`}>
                <div className={`flex flex-col ${GAP_TEXT} items-start w-full`}>
                  <p className={`${BODY} ${TEXT_SECONDARY}`}>Goal {i + 1}</p>
                  <p className={`${BODY} ${TEXT_BETWEEN}`}>{text}</p>
                </div>
                {image ? (
                  <img src={image} alt="" width={700} height={404} className={`block w-full h-auto ${PLACEHOLDER} ${RADIUS_ROUND}`} />
                ) : (
                  <div className={`aspect-[4/3] w-full ${PLACEHOLDER} ${RADIUS_ROUND}`} />
                )}
              </div>
            ))}
          </div>

          {/* Wireframes (6343:1555, text 6343:1556). */}
          <div className={`flex flex-col ${GAP_IMAGES} items-start w-full`}>
            <TextContent
              label="Wireframes"
              title="Choosing what not to build"
              description="We explored so many concepts, but finally pulled together a proposal."
            />
            {/* Bento frame: sized to the image's own proportions, no crop. */}
            <img
              src={imgApproval}
              alt="Badge approval flow"
              width={1629}
              height={679}
              className={`block w-full h-auto ${PLACEHOLDER} ${RADIUS_DEFAULT}`}
            />
          </div>

          <div className={`flex flex-col ${GAP_IMAGES} items-start w-full`}>
            {STICKER_ROWS.map(({ title, description, video, fit }) => (
              <div key={title} className={`flex ${GAP_TEXT_BLOCKS} items-end w-full`}>
                {video ? (
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    src={video}
                    className={`block shrink-0 w-[64.6%] ${fit ? "h-auto" : "aspect-[567/284] object-cover"} ${PLACEHOLDER} ${RADIUS_DEFAULT}`}
                  />
                ) : (
                  <div className={`shrink-0 w-[64.6%] aspect-[567/284] ${PLACEHOLDER_GRAY} ${RADIUS_DEFAULT}`} />
                )}
                <div className={`flex flex-col flex-1 min-w-0 ${GAP_TEXT} items-start`}>
                  <p className={`${BODY} ${TEXT_PRIMARY}`}>{title}</p>
                  <p className={`${BODY} ${TEXT_SECONDARY}`}>{description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Looking back (6362:5380). */}
          <div className="flex flex-col gap-[48px] items-start w-full">
            <TextContent
              label="Looking back"
              labelColor={TEXT_SECONDARY}
              title="Types of ideas we let go of"
              description="We discussed randomizing, a quiz to match users, and scanning existing badges. All were scrapped."
            />
            {/* Two columns: titles on the first row, videos on the second, so
                the videos line up even when the paragraphs differ in length.
                No gap inside each text block: the title sits one line-height
                above the body, like another line of it. */}
            <div className="grid grid-cols-2 gap-x-[var(--gap-text-blocks)] gap-y-[var(--gap-text-blocks)] w-full">
              {SCRAPPED_IDEAS.map(({ title, description }) => (
                <div key={`${title}-text`} className="flex flex-col items-start min-w-0">
                  <p className={`${BODY} ${TEXT_PRIMARY}`}>{title}</p>
                  <p className={`${BODY} ${TEXT_SECONDARY}`}>{description}</p>
                </div>
              ))}
              {SCRAPPED_IDEAS.map(({ title, video }) => (
                <video
                  key={`${title}-video`}
                  autoPlay
                  loop
                  muted
                  playsInline
                  src={video}
                  aria-label={title}
                  className={`block w-full aspect-[4/3] object-cover ${PLACEHOLDER}`}
                />
              ))}
            </div>
          </div>
        </div>

        <SectionDivider icon={<FigmaIcon />} />

        {/* Section Reflection (6357:3264). */}
        <div id="cs-reflection" className={`flex flex-col ${GAP_IMAGES} items-start w-full`}>
          <div className={`flex flex-col ${GAP_TITLES} items-start w-full`}>
            <p className={`${LABEL} ${TEXT_SECONDARY}`}>Reflections</p>
            <div className="flex gap-[16px] items-start w-full">
              {REFLECTIONS.map(({ title, body }) => (
                <div key={title} className={`flex flex-col flex-1 min-w-0 ${GAP_TEXT} items-start`}>
                  <p className={`${BODY} ${TEXT_PRIMARY}`}>{title}</p>
                  <p className={`${BODY} ${TEXT_SECONDARY}`}>{body}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Same two columns as the reflections above: the team photo under
              the first, the Slack messages stacked under the second. Each
              image keeps its own proportions. */}
          <div className="flex gap-[16px] items-start w-full">
            <img
              src={imgFigmaFam}
              alt="The Figma team together"
              width={1200}
              height={600}
              className={`block flex-1 min-w-0 h-auto ${PLACEHOLDER} ${RADIUS_ROUND}`}
            />
            <div className={`flex flex-col flex-1 min-w-0 ${GAP_TEXT_BLOCKS} items-start`}>
              <img
                src={imgSlackInspired}
                alt="Slack message about being inspired by the project"
                width={759}
                height={246}
                className={`block w-full h-auto ${RADIUS_DEFAULT}`}
              />
              <img
                src={imgSlackJoanna}
                alt="Slack message from Joanna"
                width={556}
                height={89}
                className={`block w-full h-auto ${RADIUS_DEFAULT}`}
              />
            </div>
          </div>
        </div>

        <UpNext currentId="figma-rit" />
      </motion.div>
    </div>
  );
}
