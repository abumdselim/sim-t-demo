const swatches = [
  { name: "background", token: "--background", note: "Cool paper" },
  { name: "foreground", token: "--foreground", note: "Deep navy ink" },
  { name: "card", token: "--card", note: "Raised surface" },
  { name: "popover", token: "--popover", note: "Overlays" },
  { name: "primary", token: "--primary", note: "Confident blue accent" },
  { name: "primary-foreground", token: "--primary-foreground", note: "On primary" },
  { name: "secondary", token: "--secondary", note: "Quiet surface" },
  { name: "muted", token: "--muted", note: "Subtle fill" },
  { name: "muted-foreground", token: "--muted-foreground", note: "Secondary text" },
  { name: "accent", token: "--accent", note: "Hover surfaces" },
  { name: "border", token: "--border", note: "Lines" },
  { name: "input", token: "--input", note: "Control borders" },
  { name: "ring", token: "--ring", note: "Focus" },
  { name: "destructive", token: "--destructive", note: "Error" },
  { name: "success", token: "--success", note: "Confirmations — calm green" },
  { name: "warning", token: "--warning", note: "Caution" },
  { name: "signal", token: "--signal", note: "RESERVED: standby dot" },
  { name: "signal-strong", token: "--signal-strong", note: "RESERVED: standby text" },
] as const

function DemoColors() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {swatches.map((swatch) => (
        <div
          key={swatch.token}
          className="border-border bg-card shadow-elev-1 rounded-lg border p-2"
        >
          <div
            aria-hidden="true"
            className="border-border h-14 rounded-md border"
            style={{ background: `var(${swatch.token})` }}
          />
          <p className="text-foreground mt-2 text-xs font-semibold">{swatch.name}</p>
          <p className="text-muted-foreground text-xs">{swatch.note}</p>
        </div>
      ))}
    </div>
  )
}

export { DemoColors }
