import { useState, type CSSProperties } from "react";
import { useIsMobile } from "../components/ui/use-mobile";
import { NAV_TOP_HOME } from "../navPosition";
import icons from "../../assets/icons/icons.json";
import dividerLine from "../../assets/icons/divider-line.svg";
import friendsData from "../friends.json";

// Friends (Figma 6192:4517): the star and a one-line intro, then a list of
// people — name, what they do, and their site — each row followed by a
// hairline divider. Laid out on Home's desktop grid (12 columns, 16px
// gutters, 24px sides) in the same columns 3–10, starting at the same
// height as Home's masthead.
const GRID_COLUMNS = 12;
const GRID_GUTTER = 16;
const GRID_SIDE_PAD = 24;
const CONTENT_COLUMNS = "3 / span 8";
const NAV_PILL_HEIGHT = 44;
const MASTHEAD_SPACE = 160; // matches Home's nav-to-masthead space
const DESKTOP_CONTENT_TOP = NAV_TOP_HOME + NAV_PILL_HEIGHT + MASTHEAD_SPACE;
const MOBILE_CONTENT_TOP = 48;
const CONTENT_BOTTOM = 100;

// Same sparkle star as the footer, at the footer's size and color.
const STAR_WIDTH = 22.891;
const STAR_HEIGHT = 22.562;
const INTRO_GAP = 16; // Figma gap/text: star to intro line
const INTRO_TO_LIST_GAP = 96;
// Row frame (Figma 6192:4435): 16px top/bottom, 24px sides, dividers butted
// against it with no gap — so the row fills the whole band between two
// dividers and hovering anywhere in it highlights the line.
const ROW_PADDING_Y = 16;
const ROW_PADDING_X = 24;
const NAME_WIDTH = 160; // fits "Anahita Chemparathy" on one line
const NAME_TO_DESCRIPTION_GAP = 24;
const DETAIL_WIDTH = 200;

// The list lives in src/app/friends.json — edit that file to add people.
// Each entry: { "name", "description", "link", "link description" }.
//   link              the actual web address ("https://…").
//   link description  the text shown for that link. If it's missing, the
//                     address is shown without https:// / www. / trailing /.
// Leave `link` out for someone without a site.
type FriendEntry = { name: string; description: string; link?: string; "link description"?: string };
type Friend = { name: string; description: string; link?: string; linkText?: string };
const FRIENDS: Friend[] = (friendsData as FriendEntry[]).map(f => ({
  name: f.name,
  description: f.description,
  link: f.link,
  linkText: f["link description"],
}));

const displayLink = (url: string) => url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

// Body/Default I: 14px Medium / 1.75.
const rowTextStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-body-default-font-size)",
  fontWeight: 500,
  lineHeight: 1.75,
  color: "var(--color-text-secondary)",
};

// Hovering a row turns its whole line (name, description, link) the link
// highlight red.
const ROW_HOVER_COLOR = "var(--color-link-hover-background)";

function FriendRow({ name, description, link, linkText, isMobile }: Friend & { isMobile: boolean }) {
  const [hovered, setHovered] = useState(false);
  const hoverColor = hovered ? { color: ROW_HOVER_COLOR } : undefined;
  const hoverProps = { onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false) };
  const siteLink = link ? (
    <a href={link} target="_blank" rel="noopener noreferrer" style={{ ...rowTextStyle, textDecoration: "none", ...hoverColor }}>
      {linkText || displayLink(link)}
    </a>
  ) : null;
  if (isMobile) {
    // Phone width can't fit three fixed columns: name and site share the
    // top line, role beneath.
    return (
      <div style={{ display: "flex", flexDirection: "column", padding: `${ROW_PADDING_Y}px 0` }} {...hoverProps}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
          <p style={{ ...rowTextStyle, ...hoverColor }}>{name}</p>
          {siteLink}
        </div>
        <p style={{ ...rowTextStyle, color: "var(--color-text-secondary)", ...hoverColor }}>{description}</p>
      </div>
    );
  }
  return (
    // Name and description sit together on the left; the site column stays
    // pinned to the right edge.
    <div style={{ display: "flex", alignItems: "center", padding: `${ROW_PADDING_Y}px ${ROW_PADDING_X}px` }} {...hoverProps}>
      <p style={{ ...rowTextStyle, width: NAME_WIDTH, flexShrink: 0, marginRight: NAME_TO_DESCRIPTION_GAP, ...hoverColor }}>{name}</p>
      <p style={{ ...rowTextStyle, width: DETAIL_WIDTH, flexShrink: 0, ...hoverColor }}>{description}</p>
      <p style={{ margin: 0, marginLeft: "auto", width: DETAIL_WIDTH, flexShrink: 0 }}>{siteLink}</p>
    </div>
  );
}

export default function Friends() {
  const isMobile = useIsMobile();

  const content = (
    <div style={{ display: "flex", flexDirection: "column", gap: INTRO_TO_LIST_GAP, fontFamily: "'SF Pro Display', sans-serif" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: INTRO_GAP }}>
        <svg
          width={STAR_WIDTH}
          height={STAR_HEIGHT}
          viewBox={icons.system.sparkle.viewBox}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
          style={{ display: "block" }}
        >
          <path d={icons.system.sparkle.paths[0].d} fill="var(--color-text-tertiary)" />
        </svg>
        <p style={{ ...rowTextStyle, color: "var(--color-text-primary)" }}>The swaggiest and most inspiring people.</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {FRIENDS.map((friend, i) => (
          <div key={i} style={{ display: "contents" }}>
            {/* Dividers only between rows, as in Figma. */}
            {i > 0 && <img src={dividerLine} alt="" style={{ display: "block", width: "100%", height: 1 }} />}
            <FriendRow {...friend} isMobile={isMobile} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen">
      {isMobile ? (
        <div style={{ padding: `${MOBILE_CONTENT_TOP}px ${GRID_SIDE_PAD}px ${CONTENT_BOTTOM}px` }}>{content}</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${GRID_COLUMNS}, 1fr)`,
            columnGap: GRID_GUTTER,
            padding: `${DESKTOP_CONTENT_TOP}px ${GRID_SIDE_PAD}px ${CONTENT_BOTTOM}px`,
          }}
        >
          <div style={{ gridColumn: CONTENT_COLUMNS }}>{content}</div>
        </div>
      )}
    </div>
  );
}
