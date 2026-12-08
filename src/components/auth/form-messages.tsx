import { AlertCircleIcon } from "lucide-react"

/**
 * Inline form error, tied to a field via aria-describedby by the
 * parent. Always announced politely, never by color alone.
 */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p
      id={id}
      role="alert"
      className="text-destructive mt-1.5 flex items-start gap-1.5 text-sm"
    >
      <AlertCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  )
}

/** Non-field (form-level) error banner. */
export function FormError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <div
      id={id}
      role="alert"
      className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3 py-2.5 text-sm"
    >
      {message}
    </div>
  )
}

/** Success/info banner (e.g. "we sent you an email"). Uses the calm
 * success token — the signal green is reserved for live standby. */
export function FormSuccess({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <div
      id={id}
      role="status"
      className="border-success/30 bg-success/10 text-foreground rounded-lg border px-3 py-2.5 text-sm"
    >
      {message}
    </div>
  )
}
