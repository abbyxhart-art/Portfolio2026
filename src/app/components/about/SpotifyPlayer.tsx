import { useState, useEffect, useRef } from "react";
import icons from "../../../assets/icons/icons.json";

// Each track is found by an iTunes search `term`, or by its exact iTunes
// track `id` when search won't surface it (Bars. 16 searches as Dark Red).
const TRACKS: { term?: string; id?: number; darkHeader?: boolean }[] = [
  { term: "Matt's Apartment The Internet", darkHeader: true },
  { id: 1540066162, darkHeader: true }, // Bars. 16, Steve Lacy — The Lo-Fis
  { term: "Thunderbird Hermanos Gutierrez" },
  { term: "Take 2.5 Fana Hues" },
  { term: "While You Were Sleeping Instrumental Laufey" },
  { term: "fish in the pool yeule" },
  { term: "the house at swamp bottom Joe Hisaishi" },
];

const PLAYLIST_URL =
  "https://open.spotify.com/playlist/3DWizgLUncnzAe2r60b8zn?si=l6F7c1dXQyO_quh_xkBo_A";

interface Track {
  name: string;
  artist: string;
  albumArt: string;
  previewUrl: string | null;
  darkHeader?: boolean;
}

// Controls: button/primary fills, and every icon at a 1.5px stroke ON SCREEN.
// strokeWidth is in the icon's own viewBox units, so a 24-unit icon drawn at
// 16px needs 1.5 * 24/16 = 2.25 to come out at 1.5px (the skip-forward icon
// was getting 1.5 there and rendering ~1px — why "next" looked thin).
const ICON_PX = 16;
const ICON_STROKE_PX = 1.5;
const strokeFor = (viewBox: string) => (ICON_STROKE_PX * Number(viewBox.split(" ")[2])) / ICON_PX;
// media/icon -> surface/primary (shared with YouTubePlayer).
export const ICON_COLOR = "var(--color-media-icon)";
const pillFill = (hovered: boolean) => (hovered ? "var(--color-button-primary-hover)" : "var(--color-button-primary-default)");

// Body/Default, for the song and artist lines.
const bodyDefault = {
  fontFamily: "var(--typography-body-default-font-family)",
  fontSize: "var(--typography-body-default-font-size)",
  fontWeight: "var(--typography-body-default-font-weight)",
  lineHeight: "var(--typography-body-default-line-height)",
} as const;

async function fetchTrack({ term, id, darkHeader }: (typeof TRACKS)[number]): Promise<Track | null> {
  const res = await fetch(
    id
      ? `https://itunes.apple.com/lookup?id=${id}`
      : `https://itunes.apple.com/search?term=${encodeURIComponent(term ?? "")}&entity=song&limit=1`
  );
  const json = await res.json();
  const r = json.results?.[0];
  if (!r) return null;
  return {
    name: r.trackName,
    artist: r.artistName,
    albumArt: r.artworkUrl100?.replace("100x100bb", "600x600bb") ?? "",
    previewUrl: r.previewUrl ?? null,
    darkHeader,
  };
}

export function PillButton({ onClick, disabled, children }: { onClick?: () => void; disabled?: boolean; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        background: pillFill(hovered),
        borderRadius: "100px",
        padding: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        cursor: "pointer",
        transition: "background 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

export function PillLink({ href, label, children }: { href: string; label?: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        background: pillFill(hovered),
        borderRadius: "100px",
        padding: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "background 0.15s ease",
      }}
    >
      {children}
    </a>
  );
}

export default function SpotifyPlayer() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    Promise.all(TRACKS.map(fetchTrack))
      .then((results) => results.filter(Boolean) as Track[])
      .then(setTracks);
  }, []);

  const track = tracks[idx] ?? null;
  const previewUrl = track?.previewUrl ?? null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (previewUrl) {
      audio.src = previewUrl;
      if (playing) audio.play().catch(() => {});
    } else {
      audio.pause();
      audio.src = "";
      setPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !previewUrl) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => {});
      setPlaying(true);
    }
  };

  const next = () => setIdx((i) => (i + 1) % tracks.length);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "#0d0c0e" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <audio ref={audioRef} onEnded={next} />

      {track?.albumArt && (
        <img
          src={track.albumArt}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.9 }}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          background: track?.darkHeader
            ? "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.0) 50%, rgba(0,0,0,0.35) 100%)"
            : "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.0) 50%, rgba(0,0,0,0.35) 100%)",
        }}
      />

      {/* Current track, on hover only — the page's caption names the
          playlist the rest of the time. Inset 12px so it lines up with that
          caption's text (4px dot + 8px gap) and the controls below. */}
      {hovered && track && (
        <div className="absolute" style={{ top: 9, left: 12, right: 12 }}>
          <p className="truncate" style={{ ...bodyDefault, color: "#fff", margin: 0 }}>
            {track.name}
          </p>
          <p className="truncate" style={{ ...bodyDefault, color: "rgba(255,255,255,0.65)", margin: 0 }}>
            {track.artist}
          </p>
        </div>
      )}

      <div
        className="absolute flex items-center justify-between"
        style={{ bottom: 12, left: 12, right: 12 }}
      >
        <div className="flex" style={{ gap: 3 }}>
          <PillButton onClick={togglePlay} disabled={!previewUrl}>
            {playing ? (
              <svg width="16" height="16" viewBox={icons.media.pause.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
                {icons.media.pause.paths.map((p, i) => (
                  <path key={i} d={p.d} stroke={ICON_COLOR} strokeWidth={strokeFor(icons.media.pause.viewBox)} strokeLinecap="round" strokeLinejoin="round" />
                ))}
              </svg>
            ) : (
              <svg width="16" height="16" viewBox={icons.media.play.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d={icons.media.play.paths[0].d} fill={ICON_COLOR} />
              </svg>
            )}
          </PillButton>
          <PillButton onClick={next} disabled={tracks.length <= 1}>
            <svg width="16" height="16" viewBox={icons.media["skip-forward"].viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d={icons.media["skip-forward"].paths[0].d} stroke={ICON_COLOR} strokeWidth={strokeFor(icons.media["skip-forward"].viewBox)} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </PillButton>
        </div>

        <PillLink href={PLAYLIST_URL}>
          <svg width="18" height="18" viewBox={icons.social.spotify.viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d={icons.social.spotify.paths[0].d} fill={ICON_COLOR} />
          </svg>
        </PillLink>
      </div>
    </div>
  );
}
