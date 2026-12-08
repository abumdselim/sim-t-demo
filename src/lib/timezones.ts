/**
 * Curated IANA timezone list for the onboarding picker — the most
 * common zones, labelled with city + UTC offset. The browser-detected
 * zone is always offered even when it is not in this list.
 */

export type TimezoneOption = {
  value: string
  label: string
}

function option(value: string): TimezoneOption {
  return { value, label: value.replaceAll("_", " ") }
}

export const TIMEZONES: readonly TimezoneOption[] = [
  "UTC",
  // Africa
  "Africa/Lagos",
  "Africa/Cairo",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Africa/Casablanca",
  "Africa/Accra",
  // Americas
  "America/New_York",
  "America/Toronto",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Vancouver",
  "America/Mexico_City",
  "America/Monterrey",
  "America/Bogota",
  "America/Sao_Paulo",
  "America/Argentina/Buenos_Aires",
  "America/Santiago",
  "America/Lima",
  // Asia
  "Asia/Jerusalem",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Jakarta",
  "Asia/Singapore",
  "Asia/Ho_Chi_Minh",
  "Asia/Manila",
  "Asia/Shanghai",
  "Asia/Hong_Kong",
  "Asia/Taipei",
  "Asia/Seoul",
  "Asia/Tokyo",
  // Europe
  "Europe/London",
  "Europe/Dublin",
  "Europe/Lisbon",
  "Europe/Madrid",
  "Europe/Paris",
  "Europe/Amsterdam",
  "Europe/Berlin",
  "Europe/Zurich",
  "Europe/Rome",
  "Europe/Stockholm",
  "Europe/Warsaw",
  "Europe/Prague",
  "Europe/Kyiv",
  "Europe/Istanbul",
  "Europe/Athens",
  "Europe/Helsinki",
  // Oceania
  "Australia/Perth",
  "Australia/Sydney",
  "Australia/Melbourne",
  "Pacific/Auckland",
].map(option)

/**
 * The device timezone (works in every modern browser and in workerd
 * for server-side defaults); null when the platform cannot tell.
 */
export function detectedTimezone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null
  } catch {
    return null
  }
}
