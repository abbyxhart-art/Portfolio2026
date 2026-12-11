import icons from "../../assets/icons/icons.json";

// Rendered as a <span role="button"> rather than a real <button> because
// LazyVideo is used inside LabCard, itself a <button> — nesting real buttons
// is invalid HTML. stopPropagation keeps a click here from also opening the
// modal or starting a drag (ProjectPopup's scroller).
export type VolumePosition = "top" | "bottom" | "corner";

// "corner" is LabCard's inset: 16px from the bottom-right edges.
const VOLUME_POSITION_CLASS: Record<VolumePosition, string> = {
  top: "top-[12px] right-[12px]",
  bottom: "bottom-[12px] right-[12px]",
  corner: "bottom-[16px] right-[16px]",
};

export default function VolumeButton({ muted, onToggle, position = "bottom", revealOnHover }: { muted: boolean; onToggle: () => void; position?: VolumePosition; revealOnHover?: boolean }) {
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
