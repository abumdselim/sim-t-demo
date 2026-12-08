"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function DemoOverlays() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Dialog — contact request confirmation
        </p>
        <div className="mt-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Send contact request?</DialogTitle>
                <DialogDescription>
                  Amara Okafor will receive your request with the message below. She
                  replies when it suits her — requests never pressure a professional
                  into answering instantly.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Label htmlFor="demo-dialog-message">Message</Label>
                <Input
                  id="demo-dialog-message"
                  placeholder="Two-week contract starting Monday — are you interested?"
                />
              </div>
              <DialogFooter>
                <Button variant="ghost">Cancel</Button>
                <Button>Send request</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Sheet — slide-over panel
        </p>
        <div className="mt-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Open slide-over</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filter the roster</SheetTitle>
                <SheetDescription>
                  Narrow the roster by profession, region, and rate.
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4 px-4">
                <div className="space-y-2">
                  <Label htmlFor="demo-sheet-profession">Profession</Label>
                  <Input
                    id="demo-sheet-profession"
                    placeholder="e.g. Paediatric nurse"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="demo-sheet-region">Region</Label>
                  <Input id="demo-sheet-region" placeholder="e.g. Lagos" />
                </div>
                <Button className="w-full">Apply filters</Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Tabs
        </p>
        <div className="mt-3 max-w-xl">
          <Tabs defaultValue="professionals">
            <TabsList>
              <TabsTrigger value="professionals">For professionals</TabsTrigger>
              <TabsTrigger value="hirers">For hirers</TabsTrigger>
            </TabsList>
            <TabsContent value="professionals" className="pt-3">
              <p className="text-muted-foreground text-sm leading-relaxed">
                Publish one profile, flip your status to standby when you have capacity,
                and take the contracts you want. The signal is yours — set it honestly
                and hirers will trust it.
              </p>
            </TabsContent>
            <TabsContent value="hirers" className="pt-3">
              <p className="text-muted-foreground text-sm leading-relaxed">
                Search the roster by profession, location, and rate. A green signal
                means the person is standby this week, so you can reach out to people
                who are actually ready.
              </p>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export { DemoOverlays }
