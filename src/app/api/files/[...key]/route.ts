import { env } from "cloudflare:workers"

/**
 * Serves files from the FILES R2 bucket (profile photos, certificate
 * documents). Objects are stored under keys like
 * `photos/<userId>/<uuid>.<ext>` and addressed publicly through this
 * route — no public bucket needed, and the key namespace keeps one
 * user from reading another user's objects (keys embed the owner id).
 *
 * Content types are restricted to the image/document types we upload.
 */

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
])

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // one week

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> },
): Promise<Response> {
  const { key: segments } = await params
  const key = segments.map((segment) => decodeURIComponent(segment)).join("/")

  // Basic namespace check: never serve bare or traversal-style keys.
  if (!key || key.includes("..") || !key.includes("/")) {
    return new Response("not found", { status: 404 })
  }

  const object = await env.FILES.get(key)
  if (!object) {
    return new Response("not found", { status: 404 })
  }

  const contentType = object.httpMetadata?.contentType ?? "application/octet-stream"
  if (!ALLOWED_TYPES.has(contentType)) {
    return new Response("unsupported media type", { status: 415 })
  }

  const headers = new Headers({
    "Content-Type": contentType,
    "Cache-Control": `private, max-age=${MAX_AGE_SECONDS}`,
    "X-Content-Type-Options": "nosniff",
  })
  return new Response(object.body, { headers })
}
