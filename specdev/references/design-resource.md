# Design Resource

This document defines how `specdev` acquires, normalizes, validates, and refreshes visual design resources. Figma is the primary provider, but normalized outputs must remain provider-neutral so manual exports and later design providers can use the same downstream workflow.

## Contents

- User experience and supported evidence
- Figma capability and capture planning
- Read-only acquisition workflow
- Raw and normalized artifact contract
- Visual fidelity and implementation-readiness gates
- Task handoff, visual verification, and change reflow

## User Experience

The user may use a short phase-like expression:

```text
specdev design <Figma node link, screenshot, or design reference>
```

Equivalent natural-language requests must work, for example:

- “把这个 Figma 设计稿补充到当前需求：<node-specific link>”
- “读取我当前选中的 Figma Frame，作为 REQ-003 的视觉稿”
- “设计稿更新了，刷新一下当前需求的视觉资源”

Do not require the user to learn provider modes, manifest fields, IDs, or command-line flags. Resolve the target requirement in this order:

1. Requirement explicitly named by the user.
2. Active requirement in `.specdev/.local/context.json` when present.
3. The only open requirement that can accept the resource.
4. If still ambiguous, ask one short clarification question.

Design acquisition requires an initialized project and a target requirement. If either is missing, guide the user to `specdev init` or PRD intake first.

## Manual and Exported Design Evidence

Figma access is optional. When the user supplies design text, screenshots, exported annotations, token files, assets, or another readable design artifact:

1. set `provider` to `manual` or the actual export provider;
2. use the user-declared page/frame/screen scope instead of requiring a Figma node ID;
3. store exactly the supplied files/text under the immutable raw revision;
4. normalize only supported observable facts;
5. mark unavailable structure, interaction states, responsive rules, tokens, components, or assets as limitations/questions;
6. never synthesize a Figma screenshot, variable payload, component/code mapping, or provider node identity.

Run Figma preflight only when the requested acquisition actually depends on Figma. Manual evidence uses the same provider-neutral normalized contract and traceability requirements, with quality gates adapted to the evidence type.

## Figma Capability Model

Figma exposes one primary design-to-code read plus complementary node-scoped reads:

- **`get_design_context`** is the primary acquisition path. For an exact `fileKey` and `nodeId`, it returns reference code, a screenshot, asset references, and contextual metadata.
- **`get_metadata`** provides a lightweight hierarchy overview with node IDs, layer types, names, positions, and sizes. Use it only to resolve an already authorized scope, then read the selected node with design context.
- **`get_screenshot`** captures an exact node as a visual baseline.
- **`get_variable_defs`** captures variables and resolved values used by an exact node.
- **`get_motion_context`** captures animation tracks, easing, and coordination data when motion is in scope.
- **`download_assets`** captures an exact node render and source image fills from that node subtree.
- **`get_code_connect_map` and design-context component data** record exact mappings between used Figma components and project code when available.
- **Read-only `use_figma` inspection** is a narrow fallback for required properties that the standard read tools do not expose. It must remain within the exact authorized file/page/node scope.

A Figma file link may identify a file without identifying a usable frame or node. Never guess the intended visual scope from the file title or an unrelated current selection.

### Preflight

`specdev init` records a non-authoritative capability snapshot. Every `design` action that uses Figma must run a fresh read-only preflight because authorization, file access, node identity, and the connector may have changed.

Classify the result as:

| State | Meaning | Action |
| --- | --- | --- |
| `not_configured` | No compatible Figma read capability is exposed | Explain that the Figma connector/plugin must be installed or configured, then stop this resource action |
| `unreachable` | Figma is configured but the service/client cannot be reached | Ask the user to reconnect Figma and retry |
| `unauthorized` | The tool is reachable but cannot read the target | Ask the user to verify token, team/file access, or login |
| `scope_missing` | Provider is ready but no exact node ID or explicit root selection is available | Ask the user for a node-specific link or explicit root selection |
| `ready` | Provider, access, and exact scope are usable | Continue acquisition |

Capability detection must be based on the MCP tools actually exposed to the current AI environment, followed by the least invasive read call needed to confirm reachability. Do not infer availability solely from a configuration file, and do not install or reconfigure MCP automatically.

### Capture Plan and Complementary Acquisition

Build a capture plan before reading content. Apply `SKILL.md` Proportionate Verification when selecting required coverage: record why each required dimension/combination matters to this scope. Select representative combinations rather than automatically multiplying every theme, state, and viewport. Design observations, including accessibility observations, are not automatically implementation or test requirements. Use `optional` for relevant but non-required exploration and `not_applicable` only for dimensions that do not apply, with a scope-based reason.

The plan must name:

- required screens/frames and exact provider roots;
- target platforms and viewports;
- required visual states, themes, interactions, responsive variants, and motion;
- component/variant, token, typography, copy, and asset coverage;
- baseline previews required for implementation and visual testing.

Resolve the exact scope without guessing:

1. Use the `fileKey` and `nodeId` from a node-specific Figma link when they identify the intended scope.
2. Otherwise require an explicit root Frame/node selection in the authorized Figma file.
3. If a link identifies only a file, ask the user for a node-specific link or explicit root selection.
4. Capture multiple roots as one resource only when they form one coherent implementation scope. Otherwise allocate separate resources.

Do not treat design context, metadata, screenshots, variables, motion, Code Connect/component context, and assets as mutually exclusive modes. When several read-only capabilities are available, combine their complementary evidence:

- use design context as the primary source for hierarchy, geometry, layout constraints, reference code, copy, and component context;
- use metadata for scoped discovery and structural cross-checking, not as a substitute for design context;
- use screenshots for visual baselines and effects that structured context alone cannot prove;
- use variable definitions and component/Code Connect context for tokens, component identity, variants, overrides, and code mappings;
- use motion context when interactions or animation are required;
- download relevant renders and source assets instead of approximating images/icons from a screenshot;
- preserve one provenance pointer for every acquired payload and every normalized field.

Attempt every capture dimension required by the plan. A missing provider capability becomes an explicit coverage gap and may block implementation; it is not permission to omit the dimension silently.

## Read-Only Acquisition Boundary

The `design` resource action is an import operation, not a canvas-editing operation.

Allowed capabilities are read-only equivalents of:

- design context for an exact Figma node;
- limited metadata for resolving an explicitly authorized page/node scope;
- screenshots for an exact node;
- variable definitions used by an exact node;
- motion context for an exact node;
- component and Code Connect identity for components used by the exact scope;
- exported renders and source assets from the exact node subtree;
- read-only Plugin API queries for a required property unavailable through the standard read tools.

Do not call node creation, node update, node replacement, node deletion, design generation/import/synchronization, variable update/removal, component creation, Code Connect mutation, asset upload, or page generation tools. A separate, explicitly authorized design-editing workflow would be required for those actions.

## Acquisition Workflow

1. Resolve the target requirement and existing design resource, if refreshing.
2. For Figma, run preflight and resolve the exact file/page/node scope. For manual/exported evidence, validate the user-declared screen/page/frame scope and supplied files.
3. Build the required capture plan and mark each dimension `required`, `optional`, or `not_applicable` for the target UI scope.
4. Run all available complementary read paths needed by the capture plan.
5. Capture and sanitize raw design context, metadata, screenshots, variables, motion, component/code mappings, copy, and assets before interpreting them.
6. Allocate a resource ID or the next immutable revision only after usable evidence exists.
7. Normalize the captured evidence into the provider-neutral visual contract below.
8. Embed coverage/traceability in the design contract, create a visual-baseline artifact only when required, then run split and implementation quality gates.
9. Compare source and semantic hashes with the previous active revision.
10. Update the resource manifest, open questions, and change-propagation impact result; requirement status retains only the resource ID reference.

If acquisition fails before any useful evidence is captured, record a sanitized no-content attempt as defined in `resource-model.md`; do not create a fake active revision. Project the affected design gate as `blocked` or `failed`. If a coherent subset is captured, keep it as `partial`, disclose the missing scope, and do not claim full design coverage.

## Artifact Contract

For `DESIGN-001` revision 1, write:

```text
resources/design/DESIGN-001/
  manifest.json
  raw/rev-0001/
    design-context.*
    metadata.*
    variables.json
    motion.json
    code-connect.json
    previews/
    assets/
  normalized/rev-0001/
    summary.md
    design-contract.json
    tokens.json
    assets-manifest.json
    visual-baselines.json
```

Only create raw files that the provider actually returned. Store acquisition metadata and capture-channel results in the revision entry of `manifest.json`, not a duplicate `raw/source.json`. Missing design context, metadata, variables, motion, component/code mappings, screenshots, or assets are represented as limitations in the manifest; never create plausible-looking synthetic raw files.

Validate `design-contract.json` and every created `visual-baselines.json` with the bundled schemas before advancing the resource or implementation gate. Validate each task comparison manifest with `visual-evidence` before accepting it as test/review evidence.

### Manifest Capture Metadata

Record sanitized provider identity and capture metadata in the active revision entry of `manifest.json`:

- provider and acquisition mode; use `composite` when several complementary read paths contribute;
- one capture-channel record per design-context, metadata, screenshot, variable, motion, component/Code Connect, asset, read-only Plugin API, manual, or export payload, including capability, exact scope, result, raw path, and limitation;
- canonical Figma file/page/node identifier;
- user-supplied source type;
- captured timestamp;
- MCP capability names and provider version when exposed;
- selected roots and captured scope;
- explicit omissions or provider limits.

Do not persist credentials or sensitive URL query parameters.

### `normalized/summary.md`

Keep this concise and implementation-oriented. It is an overview, not a substitute for the structured contract or visual baselines:

- design scope and screen/frame inventory;
- information hierarchy and layout;
- responsive or platform variants;
- visible states, interactions, transitions, and feedback;
- reusable components and variants;
- typography, color, spacing, radius, elevation, and other tokens;
- content/copy and asset requirements;
- accessibility-relevant observations;
- conflicts with PRD/API sources;
- assumptions, unknowns, and blocking questions;
- source trace references.

### `normalized/design-contract.json`

Use stable normalized IDs and retain provider pointers. For every implementation-relevant screen and state, preserve the observable values needed to reproduce the design rather than reducing them to prose.

At minimum, represent applicable:

- exact screen, region, node, and component bounds;
- layout mode, direction, wrapping, gap, padding, alignment, grids, positioning, clipping, and sizing constraints;
- typography family, source, size, weight, style, line height, letter spacing, alignment, wrapping, truncation, and content;
- fills, strokes, opacity, radius, shadows, blur, blend/elevation, and z-order;
- component identity, variant properties, instance overrides, slots/content, and shared-component relationships;
- state visibility, style/content deltas, interaction triggers, transitions, motion duration/easing, focus order, and feedback;
- responsive breakpoint/viewport rules and fixed/fill/hug/min/max behavior;
- token, asset, copy, accessibility, and visual-baseline references;
- explicit unknowns and evidence pointers at the smallest useful scope.

Example shape:

```json
{
  "schema_version": 1,
  "resource_id": "DESIGN-001",
  "revision": 1,
  "screens": [
    {
      "screen_id": "SCREEN-checkout-confirmation",
      "name": "Checkout confirmation",
      "source_nodes": ["figma:<file-key>/<node-id>"],
      "platform": "web",
      "viewports": [{"id": "desktop", "width": 1440, "height": 900}],
      "regions": [
        {
          "region_id": "REGION-summary",
          "source_nodes": ["figma:<file-key>/<node-id>"],
          "bounds": {"x": 80, "y": 120, "width": 480, "height": 320},
          "layout": {"mode": "flex", "direction": "column", "gap": 16, "padding": [24, 24, 24, 24]},
          "style": {"fill_token": "color.surface.primary", "radius_token": "radius.lg"},
          "typography_refs": ["TYPE-heading-lg"],
          "component_ref": "COMP-order-summary",
          "asset_refs": [],
          "unknowns": []
        }
      ],
      "states": [
        {
          "state_id": "default",
          "baseline_refs": ["BASELINE-desktop-default"],
          "deltas": [],
          "unknowns": []
        }
      ],
      "interactions": [],
      "responsive_rules": [],
      "evidence": "fact",
      "unknowns": []
    }
  ],
  "components": [],
  "typography": [],
  "interactions": [],
  "responsive_rules": [],
  "unknowns": [],
  "accessibility_observations": [],
  "conflicts": [],
  "questions": [],
  "coverage": {
    "dimensions": {},
    "gates": {"split": "pass", "implementation": "pass"},
    "blockers": [],
    "accepted_limitations": []
  },
  "traceability": {}
}
```

Do not translate a visual gesture into a business rule unless the PRD or another authoritative source supports it. A design-only screen, action, permission, or state absent from the PRD becomes a traceable conflict or open question.

### `normalized/tokens.json`

Create this file only when real token data exists. Preserve provider token identity, type, collections, modes, aliases/references, and resolved values. Do not flatten aliases into anonymous literals or infer a complete design system from a single frame. Record absence/non-applicability in the manifest instead of writing an empty token file.

### `normalized/assets-manifest.json`

Create this file only when the scope contains implementation-relevant assets. Record each asset's normalized ID, source node, type, dimensions when known, local snapshot/reference, content hash when available, export requirement, and uncertainty. Do not claim an asset is implementation-ready when only a visual placeholder is present.

### `normalized/visual-baselines.json`

Create this file only when visual comparison is required. Map every required screen/state/theme/viewport combination to an immutable preview path, source node, dimensions, content hash, and capture limitation. A UI implementation scope requires at least one baseline for each required combination. A broad page screenshot does not replace state- or component-level baselines when those scopes change independently.

### `design-contract.json.coverage`

Persist the capture plan under `design-contract.json.coverage`, including required screen/state/theme/viewport combinations and required dimensions. Then record `complete | partial | missing | not_applicable` for:

- scope and screen inventory;
- states/themes;
- hierarchy and geometry;
- layout and responsive constraints;
- typography and copy;
- colors, effects, and tokens;
- components, variants, and overrides;
- interactions and motion;
- assets;
- accessibility observations;
- visual baselines;
- traceability.

Also record `gates.split`, `gates.implementation`, scoped blockers, accepted limitations, and the exact screens/tasks affected. Derive readiness from coverage; never set it from a generic impression that the design “looks complete.”

Set the implementation gate to `pass` only when every dimension required by the capture plan is `complete`, every required baseline ID exists, schema validation succeeds, and no unaccepted blocker remains. `not_applicable` is valid only with a scope-based reason. An accepted limitation must name the waived dimension, baseline/task scope, decision source, and risk; a general request to continue is not a waiver.

### `design-contract.json.traceability`

Map normalized screens, states, components, tokens, and assets back to exact raw files and provider identifiers under `design-contract.json.traceability`. This mapping is required for reliable refresh and targeted reflow.

## Quality Gates

Run all applicable gates before setting the active revision to `ready`.

### Scope Gate

- The intended scope is known through an exact provider locator or an explicit user-declared screen/page/frame scope.
- The captured scope belongs to the user's target requirement.
- A broad file or attachment set was not silently substituted for an ambiguous scope.
- Required screens, states, themes, and viewports are listed in the capture plan.

### Capture Gate

- Non-empty raw evidence was captured from every available read path required by the capture plan; skipped complementary evidence has a reason.
- A visual baseline exists for every required UI screen/state/theme/viewport combination.
- Structure or equivalent annotated measurements cover hierarchy, geometry, layout, and sizing constraints for implementation-relevant nodes.
- Variables, component/library context, typography sources, copy, and assets were attempted whenever the scope uses them.
- Required assets are captured or have an exact authorized export/reference plan; preview-only placeholders are not sufficient.
- All captured outputs have immutable paths and hashes.

### Normalization Gate

- Screen/frame boundaries, required states, themes, and viewports are represented.
- Geometry, layout, responsive behavior, typography, visual styles, and content needed to reproduce the scope are structured rather than summarized only in prose.
- Interactions and motion are captured when applicable; unknown required behavior blocks implementation for the affected scope.
- Tokens and components preserve provider identity, aliases, variants, and instance overrides.
- Required assets resolve to captured bytes or a concrete export/reference instruction.
- conditional `visual-baselines.json` and embedded coverage agree with the design contract and raw evidence.
- Facts, inferences, assumptions, and questions remain distinguishable.
- Important normalized items trace back to raw evidence.

### Consistency Gate

- Conflicts with the PRD, API contracts, and sibling design resources are visible.
- Design content has not silently expanded product scope.
- Draft/approval status is recorded independently from technical completeness.
- Any decision to implement from a draft or accepted visual limitation is explicit and scoped.
- Affected requirement candidates and started tasks can be identified.

Quality result is:

- `PASS` when all required gates pass;
- `PARTIAL` when usable evidence exists but non-critical coverage is missing;
- `BLOCKED` when an exact scope, required visual contract, authorization, or blocking conflict is unresolved.

A partial or missing design must not globally block backend-only work. Use `requiredness` and affected-task mapping to block only the candidates or phases that truly depend on it. Splitting may proceed with explicit questions when task boundaries remain reliable; implementation must not proceed on a visual task whose required contract is unresolved.

Record two scoped gates under `quality.details.gates`:

- `split: pass | blocked | not_applicable` — screen/module boundaries and acceptance intent are reliable enough to assign work.
- `implementation: pass | blocked | not_applicable` — every required capture and coverage dimension for the affected UI scope is complete, traceable, and tied to visual baselines.

A `partial` manual or Figma resource may pass the split gate while blocking implementation. Do not promote the common resource state to `ready` until all required design quality gates pass. Do not let a visual task enter `implement` while its design resource is stale, its implementation gate is blocked, or its required baseline coverage is incomplete unless the user explicitly accepts a scoped visual deviation.

`specdev goal` preflight requires the implementation gate and complete required baseline coverage to pass for every visual candidate before any candidate executes. A scoped implementation blocker on any candidate stops the whole preflight; goal intent is not a visual-deviation waiver.

## Task Handoff and Visual Verification

Carry exact design references through the task workflow. A frontend candidate and formal task must identify:

- design resource ID and active revision;
- screen, region, component, state, theme, and viewport IDs in scope;
- design semantic hash and implementation-gate result;
- required baseline IDs and accepted limitations.

Do not rely on `summary.md` as the only handoff. `plan`, `implement`, `test`, and `review` must resolve and read the referenced current `design-contract.json` plus every applicable conditional token, asset, and visual-baseline artifact. Coverage and traceability come from the contract itself.

For visual implementation tasks:

1. Block implementation when required design coverage is missing or stale.
2. Map implementation components and states to stable design IDs.
3. Use captured tokens, assets, copy, geometry, and constraints; do not approximate an available source value from a screenshot.
4. Obtain current renders for every required baseline combination at its exact viewport/theme/state; reuse sufficient evidence under `phase-test.md` when its validity conditions hold.
5. Save actual screenshots and available structural, pixel, or perceptual diffs under the formal task's `visual-evidence/` directory.
6. Record each material mismatch as a defect linked to expected/actual evidence and the affected design ID.
7. Treat unavailable visual comparison as `blocked` or `partial`, not `passed`.

## Change Classification and Reflow

On refresh, compare normalized semantics rather than provider timestamps or serialization noise.

| Change class | Split impact | Earliest task reflow guidance |
| --- | --- | --- |
| Provider metadata or reordered raw data only | `none` | none |
| Asset bytes change with unchanged meaning/contract | `refresh` | implement; then test visual regression |
| Tokens, spacing, color, typography, or local layout | `refresh` | plan, or intake if acceptance criteria visibly change |
| Responsive, accessibility, component variant, or UI-state change | `refresh` | intake when observable behavior/acceptance changes; otherwise plan |
| Copy or interaction change with product meaning | `refresh` | intake; surface PRD conflict if unsupported |
| New/removed page, independently deliverable module, or shared-component boundary | `repartition` | rerun split and coverage; reflow affected started tasks from intake |
| Same source snapshot, corrected normalization only | classify by semantic delta | earliest phase affected by the corrected interpretation |

Additional rules:

1. Recompute the requirement's design fingerprint from active design semantic hashes.
2. Assess and refresh affected requirement-solution decisions before final split/task impact.
3. Mark split output stale only when solution/candidate semantics, ownership, coverage, dependencies, or boundaries changed.
4. Patch unstarted candidates in place only when their delivery boundary is unchanged.
5. Never overwrite an active task's activation baseline in `status.json.origin` or any conditional `source-spec.md`. Record the new accepted baseline in task state/`task.md` and invoke dev-spec forward reflow to its previous highest meaningful phase.
6. For completed tasks, ask whether to reopen the task or create a change task.
7. Record why a solution decision/task was or was not affected; do not reflow every task merely because a design timestamp changed.
