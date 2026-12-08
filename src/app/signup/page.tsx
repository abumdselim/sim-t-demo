import { redirect } from "next/navigation"

/** The pre-launch placeholder moved to the real sign-up page. */
export default function SignUpRedirect() {
  redirect("/sign-up")
}
