import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How Standby.im works for professionals who publish availability and hirers who need someone ready now.",
}

const professionalSteps = [
  {
    title: "Create your profile",
    body: "Describe your profession, skills, and experience. Add your rate — day rate, hourly, or salary expectations — and the region you work in. Everything is plain and factual; hirers decide from what they read, not from star ratings.",
  },
  {
    title: "Switch on standby when you are free",
    body: "A status switch sits at the top of your profile. When you have capacity — this week, this month, or right now — turn it on. When you sign a contract, turn it off. The signal is yours, and it costs you nothing to keep it honest.",
  },
  {
    title: "Hear from hirers directly",
    body: "Hirers who find you send a contact request. You answer when it suits you, agree the terms between yourselves, and get to work. Standby.im never sits between you and your client relationship.",
  },
]

const hirerSteps = [
  {
    title: "Search for the skills you need",
    body: "Filter the roster by profession, skills, location, and rate. Profiles are written by the professionals themselves, so you see how they present their own work.",
  },
  {
    title: "Read the live status first",
    body: "A green standby signal means the person has capacity right now — check the timestamp to see how fresh it is. A quiet pill means they are hired; you can still view their profile for future work.",
  },
  {
    title: "Reach out and agree terms",
    body: "Send a contact request describing the work, the duration, and your terms. Agree everything directly with the professional, then get on with the job.",
  },
]

export default function HowItWorksPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 md:py-20">
      <h1 className="font-display text-display-sm sm:text-display-md font-extrabold">
        How {`Standby.im`} works
      </h1>
      <p className="text-muted-foreground mt-4 text-base leading-relaxed sm:text-lg">
        Standby.im does one thing well: it shows who is available to work right now.
        Professionals publish a profile and a live status. Hirers search the roster and
        reach out. Everything else is kept out of the way.
      </p>

      <section className="mt-12" aria-labelledby="for-professionals">
        <h2 id="for-professionals" className="font-display text-display-sm font-bold">
          For professionals
        </h2>
        <ol className="mt-6 space-y-8">
          {professionalSteps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="border-border bg-muted flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-semibold sm:text-base">{step.title}</h3>
                <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed sm:text-base">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Separator className="my-12" />

      <section aria-labelledby="for-hirers">
        <h2 id="for-hirers" className="font-display text-display-sm font-bold">
          For hirers
        </h2>
        <ol className="mt-6 space-y-8">
          {hirerSteps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="border-border bg-muted flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-semibold sm:text-base">{step.title}</h3>
                <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed sm:text-base">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="border-border bg-muted/40 mt-12 rounded-xl border p-6 sm:p-8"
        aria-labelledby="status-principle"
      >
        <h2 id="status-principle" className="font-display text-base font-bold">
          The one rule about the signal
        </h2>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
          Standby means capacity, not interest. Set it only when you can genuinely take
          work, and switch to hired the day you sign. The whole network runs on that
          honesty — a green signal that always means something is what makes hirers come
          back.
        </p>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-3">
        <Button size="lg" asChild>
          <Link href="/signup">Create your profile</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/browse">Find talent</Link>
        </Button>
      </div>
    </div>
  )
}
