"use client"

import { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

const subscribeToNothing = () => () => {}
const readClient = () => true
const readServer = () => false

/**
 * Light/dark toggle. Default is "system"; the toggle switches between
 * light and dark explicitly. Renders a stable placeholder until
 * hydrated to avoid a hydration mismatch.
 */
function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  // false during SSR and the first (server) render, true after hydration.
  const mounted = useSyncExternalStore(subscribeToNothing, readClient, readServer)

  const isDark = resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={
        mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"
      }
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {mounted ? (
        isDark ? (
          <SunIcon aria-hidden="true" />
        ) : (
          <MoonIcon aria-hidden="true" />
        )
      ) : (
        <span aria-hidden="true" className="size-4" />
      )}
    </Button>
  )
}

export { ThemeToggle }
