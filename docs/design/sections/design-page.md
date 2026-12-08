# The /design review page

Route: `/design` (`src/app/design/page.tsx`, noindexed via metadata).

One page renders every token and component state so that any change can
be reviewed in both themes at every viewport. Sections:

| id            | Section       | Covers                                                                                                          |
| ------------- | ------------- | --------------------------------------------------------------------------------------------------------------- |
| `colors`      | Swatch grid   | every color token incl. reserved signal pair                                                                    |
| `typography`  | Specimens     | Manrope display scale, Inter body scale                                                                         |
| `foundations` | Foundations   | 4px spacing bars, radii, elevations, breathe demo                                                               |
| `buttons`     | Buttons       | variants × sizes, icon buttons, disabled, pending (`loading` prop demo)                                         |
| `forms`       | Form controls | Input + helper, error state (`aria-invalid` + described-by), Textarea, Select, Checkbox, Switch, Badge, Avatars |
| `feedback`    | Feedback      | four toast severities, skeleton card, EmptyState                                                                |
| `overlays`    | Overlays      | Dialog (contact request), Sheet (filters), Tabs (audiences)                                                     |
| `navigation`  | Nav & status  | StatusPill (both statuses, sizes, `meta`), roster Card, Pagination                                              |

Interactive sections are client components under
`src/components/design/`; the page itself is a server component that only
exports metadata and composes sections.

Rule: a component state that is not on this page is not part of the
system. When you add a variant, add the demo in the same change.
