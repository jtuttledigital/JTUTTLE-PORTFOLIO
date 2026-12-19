// components/ProjectGrid.tsx
"use client";

import { HaloPreview } from "./HaloPreview";
import Image from "next/image";
import { projects } from "@/lib/projects";
import { LogoCube } from "@/components/LogoCube";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ProjectTileHover } from "@/components/ProjectTileHover";

type ProjectGridProps = {
  onSelect: (slug: string) => void;
};

export function ProjectGrid({ onSelect }: ProjectGridProps) {
  const reducedMotion = useReducedMotion();
  const preferredOrder = ["field", "signal", "brand-designer", "dot-grid", "jt-cube"] as const;
  const orderedProjects = [...projects].sort((a, b) => {
    const aIndex = preferredOrder.indexOf(a.slug as (typeof preferredOrder)[number]);
    const bIndex = preferredOrder.indexOf(b.slug as (typeof preferredOrder)[number]);
    const aRank = aIndex === -1 ? Number.POSITIVE_INFINITY : aIndex;
    const bRank = bIndex === -1 ? Number.POSITIVE_INFINITY : bIndex;
    if (aRank !== bRank) return aRank - bRank;
    return 0;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-[15px]">
      {orderedProjects.map((project) => (
        <a
          key={project.slug}
          id={`project-card-${project.slug}`}
          href={`/?project=${encodeURIComponent(project.slug)}`}
          className="project-tile-card group rounded-xl border border-neutral-700/90 bg-panel/95 shadow-[0_8px_26px_rgba(0,0,0,0.28)]"
          aria-label={`View ${project.title} project`}
          onClick={(event) => {
            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              event.preventDefault();
              onSelect(project.slug);
            }
          }}
        >
          <div className="relative aspect-[16/10] bg-black overflow-hidden border-b border-neutral-800/90">
            {project.slug === "field" ? (
              <HaloPreview />
            ) : project.tileComponent === "LogoCube" ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <LogoCube
                  size={360}
                  fitPadding={0.92}
                  cameraFovDeg={50}
                  cameraOffsetX={-0.16}
                  interactive={false}
                  className="drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]"
                />
              </div>
            ) : (project.tileVideoWebm || project.tileVideoMp4) && !reducedMotion ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="project-tile-video transition-transform duration-200 ease-out group-hover:scale-[1.01]"
                poster={project.tileImage}
              >
                {project.tileVideoWebm ? (
                  <source src={project.tileVideoWebm} type="video/webm" />
                ) : null}
                {project.tileVideoMp4 ? (
                  <source src={project.tileVideoMp4} type="video/mp4" />
                ) : null}
              </video>
            ) : (
              <Image
                src={project.tileImage}
                alt={project.title}
                fill
                unoptimized={project.preserveImageDetail}
                className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.01]"
                sizes="(min-width: 1024px) 33vw, 100vw"
                priority={project.slug === "field" || project.slug === "signal"}
              />
            )}

            <div className="pointer-events-none absolute inset-0 bg-black/8 transition-opacity duration-200 ease-out group-hover:opacity-70" />
          </div>

          <ProjectTileHover />

          {/* Text */}
          <div className="relative z-[2] flex-1 px-6 py-6 flex flex-col justify-between gap-5">
            <div>
              <div className="mb-3 text-[11px] font-mono tracking-[0.23em] text-neutral-400 uppercase">
                {project.category}
              </div>
              <h3 className="text-[17px] leading-tight font-semibold text-neutral-100">
                {project.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-neutral-300">
                {project.subtitle}
              </p>
            </div>

            <div className="cta-tertiary inline-flex items-center gap-2 text-[12px] font-mono tracking-[0.14em] uppercase">
              <span className="relative transition-colors duration-200 ease-out hover:text-[var(--accent-hover)] after:absolute after:left-0 after:-bottom-[2px] after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform after:duration-200 after:ease-out group-hover:after:scale-x-100">
                View project
              </span>
              <span aria-hidden className="transition-transform duration-200 ease-out group-hover:translate-x-[2px]">→</span>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
