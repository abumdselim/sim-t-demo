import type { ComponentType, ReactNode } from "react"

/**
 * Section wrapper for the /design review page.
 */
function DemoSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-border scroll-mt-20 border-t pt-10 first:border-t-0 first:pt-0"
    >
      <h2 id={`${id}-title`} className="font-display text-display-sm font-bold">
        {title}
      </h2>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
        {description}
      </p>
      <div className="mt-6 space-y-8">{children}</div>
    </section>
  )
}

export { DemoSection }

export type DemoIcon = ComponentType<{ className?: string }>
