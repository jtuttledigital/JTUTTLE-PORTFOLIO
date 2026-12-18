type ProgressStep = { title: string; description: string };

const progression: Record<string, ProgressStep[]> = {
  field: [
    {
      title: "Keep the alert in motion",
      description: "The amber particles move with the rest of the field so the alert stays connected to the department it affects.",
    },
    {
      title: "Change the question at each scale",
      description: "The first preview shows a department’s people, devices, and alerts. Each step reveals a narrower view until the two events on the unknown laptop explain the warning.",
    },
    {
      title: "Keep a way back",
      description: "Selected particles unfold as their neighbors fade. Going back restores the previous angle and zoom so the investigator can pick up where they left off.",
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
            <span className="text-[11px] font-mono text-neutral-400">0{index + 1}</span>
            <h3 className="mt-2 text-[15px] font-semibold text-neutral-100">{step.title}</h3>
            <p className={`mt-2 text-[14px] leading-[1.7143] text-neutral-300 ${slug === "signal" ? "max-w-[70ch]" : ""}`}>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
