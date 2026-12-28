import { useState, type CSSProperties, type MouseEvent } from "react";
import icons from "../../../assets/icons/icons.json";
import { Link } from "react-router";
import CursorTag from "../interactions/CursorTag";
import { useIsMobile } from "../../hooks/useIsMobile";

// Site footer (Figma 6192:3974), on every page: "The End!" sign-off on the
// left (Figma 6192:3971: Friends / Elsewhere page links over a sign-off
// line), the portfolio stamp in the middle, contact links on the right, all
// bottom-aligned with 16px padding. Wraps onto separate rows on narrow
// screens.
export const FOOTER_PADDING = 16;
const FOOTER_BLOCK_GAP = 24; // between blocks once they wrap
const GAP_TEXT = 16; // Figma gap/text
const GAP_EXTRA_SMALL = 8; // Figma gap/extra-small
// Sparkle sits in the slot the ribbon used (Figma Icon Frame, 22.891 × 22.562).
const ICON_WIDTH = 22.891;
const ICON_HEIGHT = 22.562;

const PAGE_LINKS = [
  { label: "Friends", to: "/friends" },
  { label: "Elsewhere", to: "/elsewhere" },
];

const EMAIL = "abbyxhart@gmail.com";
const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/abbyxhart" },
  { label: "Instagram", href: "https://instagram.com/abbyxhart.art" },
];

// Body/Default: 14px / 1.6.
const bodyStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-body-default-font-size)",
  lineHeight: 1.6,
};

// Label/Small: 11px / 20px line, 0.9% tracking.
const labelSmallStyle: CSSProperties = {
  margin: 0,
  fontSize: "var(--typography-label-nav-font-size)",
  lineHeight: "20px",
  letterSpacing: "0.009em",
};

// Mobile (Figma Footer, 6477:4416): one column — the sparkle, then, gap/text-
// blocks to its right, the page links, the contact links and the stamp
// stacked MOBILE_BLOCK_GAP apart, each caption in text/secondary.
const MOBILE_BLOCK_GAP = 24;

export default function SiteFooter() {
  const isMobile = useIsMobile();
  // Same as the Home masthead: clicking Email copies the address instead of
  // opening the mail client; the tag reads "copied :D" until the cursor leaves.
  const [emailCopied, setEmailCopied] = useState(false);
  const copyEmail = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setEmailCopied(true);
    navigator.clipboard.writeText(EMAIL);
  };

  const sparkle = (
    <svg
      width={ICON_WIDTH}
      height={ICON_HEIGHT}
      viewBox={icons.system.sparkle.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      style={{ display: "block", flexShrink: 0 }}
    >
      <path d={icons.system.sparkle.paths[0].d} fill="var(--color-text-tertiary)" />
    </svg>
  );
  const pageLinks = (
    <div className="footer-page-links" style={{ display: "flex", alignItems: "center", gap: GAP_TEXT, whiteSpace: "nowrap" }}>
      {PAGE_LINKS.map(({ label, to }) => (
        <Link key={to} to={to} style={{ ...bodyStyle, textDecoration: "none" }}>
          {label}
        </Link>
      ))}
    </div>
  );
  const contactLinks = (
    <div style={{ display: "flex", alignItems: "center", gap: GAP_TEXT, whiteSpace: "nowrap" }}>
      <CursorTag
        label={emailCopied ? "copied :D" : "copy email"}
        onMouseLeave={() => setEmailCopied(false)}
      >
        <a
          href={`mailto:${EMAIL}`}
          className="link-highlight"
          // Once copied, the link's fill matches the "copied :D" tag.
          style={{ ...bodyStyle, ...(emailCopied ? { background: "var(--color-link-pressed-background)" } : undefined) }}
          onClick={copyEmail}
        >
          Email
        </a>
      </CursorTag>
      {SOCIAL_LINKS.map(({ label, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="link-highlight" style={bodyStyle}>
          {label}
        </a>
      ))}
    </div>
  );
  const stamp = (
    <div style={{ display: "flex", alignItems: "center", gap: GAP_EXTRA_SMALL, whiteSpace: "nowrap", color: "var(--color-text-tertiary)" }}>
      <p style={labelSmallStyle}>figma + claude → git → vercel</p>
      <p style={labelSmallStyle}>changelog: 11.2026</p>
    </div>
  );

  if (isMobile) {
    const captionStyle: CSSProperties = { ...labelSmallStyle, color: "var(--color-text-secondary)" };
    return (
      <footer
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: GAP_TEXT,
          padding: FOOTER_PADDING,
          fontFamily: "var(--text-font\\/default)",
        }}
      >
        {sparkle}
        <div style={{ display: "flex", flexDirection: "column", gap: MOBILE_BLOCK_GAP }}>
          <div style={{ display: "flex", flexDirection: "column", gap: GAP_EXTRA_SMALL }}>
            {pageLinks}
            <p style={captionStyle}>Some extra pages! Thanks for stopping by ;D</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: GAP_EXTRA_SMALL }}>
            {contactLinks}
            <p style={captionStyle}>Don’t be a stranger!</p>
          </div>
          {stamp}
        </div>
      </footer>
    );
  }

  return (
    <footer
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: FOOTER_BLOCK_GAP,
        padding: FOOTER_PADDING,
        fontFamily: "var(--text-font\\/default)",
      }}
    >
      {/* Left and right blocks share the leftover width equally (flex 1 1 0),
          so the middle stamp sits at the true center of the footer. */}
      <div style={{ flex: "1 1 0", minWidth: "max-content", display: "flex", alignItems: "flex-start", gap: GAP_TEXT }}>
        {sparkle}
        <div style={{ display: "flex", flexDirection: "column", gap: GAP_EXTRA_SMALL }}>
          {pageLinks}
          <p style={{ ...labelSmallStyle, color: "var(--color-text-between)" }}>Fun pages to explore! Thanks for stopping by</p>
        </div>
      </div>

      {stamp}

      <div style={{ flex: "1 1 0", minWidth: "max-content", display: "flex", justifyContent: "flex-end" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: GAP_EXTRA_SMALL }}>
          {contactLinks}
          <p style={{ ...labelSmallStyle, color: "var(--color-text-between)" }}>Don’t be a stranger!</p>
        </div>
      </div>
    </footer>
  );
}
