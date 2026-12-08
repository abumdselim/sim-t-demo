"use client"

import Link from "next/link"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Logo } from "./logo"
import { authNav, mainNav, site } from "@/lib/site"

/**
 * Slide-over menu for small screens, opened from the header's menu
 * button. Links close the sheet on navigation.
 */
function MobileMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const linkClass =
    "block rounded-lg px-3 py-2.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-muted aria-[current=page]:text-foreground"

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
          <Link
            href={authNav[0].href}
            className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-9 w-full items-center justify-center rounded-lg border text-sm font-medium outline-none focus-visible:ring-2"
            onClick={() => onOpenChange(false)}
          >
            Sign in
          </Link>
          <Link
            href={authNav[1].href}
            className="bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-ring inline-flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium outline-none focus-visible:ring-2"
            onClick={() => onOpenChange(false)}
          >
            Get started
          </Link>
        </nav>

        <p className="text-muted-foreground mt-auto p-4 text-xs">
          {site.name} — {site.tagline}
        </p>
      </SheetContent>
    </Sheet>
  )
}

export { MobileMenu }
