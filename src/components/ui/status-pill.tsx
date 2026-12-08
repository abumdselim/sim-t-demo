import { cn } from "cn"
import { availabilityLabels, type AvailabilityStatus } from "@/types"

/**
 * StatusPill — the signature component of Standby.im.
 *
 * It renders a professional's live availability. "Standby" uses the
 * RESERVED signal-green tokens (the dot breathes); "Hired" is a quiet
 * neutral pill. The status is always conveyed by text as well as
 * color, and the animation stops under `prefers-reduced-motion`.
 *
 * Usage rule: the signal green must appear only where a live standby
 * state is shown (this pill and the directory status indicators).
 */
function StatusPill({
  status,
  size = "md",
  meta,
  className,
}: {
  status: AvailabilityStatus
  size?: "sm" | "md" | "lg"
  /** Optional muted detail, e.g. "since 2 Dec". */
  meta?: string
  className?: string
}) {
  const isStandby = status === "standby"

  return (
    <span
      data-slot="status-pill"
      data-status={status}
      data-size={size}
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        "data-[size=sm]:h-6 data-[size=sm]:px-2 data-[size=sm]:text-xs",
        "data-[size=md]:h-7 data-[size=md]:px-2.5 data-[size=md]:text-sm",
        "data-[size=lg]:h-8 data-[size=lg]:px-3 data-[size=lg]:text-sm",
        isStandby
          ? "border-signal/30 bg-signal/10 text-signal-strong"
          : "border-border bg-muted text-muted-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block shrink-0 rounded-full",
          "data-[size=lg]:size-2.5 data-[size=md]:size-2 data-[size=sm]:size-1.5",
          isStandby
            ? "animate-breathe bg-signal motion-reduce:animate-none"
            : "bg-muted-foreground/60",
        )}
        data-size={size}
      />
      {availabilityLabels[status]}
      {meta ? <span className="font-normal opacity-60">{meta}</span> : null}
    </span>
  )
}

export { StatusPill }
