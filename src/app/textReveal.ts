// Shared per-character text reveal — Home's masthead text and the main
// nav's labels both reveal with these exact values, so they move as one
// motion language.
export const LETTER_DURATION = 0.3;
export const LETTER_STAGGER = 0.015;
export const LINE_STAGGER = 0.06;
export const LETTER_START_ROTATION = 10;
export const LETTER_EASE = "power4.out";

// Intro switches. Off means that piece doesn't animate in at all — it's
// simply there from the first paint. Interaction-driven reveals (the Past
// Yrs toggle) still animate either way.
// The masthead text's letter reveal.
export const INTRO_TEXT_ANIMATION = true;
// The main nav (fade + label reveal) and Home's LinkedIn shortcut button.
export const INTRO_NAV_ANIMATION = false;

// Module-level so every caller shares one fetch, and callers can kick it off
// before they actually need it (see Home's Masthead) so the dynamic import's
// own fetch-and-parse time overlaps the reveal's start delay instead of
// adding to it.
let gsapModulesPromise: Promise<[typeof import("gsap"), typeof import("gsap/SplitText")]> | null = null;
export function preloadGsapModules() {
  gsapModulesPromise ??= Promise.all([import("gsap"), import("gsap/SplitText")]);
  return gsapModulesPromise;
}
