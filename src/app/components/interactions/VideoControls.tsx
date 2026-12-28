import { useState } from "react";
import type { RefObject } from "react";
import Icon from "../../lib/Icon";

// Figma "Button-Replay" (6439:1136): a surface/1 round button, 8px padding
// around a 14px refresh-ccw-01 icon.
function PillButton({ onClick, ariaLabel, children }: { onClick: (e: React.MouseEvent) => void; ariaLabel: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      style={{
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        background: "var(--color-surface-layer1)",
        borderRadius: 24,
        padding: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

// Hover reveals a single restart button (no play/pause): it jumps the
// video back to the start and plays it.
export default function VideoControls({ videoRef }: { videoRef: RefObject<HTMLVideoElement | null> }) {
  const [hovered, setHovered] = useState(false);

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const restart = (e: React.MouseEvent) => {
    stop(e);
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play();
  };

  return (
    // Covers the whole video purely to detect hover — the button
    // below is what's actually visible, this layer has no visuals of its own.
    <div
      className="absolute inset-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="absolute flex items-center"
        style={{
          bottom: 12,
          right: 12,
          zIndex: 2,
          opacity: hovered ? 1 : 0,
          pointerEvents: hovered ? "auto" : "none",
          transition: "opacity 0.15s ease",
        }}
        onClick={stop}
      >
        <PillButton onClick={restart} ariaLabel="Restart video from the beginning">
          {/* Flipped vertically, as in Figma. */}
          <Icon name="media.refresh" style={{ transform: "scaleY(-1)" }} />
        </PillButton>
      </div>
    </div>
  );
}
