// Shared with Home.tsx so the pinned "Abby Hart" name plate and LinkedIn
// button track the nav's resting/scrolled top offset exactly.
export const NAV_TOP_REST = 32;
export const NAV_TOP_SCROLLED = 16;
// Corner marks' inset from the viewport edges (CornerMarks.tsx).
export const CORNER_INSET = 24;
// "Abby Hart" corner text's rendered height: --typography-body-default-font-size
// (0.875rem at the 16px root) at line-height 1. Keep in sync with tokens.css.
export const CORNER_TEXT_HEIGHT = 14;
// Space between the bottom of the "Abby Hart" corner text and the nav pill.
const NAV_BELOW_NAME_GAP = 24;
// Every page: the nav pill's top edge, NAV_BELOW_NAME_GAP below the
// "Abby Hart" corner text (24 + 14 + 24 = 62px from the viewport top).
export const NAV_TOP_HOME = CORNER_INSET + CORNER_TEXT_HEIGHT + NAV_BELOW_NAME_GAP;

// Main nav pill height (desktop): on the home page, and on every other page.
// The Elsewhere search bar uses NAV_HEIGHT_OTHER so the two always match.
export const NAV_HEIGHT_HOME = 44;
export const NAV_HEIGHT_OTHER = 52;

// Home's open space between the nav pill and the masthead (and below it).
export const MASTHEAD_SPACE = 160;
// Desktop: where Home's masthead text starts — nav top + pill + open space
// (62 + 44 + 160 = 266px). Case study title sections start here too, so the
// two pages' content tops line up.
export const MASTHEAD_TOP = NAV_TOP_HOME + NAV_HEIGHT_HOME + MASTHEAD_SPACE;
