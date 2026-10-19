# Workspace Task-Layout Migration

## Purpose

Move an exact schema-v1 workspace from one flat formal-task store to the schema-v2 origin-scoped layout. This is an explicit, one-time migration, not an automatic Project Guard repair or a general compatibility layer.

## Eligible Source

The migration accepts only a valid schema-v1 project manifest whose formal tasks all live under `.specdev/tasks/`. Every task must have a schema-valid `status.json`, a unique stable Task ID, and `origin.kind=requirement|standalone`. Requirement-origin tasks must reference one existing parent requirement directory.

Reject a partial migration, duplicate ID, invalid task state, missing parent requirement, symlinked state path, incomplete slug map, or destination collision. When `.specdev` is tracked, require a clean Git boundary; when it is ignored, do not claim Git can restore it and retain the complete dry-run move map until post-migration validation passes. Do not reinterpret an invalid lifecycle value or silently repair task semantics as part of the generic migration.

## Target Layout

```text
.specdev/requirements/REQ-001-<slug>/tasks/TASK-001-<slug>/
.specdev/tasks/TASK-007-<slug>/
```

- Requirement-origin tasks move under the exact parent requirement.
- Standalone tasks remain in root `.specdev/tasks/`.
- Task IDs remain project-global, stable, and authoritative.
- Every directory uses a lowercase ASCII kebab-case slug with 2-8 tokens and at most 64 characters.
- The slug is display metadata. Do not change IDs, provenance, fingerprints, goal cursors, phase state, or active local context because of the move.

## Process

1. Confirm the user explicitly requested migration and determine whether `.specdev` is tracked or ignored. Preserve unrelated project changes in either case.
2. Resolve every current title and prepare a complete ephemeral Task-ID-to-slug map.
3. Repair any separately authorized invalid task state before migration, validate it, and keep that repair visible in the final report.
4. Run `migrate-task-layout ... --dry-run` and inspect every source, destination, count, and reference rewrite.
5. Execute the migration. The helper acquires the manifest lock, moves directories, rewrites exact old canonical task paths, upgrades the project manifest to schema v2 last, and validates every Task ID through the new resolver.
6. On failure, restore rewritten content, reverse completed moves, restore the v1 manifest, and report the blocker. Never leave or continue from a partial layout.
7. Validate the project, requirements, tasks, context resolution, old-path absence, Git diff boundary, and exact origin counts.

Path-only normalization does not make requirement/task artifacts stale and does not trigger phase or acceptance reflow. A separately authorized lifecycle repair follows normal entity revision and timestamp rules.

## Status and Discovery

Resolve explicit or active Task IDs through the helper rather than assuming a store. Project-level `specdev status` groups tasks dynamically by Requirement, with standalone tasks last. The default view reports group counts plus active, blocked, or otherwise nonterminal tasks; an explicit request for all tasks lists every Task ID, title, state, and canonical path. Do not persist a generated task index.
