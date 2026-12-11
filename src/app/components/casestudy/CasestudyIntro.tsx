import type { ReactNode } from "react";

// Case study title section (Figma 6267:4153): name, intro paragraphs, then a
// short "Label / value" list (Team / Device / Year, etc.). One column, all
// Body/Default type.

type MetaRow = { label: string; value: ReactNode };

type Props = {
  // Optional project mark shown above the title.
  icon?: ReactNode;
  title: string;
  // Optional second Body/Default I line under the title.
  subtitle?: ReactNode;
  // Each entry is one paragraph of the intro.
  paragraphs: ReactNode[];
  meta: MetaRow[];
  // Gap between the intro text and the meta list (default gap/medium, 32px).
  metaGap?: number;
};

// Body/Default: Inter Display 14px, 150% line height (tokens in theme.css).
const BODY: React.CSSProperties = {
  fontFamily: "var(--text-font-body)",
  fontSize: "var(--text-size-body)",
  fontWeight: "var(--typography-weight-regular)",
  lineHeight: "var(--line-height-body)",
  letterSpacing: 0,
  margin: 0,
};

export default function CasestudyIntro({ icon, title, subtitle, paragraphs, meta, metaGap = 32 }: Props) {
  return (
    <div
      className="flex flex-col items-start w-full"
      // gap/medium (32px) — no matching token in this project yet.
      style={{ ...BODY, gap: metaGap }}
    >
      <div className="flex flex-col items-start w-full max-w-[65ch]" style={{ gap: "var(--gap-text-blocks)" }}>
        {icon}
        {/* Title and intro copy sit gap/text (8px) apart; the icon above
            keeps gap/text-blocks. */}
        <div className="flex flex-col items-start w-full" style={{ gap: "var(--gap-text)" }}>
          {/* Body/Default I: medium weight, 175% line height. */}
          <p style={{ ...BODY, fontWeight: "var(--typography-weight-medium)", lineHeight: "var(--line-height-body-intense)", color: "var(--color-text-primary)" }}>
            {title}
          </p>
          {subtitle && (
            <p style={{ ...BODY, fontWeight: "var(--typography-weight-medium)", lineHeight: "var(--line-height-body-intense)", color: "var(--color-text-primary)" }}>
              {subtitle}
            </p>
          )}
          {/* Intro copy: 145% line height, 95% opacity per Figma. */}
          <div style={{ color: "var(--color-text-between)", opacity: 0.95 }}>
            {paragraphs.map((p, i) => (
              <p key={i} style={{ ...BODY, lineHeight: "var(--line-height-tight)", marginBottom: i < paragraphs.length - 1 ? 16 : 0 }}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start w-full" style={{ gap: "var(--gap-text)" }}>
        {meta.map(({ label, value }) => (
          <div key={label} className="flex items-baseline w-full" style={{ gap: 4 }}>
            <p className="shrink-0 whitespace-nowrap" style={{ ...BODY, color: "var(--color-text-secondary)" }}>
              {label}
            </p>
            <p className="shrink-0" style={{ ...BODY, color: "var(--color-text-light)" }}>
              /
            </p>
            <p className="min-w-0" style={{ ...BODY, color: "var(--color-text-between)" }}>
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
