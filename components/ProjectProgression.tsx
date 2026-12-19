import { HaloDetail } from "./HaloHero";

type ProgressStep = { title: string; description: string };

const progression: Record<string, ProgressStep[]> = {
  field: [
    {
      title: "Spot the alert",
      description: "The ring distorts as risk rises. A circle follows the affected cluster so the analyst can select it while the particles move.",
    },
    {
      title: "Find the unfamiliar device",
      description: "The alert leads to Maya Chen in Finance. Her device list flags an unknown laptop alongside her work laptop and phone.",
    },
    {
      title: "Inspect the activity",
      description: "The new laptop opened 18 finance files just 34 seconds after sign-in. The analyst can review the event and ask HALO for context.",
    },
  ],
  signal: [
    {
      title: "A continuous form",
      description: "Early studies used shared geometry, timing, and persistence to give each interaction state a distinct expression while retaining one visual identity.",
    },
    {
      title: "From motion to a system",
      description: "Interaction events were separated from expression and rendering. The earlier system capture shows the controls used to compare and tune behaviors.",
    },
    {
      title: "Conversation and recovery",
      description: "The current public demo uses scripted replies to make interruption and retry repeatable. A local voice adapter has been tested with simulated media and provider events; real microphone and speaker validation remains open.",
    },
  ],
  "brand-designer": [
    {
      title: "Exploring identity",
      description: "Early versions brought palette, typography, and logo exploration together in one workspace, making it possible to see choices as a connected identity.",
    },
    {
      title: "More intentional control",
      description: "Curation, locks, semantic color roles, and explicit preview and apply decisions made exploration more deliberate. Reusable design guidance informed the campaign composition and workspace refinement.",
    },
    {
      title: "A usable system",
      description: "The current workflow connects type specimens, palettes, logo assets, and an editable campaign hero. Applied appearance lets the workspace reflect the identity, while ZIP exports carry tokens and a PDF board. Provider generation was checked with fixtures; live generation quality remains unverified.",
    },
  ],
};

export function ProjectProgression({ slug }: { slug: string }) {
  const steps = progression[slug];
  if (!steps) return null;

  return (
    <section aria-labelledby="project-progression-title" className="mt-10 border-t border-neutral-800 pt-8">
      <h2 id="project-progression-title" className="text-[11px] font-mono tracking-[0.25em] meta-kicker">
        PROGRESSION
      </h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {steps.map((step, index) => (
          <div key={step.title}>
            {slug === "field" ? <HaloDetail scene={["alert", "identity", "event"][index]} label={step.title} /> : null}
            <span className="text-[11px] font-mono text-neutral-400">0{index + 1}</span>
            <h3 className="mt-2 text-[15px] font-semibold text-neutral-100">{step.title}</h3>
            <p className={`mt-2 text-[14px] leading-[1.7143] text-neutral-300 ${slug === "signal" ? "max-w-[70ch]" : ""}`}>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
