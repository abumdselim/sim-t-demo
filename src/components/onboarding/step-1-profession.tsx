"use client"

import { useId } from "react"
import { PlusIcon, XIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/auth/form-messages"
import type { OnboardingDraft } from "@/types/onboarding"

/** Step 1 — profession, expertise, and the one-line identity text. */

const PROFESSION_SUGGESTIONS = [
  "Registered Nurse",
  "Software Engineer",
  "Graphic Designer",
  "Electrician",
  "Accountant",
  "Translator",
  "Photographer",
  "Welder",
  "Machine Fitter",
  "Project Manager",
  "Data Analyst",
  "HR Consultant",
]

const LEVELS = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXPERT", label: "Expert" },
] as const

export function Step1Profession({
  draft,
  update,
  attempted,
}: {
  draft: OnboardingDraft
  update: (patch: Partial<OnboardingDraft>) => void
  attempted: boolean
}) {
  const listId = useId()

  return (
    <div className="space-y-5">
      <p className="text-muted-foreground text-sm">
        This is the core of your profile — what you do and how deep your skills go.
      </p>

      <div>
        <label htmlFor="onb-display-name" className="mb-1.5 block text-sm font-medium">
          Name shown on your profile
        </label>
        <Input
          id="onb-display-name"
          value={draft.displayName}
          onChange={(event) => update({ displayName: event.target.value })}
          aria-invalid={
            attempted && draft.displayName.trim().length < 2 ? true : undefined
          }
          placeholder="Amara Okafor"
          required
        />
        {attempted && draft.displayName.trim().length < 2 ? (
          <FieldError
            id="onb-display-name-error"
            message="Enter the name shown on your profile."
          />
        ) : null}
      </div>

      <div>
        <label htmlFor="onb-headline" className="mb-1.5 block text-sm font-medium">
          One-line headline
        </label>
        <Input
          id="onb-headline"
          value={draft.headline}
          onChange={(event) => update({ headline: event.target.value })}
          maxLength={120}
          aria-describedby="onb-headline-hint"
          placeholder="Paediatric nurse available for clinic contracts"
          required
        />
        <p id="onb-headline-hint" className="text-muted-foreground mt-1.5 text-sm">
          This line appears on your roster card — say what you do and for whom.
        </p>
      </div>

      <div>
        <label htmlFor="onb-profession" className="mb-1.5 block text-sm font-medium">
          Profession
        </label>
        <Input
          id="onb-profession"
          list={listId}
          value={draft.profession}
          onChange={(event) => update({ profession: event.target.value })}
          aria-invalid={
            attempted && draft.profession.trim().length < 2 ? true : undefined
          }
          placeholder="Registered Nurse"
          required
        />
        <datalist id={listId}>
          {PROFESSION_SUGGESTIONS.map((profession) => (
            <option key={profession} value={profession} />
          ))}
        </datalist>
        {attempted && draft.profession.trim().length < 2 ? (
          <FieldError
            id="onb-profession-error"
            message="Name your profession, e.g. Registered Nurse."
          />
        ) : null}
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">
          Skills and expertise
        </legend>
        <p className="text-muted-foreground mb-3 text-sm">
          Add up to 12 skills with a level and years of experience. Hirers search these.
        </p>

        <div className="space-y-2">
          {draft.expertises.map((expertise, index) => (
            <div
              key={`${expertise.name}-${index}`}
              className="border-border grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center"
            >
              <div>
                <label htmlFor={`expertise-name-${index}`} className="sr-only">
                  Skill {index + 1} name
                </label>
                <Input
                  id={`expertise-name-${index}`}
                  value={expertise.name}
                  onChange={(event) => {
                    const expertises = [...draft.expertises]
                    expertises[index] = {
                      ...expertises[index]!,
                      name: event.target.value,
                    }
                    update({ expertises })
                  }}
                  placeholder="e.g. Critical Care"
                />
              </div>
              <div>
                <label htmlFor={`expertise-level-${index}`} className="sr-only">
                  Skill {index + 1} level
                </label>
                <select
                  id={`expertise-level-${index}`}
                  value={expertise.level}
                  onChange={(event) => {
                    const expertises = [...draft.expertises]
                    expertises[index] = {
                      ...expertises[index]!,
                      level: event.target.value as (typeof LEVELS)[number]["value"],
                    }
                    update({ expertises })
                  }}
                  className="border-border bg-background focus-visible:ring-ring h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 sm:w-36"
                >
                  {LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`expertise-years-${index}`} className="sr-only">
                  Skill {index + 1} years of experience
                </label>
                <Input
                  id={`expertise-years-${index}`}
                  type="number"
                  min={0}
                  max={60}
                  value={expertise.years}
                  onChange={(event) => {
                    const expertises = [...draft.expertises]
                    expertises[index] = {
                      ...expertises[index]!,
                      years: Number.parseInt(event.target.value, 10) || 0,
                    }
                    update({ expertises })
                  }}
                  className="sm:w-24"
                  aria-label={`Years of experience with ${expertise.name || "this skill"}`}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  update({ expertises: draft.expertises.filter((_, i) => i !== index) })
                }}
                aria-label={`Remove skill ${expertise.name || index + 1}`}
              >
                <XIcon aria-hidden="true" className="size-4" />
              </Button>
            </div>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          disabled={draft.expertises.length >= 12}
          onClick={() => {
            update({
              expertises: [
                ...draft.expertises,
                { name: "", level: "INTERMEDIATE", years: 1 },
              ],
            })
          }}
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          Add a skill
        </Button>
      </fieldset>

      <div>
        <label htmlFor="onb-bio" className="mb-1.5 block text-sm font-medium">
          About your work{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <textarea
          id="onb-bio"
          value={draft.bio}
          onChange={(event) => update({ bio: event.target.value })}
          rows={4}
          maxLength={2000}
          className="border-border bg-background focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2"
          placeholder="A short paragraph: the work you take, the teams you fit, what working with you is like."
        />
        <p className="text-muted-foreground mt-1.5 text-xs">{draft.bio.length}/2000</p>
      </div>
    </div>
  )
}
