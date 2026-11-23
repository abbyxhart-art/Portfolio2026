import { useState, useEffect, useLayoutEffect, useRef, useMemo, createContext, useContext, type MutableRefObject } from "react";
import { motion, AnimatePresence } from "@/lib/motion";
import { useLocation, useNavigate } from "react-router";
import Lenis from "lenis";
import { useLenis } from "../context/LenisContext";
import { LAB_CARD_COUNT } from "../labCardCount";
import { NAV_TOP_HOME } from "../navPosition";
import { useIsMobile } from "../components/ui/use-mobile";
import CursorTag from "../components/CursorTag";
import icons from "../../assets/icons/icons.json";
import xIcon from "../../assets/icons/x.svg";
import editIcon from "../../assets/icons/edit-01.svg";
import triangleIcon from "../../assets/icons/triangle.svg";
import circleIcon from "../../assets/icons/circle.svg";
import starIcon from "../../assets/icons/star-01.svg";

import munsonVideo from "../../assets/project/booth/munson.mp4";
import munsonDefault from "../../assets/project/booth/munson_default.png";
import munsonInstallation from "../../assets/project/booth/munson-installation.png";
import munsonMe from "../../assets/project/booth/munson-me.JPG";
import beyondCover from "../../assets/project/booth/beyondfashion-cover.mp4";
import beyondVolunteerTeam from "../../assets/project/booth/beyondfashion_hover.JPG";
import beyondRehearsal from "../../assets/project/booth/beyondfashion-rehearsal.jpeg";
import beyondTest from "../../assets/project/booth/beyondfashion-test.jpeg";
import beyondInstallation from "../../assets/project/booth/beyondfashion-installation.jpeg";
import marcCover from "../../assets/project/booth/marc-cover.png";
import marcShot from "../../assets/project/booth/marc-shot.png";
import marcNotes from "../../assets/project/booth/marc-notes.jpg";
import marcNodes from "../../assets/project/booth/marc-nodes.jpeg";
import marcModel1 from "../../assets/project/booth/marc-model1.png";
import marcModel2 from "../../assets/project/booth/marc-model2.png";
import marcLightingStudy from "../../assets/project/booth/cos2_2x1.png";
import irisCover from "../../assets/project/booth/iris-cover.mp4";
import irisGroup from "../../assets/project/booth/iris-group.jpg";
import irisHover from "../../assets/project/booth/iris_hover.MOV";
import irisFeedback2 from "../../assets/project/booth/IRIS-feedback2.mp4";
import irisNotes from "../../assets/project/booth/iris-notes.png";
import irisFlow1 from "../../assets/project/booth/iris-flow1.png";
import irisFlow2 from "../../assets/project/booth/iris-flow2.png";
import irisPrototype1 from "../../assets/project/booth/iris-protoype1.png";
import sgCover from "../../assets/project/booth/sg-cover.png";
import sgOlivia from "../../assets/project/booth/sg_olivia.png";
import sgGaby from "../../assets/project/booth/sg_gaby.png";
import sgPole from "../../assets/project/booth/sg_pole.png";
import tianCover from "../../assets/project/booth/tian-cover.mp4";
import tianCalendar from "../../assets/project/booth/tian-calendar.mp4";
import tianComponentSystem from "../../assets/project/booth/tian-componentsystem.png";
import tianForms from "../../assets/project/booth/tian-forms.mp4";
import tianMilitaryTime from "../../assets/project/booth/tian-militarytime.png";
import tianPrototyping from "../../assets/project/booth/tian-prototyping.png";
import tianTickets from "../../assets/project/booth/tian-tickets.mp4";
import tianConfirmed from "../../assets/project/booth/tian-confirmed.mp4";
import tianTokenSystem from "../../assets/project/booth/tian-tokensystem.png";
import tianVariables from "../../assets/project/booth/tian-variables.png";
import kpopWorkshopCover from "../../assets/project/kpop/kpop_cover2.png";
import kpopRecord1 from "../../assets/project/kpop/record_1.mov";
import kpopRecord2 from "../../assets/project/kpop/record_2.png";
import kpopPhotocard1 from "../../assets/project/kpop/photocard_1.mov";
import kpopPhotocard2 from "../../assets/project/kpop/photocard_2.png";
import kpopCharms1 from "../../assets/project/kpop/charms_1.mov";
import kpopCharms2 from "../../assets/project/kpop/charms_2.png";
import kpopPoster1 from "../../assets/project/kpop/poster_1.png";
import kpopPoster2 from "../../assets/project/kpop/poster_2.png";
import cosCover from "../../assets/project/booth/cos_cover.png";
import batesReal1 from "../../assets/project/booth/bates-real1.jpg";
import batesReal2 from "../../assets/project/booth/bates-real2.jpg";
import batesDean from "../../assets/project/booth/bates-dean.jpg";
import batesIllustrator from "../../assets/project/booth/bates-illustrator.jpg";
import batesIndesign from "../../assets/project/booth/bates-indesign.jpg";
import dragonCover from "../../assets/project/booth/dragondoodle-cover.mp4";
import dragonBones from "../../assets/project/booth/dragondoodle-bones.png";
import dragonCode from "../../assets/project/booth/dragondoodle-code.png";
import dragonAssets from "../../assets/project/booth/dragondoodle-assets.png";
import dragonRiveTimeline from "../../assets/project/booth/dragondoodle-rivetimeline.png";
import dragonTesting from "../../assets/project/booth/dragondoodle-testing.mov";
import dragonText from "../../assets/project/booth/dragondoodle-text.jpg";

const LAB_CARDS = [
  { id: "dragon-doodle", category: "Interaction", title: "Dragon Doodle", video: dragonCover },
  { id: "beyond-fashion", category: "Motion", title: "Beyond Fashion", video: beyondCover },
  { id: "tian-airlines", category: "Advanced Figma Logic", title: "Tian Air", video: tianCover },
  { id: "iris", category: "Experience", title: "IRIS AI", video: irisCover, hasAudio: true },
  { id: "figma-kpop", category: "Workshop", title: "KPop Club Workshop", image: kpopWorkshopCover },
  { id: "marc-jacobs", category: "Illustration", title: "Marc Jacobs Daisy Haze", image: marcCover },
  { id: "dj-munson", category: "Installation", title: "DJ Munson's Last Spin", video: munsonVideo },
  { id: "sg-stickers", category: "Illustration", title: "Popcorn Stickers", image: sgCover },
  { id: "college-of-science", category: "Graphic", title: "College of Science", image: cosCover },
];

// LAB_CARD_COUNT (read by MainNavigation for the Lab nav item's count
// badge) lives in ../labCardCount.ts, not here — keep it in sync with
// LAB_CARDS.length above if this list changes.
if (LAB_CARDS.length !== LAB_CARD_COUNT) {
  console.warn(`LAB_CARD_COUNT (${LAB_CARD_COUNT}) is out of sync with LAB_CARDS.length (${LAB_CARDS.length}) — update src/app/labCardCount.ts.`);
}

// Rendered as a <span role="button"> rather than a real <button> because
// LazyVideo is used inside LabCard, itself a <button> — nesting real buttons
// is invalid HTML. stopPropagation keeps a click here from also opening the
// modal or starting a drag (ProjectPopup's scroller).
type VolumePosition = "top" | "bottom" | "corner";

// "corner" is LabCard's inset: 16px from the bottom-right edges.
const VOLUME_POSITION_CLASS: Record<VolumePosition, string> = {
  top: "top-[12px] right-[12px]",
  bottom: "bottom-[12px] right-[12px]",
  corner: "bottom-[16px] right-[16px]",
};

function VolumeButton({ muted, onToggle, position = "bottom", revealOnHover }: { muted: boolean; onToggle: () => void; position?: VolumePosition; revealOnHover?: boolean }) {
  const icon = muted ? icons.media["volume-off"] : icons.media["volume-on"];
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={muted ? "Unmute video" : "Mute video"}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation();
          e.preventDefault();
          onToggle();
        }
      }}
      className={`absolute ${VOLUME_POSITION_CLASS[position]} z-10 flex items-center justify-center size-[40px] rounded-full cursor-pointer${revealOnHover ? " pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-visible:opacity-100 transition-opacity duration-200" : ""}`}
      style={{
        background: "var(--color-surface-layer2)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <svg width="20" height="20" viewBox={icon.viewBox} fill="none">
        <path d={icon.paths[0].d} stroke="var(--color-text-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function LazyVideo({
  src,
  className,
  showVolumeToggle,
  volumePosition,
  revealVolumeOnHover,
}: {
  src: string;
  className?: string;
  showVolumeToggle?: boolean;
  volumePosition?: VolumePosition;
  revealVolumeOnHover?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const isIntersecting = useRef(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          el.play().catch(() => { });
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reload in place when the source changes instead of forcing a full
  // remount — lighter, and a clip already fetched once comes from cache.
  useEffect(() => {
    const el = ref.current;
    if (!el || !isIntersecting.current) return;
    el.load();
    el.play().catch(() => { });
  }, [src]);

  const toggleMuted = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  return (
    <>
      <video
        ref={ref}
        loop
        muted={muted}
        playsInline
        // "metadata" fetches just enough to know real dimensions up front
        // (cheap) without downloading the full clip until play() is called —
        // "none" left w-auto containers popping from 0 to real size on play.
        preload="metadata"
        src={src}
        className={className}
      />
      {showVolumeToggle && <VolumeButton muted={muted} onToggle={toggleMuted} position={volumePosition} revealOnHover={revealVolumeOnHover} />}
    </>
  );
}

function LabCard({
  category,
  title,
  image,
  video,
  showVolumeToggle,
  onClick,
  background,
}: {
  category: string;
  title: string;
  image?: string;
  video?: string;
  showVolumeToggle?: boolean;
  onClick?: () => void;
  background?: string;
}) {
  // Figma "Card" (6082:4544) — the media at its natural aspect ratio (so the
  // two columns stagger into a masonry), with "title / category" under it.
  const card = (
    <button
      onClick={onClick}
      className="group flex flex-col gap-[16px] items-start w-full text-left"
    >
      <div
        className="relative w-full rounded-[var(--radius-component-card)] overflow-hidden"
        style={{ background: background ?? "var(--color-surface-layer1)" }}
      >
        {video ? (
          <LazyVideo src={video} className="block w-full h-auto" showVolumeToggle={showVolumeToggle} volumePosition="corner" revealVolumeOnHover />
        ) : image ? (
          <img src={image} alt={title} loading="lazy" decoding="async" className="block w-full h-auto" />
        ) : null}
      </div>
      <div className="flex gap-[8px] items-center font-[family-name:var(--text-font\/default)] text-[length:var(--typography-body-default-font-size)] not-italic whitespace-nowrap">
        <p className="m-0 font-medium leading-[1.75] text-[color:var(--color-text-primary)]">{title}</p>
        <p className="m-0 leading-none text-[color:var(--color-text-light)]">/</p>
        <p className="m-0 leading-[1.6] text-[color:var(--color-text-secondary)]">{category}</p>
      </div>
    </button>
  );
  // Same "open" cursor tag as the home page's case-study cards.
  return onClick ? <CursorTag label="open" style={{ display: "block", width: "100%" }}>{card}</CursorTag> : card;
}

// Figma "Frame" (6082:4560) — the intro card at the top of the left column.
function WelcomeCard() {
  const textClass = "m-0 font-[family-name:var(--text-font\\/default)] text-[length:var(--typography-body-default-font-size)] not-italic";
  return (
    <div className="flex flex-col gap-[16px] items-start w-full p-[24px] rounded-[var(--radius-component-card)]" style={{ background: "var(--color-surface-layer1)" }}>
      <div className="flex flex-col gap-[4px] items-start w-full">
        <p className={`${textClass} font-medium leading-[1.75] text-[color:var(--color-text-primary)]`}>Welcome to the Lab!</p>
        <p className={`${textClass} leading-[1.6] text-[color:var(--color-text-secondary)]`}>
          Named after Booth 1303: where we design students collaborated, pushed ideas forward, and found plenty of inspiration (if not sleep).
        </p>
      </div>
      <div className="flex gap-[4px] items-center whitespace-nowrap">
        <p className={`${textClass} font-medium leading-[1.75] text-[color:var(--color-text-between)]`}>Enjoy the journey!</p>
        <p className={`${textClass} leading-none text-[color:var(--color-text-light)]`}>/</p>
        <p className={`${textClass} leading-[1.6] text-[color:var(--color-text-secondary)]`}>Abby</p>
      </div>
    </div>
  );
}

// Equal spacing between the nav pill and the popup, and the popup and the
// switch button.
const POPUP_GAP = 24;
// Switch button's distance from the bottom of the viewport.
const SWITCH_BOTTOM_GAP = 24;
// Matches ProjectPopup's esc button.
const SWITCH_BUTTON_HEIGHT = 52;
// MainNavigation pill height — the popup never rises above it.
const NAV_PILL_HEIGHT = 44;
// The popup's slot spans from POPUP_GAP below the nav pill to POPUP_GAP above
// the switch button; the popup is centered in it.
const POPUP_TOP = NAV_TOP_HOME + NAV_PILL_HEIGHT + POPUP_GAP;

const POPUP_HEIGHT_DURATION = 0.5;

// Figma's top offset for the first row of cards (6082:4526).
const LAB_TOP = 236;

// Shared between Lab and the open ProjectPopup for switch-button flips. The
// popup registers `getHeight` so Lab can read its current height right
// before swapping; the incoming popup (`fromHeight` set) then mounts at that
// height with no enter fade/scale and animates to its own height while its
// new content is already showing.
const ModalFlipContext = createContext<{
  fromHeight: number | null;
  getHeight: MutableRefObject<(() => number) | null>;
} | null>(null);

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  const icon = icons.navigation.chevron;
  return (
    <svg
      width="18"
      height="18"
      viewBox={icon.viewBox}
      fill="none"
      // The source chevron points up.
      style={{ transform: `rotate(${direction === "left" ? -90 : 90}deg)` }}
    >
      <path d={icon.paths[0].d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Hover highlight for the switch buttons — a layer-3 → layer-2 gradient,
// brightest at the pill's outer edge. Rendered as an overlay whose opacity
// transitions, since a background gradient itself can't be transitioned.
// Figma "Switch Button" arrow. Colors come from the Button / History
// Navigation tokens, which switch with the surrounding [data-surface] — so
// the same arrow reads right on the page (Surface 0) and inside the popup
// (Surface 1). The hover highlight runs from Hover Start on the edge the
// arrow points to, to Hover End toward the center. Layer 2 is just the tighter 4px
// padding used inside ProjectPopup's nav.
function SwitchArrow({ direction, onClick, label, layer = 1 }: { direction: "left" | "right"; onClick: () => void; label: string; layer?: 1 | 2 }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`group relative flex items-center ${layer === 2 ? "p-[4px]" : "p-[8px]"} rounded-[24px] overflow-hidden text-[color:var(--color-button-history-navigation-label)] hover:text-[color:var(--color-button-history-navigation-label-hover-press)] active:text-[color:var(--color-button-history-navigation-label-hover-press)]`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-80 transition-opacity duration-200"
        style={{
          background: `linear-gradient(to ${direction === "left" ? "right" : "left"}, var(--color-button-history-navigation-hover-start), var(--color-button-history-navigation-hover-end))`,
        }}
      />
      <span className="relative flex">
        <ChevronIcon direction={direction} />
      </span>
    </button>
  );
}

// Figma "Switch Button" Layer 2 (6073:3310) — the back/forward pair in
// ProjectPopup's nav. A Default Start pill that, while an arrow is hovered,
// brightens toward that side to Default End.
function SwitchButtonLayer2({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);
  return (
    <div className="relative flex items-center p-[4px] rounded-[100px] shrink-0 overflow-hidden" style={{ background: "var(--color-button-history-navigation-default-start)" }}>
      {(["left", "right"] as const).map((side) => (
        <span
          key={side}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: hoverSide === side ? 1 : 0,
            background: `linear-gradient(to ${side}, var(--color-button-history-navigation-default-start), var(--color-button-history-navigation-default-end))`,
          }}
        />
      ))}
      <span className="relative flex" onMouseEnter={() => setHoverSide("left")} onMouseLeave={() => setHoverSide(null)}>
        <SwitchArrow direction="left" onClick={onPrev} label="Scroll back" layer={2} />
      </span>
      <span className="relative flex" onMouseEnter={() => setHoverSide("right")} onMouseLeave={() => setHoverSide(null)}>
        <SwitchArrow direction="right" onClick={onNext} label="Scroll forward" layer={2} />
      </span>
    </div>
  );
}

// Back/forward pill under the popup with a "current / total" counter —
// steps through LAB_CARDS order. Styled after Figma "Switch Button"
// Layer 1 (5935:7109): a Default Start pill that, while an arrow is hovered,
// brightens toward that side to Default End (an overlay whose opacity
// transitions, like SwitchArrow's own highlight).
function SwitchButton({
  current,
  total,
  onPrev,
  onNext,
}: {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const [currentWidth, setCurrentWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (currentRef.current) setCurrentWidth(currentRef.current.offsetWidth);
  }, [current]);
  return (
    <div
      className="relative flex gap-[16px] items-center px-[6px] py-[8px] rounded-[100px] overflow-hidden"
      style={{ background: "var(--color-button-history-navigation-default-start)", height: SWITCH_BUTTON_HEIGHT }}
      onClick={(e) => e.stopPropagation()}
    >
      {(["left", "right"] as const).map((side) => (
        <span
          key={side}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: hoverSide === side ? 1 : 0,
            background: `linear-gradient(to ${side}, var(--color-button-history-navigation-default-start), var(--color-button-history-navigation-default-end))`,
          }}
        />
      ))}
      <span className="relative flex" onMouseEnter={() => setHoverSide("left")} onMouseLeave={() => setHoverSide(null)}>
        <SwitchArrow direction="left" onClick={onPrev} label="Previous project" />
      </span>
      <div className="relative flex gap-[4px] items-center font-['Inter',sans-serif] font-normal text-[12px] leading-[normal] not-italic whitespace-nowrap tabular-nums">
        {/* Width animates to the number's measured size, so the pill eases
            wider/narrower going between single and double digits. */}
        <motion.p
          className="m-0 text-white overflow-hidden text-right"
          initial={false}
          animate={{ width: currentWidth ?? "auto" }}
          transition={{ duration: 0.3, ease: [0.33, 0, 0, 1] }}
        >
          <span ref={currentRef} className="inline-block">{current}</span>
        </motion.p>
        <p className="m-0 text-[color:var(--color-text-light)]">/</p>
        <p className="m-0 text-white">{total}</p>
      </div>
      <span className="relative flex" onMouseEnter={() => setHoverSide("right")} onMouseLeave={() => setHoverSide(null)}>
        <SwitchArrow direction="right" onClick={onNext} label="Next project" />
      </span>
    </div>
  );
}

// Figma "Project Tags" (6076:3671) — one colorway per project kind.
type ProjectKind = "Motion Graphics" | "Interaction" | "Illustration" | "Interface";

const PROJECT_TAG_COLORS: Record<ProjectKind, { background: string; color: string }> = {
  "Motion Graphics": { background: "rgba(105,145,255,0.15)", color: "#6991ff" },
  Interaction: { background: "rgba(255,198,43,0.1)", color: "rgba(255,198,43,0.6)" },
  Illustration: { background: "rgba(219,189,254,0.12)", color: "#c598cc" },
  Interface: { background: "rgba(179,239,189,0.1)", color: "rgba(147,223,160,0.6)" },
};

function ProjectTag({ kind }: { kind: ProjectKind }) {
  return (
    <span
      className="flex items-center justify-center px-[6px] rounded-[4px] shrink-0 font-[family-name:var(--text-font\/default)] text-[length:var(--typography-body-small-font-size)] leading-[1.6] whitespace-nowrap"
      style={PROJECT_TAG_COLORS[kind]}
    >
      {kind}
    </span>
  );
}

// Figma "Card Tags" (6076:3545) — the label at the top of a note card.
type NoteKind = "Note" | "Problem" | "Solution" | "Feedback";

const NOTE_TAG_ICONS: Record<NoteKind, string> = {
  Note: editIcon,
  Problem: triangleIcon,
  Solution: circleIcon,
  Feedback: starIcon,
};

function NoteTag({ kind }: { kind: NoteKind }) {
  return (
    <span className={`flex items-center px-[6px] rounded-[4px] shrink-0 ${kind === "Feedback" ? "gap-[8px]" : "gap-[10px] justify-center"}`}>
      <img src={NOTE_TAG_ICONS[kind]} alt="" width={16} height={16} className="block shrink-0" />
      <span className="font-[family-name:var(--text-font\/default)] text-[length:var(--typography-body-small-font-size)] leading-[1.6] whitespace-nowrap text-[color:var(--color-text-between)]">
        {kind}
      </span>
    </span>
  );
}

type PopupItem =
  | { type: "media"; src: string; alt: string; video?: boolean; hasAudio?: boolean }
  // `marker` labels this note's dot on the scroll bar; without one the note
  // gets no dot.
  | { type: "note"; kind: NoteKind; title: string; body?: string; marker?: string };

// Full media height (Figma's 374, scaled down); shrinks (down to POPUP_MEDIA_MIN_HEIGHT) when the
// popup's slot is too short to fit the whole popup at that size.
const POPUP_MEDIA_HEIGHT = 350;
const POPUP_MEDIA_MIN_HEIGHT = 160;

// Bottom row of the popup: a scrollbar-style track whose thumb follows the
// row's horizontal scroll, with a dot (+ label) marking where each note sits
// along it. Clicking a dot scrolls to that note.
// Fixed thumb width (Figma's 120px) rather than one sized to the visible
// fraction of the row, which made it very wide on short rows.
const POPUP_THUMB_WIDTH = 120;

// Position along the track for scroll progress p (0–1): the thumb's left
// edge travels from 0 to (track - thumb).
const trackPosition = (p: number) => `calc((100% - ${POPUP_THUMB_WIDTH}px) * ${p})`;

function PopupScrollTrack({
  thumbRef,
  markers,
  onMarkerClick,
}: {
  thumbRef: React.RefObject<HTMLDivElement | null>;
  // Scroll progress (0–1) at which each note is reached.
  markers: { at: number; label: string }[];
  onMarkerClick: (i: number) => void;
}) {
  return (
    <div className="relative flex-1 min-w-px h-[8px] rounded-[8px]" style={{ background: "var(--color-surface-layer2)" }}>
      <div
        ref={thumbRef}
        className="absolute left-0 top-0 h-[8px] rounded-[4px]"
        style={{ width: POPUP_THUMB_WIDTH, background: "var(--color-text-secondary)" }}
      />
      {markers.map((m, i) => (
        <button
          key={i}
          onClick={() => onMarkerClick(i)}
          aria-label={`Scroll to ${m.label}`}
          className="group absolute top-0 flex flex-col gap-[8px] items-start"
          style={{ left: trackPosition(m.at) }}
        >
          <span className="block size-[8px] rounded-[24px] bg-[color:var(--color-text-secondary)] group-hover:bg-[color:var(--color-text-primary)] group-focus-visible:bg-[color:var(--color-text-primary)] transition-colors duration-200" />
          <span className="font-[family-name:var(--text-font\/default)] text-[12px] leading-[1.6] whitespace-nowrap text-[color:var(--color-text-secondary)] group-hover:text-[color:var(--color-text-primary)] group-focus-visible:text-[color:var(--color-text-primary)] transition-colors duration-200">
            {m.label}
          </span>
        </button>
      ))}
    </div>
  );
}

// Figma "PopUp" (6076:3901, header 6076:4404) — title / tag, description,
// and a "year / tools / team" line, then every image, video and note in one
// horizontally scrolling row. Back/next inside the popup step through that
// row; Lab's switch button underneath still moves between projects.
function ProjectPopup({
  onClose,
  title,
  kind,
  description,
  year,
  tools,
  team,
  items,
}: {
  onClose: () => void;
  title: string;
  kind: ProjectKind;
  description: string;
  year: string;
  // Both optional — each is left off the year / tools / team line when not
  // given. `team` can be a node (e.g. a CreditLine linking out).
  tools?: string;
  team?: React.ReactNode;
  items: PopupItem[];
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lenisRef = useRef<Lenis | null>(null);
  const flip = useContext(ModalFlipContext);
  const [track, setTrack] = useState<{ markers: { at: number; label: string }[] }>({ markers: [] });
  const isDragging = useRef(false);
  const dragOrigin = useRef({ x: 0, scroll: 0 });
  const [dragging, setDragging] = useState(false);
  const [mediaHeight, setMediaHeight] = useState(POPUP_MEDIA_HEIGHT);
  const mediaHeightRef = useRef(POPUP_MEDIA_HEIGHT);

  // Everything but the media row is fixed height, so the popup's height
  // minus the current media height is its "chrome"; the media gets whatever
  // the slot has left after that, capped at the Figma size.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const slot = frame?.parentElement;
    if (!frame || !slot) return;
    const update = () => {
      // Measured from the last child's bottom edge rather than the frame's
      // own height, which is mid-animation on open / project switch.
      const last = frame.lastElementChild as HTMLElement | null;
      if (!last) return;
      const contentHeight = last.offsetTop + last.offsetHeight + parseFloat(getComputedStyle(frame).paddingBottom);
      const chrome = contentHeight - mediaHeightRef.current;
      const next = Math.round(Math.max(POPUP_MEDIA_MIN_HEIGHT, Math.min(POPUP_MEDIA_HEIGHT, slot.clientHeight - chrome)));
      if (next !== mediaHeightRef.current) {
        mediaHeightRef.current = next;
        setMediaHeight(next);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(slot);
    // Header text can rewrap with width, changing the chrome height.
    ro.observe(frame);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!flip) return;
    flip.getHeight.current = () => frameRef.current?.offsetHeight ?? 0;
    return () => {
      flip.getHeight.current = null;
    };
  }, [flip]);

  // Thumb position is written straight to the DOM on every scroll frame;
  // note markers only change when the row's size does
  // (media loading in, window resizing), so those go through state.
  const updateThumb = (scroll: number) => {
    const el = scrollRef.current;
    if (!el || !thumbRef.current) return;
    const max = el.scrollWidth - el.clientWidth;
    thumbRef.current.style.left = trackPosition(max > 0 ? Math.min(1, scroll / max) : 0);
  };

  useEffect(() => {
    const el = scrollRef.current;
    const row = rowRef.current;
    if (!el || !row) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const offsets = itemOffsets();
      setTrack({
        markers: items.flatMap((item, i) =>
          item.type === "note" && item.marker ? [{ at: max > 0 ? Math.min(1, offsets[i] / max) : 0, label: item.marker }] : [],
        ),
      });
      updateThumb(el.scrollLeft);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    Array.from(row.children).forEach((child) => ro.observe(child));
    return () => ro.disconnect();
  }, [items]);

  // Horizontal Lenis so the row scrolls with the same feel as the rest of
  // the site; vertical wheel input is mapped onto it.
  useEffect(() => {
    const wrapper = scrollRef.current;
    const content = rowRef.current;
    if (!wrapper || !content) return;
    const instance = new Lenis({ wrapper, content, orientation: "horizontal", gestureOrientation: "both", lerp: 0.12 });
    lenisRef.current = instance;
    instance.on("scroll", ({ scroll }: { scroll: number }) => updateThumb(scroll));
    let rafId: number;
    function raf(time: number) {
      instance.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      instance.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Wheel input anywhere outside the row still scrolls the row.
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const scroller = scrollRef.current;
      if (!scroller) return;
      if (e.target instanceof Node && scroller.contains(e.target)) return;
      e.preventDefault();
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = e.deltaMode === 1 ? raw * 32 : raw;
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(lenis.targetScroll + delta);
      } else {
        scroller.scrollLeft += delta;
      }
    };
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const target = dragOrigin.current.scroll - (e.clientX - dragOrigin.current.x);
      if (lenisRef.current) lenisRef.current.scrollTo(target, { immediate: true });
      else if (scrollRef.current) scrollRef.current.scrollLeft = target;
    };
    const onUp = () => {
      isDragging.current = false;
      setDragging(false);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    setDragging(true);
    dragOrigin.current = { x: e.clientX, scroll: lenisRef.current?.scroll ?? scrollRef.current?.scrollLeft ?? 0 };
    e.preventDefault();
  };

  // Item positions in scroll coordinates — offsetLeft minus the row's
  // leading padding, so a scrolled-to item keeps the same inset as the first.
  const itemOffsets = () => {
    const els = itemRefs.current;
    const start = els[0]?.offsetLeft ?? 0;
    return els.map((el) => (el?.offsetLeft ?? start) - start);
  };

  const noteIndexes = items.flatMap((item, i) => (item.type === "note" && item.marker ? [i] : []));
  const scrollToNote = (n: number) => {
    const target = itemOffsets()[noteIndexes[n]];
    if (target === undefined) return;
    if (lenisRef.current) lenisRef.current.scrollTo(target);
    else scrollRef.current?.scrollTo({ left: target, behavior: "smooth" });
  };

  // Back/next step the row one item at a time — to the next item whose left
  // edge is past the current position, or the last one before it.
  const stepScroll = (dir: 1 | -1) => {
    const current = lenisRef.current?.targetScroll ?? scrollRef.current?.scrollLeft ?? 0;
    const offsets = itemOffsets();
    const target = dir === 1
      ? offsets.find((x) => x > current + 1)
      : [...offsets].reverse().find((x) => x < current - 1);
    if (target === undefined) return;
    if (lenisRef.current) lenisRef.current.scrollTo(target);
    else scrollRef.current?.scrollTo({ left: target, behavior: "smooth" });
  };

  const textClass = "m-0 font-[family-name:var(--text-font\\/default)] text-[length:var(--typography-body-small-font-size)] not-italic";
  const pillStyle = { background: "var(--color-surface-layer2)" };

  return (
    <motion.div
      ref={frameRef}
      initial={
        flip?.fromHeight != null
          ? { opacity: 1, scale: 1, height: flip.fromHeight }
          : { opacity: 0, scale: 0.96 }
      }
      animate={{ opacity: 1, scale: 1, height: "auto" }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.25,
        ease: "easeOut",
        height: { duration: POPUP_HEIGHT_DURATION, ease: [0.33, 0, 0, 1] },
      }}
      // Same width as Lab's two card columns together: 8 of the 12 grid
      // columns (16px gutters), measured against the overlay's padded width.
      className="relative w-full md:w-[calc((100%_-_176px)*2/3_+_112px)] max-h-full overflow-x-hidden overflow-y-auto no-scrollbar flex flex-col rounded-[32px] pt-[26px] pb-[24px]"
      style={{ background: "var(--color-surface-layer1)" }}
      data-surface="1"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col gap-[8px] items-start w-full max-w-[736px] px-[24px]">
        <div className="flex gap-[4px] h-[26px] items-center w-full">
          <p className={`${textClass} font-medium leading-[1.75] whitespace-nowrap text-[color:var(--color-text-primary)]`}>{title}</p>
          <p className={`${textClass} leading-none text-[color:var(--color-text-light)]`}>/</p>
          <ProjectTag kind={kind} />
        </div>
        <p className={`${textClass} leading-[1.6] w-full text-[color:var(--color-text-secondary)]`}>{description}</p>
        <p className="m-0 w-full font-[family-name:var(--text-font\/default)] text-[length:var(--typography-label-nav-font-size)] leading-[20px] tracking-[0.009em] text-[color:var(--color-text-tertiary)]">
          <span className="text-[color:var(--color-text-secondary)]">{year}</span>
          {[tools, team].filter(Boolean).map((value, i) => (
            <span key={i}>
              {" / "}
              <span className="text-[color:var(--color-text-between)]">{value}</span>
            </span>
          ))}
        </p>
      </div>

      <div className="mt-[32px] px-[24px]">
        <div className="w-full h-px" style={{ background: "var(--color-border-dark)" }} />
      </div>

      <div
        ref={scrollRef}
        onMouseDown={onMouseDown}
        className={`relative mt-[32px] w-full overflow-x-auto no-scrollbar select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ overscrollBehavior: "contain" }}
      >
        <div ref={rowRef} className="flex gap-[24px] items-end w-max px-[24px]">
          {items.map((item, i) =>
            item.type === "media" ? (
              <div key={i} ref={(el) => { itemRefs.current[i] = el; }} className="flex flex-col gap-[13px] items-start shrink-0">
                <p className="m-0 font-[family-name:var(--text-font\/default)] text-[length:var(--typography-label-nav-font-size)] leading-[20px] tracking-[0.009em] text-[color:var(--color-text-secondary)]">{item.alt}</p>
                <div className="relative rounded-[var(--radius-component-image)] overflow-hidden" style={{ height: mediaHeight, background: "var(--color-surface-layer2)" }}>
                  {item.video ? (
                    <LazyVideo src={item.src} className="h-full w-auto object-contain pointer-events-none" showVolumeToggle={item.hasAudio} />
                  ) : (
                    <img src={item.src} alt={item.alt} loading="lazy" decoding="async" className="h-full w-auto object-contain pointer-events-none" />
                  )}
                </div>
              </div>
            ) : (
              <div
                key={i}
                ref={(el) => { itemRefs.current[i] = el; }}
                className="flex flex-col gap-[27px] items-start shrink-0 w-[362px] p-[24px] rounded-[35px] border border-solid overflow-y-auto no-scrollbar"
                style={{ height: mediaHeight, borderColor: "var(--color-border-default)" }}
              >
                <NoteTag kind={item.kind} />
                <p className={`${textClass} leading-[1.6] w-full text-[color:var(--color-text-primary)]`}>{item.title}</p>
                {item.body && (
                  <p className={`${textClass} leading-[1.6] w-full text-[color:var(--color-text-secondary)]`}>{item.body}</p>
                )}
              </div>
            ),
          )}
        </div>
      </div>

      {/* Figma "PopUp Nav" (6076:4454). */}
      <div className="flex gap-[16px] items-center justify-end mt-[32px] px-[24px] w-full">
        <div
          className="flex flex-1 min-w-0 gap-[24px] items-start pl-[26px] pr-[8px] py-[8px] rounded-[100px] border border-solid"
          style={{ borderColor: "var(--color-border-dark)" }}
        >
          <PopupScrollTrack thumbRef={thumbRef} markers={track.markers} onMarkerClick={scrollToNote} />
          <SwitchButtonLayer2 onPrev={() => stepScroll(-1)} onNext={() => stepScroll(1)} />
        </div>
        <button onClick={onClose} aria-label="Close" className="flex h-[52px] items-center px-[16px] py-[8px] rounded-[100px] shrink-0" style={pillStyle}>
          <span className="flex gap-[10px] items-center p-[4px] rounded-[24px]">
            <img src={xIcon} alt="" width={18} height={18} />
            <span className="font-[family-name:var(--text-font\/default)] text-[length:var(--typography-body-small-font-size)] leading-[1.6] whitespace-nowrap text-[color:var(--color-text-secondary)]">esc</span>
          </span>
        </button>
      </div>
    </motion.div>
  );
}

function TianModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Tian Design System"
      kind="Interface"
      description="A hi-fi Figma prototype and design system where every flight time and route actually works."
      year="2025"
      tools="Figma"
      items={[
        { type: "media", src: tianCover, alt: "Booking", video: true },
        { type: "media", src: tianCalendar, alt: "Dates", video: true },
        { type: "media", src: tianTickets, alt: "Tickets", video: true },
        { type: "media", src: tianForms, alt: "Forms", video: true },
        { type: "media", src: tianConfirmed, alt: "Confirmed", video: true },
        {
          type: "note",
          kind: "Note",
          title: "Design System and Logic",
          body: "I used 5 different calculators full of if/else statements and a special collection of variables to keep this all running plus the regular design system collections. They run on calculator switches in Figma (like a mouse listener), and Tian / Heaven was created alongside the Nebula design system.",
          marker: "Logic",
        },
        { type: "media", src: tianVariables, alt: "Variables" },
        { type: "media", src: tianPrototyping, alt: "Prototyping" },
        { type: "media", src: tianMilitaryTime, alt: "Military time" },
        { type: "media", src: tianTokenSystem, alt: "Token system" },
        { type: "media", src: tianComponentSystem, alt: "Cards" },
      ]}
    />
  );
}

function KpopModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Figma at RIT x KPop Club"
      kind="Interface"
      description="A Figma workshop for RIT's KPop Club, built around album inclusions."
      year="2025"
      tools="Figma, Figma Make"
      items={[
        { type: "media", src: kpopWorkshopCover, alt: "KPop Club Workshop" },
        {
          type: "note",
          kind: "Note",
          title: "CDs and Records",
          body: "A big asset with Figma is you can add sound to prototypes! I wanted students to know how much they could mess around with sound and add it to their own records.",
          marker: "Records",
        },
        { type: "media", src: kpopRecord1, alt: "Record prototype", video: true },
        { type: "media", src: kpopRecord2, alt: "Record component" },
        {
          type: "note",
          kind: "Note",
          title: "Photocards",
          body: "I wanted to give students the ability to create their own photocards! Photocards also have little cases for their photos, and it was a super fun way to introduce layering, animations, and nested components.",
          marker: "Photocards",
        },
        { type: "media", src: kpopPhotocard1, alt: "Photocard prototype", video: true },
        { type: "media", src: kpopPhotocard2, alt: "Photocard component" },
        {
          type: "note",
          kind: "Note",
          title: "Charms",
          body: "Sometimes charms represent an idol's concept, or fans use charms to decorate. I made sure to provide prompts to students to get them started!",
          marker: "Charms",
        },
        { type: "media", src: kpopCharms1, alt: "Charms prototype", video: true },
        { type: "media", src: kpopCharms2, alt: "Charms component" },
        {
          type: "note",
          kind: "Note",
          title: "Posters",
          body: "The wealth of Figma lies in community. I used posters to showcase textures, cloners, etc. It was by far the most popular, and here's some of the student work!",
          marker: "Posters",
        },
        { type: "media", src: kpopPoster1, alt: "Poster example" },
        { type: "media", src: kpopPoster2, alt: "Student poster work" },
      ]}
    />
  );
}

function DragonModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Dragon Doodle"
      kind="Interaction"
      description="A dragon that collects mooncakes as you sing “Twinkle, Twinkle, Little Star.”"
      year="2025"
      tools="Figma, Rive, Claude"
      items={[
        { type: "media", src: dragonCover, alt: "Figma Make Recreation", video: true },
        { type: "media", src: dragonTesting, alt: "Feedback Testing Note Sensitivity", video: true },
        {
          type: "note",
          kind: "Problem",
          title: "Music, tempo, and frequency",
          body: "The problem with music is it's time based and frequency (Hz) changes between low tones (very little difference) and high (very high difference). There were issues with voices being at different octaves and tempo, making it a little jittery.",
          marker: "the Problem",
        },
        { type: "media", src: dragonAssets, alt: "Dragon Assets" },
        { type: "media", src: dragonText, alt: "Feedback" },
        { type: "media", src: dragonBones, alt: "Dragon Bones" },
        { type: "media", src: dragonRiveTimeline, alt: "Rive State Machine" },
        { type: "media", src: dragonCode, alt: "Code" },
      ]}
    />
  );
}

// Credit on a popup's year / tools / team line — prefix and name keep the
// line's colors, the name links out to the credited person.
function CreditLine({ prefix, name, href }: { prefix: string; name: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="no-underline"
      onClick={(e) => e.stopPropagation()}
    >
      {prefix} {name}
    </a>
  );
}

function BeyondFashionModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Beyond Fashion : Off the Table"
      kind="Motion Graphics"
      description="A student-led fashion show for local artists, themed around Vignelli's dishware."
      year="2025"
      tools="Cinema 4D, After Effects, Resolume Arena"
      team={<CreditLine prefix="Graphics by" name="Jackson Palmer" href="https://www.linkedin.com/in/jacksonpalmer04/" />}
      items={[
        { type: "media", src: beyondCover, alt: "Beyond Fashion", video: true },
        {
          type: "note",
          kind: "Note",
          title: "Touch Designer experiments",
          body: "I also helped build a 20-foot interactive installation for the theme Off the Table: Vignelli, using TouchDesigner and a hidden camera to let hand movements control rotating Vignelli cups. When the event was short-staffed, I volunteered backstage to help run the final show.",
          marker: "Side Quests",
        },
        { type: "media", src: beyondVolunteerTeam, alt: "Volunteer Team" },
        { type: "media", src: beyondRehearsal, alt: "Rehearsal" },
        { type: "media", src: beyondTest, alt: "Test" },
        { type: "media", src: beyondInstallation, alt: "Installation" },
      ]}
    />
  );
}

function MarcJacobsModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Marc Jacobs"
      kind="Illustration"
      description="An imaginary perfume joining the Marc Jacobs Daisy line."
      year="2025"
      tools="Cinema 4D, Photoshop"
      items={[
        { type: "media", src: marcCover, alt: "Marc Jacobs" },
        {
          type: "note",
          kind: "Note",
          title: "Light",
          body: "I explored lighting environments, and caustics and learned so much about treating light as a medium. I spent so many nights figuring out the perfect balance of frosted glass and plastic.",
          marker: "Light",
        },
        { type: "media", src: marcShot, alt: "Shot" },
        { type: "media", src: marcNotes, alt: "Sketches" },
        { type: "media", src: marcNodes, alt: "Material Nodes" },
        { type: "media", src: marcModel1, alt: "Model 1" },
        { type: "media", src: marcModel2, alt: "Model 2" },
        { type: "media", src: marcLightingStudy, alt: "Lighting Study" },
      ]}
    />
  );
}

function SgModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Free Popcorn Truck"
      kind="Illustration"
      description="SG had a free popcorn truck"
      year="2023"
      tools="Adobe Illustrator"
      items={[
        { type: "media", src: sgCover, alt: "Free Popcorn Truck" },
        {
          type: "note",
          kind: "Note",
          title: "Found on campus",
          body: "It's been fun seeing people enjoy this sticker year after year!",
        },
        { type: "media", src: sgOlivia, alt: "Olivia's Macbook, 2025" },
        { type: "media", src: sgGaby, alt: "Gaby's Macbook, 2024" },
        { type: "media", src: sgPole, alt: "Phone pole, 2023" },
      ]}
    />
  );
}

function IrisModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="IRIS AI"
      kind="Interaction"
      description="Built in 2 days for Creative Collision 2024, with lines all 5 hours. I was on Product and 2D."
      year="2023"
      tools="Figma, Adobe"
      team={<CreditLine prefix="3d by" name="Jackson Palmer" href="https://www.linkedin.com/in/jacksonpalmer04/" />}
      items={[
        { type: "media", src: irisCover, alt: "IRIS AI", video: true, hasAudio: true },
        {
          type: "note",
          kind: "Note",
          title: "“Opposing Forces, the intersection of conflict, synthesis of design, humanity, and AI”",
          body: "Prompt from alumni Phil Sierzoga @ BUCK. Our installation examined trust in machines, and what can happen when we rely on models that don't always have our best interests in mind, further exploring machines that have bias embedded in a funny way: the AI assistant thinks the user is lazy and useless the more the game continues!",
          marker: "the Prompt",
        },
        { type: "media", src: irisGroup, alt: "IRIS Group" },
        { type: "media", src: irisHover, alt: "Resolume testing", video: true },
        { type: "media", src: irisFeedback2, alt: "IRIS Feedback", video: true, hasAudio: true },
        { type: "media", src: irisNotes, alt: "Narrowing the scope down" },
        { type: "media", src: irisFlow1, alt: "Phase 1: Passive Aggressive" },
        { type: "media", src: irisFlow2, alt: "Phase 3: Cruel" },
        { type: "media", src: irisPrototype1, alt: "Prototype 1" },
      ]}
    />
  );
}

function CollegeOfScienceModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="Bates Study Center"
      kind="Illustration"
      description="A refresh to bring more students into the Bates Study Center."
      year="2023"
      tools="Illustrator, InDesign"
      items={[
        { type: "media", src: cosCover, alt: "Bates Study Center" },
        { type: "note", kind: "Note", title: "As great in real life" },
        { type: "media", src: batesReal1, alt: "Window 1" },
        { type: "media", src: batesReal2, alt: "Door 1" },
        { type: "media", src: batesDean, alt: "Dean Hudson / Mr. Andre" },
        { type: "media", src: batesIllustrator, alt: "Illustrator Workspace" },
        { type: "media", src: batesIndesign, alt: "InDesign Layout" },
      ]}
    />
  );
}

function MunsonModal({ onClose }: { onClose: () => void }) {
  return (
    <ProjectPopup
      onClose={onClose}
      title="DJ Munson's Last Spin"
      kind="Motion Graphics"
      description="Celebrating DJ Munson's RIT career with a dance festival and immersive experiences."
      year="2025"
      tools="Adobe"
      items={[
        { type: "media", src: munsonVideo, alt: "DJ Munson's Last Spin", video: true },
        {
          type: "note",
          kind: "Note",
          title: "Motion graphics and resolume",
          body: "We transformed Munson's past four orientation videos and CAB assets into an immersive room where visitors could experience in a new way. I kept our 4 AE files organized and managed 2 of DJ Munson's videos!",
          marker: "Workshops",
        },
        { type: "media", src: munsonDefault, alt: "Event Poster" },
        { type: "media", src: munsonInstallation, alt: "Immersive Installation" },
        { type: "media", src: munsonMe, alt: "Me at the event" },
      ]}
    />
  );
}

const LAB_MODALS: Record<string, (props: { onClose: () => void }) => React.ReactElement> = {
  "dragon-doodle": DragonModal,
  "tian-airlines": TianModal,
  "beyond-fashion": BeyondFashionModal,
  "marc-jacobs": MarcJacobsModal,
  "sg-stickers": SgModal,
  "iris": IrisModal,
  "college-of-science": CollegeOfScienceModal,
  "figma-kpop": KpopModal,
  "dj-munson": MunsonModal,
};

export default function Lab() {
  const isMobile = useIsMobile();
  const [openLab, setOpenLab] = useState<string | null>(null);
  const lenis = useLenis();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const modalIds = LAB_CARDS.map((c) => c.id).filter((id) => LAB_MODALS[id]);
  const [flipFromHeight, setFlipFromHeight] = useState<number | null>(null);
  const getFrameHeight = useRef<(() => number) | null>(null);
  const flipContext = useMemo(() => ({ fromHeight: flipFromHeight, getHeight: getFrameHeight }), [flipFromHeight]);
  const openFresh = (id: string | null) => {
    setFlipFromHeight(null);
    setOpenLab(id);
  };
  // Swaps in the next project immediately (mounting fresh, scrolled to top)
  // at the outgoing frame's height, which then animates down to collapsed.
  const stepLab = (dir: 1 | -1) => {
    setFlipFromHeight(getFrameHeight.current?.() ?? null);
    setOpenLab((current) => {
      if (current === null) return null;
      const i = modalIds.indexOf(current);
      return modalIds[(i + dir + modalIds.length) % modalIds.length];
    });
  };

  // Arriving from the home page's "want to see more?" teaser passes the
  // clicked lab item's id so it opens directly here.
  useEffect(() => {
    const state = location.state as { openLab?: string } | null;
    if (state?.openLab) {
      setOpenLab(state.openLab);
      navigate(".", { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lenis drives the page scroll manually, so CSS overflow:hidden alone can't
  // stop it — lenis.stop() does the real work; the CSS is kept as a fallback
  // for input Lenis doesn't intercept (see LenisContext). Hiding overflow also
  // removes the scrollbar, which narrows the viewport and shifts everything
  // left — compensating with matching padding keeps the page from jumping.
  useEffect(() => {
    if (!openLab) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenLab(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [openLab, lenis]);

  // The welcome card leads the left column, then cards alternate right /
  // left; on mobile everything stacks in one column in that same order.
  const labItems = [
    <WelcomeCard key="welcome" />,
    ...LAB_CARDS.map(({ id, category, title, image, video, hasAudio }) => (
      <LabCard
        key={id}
        category={category}
        title={title}
        image={image}
        video={video}
        showVolumeToggle={hasAudio}
        background={id === "sg-stickers" ? "var(--color-surface-primary)" : undefined}
        onClick={() => openFresh(id)}
      />
    )),
  ];
  const labColumns = isMobile
    ? [labItems]
    : [labItems.filter((_, i) => i % 2 === 0), labItems.filter((_, i) => i % 2 === 1)];

  return (
    <div className="relative min-h-screen bg-background">

      {/* Figma "Page / Lab Layout V2" (6082:4526): a 12-column grid (24px
          side padding, 16px gutter) with two masonry columns of 4 grid
          columns each, and 2 empty grid columns of margin on either side. */}
      <main
        className="grid grid-cols-1 md:grid-cols-12 gap-x-[16px] pb-[120px] px-[24px]"
        style={{ paddingTop: isMobile ? 48 : LAB_TOP }}
      >
        <div className="md:col-start-3 md:col-span-8 flex gap-[16px] items-start">
          {labColumns.map((column, c) => (
            <div key={c} className="flex-1 min-w-0 flex flex-col gap-[32px]">
              {column}
            </div>
          ))}
        </div>
      </main>

      {/* z-47 sits below the fixed nav's z-50, so the nav stays fully opaque
          and clickable (topmost hit-test wins) while the modal is open. */}
      <AnimatePresence>
        {openLab && LAB_MODALS[openLab] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[47] flex flex-col items-center px-[24px]"
            style={{ paddingTop: POPUP_TOP, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", touchAction: "none" }}
            onClick={() => setOpenLab(null)}
          >
            {/* The popup's slot — ProjectPopup's media shrinks to fit this height. */}
            <div className="flex-1 min-h-0 w-full flex items-center justify-center">
              <ModalFlipContext.Provider value={flipContext}>
                {(() => {
                  const Modal = LAB_MODALS[openLab];
                  return <Modal key={openLab} onClose={() => setOpenLab(null)} />;
                })()}
              </ModalFlipContext.Provider>
            </div>
            <div className="shrink-0" style={{ marginTop: POPUP_GAP, marginBottom: SWITCH_BOTTOM_GAP }}>
              <SwitchButton
                current={modalIds.indexOf(openLab) + 1}
                total={modalIds.length}
                onPrev={() => stepLab(-1)}
                onNext={() => stepLab(1)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
