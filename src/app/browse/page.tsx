import type { Metadata } from "next"
import Link from "next/link"
import { SearchX } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Find talent",
  description:
    "Browse the Standby.im roster of professionals who are standby right now.",
}

/**
 * The roster. Until profiles exist (database and search land in a
 * later phase) this page renders the product's genuine first-use
 * empty state.
 */
export default function BrowsePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <header className="max-w-2xl">
        <h1 className="font-display text-display-sm sm:text-display-md font-extrabold">
          Find talent
        </h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          Search the roster by profession, location, and rate — and see at a glance who
          is standby right now.
        </p>
      </header>

      <EmptyState
        className="mt-10"
        icon={SearchX}
        title="The roster is opening"
        description="Standby.im is in its foundation phase, so no profiles are listed yet. The first professionals will appear here as soon as profiles open. Set up your account to be in the first wave."
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/signup">Get started</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/how-it-works">How it works</Link>
            </Button>
          </div>
        }
      />
    </div>
  )
}
