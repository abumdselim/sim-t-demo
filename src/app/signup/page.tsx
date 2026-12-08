import type { Metadata } from "next"
import { PreLaunchPanel } from "@/components/marketing/pre-launch-panel"

export const metadata: Metadata = {
  title: "Get started",
  description: "Create your Standby.im profile.",
  robots: { index: false },
}

export default function SignUpPage() {
  return (
    <PreLaunchPanel
      title="Profiles open soon"
      body="Registration is not open yet — Standby.im is in its foundation phase and profile creation arrives with the next milestone. When it opens, creating your profile takes about ten minutes, and your standby signal goes live the moment you are ready."
    />
  )
}
