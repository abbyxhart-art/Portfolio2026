import type { CSSProperties } from "react";
import icons from "../../assets/icons/icons.json";

// Renders an icon from icons.json by "category.name" (e.g. "navigation.x").
// Paths drawn in currentColor take `color`, else the entry's own Figma
// default; paths with literal colors keep them. Entries that can't be plain
// paths (gradients) carry raw `markup` instead.

type IconPath = {
  d: string;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeLinejoin?: "round" | "miter" | "bevel";
};
type IconEntry = { viewBox: string; color?: string; paths?: IconPath[]; markup?: string };

const registry = icons as unknown as Record<string, Record<string, IconEntry>>;

export function getIcon(name: string): IconEntry {
  const [category, key] = name.split(".");
  const entry = registry[category]?.[key];
  if (!entry) throw new Error(`Unknown icon "${name}"`);
  return entry;
}

const viewBoxSize = (viewBox: string) => {
  const [, , w, h] = viewBox.split(" ").map(Number);
  return { w, h };
};

export default function Icon({
  name,
  width,
  height,
  color,
  className,
  style,
}: {
  name: string;
  // Default to the viewBox's own size; give one to scale proportionally.
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const entry = getIcon(name);
  const { w, h } = viewBoxSize(entry.viewBox);
  const outW = width ?? (height !== undefined ? (height * w) / h : w);
  const outH = height ?? (width !== undefined ? (width * h) / w : h);
  const svgStyle: CSSProperties = { display: "block", flexShrink: 0, color: color ?? entry.color, ...style };

  if (entry.markup) {
    return (
      <svg
        width={outW}
        height={outH}
        viewBox={entry.viewBox}
        fill="none"
        aria-hidden
        className={className}
        style={svgStyle}
        dangerouslySetInnerHTML={{ __html: entry.markup }}
      />
    );
  }
  return (
    <svg width={outW} height={outH} viewBox={entry.viewBox} fill="none" aria-hidden className={className} style={svgStyle}>
      {entry.paths?.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill ?? "none"}
          fillOpacity={p.fillOpacity}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap={p.strokeLinecap}
          strokeLinejoin={p.strokeLinejoin}
        />
      ))}
    </svg>
  );
}

// The icon as a standalone SVG data URI — for CSS uses like mask-image.
export function iconDataUri(name: string, color?: string): string {
  const entry = getIcon(name);
  const fill = color ?? entry.color ?? "#000";
  const body = entry.markup
    ?? (entry.paths ?? [])
      .map((p) =>
        `<path d="${p.d}" fill="${p.fill ?? "none"}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="${p.strokeLinecap ?? "butt"}" stroke-linejoin="${p.strokeLinejoin ?? "miter"}"` : ""}${p.fillOpacity !== undefined ? ` fill-opacity="${p.fillOpacity}"` : ""}/>`
      )
      .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${entry.viewBox}" fill="none" color="${fill}" style="color:${fill}">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg.split("currentColor").join(fill))}")`;
}
