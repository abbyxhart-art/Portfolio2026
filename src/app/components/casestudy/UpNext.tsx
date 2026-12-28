import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { motion, useIsPresent } from "@/app/lib/motion";
import { useIsMobile } from "../../hooks/useIsMobile";
// Same covers as the home page case study cards (Home.tsx CARD_DATA).
import aixelsVideo from "../../../assets/project/aixels/sound-grid_900x900.mp4";
import gmCover from "../../../assets/project/gentlemonster/cover.png";
import figbuildVideo from "../../../assets/project/figbuild/figbuild-cover.mp4";
import texasVideo from "../../../assets/project/texasid/cover-01.mp4";
import VideoControls from "../interactions/VideoControls";
import CursorTag from "../interactions/CursorTag";
import { LAB_CARDS, type LabCardData } from "../../data/labProjects";


type CasestudyEntry = {
  id: string;
  title: string;
  // 2–3 words for the desktop popup's second line.
  tags: string;
  // Sentence for the mobile Up next card.
  description: string;
  path: string;
  mediaType: "video" | "image";
  mediaSrc: string;
};

const ALL: CasestudyEntry[] = [
  { id: "gentle-monster",   title: "Gentle Monster",   tags: "Research, Prototyping, Branding", description: "Reducing 15 minute decision paralysis into a 2 minute experience", path: "/casestudy/gentle-monster",   mediaType: "image", mediaSrc: gmCover },
  { id: "figma-rit",        title: "FigBuild 2026",    tags: "Branding, Web, Interaction",      description: "A digital playground for students", path: "/casestudy/figma-rit",        mediaType: "video", mediaSrc: figbuildVideo },
  { id: "aixels",           title: "AIXELS",           tags: "Interaction, Installation, Prototyping", description: "Bringing 5 hours of fun to students", path: "/casestudy/aixels",     mediaType: "video", mediaSrc: aixelsVideo },
  { id: "texas-mobile",     title: "Texas Mobile",     tags: "Research, Prototyping, UX",       description: "Replacing fragmented tools into one responsive interface", path: "/casestudy/texas-mobile", mediaType: "video", mediaSrc: texasVideo },
];

const VISITED_KEY = (id: string) => `visited_${id}`;
// Section ids the popups rise on (Aixels calls its reflections "cs-review").
const REFLECTION_IDS = ["cs-reflection", "cs-review"];

// Up Next Projects Popup (Figma 6469:1612): Label/Small (11/20, 0.9%
// tracking), surface/surface-1 panels, 12px padding, 12px radius, 8px apart.
const POPUP_WIDTH = 220;
// Distance from the viewport's right edge and from the bottom / footer.
const EDGE = 24;
const panel = "flex flex-col items-start p-[12px] rounded-[12px] w-full bg-[color:var(--color-surface-layer1)] no-underline";
const label = "m-0 font-[family-name:var(--text-font-body)] text-[length:var(--text-size-label-small)] tracking-[0.009em] not-italic [word-break:break-word]";
// Media keeps its own aspect ratio; only the width is fixed.
const mediaClass = "block w-full h-auto rounded-[var(--radius-component-chip)]";
// Rise + stagger when the reader reaches the reflections.
const RISE_Y = 24;
const STAGGER = 0.08;
const EASE = [0.16, 1, 0.3, 1] as const;

function Media({ src, video, alt }: { src: string; video: boolean; alt: string }) {
  return video
    ? <video autoPlay loop muted playsInline preload="metadata" className={mediaClass} src={src} />
    : <img src={src} alt={alt} className={mediaClass} />;
}

function Popup({ index, shown, children }: { index: number; shown: boolean; children: ReactNode }) {
  return (
    <motion.div
      className="w-full"
      initial={false}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: RISE_Y }}
      transition={{ duration: 0.5, ease: EASE, delay: shown ? index * STAGGER : 0 }}
      style={{ pointerEvents: shown ? "auto" : "none" }}
    >
      <CursorTag label="open" style={{ display: "block", width: "100%" }}>
        {children}
      </CursorTag>
    </motion.div>
  );
}

function UpNextPopups({ next, lab }: { next: CasestudyEntry; lab: LabCardData }) {
  const [reached, setReached] = useState(false);
  // False while this page fades out after navigating away — drop the popups
  // with it instead of leaving them over the incoming page.
  const isPresent = useIsPresent();
  const shown = reached && isPresent;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  // Shown from the moment the reflections scroll into view through the end
  // of the page; hidden again when scrolling back above them. The stack sits
  // EDGE px from the viewport bottom, lifting to stay EDGE px above the
  // footer once it scrolls in.
  useEffect(() => {
    // Look inside this page only: during a page transition the outgoing
    // page (with its own reflections + footer) is still in the DOM.
    const page = anchorRef.current?.closest(".page-content") ?? document;
    const reflection = page.querySelector<HTMLElement>(REFLECTION_IDS.map((id) => `#${id}`).join(","));
    const footer = page.querySelector("footer");
    if (!reflection) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // Also count the very bottom of the page, in case the reflections end
      // too close to the footer to ever reach the 75% line.
      const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
      setReached(reflection.getBoundingClientRect().top < vh * 0.75 || atBottom);
      const overlap = footer ? vh - footer.getBoundingClientRect().top : 0;
      if (stackRef.current) stackRef.current.style.bottom = `${Math.max(0, overlap) + EDGE}px`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Images/videos loading above shift the reflections without a scroll.
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, []);

  const labVideo = lab.video ?? null;

  // Portaled to <body> so no transformed ancestor in a case study page can
  // turn `position: fixed` into page-relative positioning.
  return (
    <>
    <span ref={anchorRef} hidden />
    {createPortal(
    <div className="fixed z-40 flex flex-col gap-[8px] items-start" ref={stackRef} style={{ right: EDGE, bottom: EDGE, width: POPUP_WIDTH }} aria-hidden={!shown}>
      {/* Casestudy Popup (6469:1592) */}
      <Popup index={0} shown={shown}>
        <Link to={next.path} className={`${panel} gap-[16px] justify-end`} tabIndex={shown ? 0 : -1}>
          <div className="flex flex-col items-start w-full leading-[20px]">
            <p className={`${label} font-medium text-[color:var(--color-text-primary)] w-full`}>{next.title}</p>
            <p className={`${label} font-normal text-[color:var(--color-text-secondary)] w-full`}>{next.tags}</p>
          </div>
          <Media src={next.mediaSrc} video={next.mediaType === "video"} alt={next.title} />
        </Link>
      </Popup>

      {/* Lab Popup (6469:1611) */}
      <Popup index={1} shown={shown}>
        <Link to={`/lab?project=${lab.id}`} className={`${panel} gap-[var(--gap-text)]`} tabIndex={shown ? 0 : -1}>
          <p className={`${label} font-normal leading-[20px] text-[color:var(--color-text-secondary)] w-full`}>Lab Feature</p>
          <div className="flex gap-[12px] items-start w-full">
            <div className="w-[64px] shrink-0">
              <Media src={labVideo ?? lab.image ?? ""} video={!!labVideo} alt={lab.title} />
            </div>
            <p className={`${label} flex-1 min-w-px font-medium leading-[1.45] text-[color:var(--color-text-primary)]`}>{lab.summary}</p>
          </div>
        </Link>
      </Popup>
    </div>,
    document.body,
    )}
    </>
  );
}

// Mobile keeps the full-width Up next card (no mobile popup design yet).
function UpNextCard({ next }: { next: CasestudyEntry }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <div className="flex flex-col items-start pt-[100px] pb-[100px] w-full">
      <CursorTag label="open" style={{ display: "block", width: "100%" }}>
      <Link to={next.path} className="flex flex-col gap-[17px] items-start w-full no-underline">
        <p className="font-[family-name:var(--text-font-body)] leading-none text-[color:var(--color-text-secondary)] text-[length:var(--typography-body-default-font-size)] whitespace-nowrap">
          Up next
        </p>
        <div className="flex flex-col gap-[var(--gap-images)] items-start w-full">
          <div className="flex flex-col gap-[4px] items-start w-full font-[family-name:var(--text-font-body)] text-[length:var(--typography-body-default-font-size)] [word-break:break-word]">
            <p className="font-medium leading-[1.75] text-[color:var(--color-text-primary)] whitespace-nowrap">{next.title}</p>
            <p className="leading-[var(--line-height-body)] text-[color:var(--color-text-secondary)] w-full">{next.description}</p>
          </div>
          <div className="relative aspect-[2/1] rounded-[var(--radius-component-image)] w-full overflow-hidden bg-[color:var(--color-surface-layer1)]">
            {next.mediaType === "video" ? (
              <>
                <video ref={videoRef} autoPlay loop muted playsInline className="w-full h-full object-cover" src={next.mediaSrc} />
                <VideoControls videoRef={videoRef} />
              </>
            ) : (
              <img src={next.mediaSrc} className="w-full h-full object-cover" alt={next.title} />
            )}
          </div>
        </div>
      </Link>
      </CursorTag>
    </div>
  );
}

export default function UpNext({ currentId }: { currentId: string }) {
  const isMobile = useIsMobile();
  const [next, setNext] = useState<CasestudyEntry | null>(null);
  const [lab, setLab] = useState<LabCardData | null>(null);

  useEffect(() => {
    localStorage.setItem(VISITED_KEY(currentId), "true");

    const others = ALL.filter((c) => c.id !== currentId);
    const unvisited = others.filter((c) => !localStorage.getItem(VISITED_KEY(c.id)));
    setNext(unvisited.length > 0 ? unvisited[0] : others[0]);
    // A different lab project each visit.
    setLab(LAB_CARDS[Math.floor(Math.random() * LAB_CARDS.length)]);
  }, [currentId]);

  if (!next) return null;
  if (isMobile) return <UpNextCard next={next} />;
  return lab ? <UpNextPopups next={next} lab={lab} /> : null;
}
