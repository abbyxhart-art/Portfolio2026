import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { CORNER_INSET } from "../../navPosition";

// Corner marks, desktop only, CORNER_INSET from the edges and fixed to the
// viewport so they stay put on scroll. NameMark is "Abby Hart" top-left.
// CORNER_INSET lives in navPosition so the nav can sit relative to NameMark.

const cornerLabelStyle: CSSProperties = {
  margin: 0,
  fontFamily: "var(--text-font\\/default)",
  fontSize: "var(--typography-body-default-font-size)",
  lineHeight: 1,
  color: "var(--color-text-tertiary)",
  whiteSpace: "nowrap",
};

export function NameMark() {
  return (
    <p className="hidden md:block" style={{ ...cornerLabelStyle, position: "fixed", top: CORNER_INSET, left: CORNER_INSET, zIndex: 40 }}>
      Abby Hart
    </p>
  );
}

// Home's top-right corner (Figma 6192:3864): "New York City" and the
// current New York time (hours and minutes), LOCATION_TIME_GAP apart. Re-renders on each
// minute boundary so the clock flips when the real one does.
const LOCATION_TIME_GAP = 6;
const nycTimeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
});

function useNycTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    const tick = () => setNow(new Date());
    const timeout = setTimeout(() => {
      tick();
      interval = setInterval(tick, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);
  return nycTimeFormat.format(now);
}

// Portaled to <body>: rendered inside the page's fade wrapper, its z 40
// was trapped in that wrapper's stacking context, below TopBlur (z 30 at
// the root), so the progressive blur smeared it.
export function LocationTimeMark() {
  const time = useNycTime();
  return createPortal(
    <div
      className="hidden md:flex"
      style={{ position: "fixed", top: CORNER_INSET, right: CORNER_INSET, zIndex: 40, alignItems: "center", gap: LOCATION_TIME_GAP }}
    >
      <p style={cornerLabelStyle}>New York City</p>
      <p style={cornerLabelStyle}>{time}</p>
    </div>,
    document.body
  );
}
