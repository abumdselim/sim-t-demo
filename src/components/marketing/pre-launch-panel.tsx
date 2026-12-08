import Link from "next/link"
import { ClockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * Shared panel for the sign-in and sign-up pages during the
 * foundation phase, before accounts exist (auth lands in a later
 * phase). It states the real product state plainly.
 */
function PreLaunchPanel({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 md:py-24">
      <div className="border-border bg-card shadow-elev-1 rounded-xl border p-6 sm:p-8">
        <span className="bg-muted text-muted-foreground flex size-11 items-center justify-center rounded-full">
          <ClockIcon className="size-5" aria-hidden="true" />
        </span>
        <h1 className="font-display mt-4 text-xl font-bold">{title}</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{body}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="outline" asChild>
            <Link href="/how-it-works">How it works</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/browse">Find talent</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

export { PreLaunchPanel }
