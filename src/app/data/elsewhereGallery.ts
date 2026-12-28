// ─────────────────────────────────────────────────────────────────────────
// Elsewhere gallery — edit this file to populate the page.
//
// 1. Drop photos/videos into src/assets/project/elsewhere/ (jpg, png, webp, gif, mp4, webm).
// 2. Reference them below by FILENAME only, e.g. media: "cleveland.jpg".
//    No imports needed. Leave `media` out to show an empty placeholder box.
// 3. Sections render top to bottom in the order listed:
//    - "grid":     the regular layout. Items fill 4 per row and wrap.
//    - "featured": a larger title that stays put, with a row of photos that
//                  scrolls horizontally. Add as many items as you like.
//
// Optional per item:
//   aspect: "square"            (default is the portrait 408:458 crop)
//   widget: "spotify"           an interactive player in place of a photo
//   widget: "youtube", video: "LX_4HSqMX5g"
//                               a YouTube video (id from the youtu.be link)
//   tags: ["nyc", "new york"]   things the photo can't show on its own —
//                               places, people, events, inside jokes. Tags
//                               always match a search; add synonyms freely.
//
// After adding or changing photos, captions or tags, run `npm run embed`
// so search can "see" them (see scripts/embed-elsewhere.ts).
// ─────────────────────────────────────────────────────────────────────────

export type GalleryItem = {
  title: string;
  subtitle?: string;
  media?: string;
  aspect?: "portrait" | "square";
  tags?: string[];
  widget?: "spotify" | "youtube";
  /** YouTube video id, for widget: "youtube". */
  video?: string;
};

export const itemKey = (item: GalleryItem) => item.media ?? `${item.title}|${item.subtitle ?? ""}`;
// What the caption model embeds for an item.
export const itemSearchText = (item: GalleryItem) =>
  [item.title, item.subtitle, ...(item.tags ?? [])].filter(Boolean).join(". ");

export type GallerySection =
  | { layout: "grid"; items: GalleryItem[] }
  | { layout: "featured"; title: string; subtitle?: string; items: GalleryItem[] };

// Sections shown on the page; the rest only appear in search results.
export const VISIBLE_SECTIONS = 3;

// Rolled through search bar
export const SEARCH_SUGGESTIONS = ["new media design", "art museums", "concerts", "all images"];

// Searching any of these shows every photo in one grid
export const SHOW_ALL_QUERIES = ["all", "all images"];

// Grey completions in the search bar ("fo" -> "food"). These are tried
// first; after them, completions come from tags, TAG_ALIASES, titles and
// PEOPLE automatically. Add phrases here to control what's guessed.
export const SEARCH_COMPLETIONS = ["all images", "food", "rochester institute of technology", "art museums", "new media design", "friends"];

// Links for @mentions in subtitles.
export const PEOPLE: Record<string, string> = {
  Troy: "https://troyramiscal.com",
  TK: "https://www.linkedin.com/in/thienkim-dang/",
  Leah: "https://www.linkedin.com/in/leah-healy-b25964252/",
  TJ: "https://www.linkedin.com/in/tj-hampton-a46361239/",
  Mary: "https://www.linkedin.com/in/maryeclements/",
  Katie: "https://www.linkedin.com/in/katie-qian/",
  "Alicia on Community": "https://www.youtube.com/watch?v=U4bSieNNFU8",
  Miggi: "https://www.linkedin.com/in/miggi-from-figgi/",
  Huilin: "https://www.linkedin.com/in/emily-khouw/",
  Shannon: "https://www.linkedin.com/in/shannonlesch/",
  Lana: "https://www.linkedin.com/in/lana-oglesby/",
  Cathy: "https://www.linkedin.com/in/cathy-ngu/",
  "Red Barn": "https://www.rit.edu/recreationwellness/red-barn-climbing",
  gawx: "https://www.youtube.com/@GawxArt",
};

// Names that mean the same thing in search: tag "nyc" and "New York City" finds it.
export const TAG_ALIASES: string[][] = [
  ["nyc", "new york", "new york city", "manhattan", "ny"],
  ["sf", "san francisco", "bay area"],
  ["rit", "rochester institute of technology"],
  ["new media", "new media design", "nmd"],
];

export const ELSEWHERE_GALLERY: GallerySection[] = [
  {
    layout: "grid",
    items: [
      { title: "Cleveland Marathon", subtitle: "My highschool goal!", media: "marathon.JPEG", tags: ["cleveland", "ohio", "sports", "me"] },
      { title: "Shoes", subtitle: "A 5 star etsy", media: "shoes.JPG", tags: ["design", "highschool", "ohio"] },
      { title: "Heytea", subtitle: "with @TJ @Leah", media: "leahtj.jpg", tags: ["nyc", "new york", "new media design", "friends", "food"] },
      { title: "The best playlist I’ve ever made", subtitle: "Instrumentals for locking in!", widget: "spotify", tags: ["music", "playlist", "spotify", "songs"] }


    ],
  },
  {
    layout: "featured",
    title: "Config 2026",
    subtitle: "Awesome Moments",
    items: [
      { title: "Me + Troy on the BIG SCREEN", subtitle: "@Alicia on Community", media: "config-alicia.jpg", tags: ["sf", "figma", "san francisco", "new media design"] },
      { title: "Matcha Meetup", subtitle: "Yum :D", media: "config-matcha.jpg", tags: ["sf", "san francisco"] },
      { title: "Miggi", subtitle: "The best RIT alum <3", media: "config-miggi.jpg", tags: ["sf", "san francisco"] },
      { title: "FigPals", subtitle: "Blind boxes >>>", media: "config-figpals.jpg", tags: ["sf", "san francisco"] },
      { title: "RIT in SF", subtitle: "@Mary @Katie", media: "config-bridge.jpg", tags: ["sf", "new media design"] },
      { title: "Design Book Wall", subtitle: "By Figma designers", media: "config-book.jpg", tags: ["sf", "figma", "san francisco"] },
      { title: "Matcha Meetup #2", subtitle: "@TK @Troy", media: "config-tktroy.jpg", tags: ["sf", "figma", "san francisco"] }

    ],
  },
  //Real Gallery
  {
    layout: "grid",
    items: [
      { title: "Friendsgiving", subtitle: "(I made gumbo)", media: "friendsgiving.jpg", tags: ["friends", "food"] },
      { title: "New Media Picnic", subtitle: "With yearbooks!", media: "newmedia-picnic.jpg", tags: ["rit", "new media design", "friends", "design"] },
      { title: "fav youtube channel", subtitle: "@gawx", widget: "youtube", video: "LX_4HSqMX5g", tags: ["youtube", "video", "gawx", "film"] },
      { title: "Tyler the Creator", subtitle: "Chromakopia Tour 2025", media: "tyler-music.jpg", tags: ["music", "rit"] },

    ],
  },
  //food
  {
    layout: "grid",
    items: [
      { title: "Mala Xiang Guo", subtitle: "Woodear mushrooms >>>", media: "mala-food.jpg", tags: ["food", "nyc", "new york"] },
      { title: "Marafuku Ramen", subtitle: "The best ramen ever??", media: "ramen-food.jpg", tags: ["San Francisco", "food"] },
      { title: "Dim Sum", subtitle: "Spring Break 2026", media: "dimsum.jpg", tags: ["nyc", "new york", "chinatown", "food"] },
      { title: "In n Out", subtitle: "First time trying it!", media: "inout-food.jpg", tags: ["food", "nyc", "new york"] }

    ],
  },
  // Art
  {
    layout: "grid",
    items: [
      { title: "Land", subtitle: "Cleveland Museum of Art", media: "art-cleveland.jpg", tags: ["cleveland", "art museum"] },
      { title: "Ink", subtitle: "Painted with hidden messages!", media: "painting-cleveland.jpg", tags: ["cleveland", "art museum"] },
      { title: "Drake", subtitle: "Art Gallery of Toronto", media: "drake-art.jpg", tags: ["toronto", "art museum"] },
      { title: "Mural", subtitle: "Cleveland Chinatown", media: "mural-art.jpg", tags: ["cleveland", "art", "me"] },
      { title: "Pokemon Fossils", subtitle: "Chicago Field Museum", media: "pokemon-art.jpg", tags: ["pokemon", "art museum"] },
      { title: "Candle Shade", subtitle: "Mistakes are cool!", media: "sculpture-art.jpg", tags: ["met", "new york", "art museum"] },
      { title: "Jade Sculpture", subtitle: "Cleveland Museum of Art", media: "jade-cleveland.jpg", tags: ["cleveland", "art museum"] },
      { title: "Fashion Book", subtitle: "Design + history of fashion", media: "jacket-art.jpg", tags: ["cleveland", "art", "art museum"] },
      { title: "MoMa", subtitle: "@Leah", media: "friends-met.jpg", tags: ["friends", "art museum", "nyc", "new york city"] }

    ],
  },
  //Highscool
  {
    layout: "grid",
    items: [
      { title: "Calligraphy", subtitle: "Tombow brush pens", media: "calligraphy-highscool.jpg", tags: ["highscool"] },
      { title: "Donut", subtitle: "Colored pencils", media: "donut-highscool.jpg", tags: ["highscool", "art"] },
    ],
  },
  // Friends
  {
    layout: "grid",
    items: [
      { title: "RIT", subtitle: "Last sunny day pre-graduation", media: "friends.jpg", tags: ["rit", "new media design"] },
      { title: "San Francisco", subtitle: "Best tour guide", media: "karthikha-friends.jpg", tags: ["friends", "san francisco", "sf"] },
      { title: "NYC", subtitle: "Spring break 2026", media: "friends-nyc.jpg", tags: ["nyc", "friends"] },
      { title: "Magic", subtitle: "Pose!", media: "magic-friends.jpeg", tags: ["friends", "design"] },
      { title: "Magic Sound Stage", subtitle: "11 PM Test Shennanigans", media: "newmedia-friends.jpg", tags: ["rit", "new media design", "friends", "design"] },
      { title: "Motion Workshop", subtitle: "@Miggi", media: "newmedia-figma.jpg", tags: ["rit", "new media design", "friends", "design"] },
      { title: "Graduation!", subtitle: "With Prof. Mike Minerva", media: "newmedia-graduation.jpg", tags: ["rit", "new media design", "friends", "design"] },
      { title: "Central Park", subtitle: "Spring Break 2026", media: "springbreak.jpg", tags: ["rit", "rochester institute of technology", "new media design", "friends"] },
      { title: "NYC", subtitle: "@Huilin @Shannon", media: "friends-nyc2.jpg", tags: ["nyc", "new york city", "friends"] },




    ],
  },
  // Nature
  {
    layout: "grid",
    items: [
      { title: "New York City", subtitle: "At sunset", media: "newyork.jpg", tags: ["nyc", "new"] },
      { title: "Carmel by the Sea", subtitle: "So windy that day!", media: "sanfrancisco-nature.jpg", tags: ["sf", "nature", "san francisco"] },
      { title: "RIT", subtitle: "In winter", media: "winter-rit.jpg", tags: ["rit", "college", "nature"] },

    ],
  },
  //Me
  {
    layout: "grid",
    items: [
      { title: "Cross Country", subtitle: "First big win!", media: "running-highschool.jpg", tags: ["highschool", "me", "sports"] },
      { title: "Rock climbing", subtitle: "@Red Barn", media: "rock-climbing.jpg", tags: ["rit", "college", "sports"] },
      { title: "Academic Challenge", subtitle: "@Lana", media: "lana-highscool.jpg", tags: ["highscool"] },
      { title: "First Tattoo", subtitle: "New goal: be a tattoo artist", media: "tattoo.jpg", tags: ["art", "cleveland"] },



    ],
  },
  //Photobooth
  {
    layout: "grid",
    items: [
      { title: "Toronto 2025", subtitle: "Jollibee run", media: "toronto-photobooth.jpg", tags: ["toronto", "photobooth", "friends"] },
      { title: "Boston 2025", subtitle: "@Cathy", media: "photobooth-friends.jpg", tags: ["boston", "friends", "photobooth"] },
      { title: "Boston 2026", subtitle: "With roommates :D", media: "boston-photobooth.jpg", tags: ["boston", "photobooth", "friends"] },
    ],
  },
  // Music
  {
    layout: "grid",
    items: [
      { title: "Katseye", subtitle: "Beautiful Chaos Tour", media: "katseye-music.jpg", tags: ["music"] },
      { title: "me in 5th grade", subtitle: "learning on code.org", media: "young.jpg", tags: ["cleveland"] },
      { title: "Laufey", subtitle: "Bewitched Tour 2024", media: "laufey-music.jpeg", tags: ["music", "rit"] },
      { title: "Childish Gambino", subtitle: "New World Tour 2024", media: "childishgambino-music.jpg", tags: ["music", "art"] },

    ],
  },
];