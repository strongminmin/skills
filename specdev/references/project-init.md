# Project Initialization

## Purpose

Create a valid `.specdev` workspace and a durable, evidence-based project context without making optional integrations prerequisites for all work.

## Inputs

- Current project root and source tree.
- Existing project documentation and build metadata.
- Available architecture/code discovery tools.
- Runtime-visible Figma capabilities.

## Initialization Process

1. Confirm the intended project root.
2. When Node.js is available, run `node <skill-root>/scripts/state-helper.mjs init <project-root>` to create or validate the three-file base workspace atomically.
3. If a valid `.specdev/manifest.json` exists, treat initialization as idempotent and do not overwrite user-authored content.
4. If `.specdev` is partial, report a repair proposal. Route an exact schema-v1 flat-task workspace only through the explicit migration in `workspace-migration.md`; reject every other incompatible schema and ask the user to remove or archive it before initializing again.
5. Inspect the repository using project-preferred discovery tools.
6. Replace the generated `PROJECT.md` placeholders with facts supported by files, manifests, or the code graph.
7. Detect Figma capabilities visible in the active AI runtime and report the result without persisting a capability cache.
8. Validate `manifest.json`, `PROJECT.md`, and `.gitignore` before marking initialization complete.

The helper creates only a safe skeleton. Initialization is not complete until the coordinating agent has inspected the project and populated `PROJECT.md`.

## `PROJECT.md` Sections

```markdown
# Project Context

## Project Purpose
## Technology Stack
## Repository and Module Layout
## Architecture and Main Flows
## Entry Points
## Build, Test, and Verification Commands
## Engineering Conventions
## External Systems and Integrations
## Known Risks and Unknowns
## Evidence and Last Refresh
```

Write `unknown` or an explicit assumption when evidence is unavailable. Do not invent architecture from folder names alone.

## Refresh Semantics

A later request to refresh project context must:

- preserve curated/user-authored content;
- revise generated facts incrementally;
- record refresh time and evidence revision;
- increment the project manifest entity revision only after the refreshed `PROJECT.md` is written and validated;
- mark accepted knowledge stale when its applicability is invalidated;
- never rewrite active requirement/task artifacts merely because the project overview changed.

## Invalid Workspace Handling

When initialization validation finds a partial or incompatible workspace:

1. inventory missing and invalid files without mutating them;
2. repair only missing current-schema scaffolding that cannot overwrite user-authored content;
3. offer only the explicit schema-v1 flat-task migration when its exact preflight passes; reject every other incompatible schema instead of adding compatibility branches;
4. ask the user to remove or archive `.specdev/`, then run `specdev init` again;
5. require explicit approval before deleting, replacing, or archiving any existing workspace content.

Missing feature directories and `.local/context.json` are not repair conditions; recreate them lazily when needed. Never use `init` as a destructive reset.

## Capability Preflight

Report each conditional integration as:

```json
{
  "provider": "figma",
  "state": "not_configured | configured | unreachable | unauthorized | ready | unknown",
  "checked_at": "<timestamp>",
  "evidence": "<safe non-secret description>"
}
```

Rules:

- Initialization succeeds when Figma is missing.
- Re-check immediately before an operation uses the provider.
- A configured provider is not necessarily reachable, authorized, or ready.
- Do not persist a capability cache; a later operation must always run a fresh preflight.
- Keep exact target scope separate from provider capability; a missing link/layer/resource is not the same as a missing MCP.
- Do not probe authorization by reading an unrelated document or design.
- Do not store tokens, credentials, raw authorization errors containing secrets, or signed URL query strings.

## Completion Gate

Initialization is complete only when:

- manifest schema is valid;
- the three base files exist and validate;
- `PROJECT.md` contains an evidence-backed minimum context or explicit unknowns;
- capability results are reported for the active runtime;
- no existing user content was silently replaced.
