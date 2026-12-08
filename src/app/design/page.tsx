import type { Metadata } from "next"
import { DemoButtons } from "@/components/design/demo-buttons"
import { DemoColors } from "@/components/design/demo-colors"
import { DemoFeedback } from "@/components/design/demo-feedback"
import { DemoForms } from "@/components/design/demo-forms"
import { DemoFoundations } from "@/components/design/demo-foundations"
import { DemoNavigation } from "@/components/design/demo-navigation"
import { DemoOverlays } from "@/components/design/demo-overlays"
import { DemoSection } from "@/components/design/demo-section"
import { DemoTypography } from "@/components/design/demo-typography"

export const metadata: Metadata = {
  title: "Design system",
  description:
    "Internal review page: every Standby.im design token and component state.",
  robots: { index: false },
}

/**
 * The design system review page. Renders every token and component
 * state on one page so changes are reviewable in both themes.
 * Not indexed.
 */
export default function DesignPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <header className="max-w-2xl">
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">
          Internal review
        </p>
        <h1 className="font-display text-display-sm sm:text-display-md mt-2 font-extrabold">
          Standby.im design system
        </h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          Every token and component state, in light and dark themes. The signal green
          you see here belongs to exactly one thing: the live standby state.
        </p>
      </header>

      <div className="mt-12 space-y-14">
        <DemoSection
          id="colors"
          title="Colors"
          description="Cool paper and deep navy ink in light; navy-black in dark. Success is a calm green kept separate from the reserved signal green."
        >
          <DemoColors />
        </DemoSection>

        <DemoSection
          id="typography"
          title="Typography"
          description="Manrope for display and headings, Inter for body and UI. Display sizes are text-display-lg / -md / -sm."
        >
          <DemoTypography />
        </DemoSection>

        <DemoSection
          id="foundations"
          title="Foundations"
          description="4px spacing scale, calm radii on an 8px base, three subtle elevation levels, and one motion pattern — the breathing standby dot."
        >
          <DemoFoundations />
        </DemoSection>

        <DemoSection
          id="buttons"
          title="Buttons"
          description="Six variants, four sizes plus icon sizes, disabled and pending states. Touch targets are 36px or taller."
        >
          <DemoButtons />
        </DemoSection>

        <DemoSection
          id="forms"
          title="Form controls"
          description="Inputs stay at 16px text on mobile to prevent iOS focus zoom. Error states pair aria-invalid styling with a visible, described message."
        >
          <DemoForms />
        </DemoSection>

        <DemoSection
          id="feedback"
          title="Feedback"
          description="Toasts for transient results, skeletons for loading, and an empty state for first use."
        >
          <DemoFeedback />
        </DemoSection>

        <DemoSection
          id="overlays"
          title="Overlays"
          description="Dialogs for confirmations, sheets for filters and mobile menus, tabs for switching audience views."
        >
          <DemoOverlays />
        </DemoSection>

        <DemoSection
          id="navigation"
          title="Navigation and status"
          description="Pagination for roster result pages, and StatusPill — the signature component carrying the live availability signal."
        >
          <DemoNavigation />
        </DemoSection>
      </div>
    </div>
  )
}
