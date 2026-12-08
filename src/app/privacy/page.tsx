import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Standby.im handles your data.",
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 md:py-20">
      <h1 className="font-display text-display-sm sm:text-display-md font-extrabold">
        Privacy Policy
      </h1>
      <p className="border-warning/40 bg-warning/10 text-foreground mt-4 rounded-lg border px-4 py-3 text-sm">
        Draft, 8 December 2026 — written for review by qualified counsel before launch.
        Data flows described here must be reconciled with the final infrastructure
        (database region, email provider, analytics) before publication.
      </p>

      <div className="text-muted-foreground mt-10 space-y-10 text-sm leading-relaxed sm:text-base">
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            1. What this policy covers
          </h2>
          <p className="mt-2">
            This policy explains what personal data Standby.im collects, why, and what
            you can do about it. It applies to visitors of standby.im and to anyone with
            a profile on the roster.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            2. Data we collect
          </h2>
          <p className="mt-2">
            For professionals: the details you publish on your profile (name or business
            name, profession, skills, rates, region), your email address for account
            access, and your status changes. For hirers: your contact details and the
            requests you send. For all visitors: minimal technical data needed to serve
            the site securely.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            3. What is public
          </h2>
          <p className="mt-2">
            Your profile and your live status are public by design — that is the
            product. Your email address and any details you do not put on your profile
            are not shown publicly. Publishing a profile is a choice; you control its
            content and can delete it.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            4. Why we process data
          </h2>
          <p className="mt-2">
            To run the roster (showing profiles and status to hirers), to operate your
            account (authentication, security, service emails), and to comply with law.
            We do not sell personal data, and we do not use profiles to train
            machine-learning models.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            5. Processors and transfers
          </h2>
          <p className="mt-2">
            We use a small set of infrastructure providers (hosting, database, email
            delivery) to operate the service. Where data is transferred internationally,
            we rely on the transfer mechanisms required by applicable law. The
            definitive processor list will be finalised before launch and kept in this
            policy.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            6. Retention
          </h2>
          <p className="mt-2">
            Profiles are kept while an account is open. Status history is kept in
            aggregated, non-identifying form for service statistics. When you delete
            your account, your profile is removed and your personal data is deleted
            within a defined window, except what we must keep for legal reasons.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            7. Your rights
          </h2>
          <p className="mt-2">
            Depending on where you live, you can ask for a copy of your data, correct
            it, delete it, or object to certain processing — and you can do most of this
            directly by editing or deleting your profile. You can also complain to your
            local data-protection authority.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            8. Security and children
          </h2>
          <p className="mt-2">
            We protect accounts with modern authentication practices and encrypted
            transport. Standby.im is not intended for people under the minimum working
            age in their jurisdiction, and profiles indicating that will be removed.
          </p>
        </section>
        <section>
          <h2 className="font-display text-foreground text-base font-bold">
            9. Changes and contact
          </h2>
          <p className="mt-2">
            Material changes to this policy will be announced on the site before they
            take effect. Privacy questions can be sent to the contact address shown on
            the site once the operating entity is confirmed.
          </p>
        </section>
      </div>
    </div>
  )
}
