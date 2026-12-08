"use client"

import { useId, useState } from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import { Input } from "@/components/ui/input"

/**
 * Password input with a show/hide toggle. Keeps type=password by
 * default; the toggle is a labelled button so screen readers announce
 * the state change.
 */
export function PasswordField({
  label,
  autoComplete,
  errorId,
  describedBy,
  value,
  onChange,
  onBlur,
  invalid,
  placeholder,
}: {
  label: string
  autoComplete?: "current-password" | "new-password"
  errorId?: string
  describedBy?: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  invalid?: boolean
  placeholder?: string
}) {
  const [visible, setVisible] = useState(false)
  const inputId = useId()
  const toggleId = `${inputId}-toggle`

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <Input
          id={inputId}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [errorId, describedBy].filter(Boolean).join(" ") || undefined
          }
          placeholder={placeholder}
          className="pr-11"
          required
        />
        <button
          id={toggleId}
          type="button"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute inset-y-0 right-0 flex items-center px-3 outline-none focus-visible:ring-2"
          aria-pressed={visible}
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeOffIcon aria-hidden="true" className="size-4" />
          ) : (
            <EyeIcon aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
    </div>
  )
}
