"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BriefcaseBusinessIcon,
  CheckCircle2Icon,
  Loader2Icon,
  UserRoundIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FieldError, FormError } from "@/components/auth/form-messages"
import { hirerOnboardingAction } from "@/server/actions/hirer"

/**
 * Hirer onboarding: two steps — who you are (individual or company),
 * then the company details. Progress bar + the same autosave-friendly
 * inline validation as the professional wizard.
 */
export function HirerOnboarding({
  name,
  existing,
}: {
  name: string | null
  existing: {
    kind: "INDIVIDUAL" | "COMPANY"
    companyName: string | null
    website: string | null
  } | null
}) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [kind, setKind] = useState<"INDIVIDUAL" | "COMPANY">(
    existing?.kind ?? "COMPANY",
  )
  const [companyName, setCompanyName] = useState(existing?.companyName ?? "")
  const [companyNameError, setCompanyNameError] = useState<string | undefined>()
  const [website, setWebsite] = useState(existing?.website ?? "")
  const [websiteError, setWebsiteError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | undefined>()
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(undefined)

    const nameIssue =
      kind === "COMPANY" && companyName.trim().length < 2
        ? "Enter the company name — it appears on your messages to professionals."
        : undefined
    setCompanyNameError(nameIssue)

    const websiteIssue =
      website.trim().length > 0 && !/^https?:\/\/.+\..+/.test(website.trim())
        ? "Enter the website as a full URL, like https://company.example — or leave it empty."
        : undefined
    setWebsiteError(websiteIssue)

    if (nameIssue || websiteIssue) return

    setSubmitting(true)
    const result = await hirerOnboardingAction({
      kind,
      companyName: companyName.trim(),
      website: website.trim(),
    })
    if (result.ok) {
      router.push("/browse")
      router.refresh()
      return
    }
    if ("field" in result && result.field === "companyName") {
      setCompanyNameError(result.error)
    } else if ("field" in result && result.field === "website") {
      setWebsiteError(result.error)
    } else if (!result.ok) {
      setFormError(result.error)
    }
    setSubmitting(false)
  }

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="mb-6">
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={2}
          aria-valuenow={step}
          aria-label={`Hirer setup progress: step ${step} of 2`}
          className="bg-muted flex h-2 gap-1 overflow-hidden rounded-full"
        >
          <span
            className={
              step >= 1 ? "bg-primary flex-1 rounded-full" : "flex-1 rounded-full"
            }
          />
          <span
            className={
              step >= 2 ? "bg-primary flex-1 rounded-full" : "flex-1 rounded-full"
            }
          />
        </div>
        <p className="text-muted-foreground mt-2 text-sm">
          Step {step} of 2: {step === 1 ? "Who is hiring?" : "Company details"}
        </p>
      </div>

      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        {step === 1 ? (
          <div className="space-y-4" role="radiogroup" aria-label="Who is hiring">
            <button
              type="button"
              role="radio"
              aria-checked={kind === "INDIVIDUAL"}
              onClick={() => setKind("INDIVIDUAL")}
              className="border-border bg-background hover:bg-muted focus-visible:ring-ring w-full rounded-xl border p-4 text-left outline-none focus-visible:ring-2"
            >
              <span className="flex items-center gap-2.5">
                <UserRoundIcon aria-hidden="true" className="text-primary size-5" />
                <span className="font-medium">Me, individually</span>
              </span>
              <span className="text-muted-foreground mt-1 block text-sm">
                Hiring for yourself — a founder, family office, or personal project.
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={kind === "COMPANY"}
              onClick={() => setKind("COMPANY")}
              className="border-border bg-background hover:bg-muted focus-visible:ring-ring w-full rounded-xl border p-4 text-left outline-none focus-visible:ring-2"
            >
              <span className="flex items-center gap-2.5">
                <BriefcaseBusinessIcon
                  aria-hidden="true"
                  className="text-primary size-5"
                />
                <span className="font-medium">For a company</span>
              </span>
              <span className="text-muted-foreground mt-1 block text-sm">
                Hiring on behalf of an employer, agency, or client.
              </span>
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            {formError ? <FormError id="hirer-error" message={formError} /> : null}

            {kind === "COMPANY" ? (
              <div>
                <label
                  htmlFor="hirer-company"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Company name
                </label>
                <Input
                  id="hirer-company"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  aria-invalid={companyNameError ? true : undefined}
                  aria-describedby={
                    companyNameError ? "hirer-company-error" : undefined
                  }
                  placeholder="Meridian Health Group"
                  required
                />
                <FieldError id="hirer-company-error" message={companyNameError} />
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                You are joining as an individual hirer, {name ?? "welcome"} —
                professionals will see your account name when you contact them.
              </p>
            )}

            <div>
              <label
                htmlFor="hirer-website"
                className="mb-1.5 block text-sm font-medium"
              >
                Website{" "}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <Input
                id="hirer-website"
                type="url"
                inputMode="url"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                aria-invalid={websiteError ? true : undefined}
                aria-describedby={
                  [
                    websiteError ? "hirer-website-error" : undefined,
                    "hirer-website-hint",
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                placeholder="https://company.example"
              />
              <FieldError id="hirer-website-error" message={websiteError} />
              <p
                id="hirer-website-hint"
                className="text-muted-foreground mt-1.5 text-sm"
              >
                Professionals use it to check who they are talking to.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
                  Saving…
                </>
              ) : (
                "Finish setup"
              )}
            </Button>
          </form>
        )}

        <div className="border-border mt-6 flex items-center justify-between border-t pt-4">
          {step === 2 ? (
            <Button
              variant="ghost"
              onClick={() => {
                setStep(1)
              }}
            >
              <ArrowLeftIcon aria-hidden="true" className="size-4" />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step === 1 ? (
            <Button
              onClick={() => {
                setStep(2)
              }}
            >
              Continue
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Button>
          ) : (
            <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
              <CheckCircle2Icon aria-hidden="true" className="size-3.5" />
              One more step
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
