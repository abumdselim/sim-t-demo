import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6 md:py-28">
      <p className="font-display text-primary text-6xl font-extrabold">404</p>
      <h1 className="font-display mt-4 text-xl font-bold">
        This page isn&rsquo;t on the roster
      </h1>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        The address may be mistyped, or the page may have moved. The roster and the
        guide are both a click away.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/browse">Find talent</Link>
        </Button>
      </div>
    </div>
  )
}
