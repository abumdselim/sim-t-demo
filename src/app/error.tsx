"use client"

import Link from "next/link"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Surface the error for server logging; a logging pipeline is
    // wired in a later phase.
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 md:py-28">
      <h1 className="font-display text-xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        An unexpected error interrupted this page. Trying again usually fixes it — if it
        keeps happening, it is on us, not you.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  )
}
