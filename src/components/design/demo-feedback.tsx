"use client"

import { toast } from "sonner"
import { UsersRoundIcon } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"

function DemoFeedback() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Toasts
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() =>
              toast("Contact request sent", {
                description: "Amara Okafor will see it in her requests list.",
              })
            }
          >
            Default
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.success("Profile published", {
                description: "You are now visible on the roster.",
              })
            }
          >
            Success
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.warning("Profile incomplete", {
                description: "Add your region so hirers can filter for you.",
              })
            }
          >
            Warning
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error("Request failed", {
                description: "Check your connection and try again.",
              })
            }
          >
            Error
          </Button>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Skeletons — profile card while loading
        </p>
        <div className="border-border bg-card mt-3 flex max-w-md items-center gap-3 rounded-xl border p-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-7 w-20 rounded-full" />
        </div>
      </div>

      <div className="max-w-md">
        <EmptyState
          icon={UsersRoundIcon}
          title="No requests yet"
          description="When a hirer finds you on the roster, their contact request will appear here. Keep your status standby so they can see you."
          action={<Button variant="outline">Edit profile</Button>}
        />
      </div>
    </div>
  )
}

export { DemoFeedback }
