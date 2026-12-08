import { Auth } from "@auth/core"

import { getAuthConfig } from "@/server/auth/config"

/**
 * Auth.js (@auth/core) mounted Workers-style: the framework-agnostic
 * core takes a standard Request and returns a standard Response, which
 * is exactly what a vinext route handler runs on.
 *
 * Serves GET (sign-in redirects, CSRF token, session checks) and POST
 * (credentials sign-in, email sign-in, OAuth callbacks, sign-out).
 */
async function handler(request: Request): Promise<Response> {
  return Auth(request, getAuthConfig())
}

export { handler as GET, handler as POST }
