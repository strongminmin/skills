# Natural-Language Routing

## Purpose

Normalize natural-language requests into an internal intent without exposing a complex command grammar.

## Intent Model

Resolve each request into:

```json
{
  "intent": "init | project_refresh | workspace_migration | prd_intake | design_intake | api_intake | solution | split | hook_config | goal | task_phase | commit | continue | status | acceptance | reflection | source_update | repair",
  "requirement_id": null,
  "task_id": null,
  "target_phase": null,
  "input_kind": null,
  "input": null,
  "hook_action": null,
  "hook_operation": null,
  "hook_lifecycle": null,
  "hook_skill": null
}
```

This object is an internal reasoning model. Do not require the user to provide it.

## Intent Signals

| User signal | Intent |
| --- | --- |
| 初始化、`specdev init` | `init` |
| 迁移任务目录、`specdev migrate-layout` | `workspace_migration` |
| 刷新项目介绍、更新架构 | `project_refresh` |
| PRD、需求内容、需求附件或本地文件 | `prd_intake` or `source_update` |
| Figma、视觉稿、设计稿、Design Token | `design_intake` or `source_update` |
| API、接口文档、OpenAPI、请求响应 | `api_intake` or `source_update` |
| 需求技术方案、整体方案、跨任务架构、`specdev solution` | `solution` |
| 拆任务、`split-tasks` | `split` |
| Hook、阶段扩展 Skill、在某阶段调用 Skill、查看或移除 Hook、`specdev hooks` | `hook_config` |
| 自动跑完当前需求、连续完成全部拆分任务并逐个提交、`specdev goal` | `goal` |
| intake/research/plan/todo/implement/test/bugfix/review | `task_phase` |
| 提交、commit、生成 commit message、`specdev commit` | `commit` |
| 继续、下一步 | `continue` |
| 进度、状态、做到哪了 | `status` |
| 联调验收、整体验收、完成需求 | `acceptance` |
| 复盘、沉淀知识 | `reflection` |

When an existing source has a newer link, revision, file, or pasted body, classify it as `source_update` rather than a second unrelated resource unless the user clearly adds a new resource.

Treat `solution` as a requirement-level intent, never as task phase `plan`. A split request may run the solution requiredness assessment and create/refresh a required solution as a prerequisite without requiring a second user command.

Treat `commit` as a project-level Git intent, never as a task phase. Associate it with a task or requirement only when the request, active context, and changed-file boundary agree. Do not invent a task target for a project-level commit.

Treat `hook_config` as project configuration, never as a task phase and never as permission to execute the configured Skill immediately. Follow `extension-hooks.md`; the configuration operation itself does not run Hooks.

Treat `goal` as a requirement-level orchestration intent, never as a task phase or a synonym for `continue`. It requires a current approved split and authorizes sequential activation, execution through review, and bounded per-task/residual commits only as defined in `goal-workflow.md`. It does not approve a split, accept deviations, or authorize push.

## Hook Configuration Resolution

For `hook_config`, resolve:

1. action: `view | add | update | reorder | remove`;
2. one of the 15 supported operations from `extension-hooks.md` when the action needs a target;
3. lifecycle from explicit wording, defaulting to `contribute` when omitted;
4. exact Skill name plus optional order and instructions.

Lifecycle language:

| User wording | Lifecycle |
| --- | --- |
| 执行前、开始前、准备时 | `prepare` |
| 调用、参与、生成、补充，或未说明生命周期 | `contribute` |
| 校验、检查、完成前 | `validate` |
| 完成后、通知、同步 | `notify` |

Viewing all Hooks needs no operation or Skill target. For a mutation, ask one concise question only when operation, lifecycle, Skill, or the binding to change cannot be identified safely. Never infer an unsupported operation from a similarly named meta command.

## Target Resolution

Use this order:

1. Explicit IDs or explicit names in the request.
2. Active IDs from disposable `.specdev/.local/context.json` when present.
3. The only valid requirement/task candidate.
4. Ask one short question if multiple candidates remain.

Never select “the newest” requirement or task merely because it was modified most recently.

Resolve a formal Task ID through the bundled helper so both canonical stores are searched. Require exactly one result and verify that the containing store agrees with `status.json.origin`; never infer origin from a stale path string.

For `goal`, resolve exactly one requirement before inspecting candidate tasks. An active task may help identify its parent requirement, but a standalone task cannot become a requirement goal target.

## Phase Resolution

- A named phase is an explicit target phase.
- “继续/下一步” is not an explicit target and advances only one phase.
- “做到测试/推进到 test” targets `test` and heals prerequisites.
- Feedback naming an existing phase revises that phase.
- Feedback about requirement behavior without a phase normally targets `intake` and may trigger downstream reflow.
- A completed `review` or `acceptance` may recommend `commit`, but a generic “继续” does not authorize creating a Git commit. Require explicit commit intent.
- A current explicit `goal` request is bounded commit intent for each task completed by that goal and the residual requirement change after acceptance. A later `continue` request does not inherit that authority and must not resume a stopped goal.

## `intake` Ambiguity

Interpret `specdev intake <input>` as follows:

- Existing candidate/task ID: activate or revise that task.
- New requirement description with no task reference: create a standalone task.
- No argument with one selected candidate: activate it.
- No argument with one active task: revise or continue its intake state.
- Multiple possible targets: ask the user to choose.

## Confirmation Boundary

Do not ask for confirmation for read-only discovery, artifact normalization, or safe creation of a new revision. Ask before:

- overwriting user-authored canonical content;
- reopening or replacing completed work;
- changing active implementation because of upstream changes;
- accepting a known deviation;
- discarding or superseding an activated task;
- staging mixed, partially related, or unrelated changes whose commit boundary cannot be resolved safely.

An explicit `goal` request removes intermediate phase confirmations only after the complete goal preflight passes. Any missing context, exhausted bugfix budget, unsafe commit boundary, failed commit, or other blocker stops the goal and requires another explicit goal request after recovery.

## Status Presentation

At project scope, group task status dynamically by parent Requirement and put standalone tasks last. The default view includes per-group counts and nonterminal/blocked tasks; list every Task ID, title, state, and canonical path only when the user explicitly requests all tasks. Read authoritative task status files at response time and never persist a generated task index.
