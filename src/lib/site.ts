/**
 * Site-wide constants: name, urls, and navigation.
 * Single source of truth for the app shell and metadata.
 */

export const site = {
  name: "Standby.im",
  tagline: "Show yourself standby and get hired.",
  description:
    "Standby.im is a global professional availability network. Publish your profile, switch your status to standby, and let hirers who need your skills right now find you.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const

export type NavLink = {
  label: string
  href: string
  description: string
}

/** Primary navigation shared by the header, mobile menu, and footer. */
export const mainNav: readonly NavLink[] = [
  {
    label: "Find talent",
    href: "/browse",
    description: "Search the roster of professionals who are standby now.",
  },
  {
    label: "How it works",
    href: "/how-it-works",
    description: "Standby.im explained for professionals and hirers.",
  },
] as const

/** Secondary navigation (auth entry points). */
export const authNav: readonly NavLink[] = [
  {
    label: "Sign in",
    href: "/sign-in",
    description: "Sign in to your Standby.im account.",
  },
  {
    label: "Get started",
    href: "/sign-up",
    description: "Create your Standby.im profile.",
  },
] as const

/** Footer legal links. */
export const legalNav: readonly NavLink[] = [
  {
    label: "Terms of Service",
    href: "/terms",
    description: "The terms that govern the use of Standby.im.",
  },
  {
    label: "Privacy Policy",
    href: "/privacy",
    description: "How Standby.im handles your data.",
  },
] as const
