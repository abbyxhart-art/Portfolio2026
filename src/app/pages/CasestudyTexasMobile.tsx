import { useState, useEffect, useRef } from "react";
import { useNavEntrance } from "../hooks/useNavEntrance";
import { useCasestudyScrollMargin } from "../hooks/useCasestudyScrollMargin";
import { MASTHEAD_TOP } from "../navPosition";
import { motion } from "@/lib/motion";
import UpNext from "../components/casestudy/UpNext";
import SectionNavigation from "../components/casestudy/SectionNavigation";
import CasestudyIntro from "../components/casestudy/CasestudyIntro";
import CasestudySectionHeader from "../components/casestudy/CasestudySectionHeader";
import VideoControls from "../components/VideoControls";


function BeforeAfterToggle({ active, onChange }: { active: "after" | "before"; onChange: (v: "after" | "before") => void }) {
  return (
    <div className="relative bg-[rgba(88,85,100,0.2)] border border-[color:var(--color-border-dark)] h-[48px] p-[8px] rounded-[100px] shrink-0 w-[154px]">
      <div
        className="absolute top-[8px] h-[32px] w-[64px] rounded-[24px] bg-[rgba(144,142,153,0.2)] transition-[left] duration-300 ease-in-out"
        style={{ left: active === "after" ? "8px" : "82px" }}
      >
        <div className="absolute left-1/2 -translate-x-1/2 top-[39px] h-[2px] w-[48px] bg-[#d9d9d9] rounded-bl-[4px] rounded-br-[4px]" />
      </div>
      <div className="absolute left-[-1px] top-[-1px] flex gap-[10px] p-[8px]">
        <button onClick={() => onChange("after")} className="flex h-[32px] w-[64px] items-center justify-center rounded-[24px]">
          <span className={`font-['SF_Pro_Display',sans-serif] leading-none text-[12px] md:text-[14px] transition-colors ${active === "after" ? "font-medium text-[color:var(--color-text-primary)]" : "font-regular text-[color:var(--color-text-secondary)]"}`}>After</span>
        </button>
        <button onClick={() => onChange("before")} className="flex h-[32px] w-[64px] items-center justify-center rounded-[24px]">
          <span className={`font-['SF_Pro_Display',sans-serif] leading-none text-[12px] md:text-[14px] transition-colors ${active === "before" ? "font-medium text-[color:var(--color-text-primary)]" : "font-regular text-[color:var(--color-text-secondary)]"}`}>Before</span>
        </button>
      </div>
    </div>
  );
}

function PhoneVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <div className="relative shrink-0" style={{ width: 242, aspectRatio: "242/526" }}>
      <video
        ref={videoRef}
        autoPlay loop muted playsInline
        className="w-full h-full object-cover"
        style={{ mixBlendMode: "screen" }}
        src={src}
      />
      <VideoControls videoRef={videoRef} />
    </div>
  );
}

const texasIdVideo = new URL("../../assets/project/texasid/FullPrototype_1200x600_30fps.mp4", import.meta.url).href;
const cardLayersVideo = new URL("../../assets/project/texasid/cardlayers.mov", import.meta.url).href;
const cardFlipVideo = new URL("../../assets/project/texasid/cardflip.mov", import.meta.url).href;
const fullIdVideo = new URL("../../assets/project/texasid/fullid.mp4", import.meta.url).href;
const ageIdVideo = new URL("../../assets/project/texasid/ageid.mp4", import.meta.url).href;
const ageCodeVideo = new URL("../../assets/project/texasid/agecode.mp4", import.meta.url).href;
const solutionAgeViewVideo = new URL("../../assets/project/texasid/solution-age-view.mp4", import.meta.url).href;
const solutionQrCodeVideo = new URL("../../assets/project/texasid/solution-qrcode.mp4", import.meta.url).href;
import imgCardTypes from "../../assets/project/texasid/cardtypes.png";
import imgIterationExploration from "../../assets/project/texasid/iterationexploration.png";
import imgTxt from "../../assets/project/texasid/txt.png";

import imgPeer1 from "../../assets/project/texasid/peer_1.png";
import imgPeer2 from "../../assets/project/texasid/peer_2.png";
import imgComponent1 from "../../assets/project/texasid/component_1.png";
import imgComponent2 from "../../assets/project/texasid/component_2.png";
import imgComponent3 from "../../assets/project/texasid/component_3.png";
import imgComponent4 from "../../assets/project/texasid/component_4.png";
import imgComponent5 from "../../assets/project/texasid/component_5.png";
import imgCursor02 from "../../assets/icons/cursor-02.svg";

// Solution (Figma 6375:4324): label, headline and description, then
// rows of a 2:1 image (still empty in Figma) with its text bottom-aligned
// beside it — same "Pixel Group" layout as the Figma@RIT sticker rows.
// `video` fills the slot at `aspect` (defaults to the 567:284 crop).
// `width` narrows the slot (default 64.6%, Figma's 567px of the row).
// Age view and Add to wallet are 3:4 portrait at 50% of the row, about twice as tall
// as the 2:1 slots.
const SOLUTION_ROWS: { title: string; description: string; video?: string; aspect?: string; width?: string }[] = [
  { title: "Full age view", description: "Prioritizes users’ name, ID, age, and key law enforcement and security details. Organized into User, Address, Vehicle, and Anatomy categories." },
  { title: "Age view", video: solutionAgeViewVideo, aspect: "3/4", width: "50%", description: "People cover ID details when getting checked, prioritizing age and hiding unnecessary information. Verifiers can tap to confirm it’s legitimate." },
  { title: "Add to wallet", video: solutionQrCodeVideo, aspect: "3/4", width: "50%", description: "I integrated a QR version and a wallet ecosystem token." },
  { title: "Add a new card", description: "Scan, input information, and go!" },
];

// Case study type (theme.css), all Inter Display.
const FONT = "font-[family-name:var(--text-font-body)] not-italic [word-break:break-word]";
// Body/Default — 14px, 21px line height.
const BODY = `${FONT} text-[length:var(--text-size-body)] leading-[var(--line-height-body)]`;
// Headline/Smallest 0 — 16px, 145% line height.
const HEADLINE = `${FONT} text-[length:var(--text-size-headline-smallest)] leading-[var(--line-height-tight)]`;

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

function SolutionSection() {
  return (
    <div id="cs-solution" className="flex flex-col gap-[var(--gap-images)] items-start w-full">
      <div className="flex flex-col gap-[var(--gap-text-blocks)] items-start w-full max-w-[651px]">
        <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>Solution</p>
        <p className={`${HEADLINE} text-[color:var(--color-text-primary)]`}>Texas Mobile : designed to change</p>
        <p className={`${BODY} text-[color:var(--color-text-between)]`}>The main flow builds on a concept of Full View and Age View</p>
      </div>
      <div className="flex flex-col gap-[var(--gap-images)] items-start w-full">
        {SOLUTION_ROWS.map(({ title, description, video, aspect = "567/284", width = "64.6%" }) => (
          <div key={title} className="flex gap-[var(--gap-images)] items-end w-full">
            {video ? (
              <SolutionVideo src={video} aspect={aspect} width={width} />
            ) : (
              <div className="shrink-0 bg-[#d9d9d9] rounded-[var(--border-radius-default)]" style={{ width, aspectRatio: aspect }} />
            )}
            <div className="flex flex-col flex-1 min-w-0 gap-[var(--gap-text)] items-start">
              <p className={`${BODY} text-[color:var(--color-text-primary)]`}>{title}</p>
              <p className={`${BODY} text-[color:var(--color-text-secondary)]`}>{description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TEXAS_SECTIONS = [
  { id: "cs-solution",     label: "Solution"              },
  { id: "cs-card",         label: "Highlights"            },
  { id: "cs-explorations", label: "Explorations"          },
  { id: "cs-component",    label: "Component Redesign"    },
  { id: "cs-final",        label: "Final Designs"         },
  { id: "cs-reflection",   label: "Reflection"            },
];

export default function CasestudyTexasMobile() {
  const shouldAnimate = useNavEntrance();
  useCasestudyScrollMargin();
  const [peerView, setPeerView] = useState<"after" | "before">("after");

  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const cardLayersVideoRef = useRef<HTMLVideoElement>(null);
  const cardFlipVideoRef = useRef<HTMLVideoElement>(null);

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
                <video ref={heroVideoRef} autoPlay loop muted playsInline className="w-full h-full object-cover" src={texasIdVideo} />
                <VideoControls videoRef={heroVideoRef} />
              </motion.div>
              <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.2] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px]">
                Prototype Interaction
              </p>
            </div>

          </div>

          <SolutionSection />

          <div id="cs-card" className="flex flex-col gap-[64px] w-full">

            <CasestudySectionHeader
              eyebrow="Highlights"
              headline="Tailored design decisions"
              subtitle="Designing for the wallet, the wrist, and the law"
              divider={false}
            />

            <div className="flex flex-col gap-[31px] items-start w-full">
              <img src={imgTxt} alt="Texas by Texas" className="shrink-0 size-[82px] rounded-[var(--radius-casestudy-image)] object-cover" />
              <div className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch] w-full">
                <p className="mb-[16px]">Texas has a mobile app called Texas by Texas (or TxT).</p>
                <p>TxT can renew licenses, as well as order a lost or stolen card, but TxT does not replace physical identification. The goal became to create a newer, solid brand that builds off the old TxT.</p>
              </div>
              <div className="flex flex-col gap-[16px] items-start w-full">
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)]">An opportunity</p>
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">
                  Why stop at driver's licenses? The app could become a central hub for all gov issued IDs, cards, renewals, DMV locations... all in one place.
                </p>
              </div>
            </div>

            <div className="flex gap-[50px] items-center justify-center w-full">
              <div className="flex flex-col gap-[25px] items-start w-[380px] shrink-0">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.25] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">Full age view for the law</p>
                <div className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[14px] md:text-[length:var(--typography-body-default-font-size)] text-[color:var(--color-text-secondary)] max-w-[65ch] w-full">
                  <p className="mb-[16px]">This design prioritizes the user's name, ID number, and age, which are key details identified as the primary focus for law enforcement. It's also best for users who need all their information at their fingertips.</p>
                  <p>Information is structured into four categories: User, Address, Vehicle, and Anatomy, ensuring clarity and accessibility.</p>
                </div>
              </div>
              <PhoneVideo src={fullIdVideo} />
            </div>

            <div className="flex gap-[50px] items-center justify-center w-full">
              <PhoneVideo src={ageIdVideo} />
              <div className="flex flex-col gap-[25px] items-start w-[380px] shrink-0">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.25] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">Age only for small checks</p>
                <div className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[14px] md:text-[length:var(--typography-body-default-font-size)] text-[color:var(--color-text-secondary)] max-w-[65ch] w-full">
                  <p className="mb-[16px]">Tons of people cover their ID information when just getting age checked; this enables users to prioritize age, hiding any private information that's not necessary.</p>
                  <p>A verifier would be able to tap back to see more information if they needed it.</p>
                </div>
              </div>
            </div>

            <div className="flex gap-[50px] items-center justify-center w-full">
              <div className="flex flex-col gap-[25px] items-start w-[380px] shrink-0">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.25] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">Instant access and verification</p>
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[14px] md:text-[length:var(--typography-body-default-font-size)] text-[color:var(--color-text-secondary)] max-w-[65ch] w-full">
                  I integrated a QR code scan option, easily accessible from the navigation. The information that will be shared is shown on the ticket.
                </p>
              </div>
              <PhoneVideo src={ageCodeVideo} />
            </div>

          </div>

          <CasestudySectionHeader
            id="cs-explorations"
            eyebrow="Explorations"
            headline="Explorations and Decisions"
            subtitle="Creating additional pages to better TexID"
            divider={false}
          />

          <div className="flex flex-col gap-[48px] w-full">
            <div className="flex flex-col items-start w-full">
              <div className="flex flex-col gap-[16px] items-start pb-[42px] w-full">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">
                  Creating additional pages to better TexID
                </p>
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch] w-full">
                  For peer evaluations, I created a working prototype.
                </p>
              </div>
              <div className="flex flex-col gap-[24px] items-start w-full">
                <img src={imgPeer1} alt="" className="w-full rounded-[var(--radius-casestudy-image)] object-cover border border-[color:var(--color-border-dark)]" />
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px]">
                  Iteration #4 was submitted for review and testing
                </p>
              </div>
            </div>

            <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
              Comments from 4/14
            </p>
            <div className="flex flex-col gap-[28px] w-full">

              <motion.div
                className="self-start ml-[20%] relative flex items-start bg-[rgba(88,85,100,0.15)] border border-[rgba(88,85,100,0.15)] pl-[16px] pr-[24px] py-[10px] rounded-bl-[18px] rounded-br-[40px] rounded-tr-[40px] max-w-[480px]"
                animate={{ x: [0, 9, -5, 14, -3, 7, -11, 4, 0], y: [0, -7, 11, 3, -10, 8, 2, -5, 0] }}
                transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 0, times: [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1] }}
              >
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                  The microanimations make it much more engaging — the transitions feel polished and intentional. Including other ID types, health info, and office locations on the home page is a great touch.
                </p>
                <div className="absolute left-[-18px] top-[-20px] size-[24px] pointer-events-none">
                  <img src={imgCursor02} alt="" width="24" height="24" />
                </div>
              </motion.div>

              <motion.div
                className="self-start ml-[50%] relative flex items-start bg-[rgba(88,85,100,0.15)] border border-[rgba(88,85,100,0.15)] pl-[16px] pr-[24px] py-[10px] rounded-bl-[18px] rounded-br-[40px] rounded-tr-[40px] max-w-[440px]"
                animate={{ x: [0, -8, 12, -4, 10, -6, 3, -11, 0], y: [0, 9, -4, 13, -2, 7, -9, 3, 0] }}
                transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 4, times: [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1] }}
              >
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                  Very well made and professional. The separation of content is clear and the visual hierarchy guides the eye naturally. Excellent overall flow.
                </p>
                <div className="absolute left-[-18px] top-[-20px] size-[24px] pointer-events-none">
                  <img src={imgCursor02} alt="" width="24" height="24" />
                </div>
              </motion.div>

              <motion.div
                className="self-start ml-[10%] relative flex items-start bg-[rgba(88,85,100,0.15)] border border-[rgba(88,85,100,0.15)] pl-[16px] pr-[24px] py-[10px] rounded-bl-[18px] rounded-br-[40px] rounded-tr-[40px] max-w-[480px]"
                animate={{ x: [0, 11, -7, 5, -13, 8, -3, 10, 0], y: [0, -9, 6, -14, 4, -7, 11, -2, 0] }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 8, times: [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1] }}
              >
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                  I was confused why details like eye color were still visible on the age-only screen.{" "}
                  It might be cleaner to either show everything or nothing beyond the core age confirmation.
                </p>
                <div className="absolute left-[-18px] top-[-20px] size-[24px] pointer-events-none">
                  <img src={imgCursor02} alt="" width="24" height="24" />
                </div>
              </motion.div>

              <motion.div
                className="self-start ml-[40%] relative flex items-start bg-[rgba(88,85,100,0.15)] border border-[rgba(88,85,100,0.15)] pl-[16px] pr-[24px] py-[10px] rounded-bl-[18px] rounded-br-[40px] rounded-tr-[40px] max-w-[440px]"
                animate={{ x: [0, -6, 13, -9, 5, -12, 7, -3, 0], y: [0, 8, -11, 4, -7, 12, -5, 9, 0] }}
                transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 12, times: [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1] }}
              >
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                  I really enjoyed the dynamic color switching by age group — clever design choice. However,{" "}
                  how to switch between age-only and full view wasn't immediately obvious.
                </p>
                <div className="absolute left-[-18px] top-[-20px] size-[24px] pointer-events-none">
                  <img src={imgCursor02} alt="" width="24" height="24" />
                </div>
              </motion.div>

            </div>


          </div>

          <CasestudySectionHeader
            id="cs-component"
            eyebrow="Component Redesign"
            headline="Color, illustration, and dynamic components"
            subtitle="Building a system that feels native to Texas"
            divider={false}
          />

          <div className="flex flex-col gap-[40px] w-full">
            <div className="bg-gradient-to-b from-[rgba(88,85,100,0.15)] to-[rgba(22,22,23,0.1)] border border-[color:var(--color-border-dark)] flex flex-col gap-[75px] items-start p-[24px] rounded-[8px] w-full">

              <div className="flex flex-col items-start pb-[42px] w-full">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">
                  Color, illustration, and dynamic components
                </p>
              </div>

              <div className="flex gap-[24px] items-start w-full">
                <div className="flex flex-1 flex-col gap-[4px] items-start min-w-0">
                  <img src={imgComponent1} alt="" className="aspect-square rounded-[var(--radius-casestudy-image)] w-full object-cover border border-[color:var(--color-border-dark)]" />
                  <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.5] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                    Illustrations for the home page
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-[4px] items-start min-w-0">
                  <img src={imgComponent2} alt="" className="aspect-square rounded-[var(--radius-casestudy-image)] w-full object-cover border border-[color:var(--color-border-dark)]" />
                  <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.5] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                    A dynamic navigation to only show buttons when necessary
                  </p>
                </div>
              </div>

              <div className="flex gap-[24px] items-start w-full">
                <div className="flex flex-1 flex-col gap-[4px] items-start min-w-0">
                  <img src={imgComponent4} alt="" className="aspect-square rounded-[var(--radius-casestudy-image)] w-full object-cover border border-[color:var(--color-border-dark)]" />
                </div>
                <div className="flex flex-1 flex-col gap-[4px] items-start min-w-0">
                  <img src={imgComponent5} alt="" className="aspect-square rounded-[var(--radius-casestudy-image)] w-full object-cover border border-[color:var(--color-border-dark)]" />
                </div>
              </div>

              <div className="flex flex-col gap-[4px] items-start w-full">
                <img src={imgComponent3} alt="" className="aspect-[3/2] rounded-[var(--radius-casestudy-image)] w-full object-cover" />
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px]">
                  Color System (updated from TxT)
                </p>
              </div>

            </div>
          </div>

          <div className="flex flex-col gap-[40px] w-full">
            <div className="bg-gradient-to-b from-[rgba(88,85,100,0.15)] to-[rgba(22,22,23,0.1)] border border-[color:var(--color-border-dark)] flex flex-col gap-[75px] items-start p-[24px] rounded-[8px] w-full">
              <div className="flex flex-col gap-[16px] items-start pb-[42px] w-full">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">
                  Card — An age reactive design
                </p>
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch] w-full">
                  I explored color and texture as a way to instantly verify age, instead of the friction of searching for a birthday.
                </p>
              </div>

              <div className="flex flex-col gap-[24px] items-start w-full">
                <div className="flex flex-col gap-[16px] items-start w-full">
                  <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)]">What's the difference?</p>
                  <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px]">Full ID vs Age ID</p>
                  <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.65] text-[color:var(--color-text-primary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch]">
                    A full ID is the basic ID. In order to showcase age only, the user flips the card to hide private information and showcase their most basic information for store clerks, hiding more personal information like address or blood type.
                  </p>
                </div>
                <img src={imgCardTypes} alt="" className="w-full rounded-[var(--radius-casestudy-image)] object-cover" />
              </div>

              <div className="flex gap-[24px] items-start w-full">
                <div className="flex flex-1 flex-col gap-[24px] items-start min-w-0">
                  <div className="relative w-full aspect-square rounded-[var(--radius-casestudy-image)] overflow-hidden">
                    <video ref={cardLayersVideoRef} autoPlay loop muted playsInline className="w-full h-full object-cover" src={cardLayersVideo} />
                    <VideoControls videoRef={cardLayersVideoRef} />
                  </div>
                  <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.5] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                    Split layers of color, texture, and information
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-[24px] items-start min-w-0">
                  <div className="relative w-full aspect-square rounded-[var(--radius-casestudy-image)] overflow-hidden">
                    <video ref={cardFlipVideoRef} autoPlay loop muted playsInline className="w-full h-full object-cover" src={cardFlipVideo} />
                    <VideoControls videoRef={cardFlipVideoRef} />
                  </div>
                  <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.5] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                    With a simple tap can users change the information shown
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-[24px] items-start w-full">
                <div className="flex flex-col gap-[16px] items-start w-full">
                  <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)]">Mobile Iterations</p>
                  <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px]">If at first you don't succeed</p>
                </div>
                <img src={imgIterationExploration} alt="" className="w-full rounded-[var(--radius-casestudy-image)] object-cover" />
              </div>
            </div>
          </div>


          <CasestudySectionHeader
            eyebrow="Final Designs"
            headline="Adding more breathing room and intention"
            subtitle="After peer evaluations, simplifying to what people really needed"
            divider={false}
          />

          <div id="cs-final" className="flex flex-col gap-[48px] w-full">
            <div className="flex flex-col gap-[16px] items-start pb-[42px] w-full">
              <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px] max-w-[65ch] w-full">
                Adding more breathing room and intention
              </p>
              <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch] w-full">
                After peer evaluations, I focused on simplifying components and pages to their most basic form, reflecting what people really needed and what was intuitive.
              </p>
            </div>
            <div className="flex flex-col gap-[34px] items-end w-full">
              <div className="flex gap-[25px] items-center">
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.5] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] max-w-[65ch]">
                  In case you forgot what pre-peer eval was
                </p>
                <BeforeAfterToggle active={peerView} onChange={setPeerView} />
              </div>
              <div className="flex flex-col gap-[24px] w-full">
                <img
                  src={peerView === "after" ? imgPeer2 : imgPeer1}
                  alt=""
                  className="w-full rounded-[var(--radius-casestudy-image)] object-cover border border-[color:var(--color-border-dark)]"
                />
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px]">
                  Iteration #5
                </p>
              </div>
            </div>
          </div>

          <CasestudySectionHeader
            eyebrow="Reflection"
            headline="Iterate"
            subtitle="Learning through doing and redoing"
            divider={false}
          />

          <div id="cs-reflection" className="flex flex-col gap-[24px] items-start w-full">
            <div className="flex flex-col gap-[16px] items-start w-full">
              <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-none text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)]">The overall takeaway</p>
              <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.3] text-[color:var(--color-text-primary)] text-[length:var(--typography-body-default-font-size)] md:text-[24px]">Iterate</p>
            </div>

            <div className="bg-[rgba(219,189,254,0.05)] border border-[color:var(--color-border-dark)] flex gap-[16px] items-start p-[16px] rounded-[8px] w-full">
              <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[2.05] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] shrink-0">1</p>
              <div className="flex flex-col gap-[8px] items-start flex-1">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.65] text-[color:var(--color-text-primary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch]">Don't force things to work</p>
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch] w-full">
                  {`If it hasn't worked already there's probably something wrong with the fundamental concept... try something else, turn things around. If (and only if) that doesn't work, return to the original problem/idea.`}
                </p>
              </div>
            </div>

            <div className="bg-[rgba(219,189,254,0.05)] border border-[color:var(--color-border-dark)] flex gap-[16px] items-start p-[16px] rounded-[8px] w-full">
              <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[2.05] text-[color:var(--color-text-secondary)] text-[12px] md:text-[14px] shrink-0">2</p>
              <div className="flex flex-col gap-[8px] items-start flex-1">
                <p className="font-['SF_Pro_Display',sans-serif] font-medium leading-[1.65] text-[color:var(--color-text-primary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch]">Peer Eval</p>
                <p className="font-['SF_Pro_Display',sans-serif] font-regular leading-[1.65] text-[color:var(--color-text-secondary)] text-[14px] md:text-[length:var(--typography-body-default-font-size)] max-w-[65ch] w-full">
                 Feedback was amazing and I was able to find better solutions!
                </p>
              </div>
            </div>
          </div>

          <UpNext currentId="texas-mobile" />

        </div>
      </motion.div>
    </div>
  );
}
