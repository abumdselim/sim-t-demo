# ADR 0004 — Authentication architecture

- Status: Accepted (2026-12-08)
- Context: Phase 3 calls for Auth.js with the D1 adapter, email +
  password, magic links, Google and LinkedIn OAuth, Turnstile, KV rate
  limiting, and secure cookies — on vinext/Cloudflare Workers.

## Decision

1. **@auth/core directly, no next-auth wrapper.** vinext's
   compatibility check explicitly flags the `next-auth` package
   ("relies on Next.js API route internals") and points at the
   framework-agnostic core. The core's `Auth(request, config)` runs
   natively in a vinext route handler (standard Request → Response),
   mounted at `/api/auth/[...auth]` with `basePath: "/api/auth"`.
2. **JWT sessions.** @auth/core requires JWT strategy for the
   Credentials provider; it also keeps session reads cheap on Workers
   (one WebCrypto decrypt + one indexed user lookup in `getSession()`).
   The `sessions` table stays in the schema for adapter compliance.
3. **D1 adapter** (`@auth/drizzle-adapter`) with our explicit tables.
   Schema alignment: `emailVerified`/`expires` use
   `{ mode: "timestamp_ms" }` (Date ↔ integer-ms), and the accounts
   table's token fields keep @auth/core's snake_case property names —
   the adapter inserts by property name.
4. **Passwords: WebCrypto PBKDF2-HMAC-SHA256** (no native/wasm deps).
   Self-describing hash strings (`$pbkdf2-sha256$<iterations>$salt$key`),
   constant-time comparison, 250,000 iterations default (tunable via
   `PBKDF2_ITERATIONS`; below OWASP's 600k because workerd counts
   WebCrypto against CPU time — raise with plan limits).
5. **Magic link + custom tokens.** The email provider is constructed
   inline (NOT `@auth/core/providers/email`, which imports nodemailer —
   Node-only — even with a custom `sendVerificationRequest`). Email
   verification and password reset use the `verification_tokens`
   table with SHA-256-hashed, single-use tokens.
6. **Turnstile + KV rate limits** wrap the auth entry points
   (sign-up action, credentials `authorize`, password-reset flows);
   both degrade gracefully in dev when keys are unset.

## Consequences

- OAuth secrets are `bindings.secret()`; unset bindings keep the
  provider buttons hidden — set them before relying on OAuth.
- Reset/verification tokens share one table; issuing a token for an
  email invalidates its other pending tokens (conservative policy).
- Password reset does not revoke existing JWT sessions (no version
  counter); sessions expire after 30 days. Revisit if sessions need
  server-side revocation.
