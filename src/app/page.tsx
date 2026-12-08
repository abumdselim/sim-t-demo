import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { StatusPill } from "@/components/ui/status-pill"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { site } from "@/lib/site"

/**
 * Home v1 — foundation-quality landing page. It states the product in
 * one screen, demonstrates the live status, and routes to the roster.
 * A dedicated marketing phase will extend it with social proof and SEO
 * structure.
 */
export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="py-14 md:py-24">
        <div className="max-w-3xl">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">
            A global availability network
          </p>
          <h1 className="font-display text-display-sm sm:text-display-md lg:text-display-lg mt-3 font-extrabold">
            Show yourself standby and get hired.
          </h1>
          <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
            Standby.im is one roster of professionals who publish a live availability
            status. Switch on standby whenever you can take work this week — hirers
            searching your skills see you first.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/signup">
                Get started
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/browse">Find talent</Link>
            </Button>
          </div>
        </div>

        {/* Live status demonstration */}
        <div className="border-border bg-card shadow-elev-1 mt-12 max-w-xl rounded-xl border p-4 sm:p-5">
          <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">
            Live on the roster
          </p>
          <ul className="divide-border divide-y">
            <li className="flex items-center gap-3 py-3">
              <Avatar size="lg">
                <AvatarFallback>AO</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Amara Okafor</p>
                <p className="text-muted-foreground truncate text-sm">
                  Paediatric nurse · Lagos
                </p>
              </div>
              <StatusPill status="standby" meta="since 08:04" />
            </li>
            <li className="flex items-center gap-3 py-3">
              <Avatar size="lg">
                <AvatarFallback>JW</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Jonas Weber</p>
                <p className="text-muted-foreground truncate text-sm">
                  Machine fitter · Leipzig
                </p>
              </div>
              <StatusPill status="hired" />
            </li>
          </ul>
          <p className="text-muted-foreground mt-3 text-xs">
            This is the whole idea: your status is the product. Green means ready now.
          </p>
        </div>
      </section>

      {/* Two audiences, one signal */}
      <section className="py-6 md:py-10" aria-labelledby="how-it-helps">
        <h2 id="how-it-helps" className="font-display text-display-sm font-bold">
          Two audiences, one signal
        </h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h3 className="font-display text-base font-bold">For professionals</h3>
            <ol className="mt-4 space-y-5">
              {[
                {
                  title: "Publish one profile",
                  body: "Your trade, your skills, your day rate or salary expectations, and where you work. Ten minutes, once.",
                },
                {
                  title: "Flip your status to standby",
                  body: "Whenever you have capacity this week, set your status to standby. Hirers searching your field see you immediately.",
                },
                {
                  title: "Take the contracts you want",
                  body: "Hirers reach out directly. You agree the terms — contract, freelance, or a single shift — and decline the rest.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="border-border bg-muted text-foreground mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="font-display text-base font-bold">For hirers</h3>
            <ol className="mt-4 space-y-5">
              {[
                {
                  title: "Search the roster",
                  body: "Filter by profession, location, and rate to find people with the skills you need.",
                },
                {
                  title: "See who is ready now",
                  body: "A green signal means the person is standby this week. No guessing, no cold outreach to people who left months ago.",
                },
                {
                  title: "Agree terms directly",
                  body: "Send a contact request, agree terms that suit you both, and get to work.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="border-border bg-muted text-foreground mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Principle */}
      <section
        className="border-border bg-muted/40 mt-4 rounded-xl border p-6 sm:p-8"
        aria-labelledby="principle"
      >
        <h2 id="principle" className="font-display text-display-sm font-bold">
          One honest signal
        </h2>
        <p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
          Your status belongs to you. Set standby only when you genuinely have capacity,
          and flip to hired the day you sign. A roster people trust is worth more than a
          bigger one — that trust is the product, and
          {` ${site.name}`} is built to protect it.
        </p>
      </section>

      {/* Closing CTA */}
      <section className="py-14 text-center md:py-20">
        <h2 className="font-display text-display-sm font-bold">
          Be found when it matters.
        </h2>
        <p className="text-muted-foreground mx-auto mt-3 max-w-md text-sm leading-relaxed sm:text-base">
          Publish your profile today and flip the signal the next time you have a free
          week.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/signup">Get started</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/how-it-works">How it works</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
