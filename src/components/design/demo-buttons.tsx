"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRightIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

function DemoButtons() {
  const [loading, setLoading] = useState(false)

  const simulatePending = () => {
    setLoading(true)
    window.setTimeout(() => setLoading(false), 2000)
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Variants
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button>Get started</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Remove profile</Button>
          <Button variant="link" asChild>
            <Link href="/how-it-works">Read the guide</Link>
          </Button>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Sizes — 36px default, 40px large
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">
            Large
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </Button>
          <Button size="icon" aria-label="Add to roster">
            <PlusIcon aria-hidden="true" />
          </Button>
          <Button size="icon-sm" variant="outline" aria-label="Add to roster">
            <PlusIcon aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          States — disabled and pending
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button disabled>Disabled</Button>
          <Button loading={loading} onClick={simulatePending}>
            {loading ? "Sending request…" : "Send contact request"}
          </Button>
          <Button variant="outline" disabled>
            Disabled outline
          </Button>
        </div>
        <p className="text-muted-foreground mt-2 text-xs">
          The pending state shows a spinner, sets aria-busy, and blocks re-submission.
        </p>
      </div>
    </div>
  )
}

export { DemoButtons }
