import type { ComponentType } from "react"

/**
 * OAuth provider buttons. Rendered only for providers whose bindings
 * are configured server-side (the page passes the list).
 *
 * GET /api/auth/signin/<provider> starts the OAuth redirect in
 * @auth/core; the callbackUrl brings users back where they started.
 */

type ProviderInfo = {
  id: "google" | "linkedin"
  label: string
  icon: ComponentType<{ className?: string }>
}

// Inline SVG marks keep the buttons dependency-free and crisp.
function GoogleIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={props.className}>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.2-2.2H12v4.1h6.6c-.1 1.1-.9 2.8-2.5 3.9l3.8 3c2.3-2.1 3.6-5.2 3.6-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.8-3c-1 .7-2.4 1.2-4.1 1.2-3.2 0-5.9-2.1-6.9-5l-3.9 3C3.2 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.1 14.3c-.3-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3l-4-3.1C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l3.9-3z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c2.3 0 3.8.9 4.7 1.7l3.4-3.3C18 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.7-5.1 6.8-5.1z"
      />
    </svg>
  )
}

function LinkedInIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={props.className}>
      <path
        fill="#0A66C2"
        d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2zM8 18.7H5.3V9.7H8v9zM6.6 8.5a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2zM18.7 18.7H16v-4.4c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.4-.1.7v4.5H10.6V9.7h2.7v1.2c.4-.6 1-1.4 2.5-1.4 1.8 0 3 1.2 3 3.7v5.5z"
      />
    </svg>
  )
}

const providers: ProviderInfo[] = [
  { id: "google", label: "Google", icon: GoogleIcon },
  { id: "linkedin", label: "LinkedIn", icon: LinkedInIcon },
]

export function OAuthButtons({
  enabled,
  callbackUrl,
  sectionLabel,
}: {
  enabled: Record<"google" | "linkedin", boolean>
  callbackUrl: string
  sectionLabel: string
}) {
  const active = providers.filter((provider) => enabled[provider.id])
  if (active.length === 0) return null

  return (
    <div>
      <p className="sr-only">{sectionLabel}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {active.map((provider) => (
          <a
            key={provider.id}
            href={`/api/auth/signin/${provider.id}?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium outline-none focus-visible:ring-2"
          >
            <provider.icon className="size-4" />
            Continue with {provider.label}
          </a>
        ))}
      </div>
    </div>
  )
}
