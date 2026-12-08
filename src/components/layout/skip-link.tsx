/**
 * Keyboard users' bypass link: visually hidden until focused, then a
 * solid high-contrast pill anchored to the top-left.
 */
function SkipLink() {
  return (
    <a
      href="#main-content"
      className="focus:bg-primary focus:text-primary-foreground focus:shadow-elev-2 sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
    >
      Skip to content
    </a>
  )
}

export { SkipLink }
