"use client";

import { useEffect, useRef } from "react";

/** A silent film that loops while it is on screen. With reduced motion it stands still and has controls. */
export function Film({ src, width, height, label, className = "" }: { src: string; width: number; height: number; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      film.controls = true;
      return;
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) film.play().catch(() => {});
        else film.pause();
      },
      { threshold: 0.25 },
    );
    seen.observe(film);
    return () => seen.disconnect();
  }, []);

  return <video ref={ref} src={src} width={width} height={height} aria-label={label} className={className} muted loop playsInline preload="metadata" />;
}
