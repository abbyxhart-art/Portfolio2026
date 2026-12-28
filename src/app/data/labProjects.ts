import munsonVideo from "../../assets/project/booth/munson.mp4";
import munsonDefault from "../../assets/project/booth/munson_default.png";
import munsonInstallation from "../../assets/project/booth/munson-installation.png";
import munsonMe from "../../assets/project/booth/munson-me.JPG";
import beyondCover from "../../assets/project/booth/beyondfashion-cover.mp4";
import beyondVolunteerTeam from "../../assets/project/booth/beyondfashion_hover-web.jpg";
import beyondRehearsal from "../../assets/project/booth/beyondfashion-rehearsal.jpeg";
import beyondTest from "../../assets/project/booth/beyondfashion-test.jpeg";
import beyondGaby from "../../assets/project/booth/beyondfashion-gaby-web.jpg";
import beyondInstallation from "../../assets/project/booth/beyondfashion-installation.jpeg";
import marcCover from "../../assets/project/booth/marc-cover.png";
import marcShot from "../../assets/project/booth/marc-shot.png";
import marcNodes from "../../assets/project/booth/marc-nodes.jpeg";
import marcModel1 from "../../assets/project/booth/marc-model1.png";
import marcModel2 from "../../assets/project/booth/marc-model2.png";
import irisCover from "../../assets/project/booth/iris-cover.mp4";
import irisGroup from "../../assets/project/booth/iris-group.jpg";
import irisHover from "../../assets/project/booth/iris_hover.MOV";
import irisFeedback2 from "../../assets/project/booth/IRIS-feedback2.mp4";
import irisNotes from "../../assets/project/booth/iris-notes.png";
import irisFlow1 from "../../assets/project/booth/iris-flow1.png";
import irisFlow2 from "../../assets/project/booth/iris-flow2.png";
import irisPrototype1 from "../../assets/project/booth/iris-protoype1.png";
import sgCover from "../../assets/project/booth/sg-cover.png";
import sgOlivia from "../../assets/project/booth/sg_olivia.png";
import sgGaby from "../../assets/project/booth/sg_gaby.png";
import sgPole from "../../assets/project/booth/sg_pole.png";
import tianCover from "../../assets/project/booth/tian-cover.mp4";
import tianCalendar from "../../assets/project/booth/tian-calendar.mp4";
import tianForms from "../../assets/project/booth/tian-forms.mp4";
import tianTickets from "../../assets/project/booth/tian-tickets.mp4";
import tianConfirmed from "../../assets/project/booth/tian-confirmed.mp4";
import kpopWorkshopCover from "../../assets/project/kpop/kpop_cover2.png";
import kpopRecord1 from "../../assets/project/kpop/record_1.mov";
import kpopRecord2 from "../../assets/project/kpop/record_2.png";
import kpopPhotocard1 from "../../assets/project/kpop/photocard_1.mov";
import kpopPhotocard2 from "../../assets/project/kpop/photocard_2.png";
import kpopCharms1 from "../../assets/project/kpop/charms_1.mov";
import kpopCharms2 from "../../assets/project/kpop/charms_2.png";
import kpopPoster1 from "../../assets/project/kpop/poster_1.png";
import kpopPoster2 from "../../assets/project/kpop/poster_2.png";
import cosCover from "../../assets/project/booth/cos_cover.png";
import batesReal1 from "../../assets/project/booth/bates-real1.jpg";
import batesReal2 from "../../assets/project/booth/bates-real2.jpg";
import dragonCover from "../../assets/project/booth/dragondoodle-cover.mp4";
import dragonBones from "../../assets/project/booth/dragondoodle-bones.png";
import dragonCode from "../../assets/project/booth/dragondoodle-code.png";
import dragonAssets from "../../assets/project/booth/dragondoodle-assets.png";
import dragonRiveTimeline from "../../assets/project/booth/dragondoodle-rivetimeline.png";
import dragonTesting from "../../assets/project/booth/dragondoodle-testing.mov";
import dragonText from "../../assets/project/booth/dragondoodle-text.jpg";

export type ProjectKind = "Motion" | "Interaction" | "Illustration" | "Interface";

export type PopupMedia = {
  src: string;
  alt: string;
  video?: boolean;
  hasAudio?: boolean;
  // Caption above the media.
  label?: string;
  // CSS aspect-ratio; crops to fit. Natural size when omitted.
  aspect?: string;
  // In a `fit` row: size relative to the others (0.7 = 70% of the row's height).
  scale?: number;
};

export type PopupBlock =
  | { type: "section"; title: string; body?: string }
  // One row; items share it equally. `fit`: widths follow each item's
  // `aspect` instead, so they share one height and fill the row uncropped.
  | { type: "media"; items: PopupMedia[]; fit?: boolean }
  // Stacked rows: media, with a title + body bottom-aligned beside it.
  | { type: "captioned"; items: { media: PopupMedia; title: string; body: string }[] };

// summary: a ~2-line sentence for the case study "Lab Feature" popup (UpNext).
export type LabCardData = { id: string; category: string; title: string; summary: string; image?: string; video?: string; hasAudio?: boolean };

export type PopupData = {
  title: string;
  kind: ProjectKind;
  description: string;
  year: string;
  tools?: string;
  // Heading above `tools`; "Built with" by default.
  toolsLabel?: string;
  credit?: { prefix: string; name: string; href: string };
  // "wide": media spans the full content width and the header is 528px (Figma 6462:1055).
  layout?: "wide";
  hero: PopupMedia;
  blocks: PopupBlock[];
};

export const LAB_CARDS: LabCardData[] = [
  { id: "dragon-doodle", category: "Interaction", title: "Dragon Doodle", summary: "A dragon that flies as you sing", video: dragonCover },
  { id: "beyond-fashion", category: "Motion", title: "Beyond Fashion", summary: "Live visuals for a student fashion show", video: beyondCover },
  { id: "tian-airlines", category: "Advanced Figma Logic", title: "Tian Air", summary: "A flight booking prototype that actually works", video: tianCover },
  { id: "iris", category: "Experience", title: "IRIS AI", summary: "An AI installation that roasts its players", video: irisFeedback2, hasAudio: true },
  { id: "figma-kpop", category: "Workshop", title: "KPop Club Workshop", summary: "A Figma workshop built around K-pop albums", image: kpopWorkshopCover },
  { id: "marc-jacobs", category: "Illustration", title: "Marc Jacobs Daisy Haze", summary: "An imagined perfume for the Daisy line", image: marcCover },
  { id: "dj-munson", category: "Installation", title: "DJ Munson's Last Spin", summary: "An immersive farewell for RIT's DJ Munson", video: munsonVideo },
  { id: "sg-stickers", category: "Illustration", title: "Popcorn Stickers", summary: "Stickers for a free popcorn truck", image: sgCover },
  { id: "college-of-science", category: "Graphic", title: "College of Science", summary: "A window refresh for the Bates Study Center", image: cosCover },
];

export const LAB_POPUPS: Record<string, PopupData> = {
  "dragon-doodle": {
    title: "Dragon Doodle",
    kind: "Interaction",
    description: "A dragon that collects mooncakes as you sing “Twinkle, Twinkle, Little Star.”",
    year: "2025",
    tools: "Figma, Rive, Claude",
    toolsLabel: "Tools",
    // Figma 6463:1364.
    layout: "wide",
    hero: { src: dragonCover, alt: "Figma Make Recreation", video: true, aspect: "1196 / 797" },
    blocks: [
      { type: "section", title: "The idea", body: "The project explores a fun web concept, incorporating horizontal movement like Poptropica and Flappy Bird." },
      { type: "section", title: "Music, Tempo, Frequency", body: "The problem with music is it's time based and frequency (Hz) changes between low tones (very little difference) and high (very high difference). There were issues with voices being at different octaves and tempo, making it a little jittery." },
      { type: "media", fit: true, items: [
        { src: dragonTesting, alt: "Testing Users", label: "Testing Users", video: true, aspect: "1440 / 1920" },
        { src: dragonText, alt: "Peer Feedback", label: "Peer Feedback", aspect: "1289 / 1571", scale: 0.7 },
      ] },
      { type: "section", title: "Designing assets", body: "While I was testing interactivity, I was also designing assets for a dragon, playing with different backgrounds and contrasts of color for maximum fun" },
      { type: "media", fit: true, items: [
        { src: dragonAssets, alt: "Dragon Assets", label: "Dragon Assets", aspect: "1878 / 780" },
        { src: dragonBones, alt: "Dragon Bones", label: "Dragon Bones", aspect: "800 / 514" },
      ] },
      { type: "section", title: "Mixing Rive and Claude", body: "With Rive, I set the Y axis to rise and lower by 100px, as well as animating the dragon to move with bones and a little manual keyframing." },
      { type: "media", fit: true, items: [
        { src: dragonRiveTimeline, alt: "Rive State Machine", label: "Rive State Machine", aspect: "903 / 448" },
        { src: dragonCode, alt: "Code", label: "Code", aspect: "264 / 283" },
      ] },
    ],
  },
  "beyond-fashion": {
    title: "Beyond Fashion : Off The Grid",
    kind: "Motion",
    description: "A student-led fashion show supporting local artists, with each team creating visuals for a designer or club. The year's theme was Vignelli's dishware.",
    year: "2025",
    tools: "Resolume Arena, C4D, AfterEffects",
    credit: { prefix: "New Media by", name: "@Jackson Palmer", href: "https://www.linkedin.com/in/jacksonpalmer04/" },
    // Figma 6448:2834.
    hero: { src: beyondCover, alt: "New Media", video: true, aspect: "1346 / 897" },
    blocks: [
      { type: "section", title: "Touch Designer", body: "Aside from designing visuals for the fashion show, I also helped build a 20 ft " },
      { type: "media", items: [
        { src: beyondTest, alt: "Touch Designer Test", label: "Touch Designer Test", aspect: "664 / 631" },
        { src: beyondInstallation, alt: "Installing Camera", label: "Installing Camera", aspect: "664 / 631" },
      ] },
      { type: "section", title: "Side Quests", body: "I also was part of a volunteer team, helping make the fashion event went well." },
      { type: "media", items: [
        { src: beyondRehearsal, alt: "Rehearsal", aspect: "400 / 600" },
        { src: beyondGaby, alt: "Beyond Fashion", aspect: "500 / 600" },
        { src: beyondVolunteerTeam, alt: "Volunteer Team", aspect: "297 / 445" },
      ] },
    ],
  },
  "tian-airlines": {
    title: "Tian Design System",
    kind: "Interface",
    description: "A hi-fi Figma prototype and design system where every flight time and route actually works.",
    year: "2025",
    tools: "Figma",
    toolsLabel: "Tools",
    // Figma 6462:1175.
    layout: "wide",
    hero: { src: tianCover, alt: "Booking", video: true, aspect: "1196 / 797" },
    blocks: [
      { type: "section", title: "The flow", body: "The project was prototyped with booleans and variables within Figma, with a complete, unbroken flow from booking to end." },
      { type: "captioned", items: [
        { media: { src: tianCalendar, alt: "Dates", video: true, aspect: "866 / 455" }, title: "Dates", body: "Date selection works similar to Google Flights or Airbnb, with beginning and end border radii and grandients to show the dates" },
        { media: { src: tianTickets, alt: "Tickets", video: true, aspect: "866 / 455" }, title: "Tickets", body: "Tickets change based on city, with time that actually functions, and checked bags that change the price." },
        { media: { src: tianForms, alt: "Forms", video: true, aspect: "866 / 455" }, title: "Forms", body: "Forms were a mind-numbing process of individually setting each key to a variable for every single form field. But it worked!" },
        { media: { src: tianConfirmed, alt: "Confirmation", video: true, aspect: "866 / 455" }, title: "Confirmation", body: "Confirmation page features helpful links and cards to prepare passengers for their flight!" },
      ] },
      { type: "section", title: "Design System", body: "I used 5 different calculators full of if/else statements and a special collection of variables to keep this all running plus the regular design system collections. They run on calculator switches in Figma (like a mouse listener), and Tian / Heaven was created alongside the Nebula design system." },
    ],
  },
  "marc-jacobs": {
    title: "Marc Jacobs",
    kind: "Illustration",
    description: "An imaginary perfume joining the Marc Jacobs Daisy line.",
    year: "2025",
    tools: "Cinema 4D, Photoshop",
    hero: { src: marcCover, alt: "Marc Jacobs" },
    blocks: [
      { type: "section", title: "Light", body: "I explored lighting environments, and caustics and learned so much about treating light as a medium. I spent so many nights figuring out the perfect balance of frosted glass and plastic." },
      { type: "media", items: [
        { src: marcShot, alt: "Shot", label: "Shot" },
        { src: marcNodes, alt: "Material Nodes", label: "Material Nodes" },
      ] },
      { type: "media", items: [
        { src: marcModel1, alt: "Model 1", label: "Model 1" },
        { src: marcModel2, alt: "Model 2", label: "Model 2" },
      ] },
    ],
  },
  "sg-stickers": {
    title: "Free Popcorn Truck",
    kind: "Illustration",
    description: "SG had a free popcorn truck",
    year: "2023",
    tools: "Adobe Illustrator",
    hero: { src: sgCover, alt: "Free Popcorn Truck" },
    blocks: [
      { type: "section", title: "Found on campus", body: "It's been fun seeing people enjoy this sticker year after year!" },
      { type: "media", items: [
        { src: sgOlivia, alt: "Olivia's Macbook, 2025", label: "Olivia's Macbook, 2025" },
        { src: sgGaby, alt: "Gaby's Macbook, 2024", label: "Gaby's Macbook, 2024" },
        { src: sgPole, alt: "Phone pole, 2023", label: "Phone pole, 2023" },
      ] },
    ],
  },
  "iris": {
    title: "IRIS AI",
    kind: "Interaction",
    description: "Built in 2 days for Creative Collision 2024, with lines all 5 hours. I was on Product and 2D.",
    year: "2023",
    tools: "Figma, Adobe",
    credit: { prefix: "3d by", name: "Jackson Palmer", href: "https://www.linkedin.com/in/jacksonpalmer04/" },
    hero: { src: irisCover, alt: "IRIS AI", video: true, hasAudio: true },
    blocks: [
      { type: "section", title: "“Opposing Forces, the intersection of conflict, synthesis of design, humanity, and AI”", body: "Prompt from alumni Phil Sierzoga @ BUCK. Our installation examined trust in machines, and what can happen when we rely on models that don't always have our best interests in mind, further exploring machines that have bias embedded in a funny way: the AI assistant thinks the user is lazy and useless the more the game continues!" },
      { type: "media", items: [
        { src: irisHover, alt: "Resolume testing", label: "Resolume testing", video: true },
        { src: irisFeedback2, alt: "IRIS Feedback", label: "IRIS Feedback", video: true, hasAudio: true },
      ] },
      { type: "media", items: [
        { src: irisGroup, alt: "IRIS Group", label: "IRIS Group" },
        { src: irisNotes, alt: "Narrowing the scope down", label: "Narrowing the scope down" },
      ] },
      { type: "media", items: [
        { src: irisFlow1, alt: "Phase 1: Passive Aggressive", label: "Phase 1: Passive Aggressive" },
        { src: irisFlow2, alt: "Phase 3: Cruel", label: "Phase 3: Cruel" },
        { src: irisPrototype1, alt: "Prototype 1", label: "Prototype 1" },
      ] },
    ],
  },
  "college-of-science": {
    title: "Bates Study Center",
    kind: "Illustration",
    description: "A refresh to bring more students into the Bates Study Center.",
    year: "2023",
    tools: "Adobe Illustrator, Indesign",
    toolsLabel: "Tools",
    // Figma 6462:1055.
    layout: "wide",
    hero: { src: cosCover, alt: "Bates Study Center", aspect: "1196 / 797" },
    blocks: [
      { type: "section", title: "Designing for students", body: "We used iconography to represent maths and sciences, as well as utilizing the blue and orange from the RIT brand" },
      { type: "section", title: "Project scope", body: "The overall project encapsulated 3 windows and 2 doors, as well as some T-Shirts for Saturday Math Academy" },
      { type: "media", fit: true, items: [
        { src: batesReal1, alt: "Window 1", label: "Window 1", aspect: "490 / 332" },
        { src: batesReal2, alt: "Door 1", label: "Door 1", aspect: "306 / 371" },
      ] },
    ],
  },
  "figma-kpop": {
    title: "Figma at RIT x KPop Club",
    kind: "Interface",
    description: "A Figma workshop for RIT's KPop Club, built around album inclusions.",
    year: "2025",
    tools: "Figma, Figma Make",
    hero: { src: kpopWorkshopCover, alt: "KPop Club Workshop" },
    blocks: [
      { type: "section", title: "CDs and Records", body: "A big asset with Figma is you can add sound to prototypes! I wanted students to know how much they could mess around with sound and add it to their own records." },
      { type: "media", items: [
        { src: kpopRecord1, alt: "Record prototype", label: "Record prototype", video: true },
        { src: kpopRecord2, alt: "Record component", label: "Record component" },
      ] },
      { type: "section", title: "Photocards", body: "I wanted to give students the ability to create their own photocards! Photocards also have little cases for their photos, and it was a super fun way to introduce layering, animations, and nested components." },
      { type: "media", items: [
        { src: kpopPhotocard1, alt: "Photocard prototype", label: "Photocard prototype", video: true },
        { src: kpopPhotocard2, alt: "Photocard component", label: "Photocard component" },
      ] },
      { type: "section", title: "Charms", body: "Sometimes charms represent an idol's concept, or fans use charms to decorate. I made sure to provide prompts to students to get them started!" },
      { type: "media", items: [
        { src: kpopCharms1, alt: "Charms prototype", label: "Charms prototype", video: true },
        { src: kpopCharms2, alt: "Charms component", label: "Charms component" },
      ] },
      { type: "section", title: "Posters", body: "The wealth of Figma lies in community. I used posters to showcase textures, cloners, etc. It was by far the most popular, and here's some of the student work!" },
      { type: "media", items: [
        { src: kpopPoster1, alt: "Poster example", label: "Poster example" },
        { src: kpopPoster2, alt: "Student poster work", label: "Student poster work" },
      ] },
    ],
  },
  "dj-munson": {
    title: "DJ Munson's Last Spin",
    kind: "Motion",
    description: "Celebrating DJ Munson's RIT career with a dance festival and immersive experiences.",
    year: "2025",
    tools: "Adobe",
    hero: { src: munsonVideo, alt: "DJ Munson's Last Spin", video: true },
    blocks: [
      { type: "section", title: "Motion graphics and resolume", body: "We transformed Munson's past four orientation videos and CAB assets into an immersive room where visitors could experience in a new way. I kept our 4 AE files organized and managed 2 of DJ Munson's videos!" },
      { type: "media", items: [
        { src: munsonDefault, alt: "Event Poster", label: "Event Poster" },
        { src: munsonMe, alt: "Me at the event", label: "Me at the event" },
      ] },
      { type: "media", items: [
        { src: munsonInstallation, alt: "Immersive Installation", label: "Immersive Installation" },
      ] },
    ],
  },
};
