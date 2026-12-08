"use client"

import { useCallback, useEffect, useState } from "react"
import { Loader2Icon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/auth/form-messages"
import { uploadPhotoAction } from "@/server/actions/onboarding"
import type { OnboardingDraft } from "@/types/onboarding"

/** Step 4 — photo upload and the ID-name part of the public URL. */

export function Step4Photo({
  draft,
  update,
  attempted,
  checkAvailability,
}: {
  draft: OnboardingDraft
  update: (patch: Partial<OnboardingDraft>) => void
  attempted: boolean
  checkAvailability: (
    value: string,
  ) => Promise<{ available: boolean; suggestion?: string }>
}) {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | undefined>()
  const [availability, setAvailability] = useState<{
    state: "idle" | "checking" | "available" | "taken" | "invalid"
    suggestion?: string
  }>({ state: "idle" })

  const invalidFormat =
    attempted && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.idNamePart.trim())

  // Debounced availability check for the chosen address. Invalid input
  // short-circuits in the render below (effectiveAvailability), so the
  // effect only ever runs the async check.
  useEffect(() => {
    const value = draft.idNamePart.trim()
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || value.length < 2) {
      return
    }
    const timeout = setTimeout(async () => {
      setAvailability({ state: "checking" })
      const result = await checkAvailability(value)
      if (!result.available) {
        setAvailability({ state: "taken", suggestion: result.suggestion })
      } else {
        setAvailability({ state: "available" })
      }
    }, 500)
    return () => clearTimeout(timeout)
  }, [draft.idNamePart, checkAvailability])

  const value = draft.idNamePart.trim()
  const valid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length >= 2
  const effectiveAvailability = valid ? availability : { state: "idle" as const }

  const onFile = useCallback(
    async (file: File) => {
      setUploading(true)
      setUploadError(undefined)
      const formData = new FormData()
      formData.append("file", file)
      const result = await uploadPhotoAction(formData)
      if (result.ok) {
        update({ photoUrl: result.url })
      } else {
        setUploadError(result.error)
      }
      setUploading(false)
    },
    [update],
  )

  const idNameError =
    attempted && draft.idNamePart.trim().length < 2
      ? "Pick the address part of your profile URL."
      : invalidFormat
        ? "Lowercase letters, numbers and single hyphens only — e.g. amara-okafor."
        : undefined

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium">Profile photo</legend>
        <p className="text-muted-foreground mb-3 text-sm">
          A clear photo builds trust. JPEG, PNG or WebP, up to 5 MB.
        </p>

        <div className="flex items-center gap-4">
          {draft.photoUrl ? (
            <img
              src={draft.photoUrl}
              alt=""
              className="border-border size-20 rounded-full border object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="bg-muted text-muted-foreground flex size-20 items-center justify-center rounded-full text-xs"
            >
              No photo
            </span>
          )}
          <div className="space-y-2">
            <label
              htmlFor="onb-photo"
              className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border px-4 text-sm font-medium outline-none focus-visible:ring-2"
            >
              {uploading ? (
                <>
                  <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
                  Uploading…
                </>
              ) : draft.photoUrl ? (
                "Replace photo"
              ) : (
                "Upload a photo"
              )}
            </label>
            <input
              id="onb-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void onFile(file)
                event.target.value = ""
              }}
            />
            {draft.photoUrl ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => update({ photoUrl: null })}
              >
                Remove photo
              </Button>
            ) : null}
          </div>
        </div>
        {uploadError ? <FieldError id="onb-photo-error" message={uploadError} /> : null}
      </fieldset>

      <div>
        <label htmlFor="onb-id-name-part" className="mb-1.5 block text-sm font-medium">
          Your profile address
        </label>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground shrink-0 text-sm">standby.im/p/</span>
          <Input
            id="onb-id-name-part"
            value={draft.idNamePart}
            onChange={(event) =>
              update({ idNamePart: event.target.value.toLowerCase() })
            }
            className="max-w-60"
            placeholder="amara-okafor"
            required
            aria-describedby="onb-id-availability"
          />
        </div>
        <p id="onb-id-availability" className="mt-1.5 text-sm" aria-live="polite">
          {idNameError ? (
            <span className="text-destructive">{idNameError}</span>
          ) : effectiveAvailability.state === "checking" ? (
            <span className="text-muted-foreground">Checking availability…</span>
          ) : effectiveAvailability.state === "available" ? (
            <span className="text-success">
              standby.im/p/{draft.idNamePart} is available.
            </span>
          ) : effectiveAvailability.state === "taken" ? (
            <span className="text-destructive">
              Already taken.
              {availability.suggestion ? (
                <>
                  {" "}
                  <button
                    type="button"
                    className="text-foreground font-medium underline underline-offset-2"
                    onClick={() => update({ idNamePart: availability.suggestion! })}
                  >
                    Use {availability.suggestion}
                  </button>
                </>
              ) : null}
            </span>
          ) : (
            <span className="text-muted-foreground">
              Lowercase letters, numbers and hyphens. This never reveals your legal name
              unless you choose it.
            </span>
          )}
        </p>
      </div>
    </div>
  )
}
