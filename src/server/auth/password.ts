/**
 * Password hashing for Cloudflare Workers — WebCrypto PBKDF2 only.
 *
 * Native Node crypto (bcrypt/argon2 native builds) cannot run on
 * workerd; PBKDF2-HMAC-SHA256 via WebCrypto is the platform-native
 * choice. Hashes are stored as self-describing strings so the
 * iteration count can rise later without breaking existing logins:
 *
 *   $pbkdf2-sha256$<iterations>$<salt-base64url>$<hash-base64url>
 *
 * Iteration count: OWASP's 2023 guidance for PBKDF2-HMAC-SHA256 is
 * 600,000; workerd counts WebCrypto work against CPU limits, so the
 * default here is 250,000 and is tunable via PBKDF2_ITERATIONS
 * (declared as a text binding). Raise it before launch if the plan
 * allows it.
 */

const ALGORITHM = "PBKDF2"
const HASH = "SHA-256"
const SALT_BYTES = 16
const KEY_BYTES = 32
export const DEFAULT_ITERATIONS = 250_000

const encoder = new TextEncoder()

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")
}

function base64UrlDecode(value: string): Uint8Array {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/")
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function iterationsFromEnv(): number {
  try {
    const raw = process.env.PBKDF2_ITERATIONS
    const parsed = raw ? Number.parseInt(raw, 10) : NaN
    return Number.isFinite(parsed) && parsed >= 10_000 ? parsed : DEFAULT_ITERATIONS
  } catch {
    return DEFAULT_ITERATIONS
  }
}

async function derive(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password.normalize("NFKC")),
    ALGORITHM,
    false,
    ["deriveBits"],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: ALGORITHM,
      hash: HASH,
      salt: salt as BufferSource,
      iterations,
    },
    key,
    KEY_BYTES * 8,
  )
  return new Uint8Array(bits)
}

/** Constant-time comparison over equal-length byte arrays. */
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!
  return diff === 0
}

export async function hashPassword(password: string): Promise<string> {
  const iterations = iterationsFromEnv()
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const hash = await derive(password, salt, iterations)
  return `$pbkdf2-sha256$${iterations}$${base64UrlEncode(salt)}$${base64UrlEncode(hash)}`
}

/**
 * Verify a password against a stored hash string. Returns false for
 * malformed hashes rather than throwing, so a corrupted row cannot
 * crash the sign-in path.
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split("$").filter((part) => part.length > 0)
  if (parts.length !== 4 || parts[0] !== "pbkdf2-sha256") return false
  const iterations = Number.parseInt(parts[1]!, 10)
  if (!Number.isFinite(iterations) || iterations < 1) return false

  const salt = base64UrlDecode(parts[2]!)
  const expected = base64UrlDecode(parts[3]!)
  const actual = await derive(password, salt, iterations)
  return constantTimeEqual(actual, expected)
}
