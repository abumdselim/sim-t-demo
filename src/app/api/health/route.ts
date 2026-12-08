import { env } from "cloudflare:workers"

/**
 * Deployment health probe: verifies the Worker is serving and the D1
 * binding can run a query. Used by deploy smoke tests and uptime
 * checks; safe to expose publicly (it reveals nothing but ok/failed).
 */
export async function GET() {
  try {
    await env.DB.prepare("SELECT 1").first()
    return Response.json({
      status: "ok",
      database: "ok",
      timestamp: new Date().toISOString(),
    })
  } catch {
    return Response.json({ status: "degraded", database: "error" }, { status: 503 })
  }
}
