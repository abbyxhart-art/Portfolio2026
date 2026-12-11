import type { ReactNode } from "react";

// Section divider (Figma 6285:4871): two 1px rules in surface/1 with a 16px
// icon between them, 28px apart.
const LINE: React.CSSProperties = {
  flex: "1 0 0",
  minWidth: 1,
  height: 1,
  background: "var(--color-surface-layer1)",
};

export default function SectionDivider({ icon }: { icon: ReactNode }) {
  return (
    <div aria-hidden className="flex items-center w-full" style={{ gap: 28 }}>
      <div style={LINE} />
      <div className="flex items-center justify-center shrink-0" style={{ width: 16, height: 16 }}>
        {icon}
      </div>
      <div style={LINE} />
    </div>
  );
}
