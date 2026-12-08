"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import {
  BookOpenIcon,
  CircleUserRoundIcon,
  LogInIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"
import { cn } from "cn"
import type { HeaderUser } from "./site-header"

/**
 * Fixed bottom navigation for small screens. Sits above content, adds
 * safe-area padding for notched devices, and mirrors the top-bar
 * actions. Signed-in users get their account link instead of the two
 * auth entry points.
 */
type BottomNavItem = {
  label: string
  href: string
  icon: LucideIcon
  primary?: boolean
}

const guestItems: readonly BottomNavItem[] = [
  { label: "Find talent", href: "/browse", icon: UsersIcon },
  { label: "How it works", href: "/how-it-works", icon: BookOpenIcon },
  { label: "Sign in", href: "/sign-in", icon: LogInIcon },
  { label: "Get started", href: "/sign-up", icon: UserPlusIcon, primary: true },
]

const memberItems: readonly BottomNavItem[] = [
  { label: "Find talent", href: "/browse", icon: UsersIcon },
  { label: "How it works", href: "/how-it-works", icon: BookOpenIcon },
  { label: "My account", href: "/account", icon: CircleUserRoundIcon, primary: true },
]

function MobileBottomNav({ sessionUser }: { sessionUser: HeaderUser | null }) {
  const pathname = usePathname()
  const items = sessionUser ? memberItems : guestItems

  return (
    <nav
      aria-label="Primary"
      className="pb-safe bg-background/90 supports-[backdrop-filter]:bg-background/80 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-4">
        {items.map(({ label, href, icon: Icon, primary }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "focus-visible:bg-muted flex flex-col items-center gap-1 py-2.5 text-xs font-medium outline-none",
                primary
                  ? "bg-primary text-primary-foreground my-1.5 flex-row gap-1.5 justify-self-center rounded-full px-4 py-2"
                  : "text-muted-foreground hover:text-foreground",
                isActive && !primary ? "text-foreground" : undefined,
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export { MobileBottomNav }
