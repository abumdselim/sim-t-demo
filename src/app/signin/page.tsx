import type { Metadata } from "next"
import { PreLaunchPanel } from "@/components/marketing/pre-launch-panel"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Standby.im account.",
  robots: { index: false },
}

export default function SignInPage() {
  return (
    <PreLaunchPanel
      title="Accounts are opening soon"
      body="Sign-in is not open yet — Standby.im is in its foundation phase and accounts arrive with the next milestone. In the meantime, you can explore how the network works and what the roster will look like."
    />
  )
}
