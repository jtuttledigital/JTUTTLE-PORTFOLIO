"use client";

import { useEffect, useRef } from "react";

export function HaloHero() {
  const preview = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const iframe = preview.current;
    const frame = iframe?.parentElement;
    if (!iframe || !frame) return;
    // Keep the full desktop rail visible even when the project is viewed on a phone.
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (!width) return;
      const viewport = Math.max(1024, Math.round(width));
      iframe.style.width = viewport + "px";
      iframe.style.height = Math.round(viewport * 0.625) + "px";
      iframe.style.transform = "scale(" + width / viewport + ")";
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  return (
    <a href="/halo.html" target="_blank" rel="noreferrer"
      className="relative block aspect-[16/10] w-full overflow-hidden bg-white"
      aria-label="Open the interactive HALO security monitor in a new tab">
      <iframe
        ref={preview}
        title="HALO security monitor in its healthy state"
        src="/halo.html"
        tabIndex={-1}
        aria-hidden="true"
        inert
        style={{ position: "absolute", inset: 0, border: 0, maxWidth: "none",
          pointerEvents: "none", transformOrigin: "top left", width: "100%", height: "100%" }}
      />
    </a>
  );
}

export function HaloDetail({scene, label}: {scene: string; label: string}) {
  const preview = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const iframe = preview.current;
    const frame = iframe?.parentElement;
    if (!iframe || !frame) return;
    const observer = new ResizeObserver(([entry]) => {
      iframe.style.transform = "scale(" + entry.contentRect.width / 400 + ")";
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  return (
    <div role="img" aria-label={label} className="relative mb-4 aspect-square w-full overflow-hidden rounded-xl bg-white">
      <iframe ref={preview} title={label} src={"/halo.html#" + scene}
        tabIndex={-1} aria-hidden="true" inert loading="lazy"
        style={{position:"absolute", inset:0, border:0, width:400, height:400,
          pointerEvents:"none", maxWidth:"none", transformOrigin:"top left"}} />
    </div>
  );
}
