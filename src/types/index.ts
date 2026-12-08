/**
 * Shared domain types.
 *
 * `AvailabilityStatus` is the heart of the product: a professional is
 * either "standby" (available for work now) or "hired" (currently
 * engaged). The labels below are the canonical user-facing copy —
 * use them everywhere a status is rendered so terminology stays
 * consistent across the product.
 */

export type AvailabilityStatus = "standby" | "hired"

export const availabilityLabels: Record<AvailabilityStatus, string> = {
  standby: "Standby",
  hired: "Hired",
}
