import { useEffect, useRef, useState } from "react";
import VolumeButton, { type VolumePosition } from "../interactions/VolumeButton";

// Plays only while on (or near) screen; shared by the Lab cards and popups.
export default function LazyVideo({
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
