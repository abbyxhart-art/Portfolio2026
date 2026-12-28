// Progressive blur pinned to the top of the viewport: content scrolling up
// under the nav and corner marks gets blurrier the closer it is to the top
// edge. Built from stacked backdrop-filter layers, each blurring a bit more
// than the last and masked to a progressively shorter band at the top, so
// the strength ramps smoothly instead of ending in a hard line.
//
// Desktop only — hidden on mobile.
//
// Sits under the corner marks (z 40) and the nav (z 50), above page content.

// Total height of the blurred band, in px — covers the corner text and the
// nav pill (62px top + 52px pill) with room to fade out below them.
const TOP_BLUR_HEIGHT = 128;

// Blur strength per layer, weakest (reaching furthest down) to strongest
// (only at the very top).
const LAYERS = [0.5, 1, 2, 4, 8, 16];

export default function TopBlur() {
  const n = LAYERS.length;
  return (
    <div
      aria-hidden
      className="hidden md:block fixed top-0 left-0 right-0 pointer-events-none"
      style={{ height: TOP_BLUR_HEIGHT, zIndex: 30 }}
    >
      {LAYERS.map((blur, i) => {
        // Each layer is fully opaque from the top down to `solid`, then fades
        // to nothing by `end`; later (stronger) layers stop higher up.
        const end = ((n - i) / n) * 100;
        const solid = ((n - i - 1) / n) * 100;
        const mask = `linear-gradient(to bottom, black 0%, black ${solid}%, transparent ${end}%)`;
        return (
          <div
            key={blur}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}
