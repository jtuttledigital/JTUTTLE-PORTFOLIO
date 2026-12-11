// components/Header.tsx
import { LayoutGrid } from "./LayoutGrid";
import { LogoCube } from "./LogoCube";
import { RAIL_X_PADDING_CLASS } from "@/lib/layout";

type HeaderProps = {
  projectOpen?: boolean;
  onCloseProject?: () => void;
};

const roleClassName = "font-mono text-[11px] leading-[1.35] tracking-[0.2em] text-neutral-400 uppercase";

export function Header({ projectOpen = false, onCloseProject }: HeaderProps) {
  const logoPaddingClassName = RAIL_X_PADDING_CLASS;

  return (
    <header className="portfolio-header fixed inset-x-0 top-0 z-50 w-full border-b border-neutral-800/90 backdrop-blur-md header-content-shadow" style={{ backgroundColor: "color-mix(in srgb, var(--surface-chrome) 90%, transparent)" }}>
      {/* MOBILE */}
      <div className={`header-mobile md:hidden ${logoPaddingClassName}`}>
        <div className="min-h-20 py-2 flex items-center gap-4 min-w-0">
          {/* Logo and identity */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="inline-flex shrink-0 items-center">
              <LogoCube size={60} />
            </div>
            <div className="header-identity-copy min-w-0">
              <span className="block text-base font-semibold text-neutral-200 tracking-tight">
                John Tuttle
              </span>
              <span className={`${roleClassName} block [overflow-wrap:anywhere]`}>
                PRODUCT DESIGNER
              </span>
            </div>
          </div>

          {/* Spacer / Close */}
          <div className="ml-auto flex shrink-0 items-center">
            {projectOpen ? (
              <button
                type="button"
                onClick={onCloseProject}
                aria-label="Close project"
                className="
                  inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700/80
                  text-neutral-200
                  transition-colors
                  hover:[color:var(--accent)] hover:[background-color:var(--accent-bg)] hover:[border-color:var(--accent-border)]
                  focus-visible:[color:var(--accent)] focus-visible:[background-color:var(--accent-bg)]
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
                "
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    d="M6.225 4.811a1 1 0 0 1 1.414 0L12 9.172l4.361-4.361a1 1 0 1 1 1.414 1.414L13.414 10.586l4.361 4.361a1 1 0 0 1-1.414 1.414L12 12l-4.361 4.361a1 1 0 0 1-1.414-1.414l4.361-4.361-4.361-4.361a1 1 0 0 1 0-1.414Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            ) : (
              <div className="h-10 w-10" aria-hidden="true" />
            )}
          </div>
        </div>
      </div>

      {/* DESKTOP */}
      <LayoutGrid
        mdCols={6}
        pxClassName={logoPaddingClassName}
        className="header-desktop hidden md:grid items-center min-h-20 py-2 text-sm"
      >
        {/* Cols 1–3: Logo (pause/resume only) + Name (static) */}
        <div className="md:col-span-3 flex h-full items-center gap-3">
          <div className="inline-flex items-center">
            <LogoCube size={60} />
          </div>


          <span className="text-base font-semibold text-neutral-200 tracking-tight">
            John Tuttle
          </span>
        </div>

        {/* Col 4: Role */}
        <div className={`${roleClassName} md:col-span-1 flex h-full min-w-0 items-center [overflow-wrap:anywhere]`}>
          PRODUCT DESIGNER
        </div>

        {/* Col 5: Location */}
        <div className="md:col-span-1 flex h-full min-w-0 items-center font-mono text-[11px] leading-[1.35] tracking-[0.14em] text-neutral-400 uppercase [overflow-wrap:anywhere]">
          Olympia, WA
        </div>

        {/* Col 6: Close */}
        <div className="md:col-span-1 flex h-full items-center justify-end">
          {projectOpen ? (
            <button
              type="button"
              onClick={onCloseProject}
              aria-label="Close project"
              className="
                inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700/80
                text-neutral-200
                transition-colors
                hover:[color:var(--accent)] hover:[background-color:var(--accent-bg)] hover:[border-color:var(--accent-border)]
                focus-visible:[color:var(--accent)] focus-visible:[background-color:var(--accent-bg)]
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  d="M6.225 4.811a1 1 0 0 1 1.414 0L12 9.172l4.361-4.361a1 1 0 1 1 1.414 1.414L13.414 10.586l4.361 4.361a1 1 0 0 1-1.414 1.414L12 12l-4.361 4.361a1 1 0 0 1-1.414-1.414l4.361-4.361-4.361-4.361a1 1 0 0 1 0-1.414Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          ) : (
            <div className="h-10 w-10" aria-hidden="true" />
          )}
        </div>
      </LayoutGrid>
    </header>
  );
}
