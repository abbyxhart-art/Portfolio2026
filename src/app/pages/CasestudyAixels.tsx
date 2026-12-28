import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavEntrance } from "../hooks/useNavEntrance";
import { useCasestudyScrollMargin } from "../hooks/useCasestudyScrollMargin";
import { MASTHEAD_TOP } from "../lib/navPosition";
import { motion } from "@/app/lib/motion";
import UpNext from "../components/casestudy/UpNext";
import SectionNavigation from "../components/casestudy/SectionNavigation";
import CasestudyIntro from "../components/casestudy/CasestudyIntro";
import SectionDivider from "../components/casestudy/SectionDivider";
import icons from "../../assets/icons/icons.json";
import VolumeButton from "../components/interactions/VolumeButton";

const AIXELS_SECTIONS = [
  { id: "cs-overview", label: "Overview" },
  { id: "cs-process", label: "Process" },
  { id: "cs-review", label: "Reflections" },
];

import vidPass1 from "../../assets/project/aixels/pass1.mov";
import imgPass2 from "../../assets/project/aixels/pass2.png";
import imgPass4 from "../../assets/project/aixels/pass4.png";
import imgPass45 from "../../assets/project/aixels/pass4.5.png";
import imgSetup from "../../assets/project/aixels/setup_2x1.png";
import imgSogniai from "../../assets/project/aixels/sogniai.jpeg";
import imgFeedback from "../../assets/project/aixels/feedback.png";
const vidHero = new URL("../../assets/project/aixels/aixelsshowroom-1920x1200.mp4", import.meta.url).href;
const vidPixelLayer =new URL("../../assets/project/aixels/pixel-layer_900x900.mp4", import.meta.url).href;
const vidSoundGrid = new URL("../../assets/project/aixels/sound-grid_900x900.mp4", import.meta.url).href;
const vidUserTesting = new URL("../../assets/project/aixels/aixels-usertesting_900x600.mp4", import.meta.url).href;

// Case study type (theme.css, rem / %), all Inter Display.
const FONT = "font-[family-name:var(--text-font-body)] not-italic [word-break:break-word]";
const SIZE_BODY = "text-[length:var(--text-size-body)]";
// Body/Default — 14px, 150% line height.
const BODY = `${FONT} ${SIZE_BODY} leading-[var(--line-height-body)]`;
// Body/Default I — 14px medium, 175% line height.
const BODY_I = `${FONT} ${SIZE_BODY} font-medium leading-[var(--line-height-body-intense)]`;
// Label/Default — 14px, 1.25rem (20px) line height.
const LABEL = `${FONT} ${SIZE_BODY} leading-[var(--line-height-label)]`;
// 14px at 145% (section title label + description).
const BODY_TIGHT = `${FONT} ${SIZE_BODY} leading-[var(--line-height-tight)]`;
// Title/Medium — 20px, 100% line height.
const TITLE_MEDIUM = `${FONT} text-[length:var(--text-size-title-medium)] leading-none`;
// Title/Small (Headline/Smallest) — 18px, 145% line height.
const TITLE_SMALL = `${FONT} text-[length:var(--text-size-title-small)] leading-[var(--line-height-tight)]`;

const TEXT_PRIMARY = "text-[color:var(--color-text-primary)]";
const TEXT_SECONDARY = "text-[color:var(--color-text-secondary)]";
const TEXT_TERTIARY = "text-[color:var(--color-text-tertiary)]";

// Figma gap/* variables (theme.css).
const GAP_TEXT = "gap-[var(--gap-text)]";
const GAP_TEXT_BLOCKS = "gap-[var(--gap-text-blocks)]";
const GAP_IMAGES = "gap-[var(--gap-images)]";
const GAP_TITLES = "gap-[var(--gap-titles)]";

// "Section Title" (6286:4977): label, title and description, gap/titles apart.
function SectionTitle({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <div className={`flex flex-col ${GAP_TITLES} items-start w-full max-w-[565px]`}>
      <p className={`${BODY_TIGHT} opacity-95 ${TEXT_TERTIARY} w-full`}>{label}</p>
      <p className={`${TITLE_MEDIUM} ${TEXT_PRIMARY} w-full`}>{title}</p>
      <p className={`${BODY_TIGHT} opacity-95 ${TEXT_SECONDARY} w-full`}>{description}</p>
    </div>
  );
}

// "Flow" (6286:4993): label, 18px headline and description gap/text-blocks
// apart, then media gap/images below.
function Flow({ label, title, description, children }: { label: string; title?: string; description?: string; children?: ReactNode }) {
  return (
    <div className={`flex flex-col ${GAP_IMAGES} items-start w-full`}>
      <div className={`flex flex-col ${GAP_TEXT_BLOCKS} items-start w-full`}>
        <p className={`${LABEL} ${TEXT_TERTIARY}`}>{label}</p>
        {title && <p className={`${TITLE_SMALL} ${TEXT_PRIMARY}`}>{title}</p>}
        {description && <p className={`${BODY} ${TEXT_SECONDARY} w-full max-w-[65ch]`}>{description}</p>}
      </div>
      {children}
    </div>
  );
}

// "Pixel Color" / "Pixel Size" column (6286:4983): label + title gap/text
// apart, media gap/images below.
function MediaColumn({ label, title, titleColor = TEXT_PRIMARY, children }: { label: string; title: string; titleColor?: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col flex-1 min-w-0 ${GAP_IMAGES} items-start`}>
      <div className={`flex flex-col ${GAP_TEXT} items-start w-full`}>
        <p className={`${BODY} ${TEXT_TERTIARY}`}>{label}</p>
        <p className={`${BODY} ${titleColor}`}>{title}</p>
      </div>
      {children}
    </div>
  );
}

// Aixels brand mark (icons.json brands.aixels), at any size and fill.
function AixelsIcon({ size, fill }: { size: number; fill: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox={icons.brands.aixels.viewBox} fill="none" style={{ display: "block", flexShrink: 0 }}>
      <path d={icons.brands.aixels.paths[0].d} fill={fill} />
    </svg>
  );
}

const IMAGE_FRAME = "w-full overflow-hidden bg-[color:var(--color-surface-layer1)]";

// User testing clip in the narrow 2:3 column. Starts muted (autoplay
// requires it); the volume button appears bottom-right on hover.
function UserTestingVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const toggleMuted = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };
  return (
    <div className={`${IMAGE_FRAME} group relative aspect-[2/3] rounded-[var(--radius-casestudy-image)] mt-auto`}>
      <video ref={ref} autoPlay loop muted playsInline preload="auto" className="w-full h-full object-cover" src={vidUserTesting} />
      <VolumeButton muted={muted} onToggle={toggleMuted} position="bottom" revealOnHover />
    </div>
  );
}

// Testing the grid (6285:4892). Figma repeats "2:00 PM / Layers and shapes"
// in the third slot as a placeholder; the third pass keeps its own label.
const PASSES = [
  { time: "10:00 AM", caption: "Pixels and maps", video: vidPass1 },
  { time: "2:00 PM", caption: "Layers and shapes", image: imgPass2 },
  { time: "1:00 AM", caption: "Midtones and sound", image: imgPass4 },
  { time: "8:00 AM", caption: "Colors and logos (ft. Mike (RIT professor))", image: imgPass45 },
];

// Section Reflection (Figma 6285:4889).
const REFLECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: "Simplicity >>>",
    body: "Our work ended up being most impactful because we weren’t mired with long flows and interaction considerations.",
  },
  {
    title: "Design for delight",
    body: (
      <>
        I also made a custom beat in Strudel, which was so fun! And personally thank you to Mauvis for a great conversation on AI and having <em>fun</em>
      </>
    ),
  },
];

// Captioned photos under the reflections: the first is full width, the rest
// sit two to a row. Add entries here to fill the row.
type Photo = { src: string; caption?: string; alt: string; objectPosition?: string };
const REFLECTION_PHOTOS: Photo[] = [
  { src: imgSogniai, caption: "Won a TShirt! Thank you Mauvis & Grace", alt: "Sogni.AI" },
];

function CaptionedPhoto({ src, caption, alt, objectPosition }: Photo) {
  return (
    <div className="flex flex-col flex-1 min-w-0 gap-[4px] items-center w-full">
      <div className={`${IMAGE_FRAME} h-[300px] rounded-[var(--radius-casestudy-image)]`}>
        <img src={src} className="w-full h-full object-cover" style={{ objectPosition }} alt={alt} />
      </div>
      {caption && <p className={`${BODY} ${TEXT_TERTIARY} text-center w-full`}>{caption}</p>}
    </div>
  );
}

export default function CasestudyAixels() {
  const shouldAnimate = useNavEntrance();
  useCasestudyScrollMargin();


  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ backgroundColor: "var(--color-surface-primary)" }}>
      <SectionNavigation sections={AIXELS_SECTIONS} title="AIXELS Casestudy Navigation" />


      <motion.div
        initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        // Desktop: start level with Home's masthead text (MASTHEAD_TOP).
        style={{ "--masthead-top": `${MASTHEAD_TOP}px` } as React.CSSProperties}
        className="flex flex-col items-center px-[16px] md:pl-[var(--casestudy-padding-left)] md:pr-[var(--casestudy-padding-right)] pt-[20vh] md:pt-[var(--masthead-top)] pb-[15vh] relative z-[1]"
      >
        {/* Figma 6278:4564 — every major block is gap/section apart. */}
        <div className="flex flex-col gap-[var(--gap-section)] items-start w-full">

          <CasestudyIntro
            // Figma 6278:4522: no "Aixels" title — the brand mark sits above
            // the one-line pitch instead.
            icon={<AixelsIcon size={20} fill="#FF00D0" />}
            title="Turning AI into a mirror for human expression"
            metaGap={24}
            paragraphs={[
              <>
                RIT hosts a creative collision every year.
                <br />
                In just two days we created an installation that checks all the boxes:<br></br> visual art, a line of people for all 5 hours, and a working product.
              </>,
            ]}
            meta={[
              { label: "Team", value: "(2) 4th year, (2) 1st year" },
              { label: "Skills", value: "Interaction, Prototyping, Agents" },
              { label: "Title", value: "Designathon" },
            ]}
          />

          <div className="flex flex-col gap-[8px] items-start w-full">
            {/* Image 1:1 (5275:1963) — hero, framed 16:10 to match the cover video. */}
            <div className="aspect-[16/10] w-full overflow-hidden relative rounded-[var(--radius-casestudy-image)] bg-[color:var(--color-surface-layer1)]">
              <video
                autoPlay loop muted playsInline preload="auto"
                className="w-full h-full object-cover"
                src={vidHero}
              />
            </div>
            <p
              className="text-left w-full"
              style={{
                fontFamily: "var(--typography-label-caption-font-family)",
                fontSize: "var(--typography-label-caption-font-size)",
                fontWeight: "var(--typography-label-caption-font-weight)",
                lineHeight: "var(--typography-label-caption-line-height)",
                color: "var(--color-text-tertiary)",
              }}
            >
              Polished Demo
            </p>
          </div>

          {/* The result — back under the hero. */}
          <div id="cs-overview" className="w-full">
            <Flow
              label="The result"
              title="5 hours of nonstop fun"
              description="Our booth was never without a crowd of people. Everyone had something fun and nice to say about our project, even a potential promise to come back to the project later."
            >
              <div className={`${IMAGE_FRAME} rounded-[var(--radius-casestudy-image)]`}>
                <img src={imgFeedback} className="block w-full h-auto" alt="5 hours of nonstop fun at the booth" />
              </div>
            </Flow>
          </div>

          {/* The Prompt card (6279:4620). */}
          <div className={`flex ${GAP_IMAGES} items-start overflow-clip p-[24px] rounded-[var(--radius-casestudy-image)] w-full bg-[color:var(--color-surface-layer1)]`}>
            <div className={`flex flex-col flex-1 min-w-0 ${GAP_TEXT} items-start`}>
              <p className={`${BODY_I} ${TEXT_PRIMARY}`}>The Prompt: Poke The Bear of AI</p>
              <p className={`${BODY} ${TEXT_SECONDARY} w-full`}>
                <span className={TEXT_PRIMARY}>Our thinking drew from pivotal moments in art history: </span>
                the arrival of moving pictures, and the early internet's foundation: the pixel.{" "}
                My teammate Mars said AI is a mirror to craft.
              </p>
            </div>
          </div>

          <SectionDivider icon={<AixelsIcon size={16} fill="var(--color-surface-layer1)" />} />

          <div id="cs-process" className="flex flex-col gap-[var(--gap-section)] items-start w-full">
            <SectionTitle
              label="Process: Experience"
              title="A booth built for play"
              description="Hand gestures and discoverable sound helped make a space for people to explore"
            />

            {/* User Inputs + Final Setup (6303:5551): two Flows 16px apart.
                Final Setup gets the wider column on the left — 3:2 beside 2:3 at flex 9:4
                keeps both images the same height. Images sit at the bottom of
                each column so they line up even when the text wraps
                differently. */}
            <div className="flex gap-[16px] w-full">
              <div className="flex min-w-0" style={{ flex: 9 }}>
                <Flow
                  label="Final Setup"
                  title="A macbook, a TV, and a dream"
                  description="The experience ran off my MacBook! We wanted something light without projection mapping. A second screen made by Mars detailed our exhibit."
                >
                  <div className={`${IMAGE_FRAME} aspect-[3/2] rounded-[var(--radius-casestudy-image)] mt-auto`}>
                    <img src={imgSetup} className="w-full h-full object-cover" alt="Final setup" />
                  </div>
                </Flow>
              </div>
              <div className="flex min-w-0" style={{ flex: 4 }}>
                <Flow
                  label="User inputs"
                  title="Giving room for expression"
                  description="Using MediaPipe, I mapped hand gestures to playful sounds."
                >
                  <UserTestingVideo />
                </Flow>
              </div>
            </div>

            <SectionTitle
              label="Process: Design"
              title="Four layers of pixels that shift based on sound"
              description="We wanted users to shout at AI, to laugh,  to dance, to feel large emotions"
            />

            {/* Pixel Group (6281:4785). */}
            <div className={`flex ${GAP_TEXT_BLOCKS} items-start w-full`}>
              <MediaColumn label="Pixel color" titleColor={TEXT_SECONDARY} title="Color responds to the room's tonal range, with four layers spanning different value ranges, revealing a unique color combination.">
                <div className={`${IMAGE_FRAME} aspect-square rounded-[var(--radius-casestudy-image)]`}>
                  <video autoPlay loop muted playsInline preload="auto" className="w-full h-full object-cover" src={vidPixelLayer} />
                </div>
              </MediaColumn>
              <MediaColumn label="Pixel size" titleColor={TEXT_SECONDARY} title="Pixel size responds to the volume of the room, creating a visual reflection of the room's changing energy.">
                <div className={`${IMAGE_FRAME} aspect-square rounded-[var(--radius-casestudy-image)]`}>
                  <video autoPlay loop muted playsInline preload="auto" className="w-full h-full object-cover" src={vidSoundGrid} />
                </div>
              </MediaColumn>
            </div>

            <SectionTitle
              label="Testing the grid"
              title="Every second counts"
              description="We went through about 4-6 iterations, working on fine tuning the areas of sound and tones of the room."
            />

            <div className="grid grid-cols-2 gap-x-[16px] gap-y-[32px] w-full">
              {PASSES.map(({ time, caption, video, image }) => (
                <MediaColumn key={time + caption} label={time} title={caption} titleColor={TEXT_SECONDARY}>
                  <div className={`${IMAGE_FRAME} aspect-[2/1] rounded-[var(--radius-casestudy-image)]`}>
                    {video ? (
                      <video autoPlay loop muted playsInline className="w-full h-full object-cover" src={video} />
                    ) : (
                      <img src={image} className="w-full h-full object-cover" alt={caption} />
                    )}
                  </div>
                </MediaColumn>
              ))}
            </div>
          </div>

          <SectionDivider icon={<AixelsIcon size={16} fill="var(--color-surface-layer1)" />} />

          {/* Section Reflection (6285:4889). */}
          <div id="cs-review" className={`flex flex-col ${GAP_TITLES} items-start w-full`}>
            <div className={`flex flex-col ${GAP_TEXT_BLOCKS} items-start w-full`}>
              <p className={`${LABEL} ${TEXT_TERTIARY}`}>Reflections</p>
              <div className="flex gap-[24px] items-start w-full">
                {REFLECTIONS.map(({ title, body }) => (
                  <div key={title} className={`flex flex-col flex-1 min-w-0 ${GAP_TEXT} items-start`}>
                    <p className={`${BODY} ${TEXT_PRIMARY}`}>{title}</p>
                    <p className={`${BODY} ${TEXT_SECONDARY} w-full`}>{body}</p>
                  </div>
                ))}
              </div>
            </div>

            {REFLECTION_PHOTOS[0] && <CaptionedPhoto {...REFLECTION_PHOTOS[0]} />}

            {REFLECTION_PHOTOS.length > 1 && (
              <div className="flex gap-[16px] items-start w-full">
                {REFLECTION_PHOTOS.slice(1).map((photo) => (
                  <CaptionedPhoto key={photo.src} {...photo} />
                ))}
              </div>
            )}
          </div>

          <UpNext currentId="aixels" />

        </div>
      </motion.div>
    </div>
  );
}
