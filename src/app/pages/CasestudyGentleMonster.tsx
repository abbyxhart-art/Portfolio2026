import { useEffect, useRef, type ReactNode } from "react";
import { useNavEntrance } from "../hooks/useNavEntrance";
import { useCasestudyScrollMargin } from "../hooks/useCasestudyScrollMargin";
import { MASTHEAD_TOP } from "../lib/navPosition";
import { motion } from "@/app/lib/motion";
import UpNext from "../components/casestudy/UpNext";
import SectionNavigation from "../components/casestudy/SectionNavigation";
import CasestudyIntro from "../components/casestudy/CasestudyIntro";
import VideoControls from "../components/interactions/VideoControls";
import Icon from "../lib/Icon";
import imgHirise from "../../assets/project/gentlemonster/hirise_2x1.png";
import imgTaichi from "../../assets/project/gentlemonster/taichi_2x1.png";
import imgKioskPrintTest from "../../assets/project/gentlemonster/kioskprinttest_2x1.png";

const vidFlowFilters = new URL("../../assets/project/gentlemonster/flow-filters.mp4", import.meta.url).href;
const vidFlowLenses = new URL("../../assets/project/gentlemonster/flow_lenses.mp4", import.meta.url).href;
const vidOjo01 = new URL("../../assets/project/gentlemonster/ojo01_16x9.mp4", import.meta.url).href;

// Layout from Figma 6471:2311. Slots without media are the design's
// placeholders — pass `image` / `video` to fill them.

const GM_SECTIONS = [
  { id: "cs-flow", label: "Core Flow" },
  { id: "cs-research", label: "Research" },
  { id: "cs-experience", label: "Experience" },
  { id: "cs-hardware", label: "Hardware" },
];

// ── Type (theme.css tokens, all Inter Display) ──────────────────────────
const FONT = "font-[family-name:var(--text-font-body)] not-italic [word-break:break-word]";
// Body/Default — 14px / 21px.
const BODY = `${FONT} text-[length:var(--text-size-body)] leading-[var(--line-height-body)]`;
// Label/Default — 14px / 20px.
const LABEL = `${FONT} text-[length:var(--text-size-body)] leading-[var(--line-height-label)]`;
// Headline/Smallest 0 — 16px / 145%.
const HEADLINE = `${FONT} text-[length:var(--text-size-headline-smallest)] leading-[var(--line-height-tight)] text-[color:var(--color-text-primary)]`;
const MEDIUM = "[font-weight:var(--typography-body-default-intense-font-weight)]";

const PRIMARY = "text-[color:var(--color-text-primary)]";
const BETWEEN = "text-[color:var(--color-text-between)]";
const SECONDARY = "text-[color:var(--color-text-secondary)]";
const TERTIARY = "text-[color:var(--color-text-tertiary)]";

const SURFACE = "bg-[var(--color-surface-layer1)]";
// Callout boxes (Figma border-radius/round).
const R_ROUND = "rounded-[var(--border-radius-default)]";
// Every image / video / placeholder — same token as the other case studies.
const R_IMAGE = "rounded-[var(--radius-casestudy-image)]";
// Pixel Group media: 567 of the 896 column.
const ROW_MEDIA = "w-[63.3%] aspect-[567/284] shrink-0";
// Core Flow rows: wider media, narrower text.
const FLOW_MEDIA = "w-[72%] aspect-[567/284] shrink-0";

// ── Building blocks ─────────────────────────────────────────────────────

// One media slot: video, image, or an empty placeholder.
function Slot({ className: base, image, video }: { className: string; image?: string; video?: string }) {
  const className = `${base} ${R_IMAGE}`;
  const ref = useRef<HTMLVideoElement>(null);
  if (video) {
    return (
      <div className={`${className} relative overflow-hidden`}>
        <video ref={ref} autoPlay loop muted playsInline className="block w-full h-full object-cover" src={video} />
        <VideoControls videoRef={ref} />
      </div>
    );
  }
  if (image) return <img src={image} alt="" className={`${className} block object-cover`} />;
  return <div className={className} />;
}

// Label, headline, body. `tight` = gap/text (8) instead of gap/text-blocks (16).
function Heading({ label, headline, children, labelClass = `${BODY} ${SECONDARY}`, bodyClass = BETWEEN, tight }: {
  label: string; headline: string; children: ReactNode; labelClass?: string; bodyClass?: string; tight?: boolean;
}) {
  return (
    <div className={`flex flex-col ${tight ? "gap-[var(--gap-text)]" : "gap-[var(--gap-text-blocks)]"} w-full max-w-[651px]`}>
      <p className={labelClass}>{label}</p>
      <p className={HEADLINE}>{headline}</p>
      <p className={`${BODY} ${bodyClass}`}>{children}</p>
    </div>
  );
}

// Surface/1 popup: optional label, Medium title, body.
function Callout({ label, title, children, bodyClass = SECONDARY, glow }: {
  label?: string; title: string; children: ReactNode; bodyClass?: string; glow?: boolean;
}) {
  return (
    <div className={`${SURFACE} ${R_ROUND} relative overflow-clip flex flex-col gap-[var(--gap-text)] p-[24px] w-full`}>
      {label && <p className={`${BODY} ${SECONDARY} max-w-[619px]`}>{label}</p>}
      <p className={`${BODY} ${MEDIUM} ${BETWEEN} max-w-[574px]`}>{title}</p>
      <p className={`${BODY} ${bodyClass} max-w-[619px]`}>{children}</p>
      {glow && (
        <Icon name="decor.glow-ellipse" className="absolute right-[567px] top-[calc(50%-52px)] -translate-y-1/2 max-w-none pointer-events-none" />
      )}
    </div>
  );
}

// Media left, text right (bottom-aligned unless `top`).
function Row({ media, label, title, medium, paragraphs, bodyClass = SECONDARY, top, gap = "gap-[var(--gap-text-blocks)]" }: {
  media: ReactNode; label?: string; title: string; medium?: boolean; paragraphs: string[]; bodyClass?: string; top?: boolean; gap?: string;
}) {
  return (
    <div className={`flex ${gap} ${top ? "items-stretch" : "items-end"} w-full`}>
      {media}
      <div className={`flex flex-col flex-1 min-w-0 gap-[var(--gap-text)] ${BODY}`}>
        {label && <p className={SECONDARY}>{label}</p>}
        <p className={`${PRIMARY} ${medium ? MEDIUM : ""}`}>{title}</p>
        {paragraphs.map((p) => <p key={p} className={bodyClass}>{p}</p>)}
      </div>
    </div>
  );
}

// One full-width 2:1 image over two half-width 2:1 images.
function ImageTrio({ className }: { className: string }) {
  const slot = `${className} aspect-[2/1]`;
  return (
    <div className="flex flex-col gap-[15px] w-full">
      <Slot className={`${slot} w-full`} />
      <div className="flex gap-[16px] w-full">
        <Slot className={`${slot} flex-1 min-w-0`} />
        <Slot className={`${slot} flex-1 min-w-0`} />
      </div>
    </div>
  );
}

// ── Content ─────────────────────────────────────────────────────────────

const FLOW_ROWS = [
  { title: "Displaying only four matches at a time", video: vidFlowFilters, body: "Four matches were seen as the most optimal, with three feeling limiting, and five feeling cramped. Navigation is positioned at the bottom to minimize hand movement/fatigue." },
  { title: "Bring professional language to the user", body: "Users can interpret the match percentage through four familiar criteria commonly used by lens specialists to distinguish a good fit from a poor one. Lower matches are considerately worded; higher matches are framed to feel confidence-boosting!" },
  { title: "One decision opens up to the next one", video: vidFlowLenses, body: "Users can interpret the match percentage through four familiar criteria commonly used by lens specialists to distinguish a good fit from a poor one. Lower matches are considerately worded; higher matches are framed to feel confidence-boosting!" },
];

const SOLUTION_ROWS = [
  { title: "Full width / height = fatigue", body: "The UI centers elements, with wide side margins and navigation at the bottom" },
  { title: "Consistent menu placement", body: "Instead of menus and high click buttons being in the top or sides, it is centered in the bottom" },
  { title: "Flipping back and forth", body: "Instead of flipping between pages and waiting for load time, there’s a saved list of 10 matches users can scroll through inside the menu." },
];

const PROBLEMS = [
  { label: "The problem with Gentle Monster", body: "Users have flooded Yelp and Reddit with complaints that stem from limited inventory to try on, and uninformed sales associates." },
  { label: "The problem with glasses", body: "Shoppers want to understand how frames complement their features. Finding their match helps guide them toward a confident purchase." },
];

const KIOSK_ROWS = [
  { label: "A dispensary kiosk taught me to:", title: "Compare products quickly", image: imgHirise, paragraphs: [
    "Large product catalogs overwhelmed users, especially when they were unsure what they wanted or how products differed.",
    "To reduce cognitive load, a comparison menu allowed users to quickly compare products side by side. Participants in my study group responded positively to the feature.",
  ] },
  { label: "A restaurant kiosk taught me to:", title: "Search and sort products", image: imgTaichi, paragraphs: [
    "Users often voiced their confusion aloud, asking where menu items were, whether they could add boba, or what was even happening.",
    "Search and discovery emerged as two of the most important areas to consider.",
  ] },
];

const INTERACTION_CHECKS = [
  { text: "Blended graphics", ok: true },
  { text: "Flexible layout", ok: true },
  { text: "Easier interaction", ok: true },
  { text: "Clear interaction and view separation", ok: false },
];

// Exploration 1 carousel: 740 × 370 slides (82.6% of the column), scrolls sideways.
function InteractionCarousel() {
  const slide = `${SURFACE} ${R_IMAGE} relative shrink-0 w-[82.6%] aspect-[2/1] snap-start`;
  return (
    <div className="flex gap-[24px] w-full overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]">
      <div className={slide}>
        <ul className="absolute bottom-[16px] left-[35.4%] w-[249px] flex flex-col gap-[4px]">
          {INTERACTION_CHECKS.map(({ text, ok }) => (
            <li key={text} className="flex gap-[8px] items-center">
              <span className={`flex items-center justify-center shrink-0 size-[16px] rounded-[4px] ${ok ? "bg-[#9458d7]" : SURFACE}`}>
                <Icon name={ok ? "system.check" : "system.minus"} />
              </span>
              <span className={`${FONT} text-[length:var(--text-size-label-small)] leading-[20px] tracking-[0.009em] ${SECONDARY}`}>{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={slide} />
    </div>
  );
}

export default function CasestudyGentleMonster() {
  const shouldAnimate = useNavEntrance();
  useCasestudyScrollMargin();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="relative min-h-screen bg-background overflow-x-clip">
      <SectionNavigation sections={GM_SECTIONS} title="Gentle Monster Casestudy Navigation" />

      <motion.div
        initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        // Desktop: start level with Home's masthead text (MASTHEAD_TOP).
        style={{ "--masthead-top": `${MASTHEAD_TOP}px` } as React.CSSProperties}
        className="flex flex-col gap-[var(--gap-section)] items-start px-[16px] md:pl-[var(--casestudy-padding-left)] md:pr-[var(--casestudy-padding-right)] pt-[20vh] md:pt-[var(--masthead-top)] pb-[15vh] relative z-[1]"
      >
        <div className="flex flex-col gap-[64px] w-full">
          <CasestudyIntro
            title="Gentle Monster Kiosk"
            paragraphs={[
              <>Do you wonder if glasses <span className="italic">actually</span> fit your face?</>,
              <>Gentle Monster is a popular luxury eyewear brand. <span className="font-bold" style={{ color: "var(--color-text-between)" }}>Stores are overrun with long queues and limited time to try glasses on in-store.</span> This project overall asks how a kiosk can lift the burden and help users find their perfect match.</>,
            ]}
            meta={[
              { label: "Scope", value: "UX Research, Activation, Prototype + 3D" },
              { label: "Screens", value: `22 x 11" (small screen), 44 x 22" (large screen)` },
              { label: "Year", value: "2024" },
            ]}
          />
          <ImageTrio className="bg-[#d9d9d9]" />
        </div>

        <div className="flex flex-col gap-[20px] w-full">
          <Callout title="What is Gentle Monster?" bodyClass={BETWEEN}>
            Gentle Monster is a luxury Korean eyewear brand. It prioritizes bold optics with immersive, art filled retail spaces, and collaborations with fashion houses and icons like Maison Margiela and Jennie.
          </Callout>
          <Callout title="This is a class project about a kiosk" bodyClass={BETWEEN}>
            This project is grounded in how kiosk design can help retail spaces
          </Callout>
        </div>

        {/* Core Flow and Concept */}
        <section id="cs-flow" className="flex flex-col gap-[var(--gap-section)] w-full">
          <div className="flex flex-col gap-[64px] w-full">
            <Heading tight label="Core Flow and Concept" labelClass={`${BODY} ${TERTIARY}`} headline="Two screens; one for reflection, one for touch" bodyClass={SECONDARY}>
              The main screen works with a camera and acts as a mirror, with the smaller screen holding the main interface and flow.
            </Heading>
            {FLOW_ROWS.map(({ title, body, video }) => (
              <Row key={title} medium gap="gap-[var(--gap-images)]" title={title} paragraphs={[body]} media={<Slot className={`${FLOW_MEDIA} ${SURFACE}`} video={video} />} />
            ))}
          </div>

          <div className="flex flex-col gap-[var(--gap-section)] w-full">
            <Heading label="Kiosk Solutions" labelClass={`${LABEL} ${SECONDARY}`} headline="Flipping the script on kiosk frustrations">
              After getting peer feedback, I took the top frustrations into account and applied them to the kiosk design
            </Heading>
            <Callout glow label="The typical Gentle Monster shopper" title="Young, trendy, self aware 18-34 year olds are 64% of GM’s market">
              Users are people familiar with technology, and care deeply about aesthetics and visuals. It was important to value white space and minimalist UI.
            </Callout>
            {SOLUTION_ROWS.map(({ title, body }) => (
              <Row key={title} title={title} paragraphs={[body]} bodyClass={BETWEEN} media={<Slot className={`${ROW_MEDIA} ${SURFACE}`} />} />
            ))}
          </div>
        </section>

        {/* Research */}
        <section id="cs-research" className="flex flex-col gap-[var(--gap-section)] w-full">
          <Heading tight label="Research" labelClass={`${LABEL} ${TERTIARY}`} headline="Getting clarity" bodyClass={SECONDARY}>
            Research spanned user interviews, visting Gentle Monster sites, and observing people interact with existing iPad kiosks, and exploring how different eyewear brands approached the shopping experience.
          </Heading>

          <div className="flex flex-col gap-[64px] w-full">
            <Callout title="The average time to look for glasses is 20-30 minutes. Compounded by crowds, that’s a long wait time. By contrast, people who know their face frame are able to pick a style in under 10.">
              Research from eye care locations suggests kiosks and “expert” knowledge reduced friction and moves people through faster decisions, this is also backed by feedback on Yelp!
            </Callout>
            <div className="flex flex-wrap gap-x-[var(--gap-text-blocks)] gap-y-[32px] w-full">
              {PROBLEMS.map(({ label, body }) => (
                <div key={label} className="flex flex-col flex-1 min-w-0 gap-[var(--gap-images)]">
                  <div className={`flex flex-col gap-[var(--gap-text)] ${BODY}`}>
                    <p className={SECONDARY}>{label}</p>
                    <p className={BETWEEN}>{body}</p>
                  </div>
                  <Slot className={`${SURFACE} aspect-square w-full`} />
                </div>
              ))}
            </div>
            <Callout title="Glasses are serious business and deeply personal.">
              43k users a week turn to forums like r/glasses for advice. Gentle Monster also saw viral attention on TikTok, with influencers asking followers which frames suited them best.{" "}
              <span className={BETWEEN}>Both point to a clear desire for guidance when shopping for glasses.</span>
            </Callout>
          </div>

          <div className="flex flex-col gap-[64px] w-full">
            <Heading label="Research 2: Existing Kiosk Heuristics" labelClass={`${LABEL} ${SECONDARY}`} headline="Studying in real space">
              I visited two kiosks to study their interactions. I looked at how people moved their arms through the space, what made using an oversized iPad frustrating, and how information was organized.
            </Heading>
            {KIOSK_ROWS.map(({ label, title, image, paragraphs }) => (
              <Row key={title} top label={label} title={title} paragraphs={paragraphs} bodyClass={BETWEEN} media={<Slot className={`${ROW_MEDIA} bg-[#e3e3e3]`} image={image} />} />
            ))}
          </div>
        </section>

        {/* Experience */}
        <section id="cs-experience" className="flex flex-col gap-[var(--gap-section)] w-full">
          <Heading label="Experience" headline="Designing the flow">
            This research helped define how the kiosk would fit within Gentle Monster’s existing experience and how people approched glasses shopping, and shopping in general
          </Heading>

          <div className="flex flex-col gap-[var(--gap-images)] w-full">
            <Heading label="User Flow" headline="Onboarding, Explore, Add to Bag, Checkout">
              I mapped out four key flows to establish a foundation for prototyping, as well as pinpointing open questions and noting potential solutions.
            </Heading>
            <div className="flex flex-col gap-[16px] w-full">
              <Slot className={`${SURFACE} w-full aspect-[896/443]`} />
              <Callout title="Prescriptions are not part of the flow">
                <span className={BETWEEN}>One frustration with Gentle Monster’s prescription process requires a separate visit. </span>
                While I wanted to bring it into the kiosk, submission and verification required too much in-person guidance for self-service. This narrowed the kiosk’s focus to helping shoppers make confident purchases.
              </Callout>
            </div>
          </div>

          <div className="flex flex-col gap-[64px] w-full">
            <div className="flex flex-col gap-[var(--gap-images)] w-full">
              <Heading label="Exploration 1: Touch and Interaction" headline="I explored ways to allow users to interact">
                One of the biggest challenges was determining how users would interact with the kiosk. Would it use one screen or two? A mirror with overlaid graphics? A camera-based experience? How did height play a factor?
              </Heading>
              <InteractionCarousel />
            </div>
            <div className="flex flex-col gap-[var(--gap-images)] w-full">
              <Heading label="Exploration 2: Scale" headline="I created cardboard cutouts of buttons">
                This was to see accurate scale of the kiosk, and what would be easy to see and use
              </Heading>
              <Slot className={`${SURFACE} aspect-[2/1] w-full`} image={imgKioskPrintTest} />
            </div>
          </div>

          <div className="flex flex-col gap-[var(--gap-images)] w-full">
            <Heading label="Design System" labelClass={`${BODY} ${TERTIARY}`} headline="After mixing the recording, we designed it" bodyClass={SECONDARY}>
              One of the biggest challenges was determining how users would interact with the kiosk. Would it use one screen or two? A mirror with overlaid graphics? A camera-based experience? How did height play a factor?
            </Heading>
            <ImageTrio className="bg-[#d9d9d9]" />
          </div>
        </section>

        {/* Hardware */}
        <section id="cs-hardware" className="flex flex-col gap-[var(--gap-section)] w-full">
          <div className="flex flex-col gap-[64px] w-full">
            <div className="flex flex-col gap-[var(--gap-images)] w-full">
              <Heading label="Hardware" headline="Once I landed on a two-screen solution, I began exploring how the hardware would look within this concept">
                Glasses were the obvious inspiration. I explored how the hardware could echo an oversized pair of frames, keeping its edges rounded and sculptural. The visual direction centered on chrome, futurism, and technology, as well as their 2024 Jewelry Collection.
              </Heading>
              <Slot className={`${SURFACE} aspect-[2/1] w-full`} />
              <Slot className={`${SURFACE} aspect-[2/1] w-full`} />
            </div>
            <Callout title="Built and modelled in C4D">
              After several nights with C4D, I landed on a design that felt grounded in reality with integrated lighting and space for a camera
            </Callout>
          </div>

          <div className="flex flex-col gap-[64px] w-full">
            <div className="flex flex-col gap-[var(--gap-images)] w-full">
              <Heading label="Model" headline="The end render">
                After several nights with C4D, I landed on a design that felt grounded in reality with integrated lighting and space for a camera
              </Heading>
              <Slot className={`${SURFACE} w-full aspect-[896/443]`} />
            </div>
            <Row title="Glasses" paragraphs={["It was so fun modelling a pair of glasses as well!"]} media={<Slot className={`${ROW_MEDIA} ${SURFACE}`} video={vidOjo01} />} />
          </div>
        </section>

        <UpNext currentId="gentle-monster" />
      </motion.div>
    </div>
  );
}
