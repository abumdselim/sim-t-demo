import { z } from "zod"

/**
 * File uploads to the FILES R2 bucket (profile photos, certificate
 * documents). Server actions validate the file, write the object, and
 * return the public route URL (/api/files/<key>).
 *
 * Keys embed the owner's user id so the namespace is per-user; the
 * serving route only streams the uploaded content types.
 */

const uploadSchema = z.object({
  purpose: z.enum(["photo", "certificate"]),
  file: z
    .instanceof(File)
    .refine((file) => file.size > 0, "The file is empty.")
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "The file must be 5 MB or smaller.",
    ),
})

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
])

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
}

export type UploadResult = { ok: true; url: string } | { ok: false; error: string }

export async function uploadFile(
  userId: string,
  purpose: "photo" | "certificate",
  file: File,
): Promise<UploadResult> {
  const parsed = uploadSchema.safeParse({ purpose, file })
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid file." }
  }

  const contentType = file.type
  if (!ALLOWED_TYPES.has(contentType)) {
    return {
      ok: false,
      error: "Unsupported file type — please upload a JPEG, PNG, WebP image or a PDF.",
    }
  }

  const extension = EXTENSION_BY_TYPE[contentType]
  const key = `${purpose}s/${userId}/${crypto.randomUUID()}.${extension}`

  const { env } = await import("cloudflare:workers")
  await env.FILES.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType },
  })

  return { ok: true, url: `/api/files/${key}` }
}

export async function deleteFile(url: string): Promise<void> {
  const prefix = "/api/files/"
  if (!url.startsWith(prefix)) return
  const key = url.slice(prefix.length)
  if (!key.includes("/") || key.includes("..")) return
  const { env } = await import("cloudflare:workers")
  await env.FILES.delete(key)
}
