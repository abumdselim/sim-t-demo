# Documentation index

| Document                                                   | What it covers                                                               |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)                 | Product goals, users, MVP scope, phase status                                |
| [ARCHITECTURE.md](ARCHITECTURE.md)                         | Stack, versions, folder structure, rendering strategy, data model plan       |
| [deployment.md](deployment.md)                             | Deployment target and current state                                          |
| [design/DESIGN_PHILOSOPHY.md](design/DESIGN_PHILOSOPHY.md) | The design concept and the rules that follow from it                         |
| [design/DESIGN_SYSTEM.md](design/DESIGN_SYSTEM.md)         | Token reference (light + dark), type scale, component inventory, usage rules |
| [design/sections/](design/sections/)                       | Per-section documentation (app shell, design page)                           |
| [adr/](adr/)                                               | Architecture decision records                                                |
| [agent/MASTER_PROMPT.md](agent/MASTER_PROMPT.md)           | The user's charter — verbatim copy, never edited                             |
| [agent/PROJECT_STATE.md](agent/PROJECT_STATE.md)           | Current truth: what exists, what is next                                     |
| [agent/WORKLOG.md](agent/WORKLOG.md)                       | Dated task log                                                               |

## Conventions

- Docs state **current truth**, not aspiration. Planned work lives in
  PROJECT_STATE and is marked planned.
- `agent/MASTER_PROMPT.md` is a verbatim copy of the user's charter and
  must never be edited.
- ADRs are numbered `0001-…` and immutable once accepted; a reversed
  decision gets a new ADR referencing the old one.
