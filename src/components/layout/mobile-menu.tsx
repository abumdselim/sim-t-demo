"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { LogOutIcon } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Logo } from "./logo"
import { mainNav, site } from "@/lib/site"
import type { HeaderUser } from "./site-header"

/**
 * Slide-over menu for small screens, opened from the header's menu
 * button. Links close the sheet on navigation.
 */
function MobileMenu({
  open,
  onOpenChange,
  sessionUser,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  sessionUser: HeaderUser | null
}) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const linkClass =
    "block rounded-lg px-3 py-2.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground"

  async function signOut() {
    setSigningOut(true)
    try {
      const csrf = await fetch("/api/auth/csrf").then(
        (r) => r.json() as Promise<{ csrfToken: string }>,
      )
      await fetch("/api/auth/signout", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          csrfToken: String(csrf.csrfToken ?? ""),
          callbackUrl: "/",
        }),
      })
      onOpenChange(false)
      router.push("/")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-80 gap-0">
        <SheetHeader className="border-b">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Standby.im navigation</SheetDescription>
          <Logo />
        </SheetHeader>

        <nav aria-label="Main" className="flex flex-col gap-1 p-3">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass}
              onClick={() => onOpenChange(false)}
            >
              {item.label}
              <span className="text-muted-foreground mt-0.5 block text-xs font-normal">
                {item.description}
              </span>
            </Link>
          ))}
        </nav>

        <Separator />

        <nav aria-label="Account" className="flex flex-col gap-2 p-4">
          {sessionUser ? (
            <>
              <p className="text-muted-foreground px-1 text-sm">
                Signed in as{" "}
                <span className="text-foreground font-medium">
                  {sessionUser.name ?? sessionUser.email}
                </span>
              </p>
              <button
                type="button"
                className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border text-sm font-medium outline-none focus-visible:ring-2"
                onClick={signOut}
                disabled={signingOut}
              >
                <LogOutIcon aria-hidden="true" className="size-4" />
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-9 w-full items-center justify-center rounded-lg border text-sm font-medium outline-none focus-visible:ring-2"
                onClick={() => onOpenChange(false)}
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-ring inline-flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium outline-none focus-visible:ring-2"
                onClick={() => onOpenChange(false)}
              >
                Get started
              </Link>
            </>
          )}
        </nav>

        <p className="text-muted-foreground mt-auto p-4 text-xs">
          {site.name} — {site.tagline}
        </p>
      </SheetContent>
    </Sheet>
  )
}

export { MobileMenu }
