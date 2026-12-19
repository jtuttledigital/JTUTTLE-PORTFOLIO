// components/ProjectExpanded.tsx
"use client";

import { HaloHero } from "./HaloHero";
import Image from "next/image";
import Link from "next/link";
import type { Project, ProjectMedia, ProjectFact } from "@/lib/projects";
import { RAIL_X_PADDING_CLASS } from "@/lib/layout";
import { LayoutGrid } from "./LayoutGrid";
import { LogoCube } from "./LogoCube";
import { ProjectProgression } from "./ProjectProgression";
import { useReducedMotion } from "@/lib/useReducedMotion";

type ProjectExpandedProps = {
  project: Project;
  onClose?: () => void;
  onBack?: () => void; // optional legacy support
};

function MediaCard({ media, preserveImageDetail }: { media: ProjectMedia; preserveImageDetail?: boolean }) {
  return (
    <figure
      className={[
        "isolate overflow-hidden rounded-xl border border-neutral-800/90 bg-panel",
        media.span === "full" ? "md:col-span-2" : "md:col-span-1",
      ].join(" ")}
    >
      {/* Always let the image define height (no aspect-box, no crop) */}
      <div className="bg-black">
        <Image
          src={media.src}
          alt={media.alt}
          width={media.width ?? 1600}
          height={media.height ?? 1000}
          unoptimized={preserveImageDetail}
          className="mx-auto block h-auto w-full"
          style={media.displayWidth ? { maxWidth: media.displayWidth } : undefined}
          sizes={
            media.span === "full"
              ? "(min-width: 1024px) 66vw, 100vw"
              : "(min-width: 1024px) 33vw, 100vw"
          }
        />
      </div>

      {media.caption ? (
        <figcaption className="border-t border-neutral-800/90 px-4 py-3 text-[12px] leading-relaxed font-mono text-neutral-400">
          {media.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function FactsGrid({ facts }: { facts: ProjectFact[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {facts.map((f) => (
        <div key={f.label} className="min-w-0">
          <div className="text-[11px] font-mono tracking-[0.25em] meta-kicker">
            {f.label}
          </div>
          <div className="mt-1.5 text-[14px] leading-relaxed text-neutral-100">{f.value}</div>
        </div>
      ))}
    </div>
  );
}

function heroWidthClass(maxWidth: Project["heroMaxWidth"]) {
  switch (maxWidth) {
    case "md":
      return "max-w-[960px]";
    case "lg":
      return "max-w-[1120px]";
    case "xl":
      return "max-w-[1280px]";
    case "none":
      return "max-w-none";
    default:
      return "max-w-none";
  }
}

export function ProjectExpanded({
  project,
  onClose,
  onBack,
}: ProjectExpandedProps) {
  const reducedMotion = useReducedMotion();
  const handleClose = onClose ?? onBack ?? (() => {});

  // Back-compat: if a project still uses supportingImages, treat them as half-width media.
  const fallbackMedia: ProjectMedia[] = (project.supportingImages ?? []).map(
    (src, idx) => ({
      src,
      alt: `${project.title} image ${idx + 1}`,
      span: "half",
      aspect: "landscape",
    })
  );

  const mediaStack =
    project.supportingMedia && project.supportingMedia.length > 0
      ? project.supportingMedia
      : fallbackMedia;

  const heroClass = heroWidthClass(project.heroMaxWidth);
  const centerHero = project.slug === "bing";
  const isSignal = project.slug === "signal";
  const isBrandDesigner = project.slug === "brand-designer";

  return (
    <div className="w-full">
      {/* Hero: prefers component, then video, then image */}
      {project.heroComponent === "LogoCube" ? (
        <LayoutGrid mdCols={12} pxClassName={RAIL_X_PADDING_CLASS} className="pt-5">
          <div className="md:col-span-12">
            <div className={["w-full", heroClass].join(" ")}>
              <div className="flex w-full min-h-[380px] md:min-h-[680px] items-center justify-center overflow-hidden rounded-xl border border-neutral-800/90 bg-panel">
                <LogoCube
                  size={650}
                  responsive
                  fitPadding={1.18}
                  className="drop-shadow-[0_18px_38px_rgba(0,0,0,0.5)]"
                />
              </div>
            </div>
          </div>
        </LayoutGrid>
      ) : (project.heroVideoWebm || project.heroVideoMp4) && !reducedMotion ? (
        <LayoutGrid mdCols={12} pxClassName={RAIL_X_PADDING_CLASS} className="pt-5">
          <div className={["md:col-span-12", centerHero ? "flex justify-center" : ""].join(" ")}>
            <div className={["project-hero-media-wrap", heroClass].join(" ")}>
              <div className="relative">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="project-hero-media"
                  poster={project.heroImage}
                >
                  {project.heroVideoWebm ? (
                    <source src={project.heroVideoWebm} type="video/webm" />
                  ) : null}
                  {project.heroVideoMp4 ? (
                    <source src={project.heroVideoMp4} type="video/mp4" />
                  ) : null}
                </video>
              </div>
            </div>
          </div>
        </LayoutGrid>
      ) : project.slug === "field" ? (
        <LayoutGrid mdCols={12} pxClassName={RAIL_X_PADDING_CLASS} className="pt-5">
          <div className="md:col-span-12">
            <div className="project-hero-media-wrap overflow-hidden rounded-xl"><HaloHero /></div>
          </div>
        </LayoutGrid>
      ) : project.heroImage ? (
        <LayoutGrid mdCols={12} pxClassName={RAIL_X_PADDING_CLASS} className="pt-5">
          <div className={["md:col-span-12", centerHero ? "flex justify-center" : ""].join(" ")}>
            <div className={["project-hero-media-wrap", heroClass].join(" ")}>
              <div className="relative">
                <Image
                  src={project.heroImage}
                  alt={project.title}
                  width={project.heroWidth ?? 3000}
                  height={project.heroHeight ?? 1688}
                  priority
                  unoptimized={project.preserveImageDetail}
                  className="project-hero-media"
                  sizes="100vw"
                />
              </div>
            </div>
            {isSignal || isBrandDesigner ? (
              <p className="mt-3 text-[12px] leading-relaxed font-mono text-neutral-400">
                {isSignal ? "Current public demo, shown as a still." : "Current Applied workspace, shown as a still."}
              </p>
            ) : null}
          </div>
        </LayoutGrid>
      ) : null}

      {/* Shared 3-column grid */}
      <LayoutGrid mdCols={12} pxClassName={RAIL_X_PADDING_CLASS} className="project-content-grid gap-y-12 py-12 text-sm">
        {/* Project identity and actions retain the original sticky rail. */}
        <aside className="project-rail md:col-span-3 md:sticky md:top-[calc(var(--portfolio-header-height,80px)+8px)] self-start min-w-0">
          <div className="mb-2 text-[11px] font-mono tracking-[0.25em] meta-kicker [overflow-wrap:anywhere]">{project.category}</div>
          <h1 className="text-[2rem] md:text-[2.3rem] leading-tight font-semibold tracking-tight text-neutral-100 [overflow-wrap:anywhere]">{project.title}</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-300">{project.subtitle}</p>
          <div className="mt-6 flex flex-col gap-3">
            {project.links?.demo ? <a href={project.links.demo} target="_blank" rel="noreferrer" className="cta cta-primary w-full"><span>Live demo</span><span aria-hidden>→</span></a> : null}
            {project.links?.repo ? <Link href={project.links.repo} target="_blank" rel="noreferrer" className="cta cta-secondary w-full"><span>GitHub repo</span><span aria-hidden>→</span></Link> : null}
            {project.links?.caseStudy ? <Link href={project.links.caseStudy} target="_blank" rel="noreferrer" className="cta cta-secondary w-full"><span>Case study</span><span aria-hidden>→</span></Link> : null}
          </div>
          <button type="button" onClick={handleClose} className="group cta-tertiary mt-9 inline-flex items-center gap-2 text-[12px] font-mono tracking-[0.14em] uppercase">
            <span className="relative transition-colors duration-200 ease-out hover:text-[var(--accent-hover)] after:absolute after:left-0 after:-bottom-[2px] after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform after:duration-200 after:ease-out group-hover:after:scale-x-100">Back to projects</span>
            <span aria-hidden className="transition-transform duration-200 ease-out group-hover:translate-x-[2px]">←</span>
          </button>
        </aside>

        {/* Right stream (cols 2 + 3) */}
        <section className="project-stream md:col-span-9 min-w-0">
          {/* DESCRIPTION */}
          <div className="mb-10">
            <h2 className="text-[11px] font-mono tracking-[0.25em] meta-kicker">
              DESCRIPTION
            </h2>
            <p className="mt-5 text-[15px] leading-[1.8667] text-neutral-200 max-w-[70ch]">
              {project.description}
            </p>
            {project.slug === "field" ? (
              <p className="mt-3 text-[12px] leading-relaxed text-neutral-400">The AI-generated HALO mark is a placeholder for this prototype.</p>
            ) : null}
            {isSignal ? <p className="mt-4 text-[12px] leading-relaxed text-neutral-400">Public demo: scripted conversation, without a microphone or API key.</p> : null}
          </div>

          {/* Facts grid */}
          {project.facts && project.facts.length > 0 ? (
            <div className="mt-8">
              <FactsGrid facts={project.facts} />
            </div>
          ) : null}

          <ProjectProgression slug={project.slug} />

          {/* Media stack */}
          {mediaStack.length > 0 ? (
            <div className="mt-8 grid items-start gap-7 md:grid-cols-2">
              {mediaStack.map((m) => (
                <MediaCard key={`${m.src}-${m.alt}`} media={m} preserveImageDetail={project.preserveImageDetail} />
              ))}
            </div>
          ) : null}

          {/* Conclusion / sources block */}
          {project.conclusion ? (
            <div className="mt-10 border-t border-neutral-800 pt-6">
              <div className={`mt-5 space-y-5 text-[15px] leading-[1.8667] text-neutral-300 ${isSignal ? "max-w-[70ch]" : ""}`}>
                {project.conclusion.split("\n").map((line, idx) => {
                  const t = line.trim();
                  if (!t) return null;

                  if (t === "—" || t === "---") {
                    return <hr key={idx} className="border-neutral-800" />;
                  }

                  const isHeading = /^[A-Z0-9 /&-]{3,}$/.test(t) && t.length <= 32;
                  if (isHeading) {
                    return (
                      <h2
                        key={idx}
                        className="text-[11px] font-mono tracking-[0.25em] meta-kicker"
                      >
                        {t}
                      </h2>
                    );
                  }

                  if (t.startsWith("•")) {
                    return (
                      <ul key={idx} className="list-disc pl-5">
                        <li className="text-neutral-300">{t.slice(1).trim()}</li>
                      </ul>
                    );
                  }

                  return (
                    <p key={idx} className="text-neutral-300">
                      {t}
                    </p>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>
      </LayoutGrid>
    </div>
  );
}
