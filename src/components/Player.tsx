import { useEffect, useRef } from "react";
import { loadYouTube, type YTPlayer } from "../lib/youtube";

interface Props {
  videoId: string;
  onProgress: (pct: number) => void;
  onEnded: () => void;
}

export function Player({ videoId, onProgress, onEnded }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const ready = useRef(false);
  const handlers = useRef({ onProgress, onEnded });
  handlers.current = { onProgress, onEnded };
  const currentId = useRef(videoId);
  currentId.current = videoId;

  useEffect(() => {
    let cancelled = false;
    loadYouTube().then((YT) => {
      if (cancelled || !host.current) return;
      const mount = document.createElement("div");
      host.current.appendChild(mount);
      player.current = new YT.Player(mount, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, cc_lang_pref: "pt" },
        events: {
          onReady: () => {
            ready.current = true;
            if (currentId.current !== videoId) player.current?.cueVideoById(currentId.current);
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.ENDED) handlers.current.onEnded();
          },
        },
      });
    });
    const timer = window.setInterval(() => {
      const p = player.current;
      if (!ready.current || !p) return;
      const d = p.getDuration();
      if (d > 0) handlers.current.onProgress(Math.min(1, p.getCurrentTime() / d));
    }, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      player.current?.destroy();
      player.current = null;
      ready.current = false;
    };
    // the player is created once; video changes are handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready.current && player.current) player.current.cueVideoById(videoId);
  }, [videoId]);

  return <div className="player" ref={host} />;
}
