// Shared layout numbers for the mobile bottom chrome — MobileMainNav's
// permanent pill row and the fixed widgets that rest above it
// (SectionNavigation, MobileCasestudyNav, About's ResumeCard) are separate
// fixed-position components, so they're all built from these same numbers.

// MobileMainNav's pill row sits this far above the viewport bottom.
export const MAIN_NAV_ROW_BOTTOM = 8;

import { NAV_HEIGHT_OTHER } from "../../lib/navPosition";

// MobileMainNav's row height off the home page (desktop MainNavigation's
// "[Home pill] / title" state, 52px) — the pages with fixed widgets resting
// above it (case studies, About). Widgets sit MAIN_NAV_PILL_GAP above it.
export const MAIN_NAV_PILL_HEIGHT = NAV_HEIGHT_OTHER;
export const MAIN_NAV_PILL_GAP = 8;

// Side margin on mobile — matches the home page's card padding. The nav
// pill, the Casestudies pill, SectionNavigation (and About's ResumeCard) sit
// exactly this far from each screen edge.
export const MOBILE_PAGE_MARGIN = 16;

// Shared "rests above the permanent nav" offset for fixed mobile widgets
// (Home's MobileCasestudyNav, About's mobile ResumeCard, SectionNavigation's
// open-sheet back-to-top button) — derived, not hardcoded, so it stays
// correct if the nav pill's own height/offset ever changes.
export const STICKY_WIDGET_BOTTOM = MAIN_NAV_ROW_BOTTOM + MAIN_NAV_PILL_HEIGHT + MAIN_NAV_PILL_GAP;
