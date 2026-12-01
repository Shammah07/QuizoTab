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
  return <figure className="mb-10">
    <video ref={player} width={1280} height={720} controls playsInline muted preload="none"
      aria-label={sw ? "Video ya QuizoTab" : "QuizoTab product film"}
      className="aspect-video w-full rounded-xl bg-panel" poster="/media/create-compete-connect.webp"
      src="/media/create-compete-connect.mp4" />
    <details className="mt-3 max-w-prose text-sm text-muted">
      <summary className="cursor-pointer font-semibold">{sw ? "Soma maelezo ya video" : "Read the video transcript"}</summary>
      <p className="mt-2">{sw
        ? "QuizoTab. Tengeneza chemsha bongo. Wachezaji huingia kwa PIN. Mwamuzi huandika alama za chumba na kuziwasilisha. Msimamizi wa chumba huzihakiki. Baada ya idhini, alama huonekana katika msimamo rasmi. Tengeneza. Shindana. Unganika."
        : "QuizoTab. Create a quiz. Players enter a game PIN. A judge records points in the assigned room and submits them for review. The room host checks and approves the submission. The official standings update with the approved points. Create. Compete. Connect."}</p>
    </details>
  </figure>;
}
