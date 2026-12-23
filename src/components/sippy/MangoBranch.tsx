"use client";
import { useEffect, useRef } from "react";
import { useAsset } from "../site/ContentContext";

export function MangoBranch() {
  const source =
    useAsset("mango-branch.webm")?.src || "/assets/mango-branch.webm";
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    function fallback() {
      video.style.opacity = "0";
      video.nextElementSibling?.removeAttribute("hidden");
      video.pause();
    }
    function check() {
      if (cancelled || reduce.matches || video.paused || !video.videoWidth)
        return;
      // A browser can play VP9 while ignoring the WebM alpha plane. Check
      // actual decoded pixels before exposing the video over the orchard.
      try {
        const probe = document.createElement("canvas");
        probe.width = probe.height = 32;
        const context = probe.getContext("2d")!;
        context.drawImage(video, 0, 0, 32, 32);
        const pixels = context.getImageData(0, 0, 32, 32).data;
        let clear = 0,
          solid = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] < 8) clear++;
          if (pixels[i] > 247) solid++;
        }
        if (clear > 40 && solid > 40) {
          video.style.opacity = "1";
          video.nextElementSibling?.setAttribute("hidden", "");
          return;
        }
      } catch {
        /* Keep the transparent still when decoding or sampling fails. */
      }
      fallback();
    }
    function play() {
      if (reduce.matches || !video.canPlayType('video/webm; codecs="vp9"'))
        return fallback();
      if (!video.src) video.src = source;
      video.play().then(check).catch(fallback);
    }
    video.addEventListener("error", fallback);
    reduce.addEventListener("change", play);
    play();
    return () => {
      cancelled = true;
      reduce.removeEventListener("change", play);
      video.removeEventListener("error", fallback);
      video.removeAttribute("src");
      video.load();
    };
  }, [source]);
  return (
    <span className="mango-branch" aria-hidden="true">
      <video key={source} ref={ref} muted loop playsInline preload="none" />
      <img
        src="/assets/mango-branch-still.png"
        width="360"
        height="360"
        alt=""
      />
    </span>
  );
}
