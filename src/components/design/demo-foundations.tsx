const spacingSteps = [
  { utility: "p-1", px: "4px" },
  { utility: "p-2", px: "8px" },
  { utility: "p-3", px: "12px" },
  { utility: "p-4", px: "16px" },
  { utility: "p-6", px: "24px" },
  { utility: "p-8", px: "32px" },
  { utility: "p-12", px: "48px" },
  { utility: "p-16", px: "64px" },
] as const

const radii = [
  { name: "radius-sm", token: "var(--radius-sm)" },
  { name: "radius-md", token: "var(--radius-md)" },
  { name: "radius-lg", token: "var(--radius-lg)" },
  { name: "radius-xl", token: "var(--radius-xl)" },
  { name: "radius-2xl", token: "var(--radius-2xl)" },
] as const

function DemoFoundations() {
  return (
    <div className="space-y-10">
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Spacing — 4px scale
        </p>
        <div className="mt-4 space-y-2">
          {spacingSteps.map((step) => (
            <div key={step.utility} className="flex items-center gap-3">
              <span className="text-muted-foreground w-16 text-xs">{step.px}</span>
              <span
                aria-hidden="true"
                className="bg-primary h-3 rounded-sm"
                style={{ width: step.px }}
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Radii — calm, 8px base
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {radii.map((radius) => (
            <div key={radius.name} className="text-center">
              <div
                aria-hidden="true"
                className="border-primary/60 bg-primary/10 size-16 border-2"
                style={{ borderRadius: radius.token }}
              />
              <p className="text-muted-foreground mt-1.5 text-xs">{radius.name}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Elevation
        </p>
        <div className="mt-4 grid max-w-xl grid-cols-3 gap-4">
          <div aria-hidden="true" className="bg-card shadow-elev-1 rounded-lg p-4">
            <p className="text-center text-xs font-medium">elev-1</p>
          </div>
          <div aria-hidden="true" className="bg-card shadow-elev-2 rounded-lg p-4">
            <p className="text-center text-xs font-medium">elev-2</p>
          </div>
          <div aria-hidden="true" className="bg-card shadow-elev-3 rounded-lg p-4">
            <p className="text-center text-xs font-medium">elev-3</p>
          </div>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Motion — the standby signal breathes; disabled under prefers-reduced-motion
        </p>
        <div className="border-signal/30 bg-signal/10 mt-4 flex items-center gap-3 rounded-lg border px-4 py-3">
          <span
            aria-hidden="true"
            className="bg-signal animate-breathe size-3 rounded-full motion-reduce:animate-none"
          />
          <span className="text-signal-strong text-sm font-medium">Available now</span>
        </div>
      </div>
    </div>
  )
}

export { DemoFoundations }
