import { useState } from "react";
import icons from "../../../assets/icons/icons.json";
import { ICON_COLOR, PillButton, PillLink } from "./SpotifyPlayer";

// YouTube card for Elsewhere, styled like SpotifyPlayer: the video's
// thumbnail fills the card, a play pill (bottom-left) swaps it for the
// embedded video right in the card, and a YouTube pill (bottom-right) opens
// it on youtube.com.
const ICON_SIZE = 16;

export default function YouTubePlayer({ videoId }: { videoId: string }) {
  const [playing, setPlaying] = useState(false);
  // maxresdefault doesn't exist for every video; fall back to hqdefault.
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);

  if (playing) {
    return (
      <iframe
        className="absolute inset-0 w-full h-full"
        style={{ border: 0, background: "#000" }}
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        title="YouTube video"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "#0d0c0e" }}>
      <img
        src={thumb}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => setThumb(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: 0.9 }}
      />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 100%)" }} />

      <div className="absolute flex items-center justify-between" style={{ bottom: 12, left: 12, right: 12 }}>
        <PillButton onClick={() => setPlaying(true)}>
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox={icons.media.play.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d={icons.media.play.paths[0].d} fill={ICON_COLOR} />
          </svg>
        </PillButton>
        <PillLink href={`https://youtu.be/${videoId}`} label="Watch on YouTube">
          <svg width="18" height="18" viewBox={icons.social.youtube.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d={icons.social.youtube.paths[0].d} fill={ICON_COLOR} />
          </svg>
        </PillLink>
      </div>
    </div>
  );
}
