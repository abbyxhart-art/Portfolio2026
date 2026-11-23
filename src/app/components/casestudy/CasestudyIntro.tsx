import type { ReactNode } from "react";

// Case study title section (Figma 6267:4153): name, intro paragraphs, then a
// short "Label / value" list (Team / Device / Year, etc.). One column, all
// Body/Default type.

type MetaRow = { label: string; value: ReactNode };

type Props = {
  title: string;
  // Each entry is one paragraph of the intro.
  paragraphs: ReactNode[];
  meta: MetaRow[];
};

// Body/Default: Text Font/Default, Text Size/Default, Regular, 1.45 line height.
const BODY: React.CSSProperties = {
  fontFamily: "var(--text-font\\/default)",
  fontSize: "var(--text-size\\/default)",
  fontWeight: "var(--typography-weight-regular)",
  lineHeight: 1.45,
  letterSpacing: 0,
  margin: 0,
};

export default function CasestudyIntro({ title, paragraphs, meta }: Props) {
  return (
    <div
      className="flex flex-col items-start w-full"
      // gap/medium (32px) — no matching token in this project yet.
      style={{ ...BODY, gap: 32 }}
    >
      <div className="flex flex-col items-start w-full max-w-[65ch]" style={{ gap: 16 }}>
        {/* Body/Default I: medium weight, 1.75 line height. */}
        <p style={{ ...BODY, fontWeight: "var(--typography-weight-medium)", lineHeight: 1.75, color: "var(--color-text-primary)" }}>
          {title}
        </p>
        <div style={{ color: "var(--color-text-between)" }}>
          {paragraphs.map((p, i) => (
            <p key={i} style={{ ...BODY, marginBottom: i < paragraphs.length - 1 ? 16 : 0 }}>
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-start w-full" style={{ gap: 8 }}>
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
