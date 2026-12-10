type ProgressStep = { title: string; description: string };

const progression: Record<string, ProgressStep[]> = {
  signal: [
    {
      title: "A continuous form",
      description: "The first studies built one evolving trace from shared geometry, timing, and persistence. Attention and resolution could feel distinct while retaining the same visual identity.",
    },
    {
      title: "From motion to a system",
      description: "Observable interaction events were separated from expression and rendering. The Lab makes behaviors and controlled expression studies available for comparison and refinement.",
    },
    {
      title: "Conversation and recovery",
      description: "The current public prototype uses scripted replies to make interruption and retry repeatable without an account, microphone, or API key. A local voice adapter is implemented and tested with simulated media and provider events; real microphone and speaker validation remains open.",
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
            <span className="text-[11px] font-mono text-neutral-500">0{index + 1}</span>
            <h3 className="mt-2 text-[15px] font-semibold text-neutral-100">{step.title}</h3>
            <p className="mt-2 text-[14px] leading-6 text-neutral-300">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
