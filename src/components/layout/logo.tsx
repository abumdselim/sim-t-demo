import Link from "next/link"
import { site } from "@/lib/site"
import { cn } from "cn"

/**
 * Brand wordmark. The dot echoes the live status indicator, but stays
 * in the accent blue — signal green is reserved for the standby state.
 */
function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} — home`}
      className={cn(
        "focus-visible:ring-ring inline-flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2",
        className,
      )}
    >
      <span aria-hidden="true" className="bg-primary size-2 rounded-full" />
      <span className="font-display text-foreground text-lg font-extrabold tracking-tight">
        standby<span className="text-muted-foreground">.im</span>
      </span>
    </Link>
  )
}

export { Logo }
