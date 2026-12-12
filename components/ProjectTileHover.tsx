"use client";

import { useEffect, useRef } from "react";
import { attachProjectTileHover } from "@/lib/projectTileHover";

export function ProjectTileHover() {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const card = container?.closest<HTMLAnchorElement>("a");
    if (!container || !card) return;

    return attachProjectTileHover(card, container);
  }, []);

  return <span ref={containerRef} className="project-tile-hover" aria-hidden="true" />;
}
