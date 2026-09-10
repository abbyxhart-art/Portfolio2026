// Read by MainNavigation for the Lab nav item's count badge. Kept in its
// own file (rather than importing it from Booth.tsx) so MainNavigation —
// which is mounted on every page — doesn't drag Booth's whole module graph
// (its LAB_CARDS array and every asset it imports) into the main bundle,
// defeating /lab's route-level code splitting.
//
// Must be kept in sync with LAB_CARDS.length in pages/Booth.tsx.
export const LAB_CARD_COUNT = 10;
