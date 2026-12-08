import Link from "next/link"
import { Logo } from "./logo"
import { legalNav, mainNav, site } from "@/lib/site"

/**
 * Site footer. On small screens it carries extra bottom padding so
 * content clears the fixed mobile bottom navigation.
 */
function SiteFooter() {
  return (
    <footer className="bg-muted/40 border-t pb-24 md:pb-0">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1fr_auto_auto] md:gap-16">
          <div className="max-w-sm space-y-3">
            <Logo />
            <p className="text-muted-foreground text-sm leading-relaxed">
              {site.tagline} A global availability network where professionals publish a
              live status and hirers find someone ready right now.
            </p>
          </div>

          <nav aria-label="Product">
            <h2 className="font-display text-foreground text-sm font-bold">Product</h2>
            <ul className="mt-3 space-y-2.5">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors outline-none focus-visible:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className="font-display text-foreground text-sm font-bold">Legal</h2>
            <ul className="mt-3 space-y-2.5">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors outline-none focus-visible:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="text-muted-foreground mt-10 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.name}. All rights reserved.</p>
          <p>Live availability, worldwide.</p>
        </div>
      </div>
    </footer>
  )
}

export { SiteFooter }
