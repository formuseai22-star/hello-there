import { useEffect, useRef, useState } from "react";
import { useStore } from "@/store/StoreProvider";

export function BannerVideo({ url, poster }: { url: string; poster: string }) {
  const { t } = useStore();
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowed(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  if (!allowed || failed) return null;
  return (
    <>
      <video
        ref={video}
        src={url}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 -z-10 h-full w-full object-cover"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <button
        className="absolute top-4 right-4 rounded-full border bg-card px-4 py-2 text-xs"
        onClick={() => {
          if (playing) video.current?.pause();
          else void video.current?.play().catch(() => setPlaying(false));
        }}
      >
        {t(playing ? "pause" : "play")}
      </button>
    </>
  );
}
