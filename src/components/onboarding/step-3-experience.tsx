"use client"

import { PlusIcon, XIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { OnboardingDraft } from "@/types/onboarding"

/** Step 3 — experience and certificates (both optional but recommended). */

export function Step3Experience({
  draft,
  update,
}: {
  draft: OnboardingDraft
  update: (patch: Partial<OnboardingDraft>) => void
}) {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground text-sm">
        Recent roles and credentials help hirers trust the profile. Add what is relevant
        — you can edit these later.
      </p>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">Work experience</legend>

        <div className="space-y-3">
          {draft.experiences.map((experience, index) => (
            <div key={`exp-${index}`} className="border-border rounded-lg border p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-muted-foreground text-xs">Position {index + 1}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    update({
                      experiences: draft.experiences.filter((_, i) => i !== index),
                    })
                  }
                  aria-label={`Remove position ${index + 1} at ${experience.company || "unnamed company"}`}
                >
                  <XIcon aria-hidden="true" className="size-4" />
                </Button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`exp-company-${index}`}
                    className="mb-1 block text-xs font-medium"
                  >
                    Company or client
                  </label>
                  <Input
                    id={`exp-company-${index}`}
                    value={experience.company}
                    onChange={(event) => {
                      const experiences = [...draft.experiences]
                      experiences[index] = {
                        ...experience,
                        company: event.target.value,
                      }
                      update({ experiences })
                    }}
                    placeholder="Meridian Health Group"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`exp-role-${index}`}
                    className="mb-1 block text-xs font-medium"
                  >
                    Role
                  </label>
                  <Input
                    id={`exp-role-${index}`}
                    value={experience.role}
                    onChange={(event) => {
                      const experiences = [...draft.experiences]
                      experiences[index] = { ...experience, role: event.target.value }
                      update({ experiences })
                    }}
                    placeholder="Theatre Nurse"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`exp-start-${index}`}
                    className="mb-1 block text-xs font-medium"
                  >
                    From
                  </label>
                  <Input
                    id={`exp-start-${index}`}
                    type="month"
                    value={experience.start}
                    onChange={(event) => {
                      const experiences = [...draft.experiences]
                      experiences[index] = { ...experience, start: event.target.value }
                      update({ experiences })
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`exp-end-${index}`}
                    className="mb-1 block text-xs font-medium"
                  >
                    Until
                  </label>
                  <Input
                    id={`exp-end-${index}`}
                    type="month"
                    value={experience.end ?? ""}
                    disabled={experience.end === null}
                    onChange={(event) => {
                      const experiences = [...draft.experiences]
                      experiences[index] = {
                        ...experience,
                        end: event.target.value || null,
                      }
                      update({ experiences })
                    }}
                    aria-describedby={`exp-current-${index}`}
                  />
                  <label
                    id={`exp-current-${index}`}
                    className="text-muted-foreground mt-1 flex items-center gap-2 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={experience.end === null}
                      onChange={(event) => {
                        const experiences = [...draft.experiences]
                        experiences[index] = {
                          ...experience,
                          end: event.target.checked ? null : "",
                        }
                        update({ experiences })
                      }}
                      className="accent-primary"
                    />
                    This is my current role
                  </label>
                </div>
              </div>

              <div className="mt-2">
                <label
                  htmlFor={`exp-desc-${index}`}
                  className="mb-1 block text-xs font-medium"
                >
                  What you did{" "}
                  <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <textarea
                  id={`exp-desc-${index}`}
                  value={experience.description}
                  onChange={(event) => {
                    const experiences = [...draft.experiences]
                    experiences[index] = {
                      ...experience,
                      description: event.target.value,
                    }
                    update({ experiences })
                  }}
                  rows={2}
                  maxLength={1000}
                  className="border-border bg-background focus-visible:ring-ring w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2"
                  placeholder="One or two concrete lines about the work and results."
                />
              </div>
            </div>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          disabled={draft.experiences.length >= 12}
          onClick={() =>
            update({
              experiences: [
                ...draft.experiences,
                { company: "", role: "", start: "", end: null, description: "" },
              ],
            })
          }
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          Add a position
        </Button>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">
          Certificates and licenses
        </legend>
        <p className="text-muted-foreground mb-3 text-sm">
          Titles, issuers and years only — proof documents can be uploaded later for
          verification.
        </p>

        <div className="space-y-2">
          {draft.certificates.map((certificate, index) => (
            <div
              key={`cert-${index}`}
              className="border-border grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center"
            >
              <div>
                <label htmlFor={`cert-title-${index}`} className="sr-only">
                  Certificate {index + 1} title
                </label>
                <Input
                  id={`cert-title-${index}`}
                  value={certificate.title}
                  onChange={(event) => {
                    const certificates = [...draft.certificates]
                    certificates[index] = { ...certificate, title: event.target.value }
                    update({ certificates })
                  }}
                  placeholder="Basic Life Support"
                />
              </div>
              <div>
                <label htmlFor={`cert-issuer-${index}`} className="sr-only">
                  Certificate {index + 1} issuer
                </label>
                <Input
                  id={`cert-issuer-${index}`}
                  value={certificate.issuer}
                  onChange={(event) => {
                    const certificates = [...draft.certificates]
                    certificates[index] = { ...certificate, issuer: event.target.value }
                    update({ certificates })
                  }}
                  placeholder="Red Cross"
                />
              </div>
              <div>
                <label htmlFor={`cert-year-${index}`} className="sr-only">
                  Certificate {index + 1} year
                </label>
                <Input
                  id={`cert-year-${index}`}
                  type="number"
                  min={1960}
                  max={2100}
                  value={certificate.year || ""}
                  onChange={(event) => {
                    const certificates = [...draft.certificates]
                    certificates[index] = {
                      ...certificate,
                      year: Number.parseInt(event.target.value, 10) || 0,
                    }
                    update({ certificates })
                  }}
                  className="sm:w-24"
                  placeholder="2024"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  update({
                    certificates: draft.certificates.filter((_, i) => i !== index),
                  })
                }
                aria-label={`Remove certificate ${certificate.title || index + 1}`}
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
          disabled={draft.certificates.length >= 12}
          onClick={() =>
            update({
              certificates: [
                ...draft.certificates,
                { title: "", issuer: "", year: new Date().getFullYear() },
              ],
            })
          }
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          Add a certificate
        </Button>
      </fieldset>
    </div>
  )
}
