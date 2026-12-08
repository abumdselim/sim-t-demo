import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { StatusPill } from "@/components/ui/status-pill"

function DemoNavigation() {
  return (
    <div className="space-y-10">
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          StatusPill — the live availability signal. Signal green is reserved for the
          standby state only.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <StatusPill status="standby" />
          <StatusPill status="standby" meta="since 08:04" />
          <StatusPill status="hired" />
          <StatusPill status="standby" size="sm" />
          <StatusPill status="standby" size="lg" />
          <StatusPill status="hired" size="lg" />
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Card — roster entry
        </p>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Roster entry</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarFallback>AO</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Amara Okafor</p>
              <p className="text-muted-foreground truncate text-sm">
                Paediatric nurse · Lagos · ₦ rate on profile
              </p>
            </div>
          </CardContent>
          <CardFooter className="justify-between">
            <StatusPill status="standby" meta="since 08:04" />
            <Button size="sm" variant="outline">
              View profile
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Pagination
        </p>
        <Pagination className="mt-3">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" text="Previous" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">9</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" text="Next" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}

export { DemoNavigation }
