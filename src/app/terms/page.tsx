import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern the use of Standby.im.",
}

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 md:py-20">
      <h1 className="font-display text-display-sm sm:text-display-md font-extrabold">
        Terms of Service
      </h1>
      <p className="border-warning/40 bg-warning/10 text-foreground mt-4 rounded-lg border px-4 py-3 text-sm">
        Draft, 8 December 2026 — written for review by qualified counsel before launch.
        The operating entity, contact address, and governing law are to be confirmed.
      </p>

      <div className="text-muted-foreground mt-10 space-y-10 text-sm leading-relaxed sm:text-base">
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            1. About these terms
          </h2>
          <p className="mt-2">
            These terms are a contract between you and the operator of Standby.im
            (&ldquo;we&rdquo;, &ldquo;us&rdquo;). They govern the use of the website and
            service at standby.im. By creating an account you accept them; if you use
            the site without an account, the terms still apply to that use.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            2. What Standby.im does
          </h2>
          <p className="mt-2">
            Standby.im is an availability network. Professionals publish a profile and a
            live status (&ldquo;Standby&rdquo; or &ldquo;Hired&rdquo;); hirers search
            the roster and contact professionals directly. We provide the roster and the
            status signal — we are not a party to any contract made between a
            professional and a hirer, and we do not employ, vet, or guarantee anyone on
            the roster.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            3. Accounts and profiles
          </h2>
          <p className="mt-2">
            You must be able to form a binding contract to create an account. Profile
            information must be accurate and must be about you or an entity you are
            authorised to represent. We may remove profiles that misrepresent a person,
            business, or availability.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            4. The status signal
          </h2>
          <p className="mt-2">
            The standby signal means that you have capacity to take work within the
            timeframe you state. Setting standby without capacity, or leaving it on
            while hired, misleads other users and is a breach of these terms. Repeated
            misuse may lead to suspension.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">5. Fees</h2>
          <p className="mt-2">
            [Fee schedule to be decided before launch — see the monetisation decision in
            the product plan.] If paid features are introduced, their price and what
            they unlock will be shown before you are charged, and this section will
            describe refund terms.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            6. Acceptable use
          </h2>
          <p className="mt-2">
            Do not use Standby.im to harass or defraud anyone, to publish unlawful
            content, to scrape the roster in bulk without written permission, or to
            offer work that is illegal where it is performed. Do not misrepresent your
            identity, profession, or availability.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            7. Contracts between professionals and hirers
          </h2>
          <p className="mt-2">
            Agreements about pay, hours, insurance, tax, and liability are made solely
            between the professional and the hirer. Both sides are responsible for
            complying with the law that applies to their work, including employment and
            tax rules where they operate.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            8. Availability of the service
          </h2>
          <p className="mt-2">
            We aim to keep Standby.im available and accurate, but the service is
            provided &ldquo;as is&rdquo; without warranties to the extent permitted by
            law. We may change or discontinue features; material changes to these terms
            will be notified in advance.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            9. Liability
          </h2>
          <p className="mt-2">
            To the extent permitted by applicable law, we are not liable for the outcome
            of contracts made through the network, for lost profit, or for indirect
            losses. Nothing in these terms limits liability that cannot be limited by
            law.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            10. Termination and contact
          </h2>
          <p className="mt-2">
            You may close your account at any time. We may suspend or close accounts for
            breach of these terms. Questions about these terms can be sent to the
            contact address shown on the site once the operating entity is confirmed.
          </p>
        </section>
      </div>
    </div>
  )
}
