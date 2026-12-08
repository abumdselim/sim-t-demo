"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  Loader2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ONBOARDING_STEPS, type OnboardingDraft } from "@/types/onboarding"
import {
  publishProfileAction,
  saveOnboardingStepAction,
  checkIdNamePartAction,
} from "@/server/actions/onboarding"
import { computeCompleteness } from "@/lib/profile-completeness"
import { Step1Profession } from "./step-1-profession"
import { Step2Location } from "./step-2-location"
import { Step3Experience } from "./step-3-experience"
import { Step4Photo } from "./step-4-photo"
import { Step5Availability } from "./step-5-availability"
import { Step6Review } from "./step-6-review"

/**
 * The professional onboarding wizard: six steps, a live progress bar,
 * and autosave — every change is written to the server draft ~800 ms
 * after it stops moving, and "Next" saves before advancing, so
 * switching devices or closing the tab loses nothing.
 */
export function OnboardingWizard({ initialDraft }: { initialDraft: OnboardingDraft }) {
  const [draft, setDraft] = useState<OnboardingDraft>(initialDraft)
  const [step, setStep] = useState(Math.min(initialDraft.step, 6))
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  )
  const [saveError, setSaveError] = useState<string | undefined>(undefined)
  const [publishing, setPublishing] = useState(false)
  const [published, setPublished] = useState<{
    slug: string
    completeness: number
  } | null>(null)
  const [publishError, setPublishError] = useState<string | undefined>(undefined)
  const [stepError, setStepError] = useState<string | undefined>(undefined)
  const [attemptedNext, setAttemptedNext] = useState(false)

  const lastSavedRef = useRef<string>(JSON.stringify(initialDraft))
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const update = useCallback((patch: Partial<OnboardingDraft>) => {
    setDraft((current) => ({ ...current, ...patch }))
  }, [])

  const currentCompleteness = computeCompleteness({
    displayName: draft.displayName || null,
    headline: draft.headline || null,
    bio: draft.bio || null,
    photoUrl: draft.photoUrl,
    profession: draft.profession || null,
    city: draft.city || null,
    country: draft.country || null,
    timezone: draft.timezone || null,
    expertiseCount: draft.expertises.length,
    experienceCount: draft.experiences.length,
    certificateCount: draft.certificates.length,
    rateComplete:
      draft.rate.preference === "NEGOTIABLE"
        ? draft.rate.currency !== null
        : draft.rate.amount !== null && draft.rate.currency !== null,
    languagesCount: draft.languages.length,
    workModesCount: draft.workModes.length,
  })

  // ── Autosave ────────────────────────────────────────────────────────
  useEffect(() => {
    const serialized = JSON.stringify(draft)
    if (serialized === lastSavedRef.current) return
    if (step > 5) return // review step has nothing new to save

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setSaveState("saving")
      const stepData = serializedStepPayload(step, draft)
      if (!stepData) return
      const result = await saveOnboardingStepAction(step as 1 | 2 | 3 | 4 | 5, stepData)
      if (result.ok) {
        lastSavedRef.current = JSON.stringify({
          ...draft,
          step: Math.max(draft.step, step),
        })
        setSaveState("saved")
        setSaveError(undefined)
      } else {
        setSaveState("error")
        setSaveError(result.error)
      }
    }, 800)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [draft, step])

  function serializedStepPayload(currentStep: number, data: OnboardingDraft): unknown {
    switch (currentStep) {
      case 1:
        return {
          displayName: data.displayName,
          headline: data.headline,
          bio: data.bio,
          profession: data.profession,
          expertises: data.expertises,
        }
      case 2:
        return { city: data.city, country: data.country, timezone: data.timezone }
      case 3:
        return { experiences: data.experiences, certificates: data.certificates }
      case 4:
        return { photoUrl: data.photoUrl, idNamePart: data.idNamePart }
      case 5:
        return {
          availability: data.availability,
          rate: data.rate,
          languages: data.languages,
          workModes: data.workModes,
        }
      default:
        return null
    }
  }

  /** Validate the step client-side before advancing; the server is the
   * source of truth and re-validates on save. */
  function stepComplete(currentStep: number): string | undefined {
    switch (currentStep) {
      case 1:
        if (draft.displayName.trim().length < 2)
          return "Enter the name shown on your profile."
        if (draft.headline.trim().length < 10)
          return "Write a one-line headline of at least 10 characters."
        if (draft.profession.trim().length < 2) return "Name your profession."
        return undefined
      case 2:
        if (draft.city.trim().length < 2) return "Enter your city."
        if (draft.country.trim().length < 2) return "Select or enter your country."
        if (!draft.timezone) return "Pick your timezone."
        return undefined
      case 3:
        return undefined
      case 4: {
        if (draft.idNamePart.trim().length < 2)
          return "Pick the address part of your profile URL."
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.idNamePart))
          return "Lowercase letters, numbers and single hyphens only."
        return undefined
      }
      case 5:
        if (draft.availability.state === "STANDBY") {
          if (!draft.availability.availableFrom)
            return "A standby signal needs the date you are available from."
          if (
            draft.rate.preference !== null &&
            draft.rate.preference !== "NEGOTIABLE" &&
            (draft.rate.amount === null || draft.rate.currency === null)
          )
            return "Add your rate amount and currency, or choose 'Prefer to negotiate'."
          if (draft.rate.preference === "NEGOTIABLE" && draft.rate.currency === null)
            return "Pick the currency you quote in."
        }
        return undefined
      default:
        return undefined
    }
  }

  async function goNext() {
    setAttemptedNext(true)
    const error = stepComplete(step)
    if (error) {
      setStepError(error)
      return
    }
    setStepError(undefined)

    // Save immediately before advancing.
    const payload = serializedStepPayload(step, draft)
    if (payload) {
      const result = await saveOnboardingStepAction(step as 1 | 2 | 3 | 4 | 5, payload)
      if (!result.ok) {
        setSaveState("error")
        setSaveError(result.error)
        return
      }
      lastSavedRef.current = JSON.stringify({ ...draft, step: step + 1 })
    }
    setSaveState("idle")
    setAttemptedNext(false)
    setStep((current) => Math.min(6, current + 1))
    window.scrollTo({ top: 0 })
  }

  function goBack() {
    setStepError(undefined)
    setAttemptedNext(false)
    setStep((current) => Math.max(1, current - 1))
    window.scrollTo({ top: 0 })
  }

  async function publish() {
    setPublishing(true)
    setPublishError(undefined)
    const result = await publishProfileAction()
    if (result.ok) {
      // Stay on the success panel — a refresh here would bounce the
      // user to /account before they see it (the /onboarding page
      // redirects once the profile is published).
      setPublished({ slug: result.slug, completeness: result.completeness })
    } else {
      setPublishError(result.error)
    }
    setPublishing(false)
  }

  if (published) {
    return (
      <div className="bg-card border-border mx-auto w-full max-w-2xl rounded-xl border p-8 text-center shadow-sm">
        <CheckCircle2Icon aria-hidden="true" className="text-success mx-auto size-12" />
        <h1 className="font-display mt-4 text-2xl font-semibold tracking-tight">
          Your profile is live
        </h1>
        <p className="text-muted-foreground mt-2 text-sm sm:text-base">
          You are on the roster at{" "}
          <span className="text-foreground font-medium">/p/{published.slug}</span> with
          a {published.completeness}% complete profile. Flip your status to standby
          whenever you have capacity — hirers see green signals first.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button asChild>
            <Link href="/browse">Go to the roster</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/account">Account overview</Link>
          </Button>
        </div>
      </div>
    )
  }

  const stepMeta = ONBOARDING_STEPS[step - 1]!

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <p className="text-sm font-medium" aria-current="step">
            Step {step} of {ONBOARDING_STEPS.length}: {stepMeta.title}
          </p>
          <p className="text-muted-foreground text-xs">
            {saveState === "saving" ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2Icon aria-hidden="true" className="size-3 animate-spin" />
                Saving…
              </span>
            ) : saveState === "saved" ? (
              <span className="text-success inline-flex items-center gap-1.5">
                <CheckCircle2Icon aria-hidden="true" className="size-3" />
                Saved
              </span>
            ) : saveState === "error" ? (
              <span className="text-destructive">Not saved</span>
            ) : (
              <>Profile {currentCompleteness}% complete</>
            )}
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={ONBOARDING_STEPS.length}
          aria-valuenow={step}
          aria-label={`Onboarding progress: step ${step} of ${ONBOARDING_STEPS.length}`}
          className="bg-muted flex h-2 gap-1 overflow-hidden rounded-full"
        >
          {ONBOARDING_STEPS.map((entry) => (
            <span
              key={entry.number}
              className={
                entry.number < step
                  ? "bg-primary flex-1 rounded-full"
                  : entry.number === step
                    ? "bg-primary/60 flex-1 rounded-full"
                    : "flex-1 rounded-full"
              }
            />
          ))}
        </div>
        <ul className="mt-2 hidden justify-between gap-1 text-[11px] sm:flex">
          {ONBOARDING_STEPS.map((entry) => (
            <li
              key={entry.number}
              aria-current={entry.number === step ? "step" : undefined}
              className={
                entry.number === step
                  ? "text-foreground font-medium"
                  : "text-muted-foreground"
              }
            >
              {entry.number}. {entry.title}
            </li>
          ))}
        </ul>
      </div>

      {saveError ? (
        <p
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive mb-4 rounded-lg border px-3 py-2 text-sm"
        >
          {saveError} — your latest change is not saved yet. Fix it or try again;
          nothing is lost.
        </p>
      ) : null}

      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        {step === 1 ? (
          <Step1Profession draft={draft} update={update} attempted={attemptedNext} />
        ) : null}
        {step === 2 ? (
          <Step2Location draft={draft} update={update} attempted={attemptedNext} />
        ) : null}
        {step === 3 ? <Step3Experience draft={draft} update={update} /> : null}
        {step === 4 ? (
          <Step4Photo
            draft={draft}
            update={update}
            attempted={attemptedNext}
            checkAvailability={checkIdNamePartAction}
          />
        ) : null}
        {step === 5 ? (
          <Step5Availability draft={draft} update={update} attempted={attemptedNext} />
        ) : null}
        {step === 6 ? <Step6Review draft={draft} onJump={setStep} /> : null}

        {stepError ? (
          <p role="alert" className="text-destructive mt-4 text-sm">
            {stepError}
          </p>
        ) : null}

        <div className="border-border mt-6 flex items-center justify-between gap-3 border-t pt-4">
          {step > 1 ? (
            <Button variant="ghost" onClick={goBack} disabled={publishing}>
              <ArrowLeftIcon aria-hidden="true" className="size-4" />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < 6 ? (
            <Button onClick={goNext}>
              Save & continue
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Button>
          ) : (
            <Button onClick={publish} disabled={publishing}>
              {publishing ? (
                <>
                  <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
                  Publishing…
                </>
              ) : (
                "Publish my profile"
              )}
            </Button>
          )}
        </div>
      </div>

      {publishError ? (
        <p
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive mt-4 rounded-lg border px-3 py-2 text-sm"
        >
          {publishError}
        </p>
      ) : null}
    </div>
  )
}
