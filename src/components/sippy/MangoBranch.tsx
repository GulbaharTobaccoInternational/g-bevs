"use client";
import { useAsset } from "../site/ContentContext";
import { useEffect, useRef } from "react";
export function MangoBranch() {
  const media = useAsset("mango-branch.webm");
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (preference.matches) video.current?.pause();
      else
        void video.current?.play().catch(() => {
          /* Keep the video frame if autoplay is unavailable. */
        });
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return (
    <video
      ref={video}
      className="mango-branch"
      src={media?.src || "/assets/mango-branch.webm"}
      autoPlay
      loop
      muted
      playsInline
      aria-hidden="true"
    />
  );
}
