import { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "@/app/lib/motion";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { useLenis } from "../context/LenisContext";
import { LAB_CARD_COUNT } from "../data/labCardCount";
import { setLabPopupOpen } from "../state/labPopupState";
import { NAV_TOP_HOME } from "../lib/navPosition";
import { useIsMobile } from "../hooks/useIsMobile";
import CursorTag from "../components/interactions/CursorTag";
import LazyVideo from "../components/lab/LazyVideo";
import LabPopup, { type PopupDirection } from "../components/lab/LabPopup";
import { LAB_CARDS, LAB_POPUPS } from "../data/labProjects";
import Icon from "../lib/Icon";
import { lockPageScroll } from "../lib/scrollLock";

// The nav's Lab badge reads LAB_CARD_COUNT (../labCardCount.ts); keep it in sync.
if (import.meta.env.DEV && LAB_CARDS.length !== LAB_CARD_COUNT) {
  console.warn(`LAB_CARD_COUNT (${LAB_CARD_COUNT}) is out of sync with LAB_CARDS.length (${LAB_CARDS.length}) — update src/app/data/labCardCount.ts.`);
}

function LabCard({
  category,
  title,
  image,
  video,
  showVolumeToggle,
  onClick,
  onPreload,
  background,
}: {
  onPreload: () => void;
  category: string;
  title: string;
  image?: string;
  video?: string;
  showVolumeToggle?: boolean;
  onClick: () => void;
  background?: string;
}) {
  // Figma "Card" (6082:4544). Natural aspect ratio, so the columns stagger.
  return (
    <CursorTag label="open" style={{ display: "block", width: "100%" }}>
      <button
        onClick={onClick}
        onMouseEnter={onPreload}
        onFocus={onPreload}
        className="group flex flex-col gap-[16px] items-start w-full text-left"
      >
        <div
          className="relative w-full rounded-[var(--radius-component-image)] overflow-hidden"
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
    </CursorTag>
  );
}

// Figma "Frame" (6082:4560).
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

// Mobile: gap between nav pill, popup and switch button.
const POPUP_GAP = 24;
const SWITCH_BOTTOM_GAP = 24;
const NAV_PILL_HEIGHT = 44;
const POPUP_TOP = NAV_TOP_HOME + NAV_PILL_HEIGHT + POPUP_GAP;
// Desktop: Figma "PopUp / Nav 8" (6444:2040).
const CARD_TOP = 64;
const CARD_SIDE = 32;
const SWITCH_FLOAT_BOTTOM = 39;

const LAB_TOP = 236;


// Figma "Popup Navigation" arrow (6462:919 / 6462:900 hovered).
function SwitchArrow({ direction, onClick, label }: { direction: "left" | "right"; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="group flex items-center p-[8px] rounded-[50px] shrink-0 text-[#B3B1AF] hover:text-[#747270] focus-visible:text-[#747270] hover:bg-[color:var(--color-button-history-navigation-hover-start)] focus-visible:bg-[color:var(--color-button-history-navigation-hover-start)]"
      style={{ transition: "background-color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)" }}
    >
      {/* Figma #B3B1AF at rest, #747270 hovered — tinted by the button's color. */}
      <Icon name={`navigation.chevron-${direction}`} color="currentColor" />
    </button>
  );
}

// Figma "Popup Navigation" (6462:918): steps between projects.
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
  const currentRef = useRef<HTMLSpanElement>(null);
  const [currentWidth, setCurrentWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (currentRef.current) setCurrentWidth(currentRef.current.offsetWidth);
  }, [current]);
  return (
    <div
      className="flex gap-[24px] items-center p-[8px] rounded-[100px] overflow-clip"
      // fill/surface1 at 95% (the token is 85%).
      style={{ background: "rgba(225,225,225,0.95)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
    >
      <SwitchArrow direction="left" onClick={onPrev} label="Previous project" />
      <div className="flex gap-[8px] items-center font-[family-name:var(--text-font\/default)] text-[length:var(--text-size\/extra-small)] leading-[20px] not-italic text-center whitespace-nowrap">
        {/* Eases between single and double digits. */}
        <motion.p
          className="m-0 overflow-hidden text-[color:var(--color-text-secondary)]"
          initial={false}
          animate={{ width: currentWidth ?? "auto" }}
          transition={{ duration: 0.3, ease: [0.33, 0, 0, 1] }}
        >
          <span ref={currentRef} className="inline-block">{current}</span>
        </motion.p>
        <p className="m-0 text-[color:var(--color-text-tertiary)]">/</p>
        <p className="m-0 text-[color:var(--color-text-secondary)]">{total}</p>
      </div>
      <SwitchArrow direction="right" onClick={onNext} label="Next project" />
    </div>
  );
}

// Popup images fetched on card hover / open.
const preloaded = new Set<string>();
function preloadLab(id: string) {
  const popup = LAB_POPUPS[id];
  if (!popup) return;
  const media = [
    popup.hero,
    ...popup.blocks.flatMap((b) => (b.type === "media" ? b.items : b.type === "captioned" ? b.items.map((c) => c.media) : [])),
  ];
  for (const { src, video } of media) {
    if (video || preloaded.has(src)) continue;
    preloaded.add(src);
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }
}

const POPUP_IDS = LAB_CARDS.map((c) => c.id).filter((id) => LAB_POPUPS[id]);

export default function Lab() {
  const isMobile = useIsMobile();

  const lenis = useLenis();
  const location = useLocation();
  const navigate = useNavigate();

  // Open project lives in the URL (?project=…): reloadable, shareable, Back closes it.
  const [searchParams] = useSearchParams();
  const projectParam = searchParams.get("project");
  const openLab = projectParam && LAB_POPUPS[projectParam] ? projectParam : null;
  // Closing a popup this page pushed goes back, so Back won't reopen it.
  const pushedHere = (location.state as { labPushed?: boolean } | null)?.labPushed === true;
  const setOpenLab = (id: string | null) => {
    if (id) {
      navigate({ search: `?project=${id}` }, { state: { labPushed: true } });
    } else if (pushedHere) {
      navigate(-1);
    } else {
      navigate({ search: "" }, { replace: true });
    }
  };

  const [direction, setDirection] = useState<PopupDirection>("rise");
  const openFresh = (id: string | null) => {
    setDirection("rise");
    setOpenLab(id);
  };
  const stepLab = (dir: 1 | -1) => {
    if (openLab === null) return;
    // Swipe on mobile; desktop swaps in place.
    setDirection(isMobile ? dir : "swap");
    const i = POPUP_IDS.indexOf(openLab);
    const next = POPUP_IDS[(i + dir + POPUP_IDS.length) % POPUP_IDS.length];
    navigate({ search: `?project=${next}` }, { replace: true, state: location.state });
  };

  // Lock page scroll (lenis.stop + overflow fallback); padding offsets the hidden scrollbar.
  useEffect(() => {
    if (!openLab) return;
    preloadLab(openLab);
    setLabPopupOpen(true);
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    // Mobile: touch lock that lets the popup's own scroller through, no
    // overflow toggling (scrollLock.ts). Desktop: lenis.stop + overflow.
    const unlock = lockPageScroll({
      lenis,
      isMobile,
      allow: () => [document.querySelector("[data-lab-popup-scroller]")],
    });
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenLab(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      unlock();
      setLabPopupOpen(false);
      document.body.style.paddingRight = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [openLab, lenis, isMobile]);

  // Via a ref so the grid stays memoized (no card re-render on popup open).
  const openFreshRef = useRef(openFresh);
  openFreshRef.current = openFresh;

  // Cards alternate columns; one column on mobile.
  const labGrid = useMemo(() => {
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
          onClick={() => openFreshRef.current(id)}
          onPreload={() => preloadLab(id)}
        />
      )),
    ];
    const labColumns = isMobile
      ? [labItems]
      : [labItems.filter((_, i) => i % 2 === 0), labItems.filter((_, i) => i % 2 === 1)];
    // Figma "Page / Lab Layout V2" (6082:4526).
    return (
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
    );
  }, [isMobile]);

  const popup = openLab ? LAB_POPUPS[openLab] : null;

  return (
    <div className="relative min-h-screen bg-background">
      {labGrid}

      {/* z-47: below the nav (z-50). */}
      <AnimatePresence>
        {popup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-[47] flex flex-col items-center will-change-[opacity]"
            style={{
              paddingTop: isMobile ? POPUP_TOP : CARD_TOP,
              background: "var(--color-surface-layer2)",
              touchAction: "none",
            }}
            onClick={() => setOpenLab(null)}
          >
            <div className="relative flex-1 min-h-0 w-full">
              {/* Back to "rise" once a switch lands, so closing sinks the card. */}
              <AnimatePresence custom={direction} propagate onExitComplete={() => setDirection("rise")}>
                <LabPopup key={openLab} data={popup} direction={direction} margin={isMobile ? 24 : CARD_SIDE} widenOnScroll={isMobile} onClose={() => setOpenLab(null)} />
              </AnimatePresence>
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 z-[1]" style={{ bottom: isMobile ? SWITCH_BOTTOM_GAP : SWITCH_FLOAT_BOTTOM }} onClick={(e) => e.stopPropagation()}>
              <SwitchButton
                current={POPUP_IDS.indexOf(openLab) + 1}
                total={POPUP_IDS.length}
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
