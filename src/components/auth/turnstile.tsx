"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Cloudflare Turnstile widget. Renders only when the site key is
 * configured at build time (NEXT_PUBLIC_TURNSTILE_SITE_KEY); in that
 * mode a token is required before submit, and the parent form reads
 * it via the callback.
 *
 * The script is injected once per page; the widget is explicitly
 * reset when the user asks for a new challenge (error retry).
 */

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string
          callback?: (token: string) => void
          "error-callback"?: () => void
          "expired-callback"?: () => void
          theme?: "light" | "dark" | "auto"
        },
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

const SCRIPT_ID = "cf-turnstile-script"
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

function loadTurnstileScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID)
    if (existing) {
      resolve()
      return
    }
    const script = document.createElement("script")
    script.id = SCRIPT_ID
    script.src = SCRIPT_SRC
    script.async = true
    script.addEventListener("load", () => resolve())
    script.addEventListener("error", () => reject(new Error("turnstile script failed")))
    document.head.appendChild(script)
  })
}

export function Turnstile({
  onToken,
}: {
  onToken: (token: string | undefined) => void
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | undefined>(undefined)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!siteKey || !containerRef.current) return
    let cancelled = false

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: "auto",
          callback: (token) => onToken(token),
          "expired-callback": () => onToken(undefined),
          "error-callback": () => setFailed(true),
        })
      })
      .catch(() => setFailed(true))

    return () => {
      cancelled = true
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current)
        widgetIdRef.current = undefined
      }
    }
  }, [siteKey, onToken])

  if (!siteKey) return null

  return (
    <div>
      <div ref={containerRef} />
      {failed ? (
        <p className="text-destructive mt-2 text-sm" role="alert">
          The bot check could not load. Refresh the page and try again.
        </p>
      ) : null}
      <noscript>
        <p className="text-muted-foreground mt-2 text-sm">
          The bot-protection check needs JavaScript. Please enable it to continue.
        </p>
      </noscript>
    </div>
  )
}
