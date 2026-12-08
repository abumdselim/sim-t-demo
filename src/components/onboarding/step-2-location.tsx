"use client"

import { useMemo, useState } from "react"

import { Input } from "@/components/ui/input"
import { FieldError } from "@/components/auth/form-messages"
import { COUNTRIES } from "@/lib/countries"
import { TIMEZONES, detectedTimezone } from "@/lib/timezones"
import type { OnboardingDraft } from "@/types/onboarding"

/** Step 2 — location and timezone: auto-detect with manual override. */

export function Step2Location({
  draft,
  update,
  attempted,
}: {
  draft: OnboardingDraft
  update: (patch: Partial<OnboardingDraft>) => void
  attempted: boolean
}) {
  const detected = useMemo(() => detectedTimezone(), [])
  const [filter, setFilter] = useState("")

  const filteredTimezones = useMemo(() => {
    const query = filter.trim().toLowerCase()
    // Always include the detected zone, even when it is not in the
    // curated list (e.g. exotic zones still work).
    const list = [...TIMEZONES]
    if (detected && !list.some((option) => option.value === detected)) {
      list.push({ value: detected, label: detected.replaceAll("_", " ") })
    }
    if (query.length === 0) return list
    return list.filter(
      (option) =>
        option.value.toLowerCase().includes(query) ||
        option.label.toLowerCase().includes(query),
    )
  }, [filter, detected])

  return (
    <div className="space-y-5">
      <p className="text-muted-foreground text-sm">
        Hirers see your local time so they can schedule across timezones.
      </p>

      <div>
        <label htmlFor="onb-city" className="mb-1.5 block text-sm font-medium">
          City
        </label>
        <Input
          id="onb-city"
          value={draft.city}
          onChange={(event) => update({ city: event.target.value })}
          aria-invalid={attempted && draft.city.trim().length < 2 ? true : undefined}
          placeholder="Lagos"
          required
        />
        {attempted && draft.city.trim().length < 2 ? (
          <FieldError id="onb-city-error" message="Enter your city." />
        ) : null}
      </div>

      <div>
        <label htmlFor="onb-country" className="mb-1.5 block text-sm font-medium">
          Country
        </label>
        <Input
          id="onb-country"
          list="onb-country-list"
          value={draft.country}
          onChange={(event) => update({ country: event.target.value })}
          aria-invalid={attempted && draft.country.trim().length < 2 ? true : undefined}
          placeholder="Nigeria"
          required
        />
        <datalist id="onb-country-list">
          {COUNTRIES.map((country) => (
            <option key={country} value={country} />
          ))}
        </datalist>
        {attempted && draft.country.trim().length < 2 ? (
          <FieldError id="onb-country-error" message="Select or enter your country." />
        ) : null}
      </div>

      <div>
        <label
          htmlFor="onb-timezone-filter"
          className="mb-1.5 block text-sm font-medium"
        >
          Timezone
        </label>
        {detected ? (
          <p className="text-muted-foreground mb-2 text-sm">
            Detected from your device:{" "}
            <button
              type="button"
              className="text-foreground font-medium underline underline-offset-2"
              onClick={() => update({ timezone: detected })}
            >
              use {detected.replaceAll("_", " ")}
            </button>
          </p>
        ) : null}
        <Input
          id="onb-timezone-filter"
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter timezones, e.g. Lagos, Berlin, Tokyo…"
          aria-describedby="onb-timezone-selected"
        />
        <select
          aria-label="Timezone selection"
          size={6}
          value={draft.timezone}
          onChange={(event) => update({ timezone: event.target.value })}
          className="border-border bg-background focus-visible:ring-ring mt-2 w-full rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-2"
        >
          {filteredTimezones.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p
          id="onb-timezone-selected"
          className="text-muted-foreground mt-1.5 text-sm"
          aria-live="polite"
        >
          {draft.timezone
            ? `Selected: ${draft.timezone.replaceAll("_", " ")}`
            : "Pick the zone that matches your working hours."}
        </p>
        {attempted && !draft.timezone ? (
          <FieldError id="onb-timezone-error" message="Pick your timezone." />
        ) : null}
      </div>
    </div>
  )
}
