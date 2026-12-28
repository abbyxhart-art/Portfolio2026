import { useRef, useState } from "react";
import { motion } from "@/app/lib/motion";
import MainNavigation from "../layout/MainNavigation";
import Icon from "../../lib/Icon";
import LazyVideo from "./LazyVideo";
import type { PopupData, PopupMedia } from "../../data/labProjects";

// Figma "Lab / Beyond Fashion Scroll" (6448:2834): a vertically scrolling card
// on a 12-column grid. Side margins clear the in-card nav.
const SCROLL_GRID = "grid grid-cols-12 gap-x-[16px] px-[320px]";
const scrollText = "m-0 font-[family-name:var(--text-font\\/default)] text-[length:var(--typography-body-small-font-size)] leading-[150%] not-italic";
const BLOCK_GAP = "mt-[var(--gap-section)]";
const RADIUS = "round 42px 42px 0px 0px";
// The card's rise on open (ease-out expo, so it lands softly).
const RISE = {
  hidden: { opacity: 0, transform: "translate(0px, 600px)" },
  shown: { opacity: 1, transform: "translate(0px, 0px)" },
  transition: { transform: { duration: 0.35, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.35, ease: "easeOut" } },
} as const;
// Mobile project-to-project swipe.
const SWIPE = { duration: 0.55, ease: [0.65, 0, 0.35, 1] } as const;
// How a card enters (and the outgoing one leaves): "rise" on open / close,
// "swap" in place (desktop switching), or a mobile swipe (1 next, -1 back).
export type PopupDirection = "rise" | "swap" | 1 | -1;
// Scroll distance (px) in one direction before the margins toggle.
const SCROLL_THRESHOLD = 4;

// "w / h" → w / h; 1 when unset.
const ratio = (aspect?: string) => {
  const [w, h] = (aspect ?? "1 / 1").split("/").map(Number);
  return w / h;
};

function Media({ media }: { media: PopupMedia }) {
  const { src, alt, video, hasAudio, label, aspect } = media;
  const fit = aspect ? "w-full h-full object-cover" : "block w-full h-auto";
  return (
    <div className="flex flex-col gap-[var(--gap-text)] items-start min-w-0">
      {label && (
        <p className="m-0 px-[16px] font-[family-name:var(--text-font\/default)] text-[length:var(--text-size-label-small)] leading-[1.25rem] tracking-[0.009em] text-[color:var(--color-text-secondary)]">{label}</p>
      )}
      {/* Surface fill shows until the media arrives. */}
      <div className="relative w-full rounded-[24px] overflow-hidden" style={{ aspectRatio: aspect, background: "var(--color-surface-layer2)" }}>
        {video ? (
          <LazyVideo src={src} className={`${fit} pointer-events-none`} showVolumeToggle={hasAudio} />
        ) : (
          <img src={src} alt={alt} decoding="async" className={fit} />
        )}
      </div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--gap-text)] w-[248px]">
      <p className={`${scrollText} text-[color:var(--color-text-tertiary)]`}>{label}</p>
      <p className={`${scrollText} text-[color:var(--color-text-secondary)]`}>{children}</p>
    </div>
  );
}

export default function LabPopup({
  data,
  direction,
  margin,
  widenOnScroll,
  onClose,
}: {
  data: PopupData;
  direction: PopupDirection;
  // Side margin (px) shown at rest.
  margin: number;
  // Mobile: scrolling down widens the card past the margins to the page edges.
  widenOnScroll: boolean;
  onClose: () => void;
}) {
  const { title, kind, description, year, tools, toolsLabel = "Built with", credit, layout, hero, blocks } = data;
  const wide = layout === "wide";
  const mediaCols = wide ? "col-span-12" : "col-start-2 col-span-10";
  // The card always spans the page; the margins are a clip-path inset and the
  // content is padded by the same amount, so only the surface grows (no reflow).
  const [fullWidth, setFullWidth] = useState(false);
  const lastScroll = useRef(0);
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    const delta = y - lastScroll.current;
    if (Math.abs(delta) < SCROLL_THRESHOLD) return;
    lastScroll.current = y;
    setFullWidth(delta > 0 && y > 0);
  };
  const clip = `inset(0px ${fullWidth ? 0 : margin}px 0px ${fullWidth ? 0 : margin}px ${RADIUS})`;
  return (
    <motion.div
      // A full `transform` string (not `y`) runs on the compositor.
      // Swiping: cards enter and leave by the full page width.
      initial={
        direction === "rise" ? { ...RISE.hidden, clipPath: clip }
        : direction === "swap" ? false
        : { opacity: 1, transform: `translate(${direction * window.innerWidth}px, 0px)`, clipPath: clip }
      }
      animate={{ ...RISE.shown, clipPath: clip }}
      variants={{
        exit: (d: PopupDirection) =>
          d === "rise" ? { ...RISE.hidden, transition: RISE.transition }
          : d === "swap" ? { opacity: 0, transition: { duration: 0 } }
          : { opacity: 1, transform: `translate(${-d * window.innerWidth}px, 0px)`, transition: { transform: SWIPE } },
      }}
      exit="exit"
      transition={{
        ...(typeof direction === "number" ? { transform: SWIPE } : RISE.transition),
        clipPath: { duration: 0.4, ease: [0.33, 0, 0, 1] },
      }}
      onScroll={widenOnScroll ? onScroll : undefined}
      className="absolute inset-0 overflow-y-auto overflow-x-hidden no-scrollbar"
      style={{ background: "var(--color-surface-primary)", paddingLeft: margin, paddingRight: margin, overscrollBehavior: "contain", willChange: "transform, opacity, clip-path" }}
      data-surface="1"
      // Native scroll, so the stopped page Lenis doesn't swallow wheel input.
      data-lenis-prevent
      // Lab.tsx's mobile touch scroll lock lets touches inside this through.
      data-lab-popup-scroller
      onClick={(e) => e.stopPropagation()}
    >
      {/* The site nav, risen into the card (the global one rises out). */}
      <motion.div
        className="sticky top-0 z-[2] h-0"
        initial={{ opacity: 0, transform: "translateY(24px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)" }}
        transition={{ duration: 0.4, ease: [0.5, 0, 0.5, 1], delay: 0.1 }}
      >
        {/* Full-width wrapper, like the global nav's fixed left/right box:
            the "/ Lab" crumb is absolutely positioned, so in a shrink-to-fit
            wrapper it had no room and got clipped to "Home /". Only the pill
            itself takes clicks, so the strip doesn't block the card. */}
        <div className="absolute left-[24px] right-[24px] top-[24px] pointer-events-none [&>div>*]:pointer-events-auto">
                    <MainNavigation fixedTitle="Lab" />
        </div>
        {/* Figma "Pill Escape" Default (6458:2997) / Hover (6458:3004). The
            hover fill + outline are Figma's base-mode button/primary/default
            (#E1E1E1B3), not the card's surface-1 override (#D5D4D3D9), so
            they use surface-layer1, which holds that same value. */}
        <button
          onClick={onClose}
          aria-label="Close"
          // Centered on the 52px nav pill (24 + (52 - 36) / 2); right inset matches.
          style={{ top: 32, right: 32, transition: "background-color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing), border-color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)" }}
          className="group absolute flex gap-[12px] h-[36px] items-center px-[12px] py-[8px] rounded-[24px] border border-solid border-[color:var(--color-button-primary-default)] bg-transparent hover:bg-[color:var(--color-surface-layer1)] hover:border-[color:var(--color-surface-layer1)]"
        >
          <Icon name="navigation.x" />
          <span
            className="flex items-center justify-center h-[18px] w-[32px] rounded-[4px] font-['Inter_Tight',sans-serif] text-[12px] text-[color:var(--color-text-primary)] bg-[color:var(--color-button-history-navigation-default-start)] group-hover:bg-[color:var(--color-button-history-navigation-default-end)]"
            style={{ transition: "background-color var(--motion-transition-interaction-duration) var(--motion-transition-interaction-easing)" }}
          >
            esc
          </span>
        </button>
      </motion.div>

      <div className="flex flex-col pt-[200px] pb-[120px]">
        <div className={SCROLL_GRID}>
          <div className={`col-start-2 ${wide ? "col-span-6 max-w-[528px]" : "col-span-4"} flex flex-col gap-[var(--gap-section)] items-start`}>
            <div className="flex flex-col gap-[var(--gap-text)] w-full">
              <div className={`${scrollText} flex gap-[10px] items-center whitespace-nowrap`}>
                <span className="text-[color:var(--color-text-tertiary)]">{year}</span>
                <span className="text-[color:var(--color-text-tertiary)]">/</span>
                <span style={{ color: `var(--color-category-${kind.toLowerCase()})` }}>{kind}</span>
              </div>
              <p className={`${scrollText} font-medium text-[color:var(--color-text-primary)]`}>{title}</p>
              <p className={`${scrollText} text-[color:var(--color-text-between)]`}>{description}</p>
            </div>
            {(tools || credit) && (
              <div className="flex gap-[24px] items-start">
                {tools && <Detail label={toolsLabel}>{tools}</Detail>}
                {credit && (
                  <Detail label="Note">
                    {credit.prefix}{" "}
                    <a href={credit.href} target="_blank" rel="noopener noreferrer" className="no-underline font-medium text-[color:var(--color-text-between)]">
                      {credit.name}
                    </a>
                  </Detail>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={`${SCROLL_GRID} ${BLOCK_GAP}`}>
          <div className={mediaCols}>
            <Media media={hero} />
          </div>
        </div>

        {blocks.map((block, i) =>
          block.type === "captioned" ? (
            // Figma "Design Videos" (6463:1235).
            <div key={i} className={`${SCROLL_GRID} ${BLOCK_GAP}`}>
              <div className={`${mediaCols} flex flex-col gap-[var(--gap-images)]`}>
                {block.items.map(({ media, title, body }, j) => (
                  <div key={j} className="flex gap-[var(--gap-images)] items-end">
                    <div className="flex-1 min-w-0">
                      <Media media={media} />
                    </div>
                    <div className="flex flex-col gap-[var(--gap-text)] w-[308px] shrink-0">
                      <p className={`${scrollText} text-[color:var(--color-text-primary)]`}>{title}</p>
                      <p className={`${scrollText} text-[color:var(--color-text-secondary)]`}>{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : block.type === "section" ? (
            <div key={i} className={`${SCROLL_GRID} ${BLOCK_GAP}`}>
              <p className={`${scrollText} col-start-4 col-span-2 text-[color:var(--color-text-primary)]`}>{block.title}</p>
              {block.body && <p className={`${scrollText} col-start-6 col-span-4 text-[color:var(--color-text-secondary)]`}>{block.body}</p>}
            </div>
          ) : (
            <div key={i} className={`${SCROLL_GRID} ${BLOCK_GAP}`}>
              {block.fit ? (
                <div className={`${mediaCols} flex gap-x-[16px] items-start`}>
                  {block.items.map((media, j) => (
                    <div key={j} className="min-w-0" style={{ flex: `${ratio(media.aspect) * (media.scale ?? 1)} 1 0` }}>
                      <Media media={media} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`${mediaCols} grid gap-x-[16px] items-start`} style={{ gridTemplateColumns: `repeat(${block.items.length}, minmax(0, 1fr))` }}>
                  {block.items.map((media, j) => <Media key={j} media={media} />)}
                </div>
              )}
            </div>
          ),
        )}
      </div>
    </motion.div>
  );
}
