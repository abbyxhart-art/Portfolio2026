import { useEffect, useRef } from "react";
import { useNavEntrance } from "../hooks/useNavEntrance";
import { useCasestudyScrollMargin } from "../hooks/useCasestudyScrollMargin";
import { MASTHEAD_TOP } from "../lib/navPosition";
import { motion } from "@/app/lib/motion";
import UpNext from "../components/casestudy/UpNext";
import SectionNavigation from "../components/casestudy/SectionNavigation";
import CasestudyIntro from "../components/casestudy/CasestudyIntro";
import VideoControls from "../components/interactions/VideoControls";
import SectionDivider from "../components/casestudy/SectionDivider";
import Icon, { iconDataUri } from "../lib/Icon";

const STAR_MASK = iconDataUri("system.star-outline");

// Divider icon: the lone star, tinted surface/1 like Aixels' divider mark
// (the SVG is masked so its own grey fill doesn't show).
const STAR_ICON = (
  <span
    className="block size-[16px] bg-[var(--color-surface-layer1)]"
    style={{ maskImage: STAR_MASK, WebkitMaskImage: STAR_MASK, maskSize: "16px 16px", WebkitMaskSize: "16px 16px" }}
  />
);


const cardLayersVideo = new URL("../../assets/project/texasid/cardlayers.mov", import.meta.url).href;
const cardFlipVideo = new URL("../../assets/project/texasid/cardflip.mov", import.meta.url).href;
const solutionAgeViewVideo = new URL("../../assets/project/texasid/solution-age-view.mp4", import.meta.url).href;
const solutionQrCodeVideo = new URL("../../assets/project/texasid/solution-qrcode.mp4", import.meta.url).href;
const solutionFaceIdVideo = new URL("../../assets/project/texasid/solution-face-id.mp4", import.meta.url).href;
const exploreParticlesVideo = new URL("../../assets/project/texasid/explore-particles.mp4", import.meta.url).href;
const exploreHomeVideo = new URL("../../assets/project/texasid/explore-home.mp4", import.meta.url).href;
const researchOrdinanceVideo = new URL("../../assets/project/texasid/research-ordinance.mp4", import.meta.url).href;
import imgCover from "../../assets/project/texasid/cover-02.png";
import imgGraphicUseCase from "../../assets/project/texasid/graphic-use-case.png";
import imgTxt from "../../assets/project/texasid/txt.png";
import imgResearchSources from "../../assets/project/texasid/research-sources.png";
import imgResearchCia from "../../assets/project/texasid/research-cia.png";
import imgResearchCia2 from "../../assets/project/texasid/research-cia-2.png";

import imgFeedbackIllustrations from "../../assets/project/texasid/feedback-illustrations.png";
import imgFeedbackComponents from "../../assets/project/texasid/feedback-components.png";

// Solution (header: Figma 6376:4744): label, headline and two paragraphs
// (all gap/text-blocks apart), then
// rows of a 2:1 image (still empty in Figma) with its text bottom-aligned
// beside it — same "Pixel Group" layout as the Figma@RIT sticker rows.
// `video` fills the slot at `aspect` (defaults to the 567:284 crop).
// `width` narrows the slot (default 64.6%, Figma's 567px of the row).
// Full age view, Age view and Add to wallet are 3:4 portrait at 50% of the row, about twice as tall
// as the 2:1 slots.
const SOLUTION_ROWS: { title: string; description: string; video?: string; aspect?: string; width?: string }[] = [
  { title: "Full age view", video: solutionFaceIdVideo, aspect: "3/4", width: "50%", description: "Prioritizes users’ name, ID, age, and key law enforcement and security details. Organized into User, Address, Vehicle, and Anatomy categories." },
  { title: "Age view", video: solutionAgeViewVideo, aspect: "3/4", width: "50%", description: "People cover ID details when getting checked, prioritizing age and hiding unnecessary information. Verifiers can tap to confirm it’s legitimate." },
  { title: "Add to wallet", video: solutionQrCodeVideo, aspect: "3/4", width: "50%", description: "I integrated a QR version and a wallet ecosystem token." },
];

// Case study type (theme.css), all Inter Display.
const FONT = "font-[family-name:var(--text-font-body)] not-italic [word-break:break-word]";
// Body/Default — 14px, 21px line height.
const BODY = `${FONT} text-[length:var(--text-size-body)] leading-[var(--line-height-body)]`;
// Headline/Smallest 0 — 16px, 145% line height.
const HEADLINE = `${FONT} text-[length:var(--text-size-headline-smallest)] leading-[var(--line-height-tight)]`;

// Shared pieces for the callouts and titled blocks (label / headline / body
// at gap/text) used by the tap-only note and the Research section.
const SURFACE_BOX = "bg-[var(--color-surface-layer1)] rounded-[var(--border-radius-default)]";

// With `image` (Figma 6417:1464), the graphic sits left of the text,
// gap/images apart and vertically centered on it: `imageWidth` wide (default
// 120, Figma's 138 scaled down) at its own aspect ratio, so its 12px-rounded frame fits the
// image exactly.
// Title uses Body/Default I's 175% line height (24.5px) over the body's
// 21px, with no gap — Figma 6419:1596. The taller title line gives it a
// little room above the body without a separate gap.
function Callout({ title, image, imageWidth = 120, children }: { title: string; image?: string; imageWidth?: number; children: React.ReactNode }) {
  const text = (
    <>
      {/* Body/Default Intense weight (500) — Figma's Medium. */}
      <p className={`${FONT} text-[length:var(--text-size-body)] leading-[var(--line-height-body-intense)] [font-weight:var(--typography-body-default-intense-font-weight)] text-[color:var(--color-text-between)] max-w-[574px]`}>{title}</p>
      <p className={`${BODY} text-[color:var(--color-text-secondary)] max-w-[619px]`}>{children}</p>
    </>
  );
  if (!image) {
    return <div className={`${SURFACE_BOX} flex flex-col p-[24px] w-full`}>{text}</div>;
  }
  return (
    <div className={`${SURFACE_BOX} flex gap-[var(--gap-images)] items-center p-[24px] w-full`}>
      <img src={image} alt="" className="block shrink-0 h-auto rounded-[12px]" style={{ width: imageWidth }} />
      <div className="flex flex-col flex-1 min-w-0">{text}</div>
    </div>
  );
}

function OverviewTitle({ label, headline, children }: { label: string; headline: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--gap-text)] max-w-[651px]">
      <p className={`${BODY} text-[color:var(--color-text-tertiary)]`}>{label}</p>
      <p className={`${HEADLINE} text-[color:var(--color-text-primary)]`}>{headline}</p>
      {children}
    </div>
  );
}

// Use Case video: full row width at the file's 16:9 (1920×1080).
function IdeasVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <div className="relative w-full aspect-[16/9] overflow-hidden rounded-[var(--border-radius-default)]">
      <video ref={videoRef} autoPlay loop muted playsInline className="block w-full h-full object-cover" src={researchOrdinanceVideo} />
      <VideoControls videoRef={videoRef} />
    </div>
  );
}

// Research (Figma 6419:1591): sources, visual language, the TxT note, then
// use cases — gap/section apart.
function ResearchSection() {
  const body = `${BODY} text-[color:var(--color-text-secondary)]`;
  return (
    <div id="cs-research" className="flex flex-col gap-[var(--gap-section)] items-start w-full">
      <div className="flex flex-col gap-[var(--gap-images)] w-full">
        <OverviewTitle label="Research" headline="Taking note of the mobile identification landscape">
          <p className={body}>I explored mobile card and identification experiences more deeply, looking at examples like digital flight tickets, the multipurposes of digital ID’s, and existing apps such as Texas by Texas.</p>
        </OverviewTitle>
        <img src={imgResearchSources} alt="Research sources" className="block w-full h-auto rounded-[var(--border-radius-default)]" />
      </div>
      <VisualLanguage />
      <Callout title="An app for Texas already exists." image={imgTxt} imageWidth={64}>
        TxT aims to bring government services into one place, but has evolved into a platform primarily for paperwork renewals. How could I bridge its existing scope with a digital ID?
      </Callout>
      <div className="flex flex-col gap-[var(--gap-images)] w-full">
        <OverviewTitle label="Use cases" headline="So many cases; how does this experience stay grounded?">
          <p className={body}>Mainly, each solution must point back to its relation to state level scope and its relation to forms of identification.</p>
        </OverviewTitle>
        {/* Video with its note (Figma 6409:1321) 8px below. */}
        <div className="flex flex-col gap-[var(--gap-text)] w-full">
          <IdeasVideo />
          <Callout title="Features and Links">
            Some features, such as applying for a disabled parking permit or registering to vote, will be supported as features through external links rather than being completed directly within the app.
          </Callout>
        </div>
      </div>
    </div>
  );
}

// Visual Language (Figma 6436:1051): title block, then the CIA group — two
// 3:2 images 10px apart across 567/899 of the row, with the title (Medium,
// no gap) and description bottom-aligned beside them, gap/images apart.
function VisualLanguage() {
  return (
    <div className="flex flex-col gap-[var(--gap-images)] items-start w-full">
      <OverviewTitle label="Visual Language" headline="Government websites became the source of truth">
        <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>While I wanted to create something that was enjoyable to use and visually engaging, I also looked to several government websites for inspiration, drawing from their established design systems and functionality.</p>
      </OverviewTitle>
      <div className="flex gap-[var(--gap-images)] items-end w-full">
        <div className="flex gap-[10px] items-start shrink-0 w-[63.07%]">
          <img src={imgResearchCia} alt="CIA particle wave graphic" className="block flex-1 min-w-px aspect-[3/2] object-cover bg-[var(--color-surface-layer1)] rounded-[var(--border-radius-default)]" />
          <img src={imgResearchCia2} alt="CIA recruitment website" className="block flex-1 min-w-px aspect-[3/2] object-cover bg-[var(--color-surface-layer1)] rounded-[var(--border-radius-default)]" />
        </div>
        <div className="flex flex-col flex-1 min-w-0 items-start">
          <p className={`${BODY} [font-weight:var(--typography-body-default-intense-font-weight)] text-[color:var(--color-text-primary)]`}>CIA</p>
          <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>The particle sin waves were a huge source of inspiration, as was the dark mode later on</p>
        </div>
      </div>
    </div>
  );
}

// Peer comments from 4/14: speech bubbles with a cursor at the top-left
// corner, each drifting on its own slow loop, staggered across the width.
const PEER_COMMENTS: { text: string; offset: string; maxWidth: number; x: number[]; y: number[]; duration: number; delay: number }[] = [
  { text: "The microanimations make it much more engaging — the transitions feel polished and intentional. Including other ID types, health info, and office locations on the home page is a great touch.", offset: "20%", maxWidth: 480, x: [0, 9, -5, 14, -3, 7, -11, 4, 0], y: [0, -7, 11, 3, -10, 8, 2, -5, 0], duration: 16, delay: 0 },
  { text: "Very well made and professional. The separation of content is clear and the visual hierarchy guides the eye naturally. Excellent overall flow.", offset: "50%", maxWidth: 440, x: [0, -8, 12, -4, 10, -6, 3, -11, 0], y: [0, 9, -4, 13, -2, 7, -9, 3, 0], duration: 18, delay: 4 },
  { text: "I was confused why details like eye color were still visible on the age-only screen. It might be cleaner to either show everything or nothing beyond the core age confirmation.", offset: "10%", maxWidth: 480, x: [0, 11, -7, 5, -13, 8, -3, 10, 0], y: [0, -9, 6, -14, 4, -7, 11, -2, 0], duration: 20, delay: 8 },
  { text: "I really enjoyed the dynamic color switching by age group — clever design choice. However, how to switch between age-only and full view wasn't immediately obvious.", offset: "40%", maxWidth: 440, x: [0, -6, 13, -9, 5, -12, 7, -3, 0], y: [0, 8, -11, 4, -7, 12, -5, 9, 0], duration: 14, delay: 12 },
];
const COMMENT_TIMES = [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1];

function PeerComments() {
  return (
    <div className="flex flex-col justify-center gap-[28px] w-full h-full">
      {PEER_COMMENTS.map(({ text, offset, maxWidth, x, y, duration, delay }) => (
        <motion.div
          key={text}
          className="self-start relative flex items-start bg-[rgba(88,85,100,0.15)] border border-[rgba(88,85,100,0.15)] pl-[16px] pr-[24px] py-[10px] rounded-bl-[18px] rounded-br-[40px] rounded-tr-[40px]"
          style={{ marginLeft: offset, maxWidth: `min(${maxWidth}px, calc(100% - ${offset}))` }}
          animate={{ x, y }}
          transition={{ duration, repeat: Infinity, ease: "easeInOut", delay, times: COMMENT_TIMES }}
        >
          <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">{text}</p>
          <div className="absolute left-[-18px] top-[-20px] size-[24px] pointer-events-none">
            <Icon name="system.cursor" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// User Testing (Figma 6375:4369): the first prototype — title, then a 2×2
// grid of features (text above a square image, 16px across / 32px down) —
// then the user-testing title, a 2:1 image and the after-peer-eval note
// 8px below, all gap/section apart. Images are surface/1 placeholders.
const FIRST_PROTOTYPE_ITEMS: { title: string; description: string; video?: string; image?: string }[] = [
  { title: "Split layers", description: "For each card design, there were different textures and colors for Full, Above Age, and Under Age. Users liked this customization.", video: cardLayersVideo },
  { title: "Dynamic information", description: "The information displayed would change based on the selected card, protecting privacy.", video: cardFlipVideo },
  { title: "Illustration strengths", description: "I designed little icons for the app, focusing on Duolingo’s idea of no more than a few shapes for each icon", image: imgFeedbackIllustrations },
  { title: "Component weaknesses", description: "Users were confused by the very components designed to make navigation and information clearer.", image: imgFeedbackComponents },
];

function SquareVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <div className="relative w-full aspect-square overflow-hidden rounded-[var(--border-radius-default)]">
      {/* Scaled up 2% so the thin border baked into the exports' edges is
          cropped out and the footage fills the frame edge to edge. */}
      <video ref={videoRef} autoPlay loop muted playsInline className="block w-full h-full object-cover scale-[1.02]" src={src} />
      <VideoControls videoRef={videoRef} />
    </div>
  );
}

function UserTestingSection() {
  const body = `${BODY} text-[color:var(--color-text-secondary)]`;
  const placeholder = "w-full bg-[var(--color-surface-layer1)] rounded-[var(--border-radius-default)]";
  return (
    <div id="cs-user-testing" className="flex flex-col gap-[var(--gap-section)] items-start w-full">
      <OverviewTitle label="First Prototype" headline="The first iteration incorporated a card">
        <p className={body}>I initially felt it was important to preserve a visual representation of the physical ID. The entire design revolved around the card, but peer feedback challenged that assumption and shifted the direction.</p>
      </OverviewTitle>
      <div className="grid grid-cols-2 gap-x-[var(--gap-text-blocks)] gap-y-[32px] w-full">
        {FIRST_PROTOTYPE_ITEMS.map(({ title, description, video, image }) => (
          <div key={title} className="flex flex-col gap-[var(--gap-images)] items-start min-w-0">
            <div className="flex flex-col gap-[var(--gap-text)] w-full">
              <p className={`${BODY} text-[color:var(--color-text-primary)]`}>{title}</p>
              <p className={body}>{description}</p>
            </div>
            {video ? (
              <SquareVideo src={video} />
            ) : image ? (
              <img src={image} alt={title} className="block w-full aspect-square object-cover rounded-[var(--border-radius-default)]" />
            ) : (
              <div className={`${placeholder} aspect-square`} />
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-[var(--gap-text)] w-full">
        <div className="flex flex-col gap-[var(--gap-images)] w-full">
          <OverviewTitle label="User Testing" headline="Getting feedback from the first prototype">
            <p className={body}>After ideating many many many wireframes, I consolidated my features into a final prototype, which was prepared for testing with my peers.</p>
          </OverviewTitle>
          {/* Peer comments float inside the 2:1 frame; it grows taller if
              they need more room (narrow screens). */}
          <div className={`${placeholder} relative aspect-[2/1] px-[32px] py-[40px]`}>
            <p className={`${FONT} absolute top-[16px] left-[20px] text-[length:var(--text-size-label-small)] leading-none text-[color:var(--color-text-tertiary)]`}>(comments of 12 reviews)</p>
            <PeerComments />
          </div>
        </div>
        <div className={`${SURFACE_BOX} flex flex-col gap-[var(--gap-text)] p-[24px] w-full`}>
          <p className={`${body} max-w-[619px]`}>After Peer Eval</p>
          <div className={`${BODY} [font-weight:var(--typography-body-default-intense-font-weight)] text-[color:var(--color-text-between)] max-w-[574px] flex flex-col gap-[var(--gap-text)]`}>
            <p>The biggest win was using color to create clear visual distinctions. Rather than light mode being glaring, I switched to a dark mode.</p>
            <p>The card layout still caused confusion, so it ultimately had to go.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SolutionVideo({ src, aspect, width }: { src: string; aspect: string; width: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <div className="relative shrink-0 overflow-hidden rounded-[var(--border-radius-default)]" style={{ width, aspectRatio: aspect }}>
      {/* Scaled up 2% so the dark 1–2px line baked into the export's right
          edge is cropped out by the frame. */}
      <video ref={videoRef} autoPlay loop muted playsInline className="block w-full h-full object-cover scale-[1.02]" src={src} />
      <VideoControls videoRef={videoRef} />
    </div>
  );
}

// Media on the left, title + description bottom-aligned beside it.
function MediaRow({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-[var(--gap-images)] items-end w-full">
      {children}
      <div className="flex flex-col flex-1 min-w-0 gap-[var(--gap-text)] items-start">
        <p className={`${BODY} text-[color:var(--color-text-primary)]`}>{title}</p>
        <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>{description}</p>
      </div>
    </div>
  );
}

function SolutionSection() {
  return (
    <div id="cs-solution" className="flex flex-col gap-[var(--gap-images)] items-start w-full">
      <div className="flex flex-col gap-[var(--gap-text-blocks)] items-start w-full max-w-[651px]">
        <p className={`${BODY} text-[color:var(--color-text-tertiary)]`}>Main Solution</p>
        <p className={`${HEADLINE} text-[color:var(--color-text-primary)]`}>Creating an ID experience that works within existing infrastructure</p>
        <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>TXT could serve as a central hub for identifications, permissions, and public service: bringing everyday interactions into a single experience, whether it’s through links or an in-app experience.</p>
        <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>Like digital transactions, it’s able to use NFC and encrypted tokens as well as QR codes to seamlessly verify identity, unlock access, and simplify transactions across the state.</p>
      </div>
      <div className="flex flex-col gap-[var(--gap-images)] items-start w-full">
        {SOLUTION_ROWS.map(({ title, description, video, aspect = "567/284", width = "64.6%" }) => (
          <MediaRow key={title} title={title} description={description}>
            {video ? (
              <SolutionVideo src={video} aspect={aspect} width={width} />
            ) : (
              <div className="shrink-0 bg-[#d9d9d9] rounded-[var(--border-radius-default)]" style={{ width, aspectRatio: aspect }} />
            )}
          </MediaRow>
        ))}
      </div>
    </div>
  );
}

// Explorations (Figma 6412:1342): same layout as Solution — label,
// headline, description, then media rows with text beside them. Rows with
// a video show it 3:4 at half width (like Solution's); the rest are empty
// surface/1 placeholders, as in Figma.
const GLANCE_ROWS: { title: string; description: string; video?: string }[] = [
  { title: "Particle Skeumorphism", video: exploreParticlesVideo, description: "The ID rotates dynamically across yaw, pitch, and roll, creating an immediate visual indicator of authenticity. Users and verifiers can simply watch the animation or tilt the phone to see the effect respond in real time." },
  { title: "A central hub for information", video: exploreHomeVideo, description: "Users can explore the Features and Upcoming items sections to learn how to apply for additional permits and services. These sections address use cases that the app cannot yet support directly, guiding users to the appropriate external resources and application processes." },
];

function GlanceSection() {
  return (
    <div id="cs-glance" className="flex flex-col gap-[var(--gap-images)] items-start w-full">
      <div className="flex flex-col gap-[var(--gap-text-blocks)] items-start w-full max-w-[651px]">
        <p className={`${BODY} text-[color:var(--color-text-tertiary)]`}>Explorations</p>
        <p className={`${HEADLINE} text-[color:var(--color-text-primary)]`}>Information at a glance</p>
        <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>Designing ways for users and verifiers to access the information they need.</p>
      </div>
      {GLANCE_ROWS.map(({ title, description, video }) => (
        <MediaRow key={title} title={title} description={description}>
          {video ? (
            <SolutionVideo src={video} aspect="3/4" width="50%" />
          ) : (
            <div className="shrink-0 w-[64.6%] aspect-[567/284] bg-[var(--color-surface-layer1)] rounded-[var(--border-radius-default)]" />
          )}
        </MediaRow>
      ))}
    </div>
  );
}

const REFLECTIONS = [
  { title: "Use color sparingly", body: "The first design fell short because I used color as a visual highlight and an indicator of action. As a result, users couldn't easily tell what was interactive and what wasn't." },
  { title: "Don’t force it", body: "After countless iterations, the card still wasn't working. Letting go of that expectation opened the door to better solutions." },
];

const TEXAS_SECTIONS = [
  { id: "cs-solution",     label: "Solution"              },
  { id: "cs-research",     label: "Research"              },
  { id: "cs-user-testing", label: "User Testing"          },
  { id: "cs-reflection",   label: "Reflection"            },
];

export default function CasestudyTexasMobile() {
  const shouldAnimate = useNavEntrance();
  useCasestudyScrollMargin();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="relative min-h-screen bg-background overflow-x-clip">
      <SectionNavigation sections={TEXAS_SECTIONS} title="Texas Mobile Casestudy Navigation" />

      <motion.div
        initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        // Desktop: start level with Home's masthead text (MASTHEAD_TOP).
        style={{ "--masthead-top": `${MASTHEAD_TOP}px` } as React.CSSProperties}
        className="flex flex-col items-center px-[16px] md:pl-[var(--casestudy-padding-left)] md:pr-[var(--casestudy-padding-right)] pt-[20vh] md:pt-[var(--masthead-top)] pb-[15vh] relative z-[1]"
      >
        <div className="flex flex-col gap-[var(--gap-section)] items-center w-full">

          <div className="flex flex-col gap-[64px] items-center w-full">

            <CasestudyIntro
              title="Texas Mobile"
              paragraphs={[
                "Although mobile IDs are becoming more common, they remain largely static despite serving a variety of identity and privacy needs.",
                "This concept explores a more flexible approach to digital IDs, allowing information to be displayed dynamically, giving users greater control over what they share.",
              ]}
              meta={[
                { label: "Scope", value: "Competitive Analysis, User Research, Prototypes" },
                { label: "Year", value: "2024" },
              ]}
            />

            <div className="flex flex-col gap-[4px] w-full">
              <motion.div
                className="aspect-[3/2] w-full overflow-hidden relative"
                style={{ borderRadius: "var(--radius-casestudy-image)" }}
              >
                <img src={imgCover} alt="Texas Mobile" className="block w-full h-full object-cover" />
              </motion.div>
              <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.2] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px]">
                Prototype Interaction
              </p>
            </div>

          </div>

          <Callout title="Existing technology isn’t ready for a tap-only update" image={imgGraphicUseCase}>
            Mobile IDs require compatible scanners to verify their authenticity. While places like TSA and security checkpoints are gradually adopting this technology, many everyday businesses are still behind.
          </Callout>

          <SectionDivider icon={STAR_ICON} />

          <SolutionSection />

          <SectionDivider icon={STAR_ICON} />

          <GlanceSection />

          <SectionDivider icon={STAR_ICON} />

          <ResearchSection />

          <SectionDivider icon={STAR_ICON} />

          <UserTestingSection />

          <SectionDivider icon={STAR_ICON} />

          {/* Reflections (Figma 6375:4485): label, then two columns
              gap/titles below; title and body 4px apart. */}
          <div id="cs-reflection" className="flex flex-col gap-[var(--gap-titles)] items-start w-full">
            <p className={`${FONT} text-[length:var(--text-size-body)] leading-[var(--line-height-label)] text-[color:var(--color-text-tertiary)]`}>Reflections</p>
            <div className="flex gap-[var(--gap-images)] items-start w-full">
              {REFLECTIONS.map(({ title, body }) => (
                <div key={title} className="flex flex-col flex-1 min-w-0 gap-[4px] items-start">
                  <p className={`${BODY} text-[color:var(--color-text-primary)]`}>{title}</p>
                  <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>{body}</p>
                </div>
              ))}
            </div>
          </div>

          <UpNext currentId="texas-mobile" />

        </div>
      </motion.div>
    </div>
  );
}
