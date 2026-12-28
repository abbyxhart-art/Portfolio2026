// Each case study's card media, keyed by its route — one source for Home's
// case-study cards and the mobile Casestudies popup's thumbnails, so the
// two always show the same thing. A card plays `video` when it has one;
// `cover` is the still for cards without a video.
import aixelsVideo from "../../assets/project/aixels/sound-grid_900x900.mp4";
import figbuildVideo from "../../assets/project/figbuild/figbuild-cover.mp4";
import texasIdVideo from "../../assets/project/texasid/cover-01.mp4";
import gentlemonsterCover from "../../assets/project/gentlemonster/cover.png";
import figbuildCover from "../../assets/project/figbuild/figbuild-cover.jpg";
import aixelsCover from "../../assets/project/aixels/aixels-cover.jpg";
import texasIdCover from "../../assets/project/texasid/texid-cover.jpg";

export type CasestudyMedia = { video?: string; cover: string };

export const CASESTUDY_MEDIA: Record<string, CasestudyMedia> = {
  // Still image for now (was flow-best-match.mp4 over gentlemonster-cover.jpg).
  "/casestudy/gentle-monster": { cover: gentlemonsterCover },
  "/casestudy/figma-rit": { video: figbuildVideo, cover: figbuildCover },
  "/casestudy/aixels": { video: aixelsVideo, cover: aixelsCover },
  "/casestudy/texas-mobile": { video: texasIdVideo, cover: texasIdCover },
};
