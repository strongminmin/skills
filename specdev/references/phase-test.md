# Phase: Test

## Purpose

Validate the current implementation from a testing perspective, preserve executable evidence, and identify defects before engineering review.

## Inputs

Read:

- `task.md`
- `plan.md`
- `todo.md`
- `implementation-log.md`
- existing `test-cases.md`, `test-report.md`, and `bug-list.md`
- current implementation/version information
- requirement-solution decisions that define this task's contracts, state, failure, security, performance, or verification behavior
- for visual tasks, the referenced current design contract, tokens, assets, visual baselines, coverage, traceability, and implementation `visual-evidence/`

Required upstream artifacts and implementation must be current. If they are stale, heal or reflow before relying on earlier test results.

## Outputs

Required:

- create or update `test-cases.md`
- create or update `test-report.md`
- create or update `bug-list.md`
- update `status.json`

Conditionally required for visual tasks:

- create or update `visual-evidence/<run-id>/manifest.json`
- save actual screenshots and available diff images/data for every required baseline combination

## Process

1. Derive test scope from acceptance criteria, plan, referenced requirement-solution decisions, implementation changes, and known risks using `SKILL.md` Proportionate Verification. Inherit the justified required scope and significant exclusions; add scope only with a recorded requirement or risk basis. Keep optional exploration distinct from completion requirements.
2. Map cases to acceptance criteria and affected behavior.
3. Cover happy paths, edge cases, failures, permissions, state transitions, and regression risk as applicable.
4. Execute the selected checks lacking valid evidence, reuse sufficient current results under Evidence Reuse below, and record the exact environment/version tested.
5. Label checks as executed, manual, simulated, or not run.
6. Record outcomes and evidence for each executed case.
7. Create stable defect records for failures.
8. During retest, rerun the failed case and relevant regression scope.
9. For visual tasks, obtain or reuse current renders for every required screen/state/theme/viewport at the exact baseline dimensions and environment. Do not expand this matrix merely because additional themes or devices exist.
10. Compare expected and actual evidence using available structural, pixel, or perceptual methods. Record tool, settings, measured differences, and limitations; do not invent a universal tolerance.
11. Inspect layout, geometry, typography, copy, tokens/effects, component variants, assets, responsive behavior, interactions, motion, and accessibility behavior required by the selected design/test scope; observations alone do not mandate dedicated testing.
12. Create a defect for each material mismatch, linking the design ID, expected baseline, actual screenshot, diff evidence, and affected task scope.
13. Treat an unavailable required render/comparison as `blocked` or `partial`, never `passed`. An accepted visual deviation must be explicit, scoped, and recorded against the corresponding baseline/design ID.
14. Determine one current conclusion:
   - `passed`
   - `failed`
   - `blocked`
   - `partial`

Do not report simulated reasoning as an executed pass. Do not reuse an earlier passing result for behavior whose implementation or required verification changed.

## Evidence Reuse

Before reusing implementation self-checks or prior task evidence, verify that it covers the same acceptance behavior and that implementation, relevant dependencies/configuration, design baseline, environment, and test inputs still match. Evidence must identify the actual execution and results; inspect it rather than trusting a prior phase's passing label. Record the evidence reference and why it remains valid in `test-report.md`.

Rerun failed cases after their fixes, changed or newly required behavior, and affected regressions. Preserve evidence for demonstrably unaffected scope; never reuse a pre-fix pass to close a defect. When validity is uncertain, run the affected check. A phase transition alone does not invalidate evidence or require a fresh build/capture.

Significant exclusions remain visible as not covered, never passed. Optional checks not executed do not make complete required coverage `partial`; missing required checks still do. Record discovered defects with their real severity and affected scope, including defects found during optional exploration. Do not demote an acceptance failure or serious defect to optional to obtain a pass.

## Completion Criteria

Test is complete for the current pass when:

- test cases reflect current acceptance and implementation risk
- referenced requirement-solution behavior has traceable test coverage where applicable
- actual execution status and limitations are documented
- all discovered defects have records
- the tested version/fingerprint is identifiable
- a clear, honest conclusion is recorded
- visual tasks have current expected/actual evidence for every required baseline combination and no unresolved material visual mismatch

Only `passed` normally satisfies the review gate. `partial` requires an explicit accepted limitation and risk decision before review can proceed.

## Phase Transition

- `passed` with no blocking unresolved defect: next phase `review`
- `failed`: activate the bugfix loop and transition to `bugfix`
- `blocked`: keep test blocked and record the recovery action
- `partial`: remain in test or wait for an explicit decision; do not silently promote it to passed

During `specdev goal`, `blocked` or `partial` stops the complete goal immediately. A failed initial test may enter bugfix. A failed retest may enter another bugfix only while the same stable defect has fewer than two completed attempts; the second failed retest stops the goal.

For retest:

- close only defects whose fixes are confirmed by evidence
- keep failed fixes open or in progress
- keep untested fixes `fixed_pending_retest`
- leave the bugfix loop active while required retest remains

## Output Summary

Report:

- test scope and tested version
- executed/not-run summary
- defects and severities
- conclusion and limitations
- next phase: review, bugfix, or continued test
