"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar"

function DemoForms() {
  const [region, setRegion] = useState<string>("")
  const [checked, setChecked] = useState(true)
  const [standby, setStandby] = useState(true)

  return (
    <div className="space-y-8">
      <div className="grid max-w-2xl gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="demo-name">Display name</Label>
          <Input id="demo-name" placeholder="Amara Okafor" />
          <p className="text-muted-foreground text-xs">Shown on your public profile.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="demo-email">Work email</Label>
          <Input
            id="demo-email"
            type="email"
            aria-invalid="true"
            defaultValue="amara@@example.com"
            aria-describedby="demo-email-error"
          />
          <p id="demo-email-error" className="text-destructive text-xs font-medium">
            Enter a valid email address.
          </p>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="demo-bio">Professional summary</Label>
          <Textarea
            id="demo-bio"
            placeholder="Two or three sentences about your work, your specialties, and the region you cover."
            rows={3}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="demo-region">Region</Label>
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger id="demo-region" className="w-full">
              <SelectValue placeholder="Select a region" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="africa">Africa</SelectItem>
              <SelectItem value="americas">Americas</SelectItem>
              <SelectItem value="asia">Asia-Pacific</SelectItem>
              <SelectItem value="europe">Europe</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <Checkbox
              id="demo-terms"
              checked={checked}
              onCheckedChange={(value) => setChecked(value === true)}
            />
            <Label htmlFor="demo-terms">Accept the terms</Label>
          </div>
          <div className="flex items-center gap-2.5">
            <Switch id="demo-standby" checked={standby} onCheckedChange={setStandby} />
            <Label htmlFor="demo-standby">
              I&rsquo;m standby {standby ? "— signal on" : "— signal off"}
            </Label>
          </div>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Badges
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge>Primary</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Removed</Badge>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Avatars — sizes sm / default / lg / xl, and a group
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Avatar size="sm">
            <AvatarFallback>AO</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>JW</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>MK</AvatarFallback>
          </Avatar>
          <Avatar size="xl">
            <AvatarFallback>TS</AvatarFallback>
          </Avatar>
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>AO</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>JW</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>MK</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+12</AvatarGroupCount>
          </AvatarGroup>
        </div>
      </div>
    </div>
  )
}

export { DemoForms }
