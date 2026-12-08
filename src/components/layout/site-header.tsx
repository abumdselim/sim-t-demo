"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { LogOutIcon, MenuIcon } from "lucide-react"
import { Logo } from "./logo"
import { ThemeToggle } from "./theme-toggle"
import { MobileMenu } from "./mobile-menu"
import { mainNav } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export type HeaderUser = {
  name: string | null
  email: string
}

/**
 * Sticky top bar. Desktop: logo, primary links, theme toggle, auth
 * actions. Mobile: logo, theme toggle, and a menu button that opens
 * the slide-over menu. When a session exists, the auth actions become
 * an account chip with sign-out.
 */
function SiteHeader({ sessionUser }: { sessionUser: HeaderUser | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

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
      router.push("/")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 border-b backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {mainNav.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring aria-[current=page]:text-foreground rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2"
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {sessionUser ? (
            <nav aria-label="Account" className="hidden items-center gap-1.5 md:flex">
              <span className="text-muted-foreground max-w-44 truncate px-2 text-sm">
                {sessionUser.name ?? sessionUser.email}
              </span>
              <Button
                variant="ghost"
                onClick={signOut}
                disabled={signingOut}
                aria-label={signingOut ? "Signing out" : "Sign out of Standby.im"}
              >
                <LogOutIcon aria-hidden="true" />
                Sign out
              </Button>
            </nav>
          ) : (
            <nav aria-label="Account" className="hidden items-center gap-1.5 md:flex">
              <Button variant="ghost" asChild>
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/sign-up">Get started</Link>
              </Button>
            </nav>
          )}
          {sessionUser ? (
            <Avatar className="size-8 md:hidden">
              <AvatarImage src={undefined} alt="" />
              <AvatarFallback className="text-xs">
                {(sessionUser.name ?? sessionUser.email).slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon aria-hidden="true" />
          </Button>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        sessionUser={sessionUser}
      />
    </header>
  )
}

export { SiteHeader }
