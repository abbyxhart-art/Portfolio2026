import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
// Same cover videos as the home page case study cards (Home.tsx CARD_DATA).
import aixelsVideo from "../../../assets/project/aixels/pixel-layer_900x900.mp4";
import gmVideo from "../../../assets/project/gentlemonster/flow-best-match.mp4";
import figbuildVideo from "../../../assets/project/figbuild/figbuild-cover.mp4";
import VideoControls from "../VideoControls";
import CursorTag from "../CursorTag";

// Capitol isn't on the home page, so it keeps its own video.
const capitolVideo   = new URL("../../../assets/project/capitol/capitol_fullflow.mp4", import.meta.url).href;

type CasestudyEntry = {
  id: string;
  title: string;
  description: string;
  path: string;
  mediaType: "video" | "image" | null;
  mediaSrc?: string;
};

const ALL: CasestudyEntry[] = [
  { id: "gentle-monster",    title: "Gentle Monster Kiosk", description: "Reducing 15 minute decision paralysis into a 2 minute experience", path: "/casestudy/gentle-monster",    mediaType: "video", mediaSrc: gmVideo },
  { id: "capitol-aluminum",  title: "Capitol Aluminum",     description: "Rebranding a family-owned Ohio manufacturer to attract new clients", path: "/casestudy/capitol-aluminum",  mediaType: "video", mediaSrc: capitolVideo },
  { id: "figma-rit",         title: "FigBuild 2026",        description: "A digital playground for students", path: "/casestudy/figma-rit",         mediaType: "video", mediaSrc: figbuildVideo },
  { id: "aixels",            title: "AIXELS",               description: "Bringing 5 hours of fun to students", path: "/casestudy/aixels",            mediaType: "video", mediaSrc: aixelsVideo },
];

const VISITED_KEY = (id: string) => `visited_${id}`;

export default function UpNext({ currentId }: { currentId: string }) {
  const [next, setNext] = useState<CasestudyEntry | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    localStorage.setItem(VISITED_KEY(currentId), "true");

    const others = ALL.filter((c) => c.id !== currentId);
    const unvisited = others.filter((c) => !localStorage.getItem(VISITED_KEY(c.id)));
    setNext(unvisited.length > 0 ? unvisited[0] : others[0]);
  }, [currentId]);

  if (!next) return null;

  return (
    <div className="flex flex-col items-start pt-[100px] pb-[100px] w-full">
      {/* Hover = the home cards' "open" cursor tag, no other hover styling. */}
      <CursorTag label="open" style={{ display: "block", width: "100%" }}>
      <Link
        to={next.path}
        className="flex flex-col gap-[17px] items-start w-full no-underline"
      >
        <p className="font-[family-name:var(--text-font-body)] leading-none text-[color:var(--color-text-secondary)] text-[length:var(--typography-body-default-font-size)] whitespace-nowrap">
          Up next
        </p>

        {/* Flow 1/4 (Figma 6303:5473): title + description gap/extra-extra-small
            (4px) apart, then the 2:1 media gap/images (24px) below. */}
        <div className="flex flex-col gap-[var(--gap-images)] items-start w-full">
          <div className="flex flex-col gap-[4px] items-start w-full font-[family-name:var(--text-font-body)] text-[length:var(--typography-body-default-font-size)] [word-break:break-word]">
            <p className="font-medium leading-[1.75] text-[color:var(--color-text-primary)] whitespace-nowrap">{next.title}</p>
            <p className="leading-[var(--line-height-body)] text-[color:var(--color-text-secondary)] w-full">{next.description}</p>
          </div>

          <div className="relative aspect-[2/1] rounded-[var(--radius-component-image)] w-full overflow-hidden bg-[color:var(--color-surface-layer1)]">
            {next.mediaType === "video" && next.mediaSrc && (
              <>
                <video ref={videoRef} autoPlay loop muted playsInline className="w-full h-full object-cover" src={next.mediaSrc} />
                <VideoControls videoRef={videoRef} />
              </>
            )}
            {next.mediaType === "image" && next.mediaSrc && (
              <img src={next.mediaSrc} className="w-full h-full object-cover" alt={next.title} />
            )}
          </div>
        </div>
      </Link>
      </CursorTag>
    </div>
  );
}
