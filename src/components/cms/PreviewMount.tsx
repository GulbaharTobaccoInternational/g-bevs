"use client";
import { useEffect } from "react";

/** The parent portal must wait until this iframe has finished hydrating. */
export function PreviewMount() {
  useEffect(() => {
    const root = document.getElementById("preview-root")!;
    root.dataset.ready = "true";
    window.frameElement?.dispatchEvent(new Event("gbevs-preview-ready"));
  }, []);
  return <div id="preview-root" />;
}
