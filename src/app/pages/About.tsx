import type { CSSProperties, ReactNode } from "react";
import { useIsMobile } from "../components/ui/use-mobile";
import { NAV_TOP_HOME } from "../navPosition";
import abbyMarkOrange from "../../assets/icons/abby-mark-orange.svg";
import visitingPhoto from "../../assets/project/about/visiting.JPG";

// Figma (About, 6180:2568). One column on the site's theoretical 12-column
// grid — 24px gutters, 24px side margins — starting on column 5 and spanning
// the middle 4 columns. COL is one column's width, read off the page's
// content box (100cqw inside the container-type wrapper in About()).
const COLUMNS = 12;
const GUTTER = 24;
const SIDE_MARGIN = 24;
const COL = `((100cqw - ${GUTTER * (COLUMNS - 1)}px) / ${COLUMNS})`;
// Width of `n` columns plus the gutters between them.
const span = (n: number) => `calc(${COL} * ${n} + ${GUTTER * (n - 1)}px)`;
// Distance from the content's left edge to the start of column `n + 1`.
const offset = (n: number) => `calc(${COL} * ${n} + ${GUTTER * n}px)`;

// Content (the image first) starts level with the top of the main nav.
const ABOUT_TOP = NAV_TOP_HOME;
const ABOUT_BOTTOM = 150;
const MOBILE_TOP = 120;
const SECTION_GAP = 72; // between image / intro / experience / influences
const BLOCK_GAP = 16; // heading → body inside a section

const IMAGE_HEIGHT = 240;
const IMAGE_RADIUS = "var(--radius-component-image)";

// Body/Default: 15px / 1.6.
const bodyStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-body-default-font-size)",
  lineHeight: 1.6,
};
const primary: CSSProperties = { ...bodyStyle, color: "var(--color-text-primary)" };
const secondary: CSSProperties = { ...bodyStyle, color: "var(--color-text-secondary)" };

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: BLOCK_GAP }}>
      <p style={secondary}>{heading}</p>
      {children}
    </section>
  );
}

// Intro (6184:2716): the orange Abby mark — tilted -14.19° in a 28.79 × 27.73
// box, 16px from the line — then the bio.
function Intro() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: BLOCK_GAP }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
        <div style={{ width: 28.79, height: 27.725, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <img src={abbyMarkOrange} alt="" width={24} height={22.4177} style={{ display: "block", transform: "rotate(-14.19deg)" }} />
        </div>
        <p style={primary}>I’m a product designer :D</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.6em" }}>
        <p style={primary}>
          Most of my experience so far has been figuring out what it takes to make an idea work in practice. Whether it’s asking what new feature people need, or building interactive exhibits, I enjoy finding the right tools.
        </p>
        <p style={primary}>
          I’m drawn to systems, structures, and how things connect. What started as meticulously sorting my Crayola markers has grown into a love for untangling complexity and finding simplicity with thoughtful craft.
        </p>
        <p style={primary}>
          I think a lot. To me, design carries the weight of people, aesthetics, and functionality.
          <br />
          That’s what makes it exciting!
        </p>
      </div>
    </section>
  );
}

const EXPERIENCE: { years: string; company: string; role: string }[] = [
  { years: "2025-2026", company: "Figma", role: "Campus Leader" },
  { years: "2025", company: "Magic Spells Studio", role: "Producer" },
  { years: "2023-2026", company: "RIT College of Science", role: "Design Intern" },
  { years: "2024", company: "Capitol Aluminum", role: "Design CoOp" },
  { years: "2023", company: "RIT Student Government", role: "Design Intern" },
  { years: "2023", company: "KaleidoscopeME", role: "Design Intern" },
];

// Experience List (6180:2677): a 98px years column, 32px gap, then
// "company / role"; rows 12px apart.
function Experience() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "98px auto", columnGap: 32, rowGap: 12 }}>
      {EXPERIENCE.map(({ years, company, role }) => (
        <div key={company} style={{ display: "contents" }}>
          <p style={primary}>{years}</p>
          <p style={{ ...bodyStyle, display: "flex", gap: 4, whiteSpace: "nowrap" }}>
            <span style={{ color: "var(--color-text-primary)" }}>{company}</span>
            <span style={{ color: "var(--color-text-tertiary)" }}>/</span>
            <span style={{ color: "var(--color-text-between)" }}>{role}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

const INFLUENCES = [
  "My dad loves Star Wars and tech. He gamified learning with Code.Org Star Wars.",
  "Lana and I wanted to start a girl’s hackathon in our small town. Our school lacked budget, but I opened figma for the first time to build a website.",
  "Mr. Higgins helped me with AP CompSci, patiently explaining public void vs public static void during lunch, leading to games like poker and battleship.",
  "Prof. Hye Jin taught me to see design as architecture and a functional system.",
];

export default function About() {
  const isMobile = useIsMobile();

  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: "var(--color-surface-primary)" }}>
      <div
        style={{
          containerType: "inline-size",
          padding: isMobile
            ? `${MOBILE_TOP}px ${SIDE_MARGIN}px ${MOBILE_TOP}px`
            : `${ABOUT_TOP}px ${SIDE_MARGIN}px ${ABOUT_BOTTOM}px`,
          fontFamily: "var(--text-font\\/default)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: SECTION_GAP,
            marginLeft: isMobile ? 0 : offset(4),
            width: isMobile ? "100%" : span(4),
          }}
        >
          {/* Image (6184:2844). */}
          <img src={visitingPhoto} alt="" style={{ display: "block", width: "100%", height: IMAGE_HEIGHT, borderRadius: IMAGE_RADIUS, objectFit: "cover" }} />

          <Intro />

          <Section heading="Experience. Seeking new ones">
            <Experience />
          </Section>

          <Section heading="Influencers. Who got me started">
            {INFLUENCES.map((text) => (
              <p key={text} style={primary}>{text}</p>
            ))}
          </Section>
        </div>
      </div>
    </div>
  );
}
