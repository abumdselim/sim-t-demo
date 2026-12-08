function DemoTypography() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Display — Manrope
        </p>
        <div className="mt-4 space-y-4">
          <p className="font-display text-display-lg font-extrabold">
            The roster, live.
          </p>
          <p className="font-display text-display-md font-bold">The roster, live.</p>
          <p className="font-display text-display-sm font-bold">The roster, live.</p>
        </div>
      </div>
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Body and UI — Inter
        </p>
        <div className="mt-4 space-y-3">
          <p className="text-base font-normal">
            Body base — professionals publish a profile and a live status; hirers search
            the roster and reach out directly.
          </p>
          <p className="text-sm font-medium">UI medium — labels and buttons</p>
          <p className="text-muted-foreground text-sm">
            Secondary text — descriptions, helpers, and captions.
          </p>
          <p className="text-muted-foreground text-xs">
            Caption — timestamps, legal lines, and meta detail.
          </p>
        </div>
      </div>
    </div>
  )
}

export { DemoTypography }
