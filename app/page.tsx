// app/page.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Header } from "@/components/Header";
import { ProjectGrid } from "@/components/ProjectGrid";
import { ProjectExpanded } from "@/components/ProjectExpanded";
import { LayoutGrid } from "@/components/LayoutGrid";
import { projects } from "@/lib/projects";
import { RAIL_X_PADDING_CLASS } from "@/lib/layout";

type PortfolioEntry = { id: string; fromIndex?: boolean };
type RestoreTarget = { scrollY: number; card?: string; focusMain?: boolean; scrollToCard?: boolean };
const scrollPositions = new Map<string, number>();

function readScroll(id: string) {
  try {
    const value = sessionStorage.getItem(`portfolio-scroll:${id}`);
    if (value !== null) return Number(value) || 0;
  } catch { /* The in-memory fallback still supports this session. */ }
  return scrollPositions.get(id) ?? 0;
}

function saveScroll(id: string, scrollY: number) {
  scrollPositions.set(id, scrollY);
  try { sessionStorage.setItem(`portfolio-scroll:${id}`, String(scrollY)); } catch { /* Storage may be unavailable. */ }
}

function newEntry(): PortfolioEntry {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
}

function currentEntry(): PortfolioEntry {
  const state = window.history.state;
  if (state?.portfolio?.id) return state.portfolio as PortfolioEntry;
  const entry = newEntry();
  window.history.replaceState({ ...state, portfolio: entry }, "", window.location.href);
  return entry;
}

function projectFromUrl() {
  const slug = new URL(window.location.href).searchParams.get("project");
  return slug && projects.some((project) => project.slug === slug) ? slug : null;
}

export default function HomePage() {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [missingProject, setMissingProject] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const lastProjectRef = useRef<string | null>(null);
  const restoreRef = useRef<RestoreTarget | null>(null);

  useEffect(() => {
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");
    if (!header || !footer) return;
    const update = () => {
      document.documentElement.style.setProperty("--portfolio-header-height", `${header.offsetHeight}px`);
      document.documentElement.style.setProperty("--portfolio-footer-height", `${footer.offsetHeight}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const activeProject = useMemo(() => {
    if (!activeSlug) return null;
    return projects.find((p) => p.slug === activeSlug) ?? null;
  }, [activeSlug]);

  const projectOpen = Boolean(activeProject);

  useEffect(() => {
    const priorRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    function syncLocation(initial = false) {
      const url = new URL(window.location.href);
      const requested = url.searchParams.get("project");
      const slug = projectFromUrl();
      const entry = currentEntry();
      setMissingProject(requested !== null && !slug);
      if (requested !== null && !slug) {
        url.searchParams.delete("project");
        window.history.replaceState(window.history.state, "", url);
      }
      restoreRef.current = {
        scrollY: readScroll(entry.id),
        card: !slug ? lastProjectRef.current ?? undefined : undefined,
        focusMain: Boolean(slug),
      };
      if (slug) lastProjectRef.current = slug;
      setActiveSlug(slug);
      // On initial index load there is no state transition to trigger the restore effect.
      if (initial && !slug) restoreRef.current = null;
    }

    function savePosition() { saveScroll(currentEntry().id, window.scrollY); }
    function onPopState() { syncLocation(); }
    syncLocation(true);
    mainRef.current?.setAttribute("data-portfolio-ready", "true");
    window.addEventListener("scroll", savePosition, { passive: true });
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("scroll", savePosition);
      window.removeEventListener("popstate", onPopState);
      window.history.scrollRestoration = priorRestoration;
    };
  }, []);

  useEffect(() => {
    const target = restoreRef.current;
    if (!target) return;
    restoreRef.current = null;
    const frame = requestAnimationFrame(() => {
      const focusTarget = target.card ? document.getElementById(`project-card-${target.card}`) : target.focusMain ? mainRef.current : null;
      const headerHeight = document.querySelector("header")?.offsetHeight ?? 80;
      const top = target.scrollToCard && focusTarget ? Math.max(0, focusTarget.getBoundingClientRect().top + window.scrollY - headerHeight - 16) : target.scrollY;
      window.scrollTo({ top, left: 0, behavior: "instant" });
      focusTarget?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSlug]);

  function openProject(slug: string) {
    saveScroll(currentEntry().id, window.scrollY);
    const entry = { ...newEntry(), fromIndex: true };
    const url = new URL(window.location.href);
    url.searchParams.set("project", slug);
    window.history.pushState({ ...window.history.state, portfolio: entry }, "", url);
    lastProjectRef.current = slug;
    setMissingProject(false);
    restoreRef.current = { scrollY: 0, focusMain: true };
    setActiveSlug(slug);
  }

  function closeProject() {
    if (currentEntry().fromIndex) {
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("project");
    window.history.replaceState({ ...window.history.state, portfolio: newEntry() }, "", url);
    restoreRef.current = { scrollY: 0, card: activeSlug ?? undefined, scrollToCard: true };
    setActiveSlug(null);
  }

  return (
    <>
      <Header
        projectOpen={projectOpen}
        onCloseProject={closeProject}
      />

      <main ref={mainRef} tabIndex={-1} className="portfolio-main relative z-20 w-full min-h-screen outline-none" style={{ paddingTop: "var(--portfolio-header-height, 80px)" }}>
        {activeProject ? (
          <ProjectExpanded
            project={activeProject}
            onClose={closeProject}
          />
        ) : (
          <>
              {missingProject ? <p role="status" className={`${RAIL_X_PADDING_CLASS} pt-6 text-sm text-neutral-300`}>That project could not be found. Browse the selected work below.</p> : null}
              {/* ABOUT / EXPERIENCE */}
              <LayoutGrid mdCols={6} pxClassName={RAIL_X_PADDING_CLASS} className="mb-14 text-sm gap-y-12">
                {/* ABOUT — cols 1–3 */}
                <div className="md:col-span-3 rounded-xl bg-panel/95 py-6 md:py-8 md:pr-12">
                  <div className="grid gap-y-5">
                    <h1 className="text-[11px] font-mono tracking-[0.25em] meta-kicker">
                      ABOUT
                    </h1>

                    <div className="max-w-[66ch] space-y-5 text-[15px] leading-[1.8667] text-neutral-200">
                      <p>
                        I design tools, interfaces, and systems that make{" "}
                        <span className="font-semibold text-neutral-50">complex technology usable</span>.
                        My work spans product design, visual systems, and prototyping, with a focus
                        on building{" "}
                        <span className="font-semibold text-neutral-50">real, functional experiences</span>{" "}
                        - from AI-assisted workflows to operational tools and interactive media.
                      </p>
                      <p>
                        My background includes agency work, Microsoft media systems, and building and
                        running my own company, where I designed{" "}
                        <span className="font-semibold text-neutral-50">products end-to-end</span> - from
                        brand and UI to the workflows behind them. Today, I focus on
                        design-technologist work at the intersection of design, engineering, and AI,
                        shaping tools and interfaces that{" "}
                        <span className="font-semibold text-neutral-50">cut through complexity</span>{" "}
                        and turn powerful systems into clear, usable experiences.
                      </p>
                    </div>
                  </div>
                </div>


                <div className="md:col-span-3 rounded-xl bg-panel/95 py-6 md:py-8">
                  <h2 className="mb-6 text-[11px] font-mono tracking-[0.25em] meta-kicker">
                    EXPERIENCE INDEX
                  </h2>

                  <div className="grid gap-y-7">
                    <div className="grid gap-y-1.5">
                      <div className="grid gap-y-1 xl:flex xl:items-baseline xl:gap-2.5">
                        <div className="text-[16px] leading-tight font-medium text-neutral-100">Independent</div>
                        <span aria-hidden className="hidden xl:inline text-neutral-600">|</span>
                        <div className="text-[11px] font-mono tracking-[0.2em] text-neutral-400 uppercase">
                          Product Designer
                        </div>
                      </div>
                      <div className="text-[15px] leading-[1.6] text-neutral-300">
                        Systems, interaction, and AI-enabled tools.
                      </div>
                    </div>

                    <div className="grid gap-y-1.5">
                      <div className="grid gap-y-1 xl:flex xl:items-baseline xl:gap-2.5">
                        <div className="text-[16px] leading-tight font-medium text-neutral-100">Alto Moving</div>
                        <span aria-hidden className="hidden xl:inline text-neutral-600">|</span>
                        <div className="text-[11px] font-mono tracking-[0.2em] text-neutral-400 uppercase">
                          Founder & Product Lead
                        </div>
                      </div>
                      <div className="text-[15px] leading-[1.6] text-neutral-300">
                        Product direction, brand systems, and automation.
                      </div>
                    </div>

                    <div className="grid gap-y-1.5">
                      <div className="grid gap-y-1 xl:flex xl:items-baseline xl:gap-2.5">
                        <div className="text-[16px] leading-tight font-medium text-neutral-100">Microsoft (Media Acquisitions Digital Studio)</div>
                        <span aria-hidden className="hidden xl:inline text-neutral-600">|</span>
                        <div className="text-[11px] font-mono tracking-[0.2em] text-neutral-400 uppercase">
                          Digital Production Artist
                        </div>
                      </div>
                      <div className="text-[15px] leading-[1.6] text-neutral-300">
                        Motion, interaction, and media systems.
                      </div>
                    </div>

                    <div className="grid gap-y-1.5">
                      <div className="grid gap-y-1 xl:flex xl:items-baseline xl:gap-2.5">
                        <div className="text-[16px] leading-tight font-medium text-neutral-100">Agencies (Morse Best Innovation, Virgen)</div>
                        <span aria-hidden className="hidden xl:inline text-neutral-600">|</span>
                        <div className="text-[11px] font-mono tracking-[0.2em] text-neutral-400 uppercase">
                          Designer
                        </div>
                      </div>
                      <div className="text-[15px] leading-[1.6] text-neutral-300">
                        Prototypes, UX systems, and narrative-driven product work.
                      </div>
                    </div>
                  </div>
                </div>
              </LayoutGrid>

              {/* SELECTED WORK */}
              <LayoutGrid pxClassName={RAIL_X_PADDING_CLASS} className="gap-y-[15px]">
                <div className="md:col-span-3">
                  <div>
                    <div className="text-[11px] font-mono tracking-[0.25em] meta-kicker">SELECTED WORK</div>
                    <h2 className="mt-2.5 text-[1.6rem] leading-tight tracking-tight font-semibold text-neutral-100">
                      Selected Work — Systems, Tools, and Interfaces
                    </h2>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <ProjectGrid onSelect={openProject} />
                </div>
              </LayoutGrid>

          </>
        )}
      </main>
    </>
  );
}
