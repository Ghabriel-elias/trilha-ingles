import { useEffect, useRef } from "react";
import { loadYouTube, type YTPlayer } from "../lib/youtube";

interface Props {
  videoId: string;
  autoplay: boolean;
  onEnded: () => void;
}

export function Player({ videoId, autoplay, onEnded }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const ready = useRef(false);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;
  const latest = useRef({ videoId, autoplay });
  latest.current = { videoId, autoplay };

  useEffect(() => {
    let cancelled = false;
    const initialId = latest.current.videoId;
    loadYouTube().then((YT) => {
      if (cancelled || !host.current) return;
      const mount = document.createElement("div");
      host.current.appendChild(mount);
      player.current = new YT.Player(mount, {
        videoId: initialId,
        width: "100%",
        height: "100%",
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, cc_lang_pref: "pt" },
        events: {
          onReady: () => {
            ready.current = true;
            const { videoId: id, autoplay: auto } = latest.current;
            if (id !== initialId) {
              if (auto) player.current?.loadVideoById(id);
              else player.current?.cueVideoById(id);
            }
          },
          onStateChange: (e) => {
            if (e.data !== YT.PlayerState.ENDED) return;
            // YouTube sometimes reports ENDED while switching videos; only count a real finish of the current lesson.
            const pl = player.current;
            if (!pl || pl.getVideoData()?.video_id !== latest.current.videoId) return;
            const duration = pl.getDuration();
            if (duration > 0 && pl.getCurrentTime() >= duration - 5) onEndedRef.current();
          },
        },
      });
    });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      ready.current = false;
    };
  }, []);

  useEffect(() => {
    const p = player.current;
    if (!ready.current || !p) return;
    if (autoplay) p.loadVideoById(videoId);
    else p.cueVideoById(videoId);
  }, [videoId, autoplay]);

  return <div className="player" ref={host} />;
}
