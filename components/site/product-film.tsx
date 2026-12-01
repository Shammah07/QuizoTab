"use client";

import { useEffect, useRef } from "react";

export function ProductFilm({ sw }: { sw: boolean }) {
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches && video.currentTime === 0) {
        observer.disconnect();
        void video.play().catch(() => {});
      }
    }, { threshold: 0.5 });
    function limitMotion() {
      if (motion.matches) video?.pause();
    }
    observer.observe(video);
    motion.addEventListener("change", limitMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", limitMotion);
    };
  }, []);
  const media = "/media/create-compete-connect-v2";
  return <figure>
    <video ref={player} width={2560} height={1440} controls playsInline muted preload="none"
      aria-label={sw ? "Video ya QuizoTab" : "QuizoTab product film"}
      className="aspect-video w-full rounded-xl bg-panel" poster={media + ".webp"}
      src={media + ".mp4"}>
      <track kind="captions" srcLang="en" label="English" src={media + "-en.vtt"} />
      <track kind="captions" srcLang="sw" label="Kiswahili" src={media + "-sw.vtt"} default={sw} />
      <a href={media + ".mp4"}>{sw ? "Fungua video" : "Open the video"}</a>
    </video>
    <figcaption className="mt-3 text-sm text-muted">
      <a className="font-semibold underline" href={media + (sw ? "-sw.txt" : "-en.txt")}>
        {sw ? "Soma maelezo ya video" : "Read the video transcript"}
      </a>
    </figcaption>
  </figure>;
}
