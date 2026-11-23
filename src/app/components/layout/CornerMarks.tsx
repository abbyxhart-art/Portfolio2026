import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "@/lib/motion";
import icons from "../../../assets/icons/icons.json";
import { CORNER_INSET } from "../../navPosition";

// Corner marks, desktop only, CORNER_INSET from the edges and fixed to the
// viewport so they stay put on scroll. NameMark is "Abby Hart" top-left;
// RoleMark (Figma 6139:3617) is "Product Designer" with a sparkle on its
// right, 8px apart. CORNER_INSET lives in navPosition so the nav can sit
// relative to NameMark.
const CORNER_ICON_SIZE = 18;
const SPARKLE_HOVER_ROTATION = 180;
const SPARKLE_HOVER_DURATION = 0.8;

const cornerLabelStyle: CSSProperties = {
  margin: 0,
  fontFamily: "var(--text-font\\/default)",
  fontSize: "var(--typography-body-default-font-size)",
  lineHeight: 1,
  color: "var(--color-text-tertiary)",
  whiteSpace: "nowrap",
};

export function RoleMark() {
  return (
    <div
      className="hidden md:flex"
      style={{ position: "fixed", top: CORNER_INSET, right: CORNER_INSET, zIndex: 40, alignItems: "flex-start", gap: 8 }}
    >
      <p style={cornerLabelStyle}>Product Designer</p>
      <motion.div
        // Hover spins it half a turn (ease in-out), and back on leave.
        whileHover={{ rotate: SPARKLE_HOVER_ROTATION }}
        transition={{ rotate: { duration: SPARKLE_HOVER_DURATION, ease: "easeInOut" } }}
        style={{ width: CORNER_ICON_SIZE, height: CORNER_ICON_SIZE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
      >
        <svg
          width={CORNER_ICON_SIZE}
          height={CORNER_ICON_SIZE}
          viewBox={icons.system.sparkle.viewBox}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
          style={{ display: "block" }}
        >
          <path d={icons.system.sparkle.paths[0].d} fill="var(--color-text-tertiary)" />
        </svg>
      </motion.div>
    </div>
  );
}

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

export function LocationTimeMark() {
  const time = useNycTime();
  return (
    <div
      className="hidden md:flex"
      style={{ position: "fixed", top: CORNER_INSET, right: CORNER_INSET, zIndex: 40, alignItems: "center", gap: LOCATION_TIME_GAP }}
    >
      <p style={cornerLabelStyle}>New York City</p>
      <p style={cornerLabelStyle}>{time}</p>
    </div>
  );
}
