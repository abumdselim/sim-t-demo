"use client"

import { Input } from "@/components/ui/input"
import { FieldError } from "@/components/auth/form-messages"
import type { OnboardingDraft } from "@/types/onboarding"

/** Step 5 — availability signal and rate. */

const ENGAGEMENT_TYPES = [
  { value: "CONTRACT", label: "Contract" },
  { value: "FREELANCE", label: "Freelance" },
  { value: "PART_TIME", label: "Part-time" },
  { value: "FULL_TIME", label: "Full-time" },
  { value: "ONE_OFF", label: "One-off jobs" },
] as const

const WORK_MODES = [
  { value: "REMOTE", label: "Remote" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "ON_SITE", label: "On-site" },
  { value: "RELOCATION", label: "Willing to relocate" },
] as const

const RATE_PREFERENCES = [
  { value: "HOURLY", label: "Hourly rate" },
  { value: "DAILY", label: "Daily rate" },
  { value: "WEEKLY", label: "Weekly rate" },
  { value: "MONTHLY", label: "Monthly rate" },
  { value: "ONE_OFF", label: "Per job" },
  { value: "NEGOTIABLE", label: "Prefer to negotiate" },
] as const

const CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "NGN",
  "INR",
  "BRL",
  "PLN",
  "KES",
  "MXN",
  "PHP",
  "CAD",
  "IDR",
  "EGP",
  "ZAR",
  "TRY",
  "UAH",
  "VND",
  "AED",
  "CHF",
  "SEK",
]

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function defaultExpiry(): string {
  const date = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  return date.toISOString().slice(0, 10)
}

export function Step5Availability({
  draft,
  update,
  attempted,
}: {
  draft: OnboardingDraft
  update: (patch: Partial<OnboardingDraft>) => void
  attempted: boolean
}) {
  const { availability, rate } = draft
  const isStandby = availability.state === "STANDBY"

  const standbyMissing = attempted && isStandby && !availability.availableFrom
  const rateIssue =
    attempted && rate.preference !== null && rate.preference !== "NEGOTIABLE"
      ? rate.amount === null || rate.currency === null
        ? "Add your rate amount and currency, or choose 'Prefer to negotiate'."
        : undefined
      : attempted && rate.preference === "NEGOTIABLE" && rate.currency === null
        ? "Pick the currency you quote in."
        : undefined

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">
          Your status right now
        </legend>
        <div
          className="grid gap-2 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Availability status"
        >
          <button
            type="button"
            role="radio"
            aria-checked={isStandby}
            onClick={() =>
              update({
                availability: {
                  ...availability,
                  state: "STANDBY",
                  availableFrom: availability.availableFrom ?? today(),
                  expiresAt: availability.expiresAt ?? defaultExpiry(),
                },
              })
            }
            className="border-border bg-background hover:bg-muted focus-visible:ring-ring rounded-xl border p-3 text-left outline-none focus-visible:ring-2 aria-[checked=true]:border-[var(--signal)]"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <span
                aria-hidden="true"
                className="bg-signal size-3 rounded-full ring-2 ring-[var(--signal)]/25"
              />
              I'm on standby
            </span>
            <span className="text-muted-foreground mt-1 block text-sm">
              I have capacity now — show me to hirers searching.
            </span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={!isStandby}
            onClick={() =>
              update({ availability: { ...availability, state: "HIRED" } })
            }
            className="border-border bg-background hover:bg-muted focus-visible:ring-ring aria-[checked=true]:border-ring rounded-xl border p-3 text-left outline-none focus-visible:ring-2"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <span
                aria-hidden="true"
                className="bg-muted-foreground size-3 rounded-full"
              />
              I'm hired / busy
            </span>
            <span className="text-muted-foreground mt-1 block text-sm">
              Quiet mode — your profile is visible, but not signalling.
            </span>
          </button>
        </div>
      </fieldset>

      {isStandby ? (
        <fieldset className="border-border rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">Standby details</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="onb-available-from"
                className="mb-1.5 block text-sm font-medium"
              >
                Available from
              </label>
              <Input
                id="onb-available-from"
                type="date"
                value={availability.availableFrom ?? ""}
                min={today()}
                onChange={(event) =>
                  update({
                    availability: {
                      ...availability,
                      availableFrom: event.target.value || null,
                    },
                  })
                }
                aria-invalid={standbyMissing ? true : undefined}
                required
              />
              {standbyMissing ? (
                <FieldError
                  id="onb-available-from-error"
                  message="A standby signal needs the date you are available from."
                />
              ) : null}
            </div>
            <div>
              <label htmlFor="onb-hours" className="mb-1.5 block text-sm font-medium">
                Hours per week{" "}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <Input
                id="onb-hours"
                type="number"
                min={1}
                max={80}
                value={availability.hoursPerWeek ?? ""}
                onChange={(event) =>
                  update({
                    availability: {
                      ...availability,
                      hoursPerWeek: event.target.value
                        ? Number.parseInt(event.target.value, 10)
                        : null,
                    },
                  })
                }
                placeholder="20"
              />
            </div>
            <div>
              <label htmlFor="onb-expires" className="mb-1.5 block text-sm font-medium">
                Signal valid until{" "}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <Input
                id="onb-expires"
                type="date"
                value={availability.expiresAt ?? ""}
                min={availability.availableFrom ?? today()}
                onChange={(event) =>
                  update({
                    availability: {
                      ...availability,
                      expiresAt: event.target.value || null,
                    },
                  })
                }
                aria-describedby="onb-expires-hint"
              />
              <p id="onb-expires-hint" className="text-muted-foreground mt-1 text-xs">
                After this date the signal lapses automatically — leave empty to stay
                standby until you switch it off.
              </p>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="onb-note" className="mb-1.5 block text-sm font-medium">
                Short note{" "}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <Input
                id="onb-note"
                value={availability.note}
                maxLength={500}
                onChange={(event) =>
                  update({
                    availability: { ...availability, note: event.target.value },
                  })
                }
                placeholder="e.g. Short clinic shifts or telehealth coverage."
              />
            </div>
          </div>

          <div className="mt-3">
            <p className="mb-1.5 text-sm font-medium">Open to</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {ENGAGEMENT_TYPES.map((type) => (
                <label key={type.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={availability.engagementTypes.includes(type.value)}
                    onChange={(event) => {
                      const engagementTypes = event.target.checked
                        ? [...availability.engagementTypes, type.value]
                        : availability.engagementTypes.filter(
                            (value) => value !== type.value,
                          )
                      update({ availability: { ...availability, engagementTypes } })
                    }}
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </div>
        </fieldset>
      ) : null}

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">Rate</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label
              htmlFor="onb-rate-preference"
              className="mb-1.5 block text-sm font-medium"
            >
              How do you quote?
            </label>
            <select
              id="onb-rate-preference"
              value={rate.preference ?? ""}
              onChange={(event) =>
                update({
                  rate: {
                    ...rate,
                    preference: (event.target.value ||
                      null) as OnboardingDraft["rate"]["preference"],
                  },
                })
              }
              className="border-border bg-background focus-visible:ring-ring h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2"
            >
              <option value="">Select how you quote…</option>
              {RATE_PREFERENCES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {rate.preference !== null && rate.preference !== "NEGOTIABLE" ? (
            <>
              <div>
                <label
                  htmlFor="onb-rate-amount"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Amount
                </label>
                <Input
                  id="onb-rate-amount"
                  type="number"
                  min={1}
                  value={rate.amount ?? ""}
                  onChange={(event) =>
                    update({
                      rate: {
                        ...rate,
                        amount: event.target.value
                          ? Number.parseInt(event.target.value, 10)
                          : null,
                      },
                    })
                  }
                  placeholder="450"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="onb-currency"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Currency
                </label>
                <select
                  id="onb-currency"
                  value={rate.currency ?? ""}
                  onChange={(event) =>
                    update({ rate: { ...rate, currency: event.target.value || null } })
                  }
                  className="border-border bg-background focus-visible:ring-ring h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2"
                  required
                >
                  <option value="">Select…</option>
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : rate.preference === "NEGOTIABLE" ? (
            <div className="sm:col-span-3">
              <label
                htmlFor="onb-currency-negotiable"
                className="mb-1.5 block text-sm font-medium"
              >
                Currency you'd negotiate in
              </label>
              <select
                id="onb-currency-negotiable"
                value={rate.currency ?? ""}
                onChange={(event) =>
                  update({ rate: { ...rate, currency: event.target.value || null } })
                }
                className="border-border bg-background focus-visible:ring-ring h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2"
                required
              >
                <option value="">Select…</option>
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        {rateIssue ? <FieldError id="onb-rate-error" message={rateIssue} /> : null}
        <p className="text-muted-foreground mt-2 text-xs">
          Rates are indicative — final terms are agreed directly with the hirer.
        </p>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="onb-languages" className="mb-1.5 block text-sm font-medium">
            Languages{" "}
            <span className="text-muted-foreground font-normal">(comma-separated)</span>
          </label>
          <Input
            id="onb-languages"
            value={draft.languages.join(", ")}
            onChange={(event) =>
              update({
                languages: event.target.value
                  .split(",")
                  .map((value) => value.trim())
                  .filter((value) => value.length > 0)
                  .slice(0, 12),
              })
            }
            placeholder="English, Igbo"
          />
        </div>
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium">Work modes</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {WORK_MODES.map((mode) => (
              <label key={mode.value} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="accent-primary"
                  checked={draft.workModes.includes(mode.value)}
                  onChange={(event) => {
                    const workModes = event.target.checked
                      ? [...draft.workModes, mode.value]
                      : draft.workModes.filter((value) => value !== mode.value)
                    update({ workModes })
                  }}
                />
                {mode.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  )
}
