import { redirect } from "next/navigation"

/** The pre-launch placeholder moved to the real sign-in page. */
export default function SignInRedirect() {
  redirect("/sign-in")
}
