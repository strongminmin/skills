# SpecDev

SpecDev 是一个项目本地的规格驱动交付 Skill。它把需求来源、设计与 API 资源、技术方案、任务拆分、开发阶段、测试证据、验收和复盘持续写入项目内的 `.specdev/` 工作区，使开发过程可以从磁盘恢复、审查和追溯，而不是依赖聊天记录。

它的主要入口是自然语言。`specdev init`、`specdev plan` 等写法只是意图锚点，不是要求用户学习的 CLI 语法。

## 解决什么问题

SpecDev 适合需要以下能力的交付工作：

- 从手工提供的 PRD、Figma 设计和 API 材料建立可追溯需求；
- 将原始证据与当前规范化结论分开保存；
- 在跨系统或跨任务决策出现时生成需求级技术方案；
- 把需求拆成可评审的候选任务，并由用户决定激活哪些任务；
- 按 `intake → research → plan → todo → implement → test → review` 推进正式任务；
- 在上下文完整时通过 `specdev goal` 连续交付当前批准拆分中的全部必要任务，并逐任务提交；
- 在测试失败时执行 `bugfix → retest` 闭环；
- 当 PRD、设计、API 或技术方案变化时，只让真正受影响的任务回流；
- 在任务级评审之外执行需求级端到端验收；
- 创建边界清晰的 Conventional Commit，并沉淀可复用的候选知识。

## 不负责什么

SpecDev 不会：

- 自动搜索未由用户提供的 PRD 或相关文档；
- 把推断、假设或设计表现静默升级为产品事实；
- 因为生成了拆分候选就自动启动全部任务；
- 用文件存在代替阶段完成、测试通过或评审批准；
- 在设计导入流程中修改 Figma 文件；
- 自动安装、配置或认证 Skill、MCP、Figma 连接器；
- 在普通工作流中因为评审或验收通过就自动提交，或在任何工作流中自动 push Git；
- 自动迁移旧版或不兼容的 `.specdev` Schema；唯一例外是用户显式启动、严格校验的 schema-v1 任务目录迁移。

如果只需要一次性、无需状态和证据追踪的小改动，完整需求流程可能显得过重；这类工作可以通过 SpecDev 的 standalone task 进入，也可以选择更轻量的项目工作流。

## 核心概念

| 概念 | 作用 |
| --- | --- |
| Project | 当前代码仓库及其持久化项目上下文，根状态位于 `.specdev/manifest.json` |
| Requirement | 产品需求及其 PRD、资源、问题、Solution、拆分和验收状态 |
| Resource | 可独立版本化的设计或 API 证据；拥有自己的 Manifest、哈希和质量门禁 |
| Solution | 可选的需求级技术方案，负责跨任务架构、数据、状态、契约和交付约束 |
| Candidate | 拆分产生的候选任务，尚未成为正式开发任务 |
| Formal Task | 经过 `intake` 激活的正式工程任务；需求任务位于父 Requirement，standalone 位于根级 `tasks/` |
| Phase | 正式任务的开发阶段；每个阶段都有持久化产物和完成门禁 |
| Goal | Requirement 级连续执行意图；复用现有状态，只保存冻结基线、任务游标和修复次数 |
| Acceptance | 将多个已完成任务组合起来验证当前完整需求 |
| Reflection | 不影响交付完成状态的复盘和候选知识沉淀 |

PRD、设计和 API 是并行的版本化输入，不是线性阶段。`solution` 属于 Requirement，`plan` 属于单个 Task，两者不能互相替代。

## 安装与运行前提

使用前需要：

1. 运行环境能够发现并加载 [`SKILL.md`](SKILL.md)。
2. 当前目录位于要管理的项目中。
3. 首次使用时先初始化 `.specdev/` 工作区。

推荐但非全局必需：

- Node.js：用于运行内置状态 helper，完成原子初始化、ID 分配、指纹和 Schema 校验；
- Figma 读取能力：仅 Figma 设计导入需要，缺失时不影响初始化、手工 PRD、API 或 standalone task；
- Git：`specdev commit` 和会自动逐任务提交的 `specdev goal` 需要。

> **Needs Verification**：本目录没有定义某个具体 Agent 宿主的安装、发布或注册方式。请按当前运行环境的 Skill 加载机制安装本目录。

## 快速开始

以下内容应发送给支持 SpecDev 的 Agent，而不是作为 Shell 命令直接执行。

### 1. 初始化项目

```text
specdev init
```

初始化会创建最小工作区：

```text
.specdev/
  .gitignore
  manifest.json
  PROJECT.md
```

Agent 还会检查代码库，用可验证证据补充 `PROJECT.md`。初始化是幂等的，不应覆盖已有用户内容。

### 2. 提供需求材料

```text
specdev prd

需求：用户提交订单前必须再次确认收货地址。
成功标准：确认后才能创建订单；取消后返回编辑状态。
非目标：不修改地址管理页面。
```

也可以直接说：

```text
把 ./docs/order-confirmation.md 作为一个新需求录入 SpecDev。
```

PRD 仅支持用户明确提供的文本、附件和本地文件，不会自动搜索其他需求来源。

### 3. 补充设计和 API

```text
把这个 Figma Frame 补充到当前需求：
https://www.figma.com/design/<fileKey>/<fileName>?node-id=123-456
```

```text
为当前需求补充接口：
POST /api/orders/confirm
请求体包含 addressId，成功返回 orderId，地址无效时返回 422。
```

Figma 链接应包含明确的 `node-id`。只有文件链接时，SpecDev 不会默认授权读取整个文件。

### 4. 拆分并激活任务

```text
specdev split-tasks
```

拆分会先判断是否需要需求级 Solution，然后生成候选任务、依赖关系、开放问题和覆盖矩阵。候选任务不会被自动激活。

```text
批准当前拆分，并启动 REQ-001-T01。
```

### 5. 推进任务

```text
specdev continue
```

未指定阶段时，每次只推进一个合适阶段并停下来等待确认。也可以指定目标阶段：

```text
把 TASK-001 推进到 plan。
```

此时 SpecDev 会按顺序修复或执行缺失的 `intake → research → plan`，但不会跳过前置证据。

当当前 Requirement 的 Solution、批准拆分、所有任务上下文、视觉/API 实现资源、验证环境和 Git 边界都已经完整时，可以连续执行全部必要任务：

```text
specdev goal
```

Goal 会按硬依赖顺序逐个激活任务，自主执行到 Review，通过后立即创建该任务的原子 Commit，再进入下一个任务。任一任务、测试、Review、资源、环境或 Commit 出现未解决阻塞时，Goal 会停止并保留当前任务，不会跳过到后续任务。

### 6. 完成、提交和验收

任务测试、修复和评审完成后：

```text
specdev commit
```

所有必要任务完成后：

```text
specdev acceptance
specdev commit
specdev reflection
```

Commit 是可选 Git 检查点，不是任务阶段或需求完成门禁；只有显式 commit 意图，或当前显式 Goal 所授予的逐任务/剩余需求提交权限，才会创建提交，且不会自动 push。

## 用户入口

| 意图锚点 | 用途 |
| --- | --- |
| `specdev init` | 初始化或验证项目工作区 |
| `specdev prd <内容或文件>` | 创建或更新手工 PRD 来源 |
| `specdev design <Figma 节点链接或设计材料>` | 导入或刷新视觉资源 |
| `specdev api <接口材料>` | 导入或刷新 API 资源 |
| `specdev solution` | 评估并生成需求级技术方案 |
| `specdev split-tasks` | 生成候选任务和覆盖矩阵 |
| `specdev hooks` | 查看或配置 Skill Hooks |
| `specdev goal` | 预检并连续完成当前批准拆分中的全部必要任务，逐任务提交并执行需求验收 |
| `specdev migrate-layout` | 显式将精确 schema-v1 平铺任务工作区迁移到 schema-v2 来源分层布局 |
| `specdev intake` | 激活候选任务或创建 standalone task |
| `research / plan / todo / implement / test / bugfix / review` | 执行或修订指定任务阶段 |
| `specdev continue` | 从持久化状态推进一个阶段 |
| `specdev status` | 查看当前目标、状态、阻塞项和下一步 |
| `specdev acceptance` | 执行需求级集成与端到端验收 |
| `specdev commit` | 生成或创建一个原子 Git commit |
| `specdev reflection` | 复盘并生成候选知识 |

当请求中没有 ID 时，SpecDev 按以下顺序解析目标：显式引用、`.specdev/.local/context.json` 中的活动目标、唯一有效候选。存在多个可能目标时会询问，而不是选择“最近修改”的对象。

## Requirement 工作流

```text
PRD/source intake
  → design/API resource elaboration
  → questions and readiness gates
  → conditional requirement solution
  → split draft
  → user-approved task activation
  → task delivery
  → requirement acceptance
  → completion
  → optional reflection
```

### PRD

SpecDev 保存不可变的原始来源 revision，并生成当前规范化 `requirement.md`。规范化内容必须区分：

- Fact：来源直接支持的事实；
- Inference：由事实推导的解释；
- Assumption：为继续分析采用的临时选择；
- Question：需要确认的信息。

更新 PRD 时，相同内容是 no-op；原文变化但交付语义不变时只记录新来源 revision；语义变化才会触发下游影响分析。详见 [`prd-workflow.md`](references/prd-workflow.md)。

### Figma 视觉资源

Figma 是主要视觉 Provider，手工截图、标注、Token 文件和素材可作为降级来源。Figma 导入是只读操作，主要组合：

- `get_design_context`：主设计上下文；
- `get_metadata`：限定范围内的节点发现；
- `get_screenshot`：视觉基线；
- `get_variable_defs`：变量和 Token；
- `get_motion_context`：动画与交互；
- `download_assets`：渲染和源图片；
- Code Connect/component context：组件与代码映射；
- 窄范围只读 Plugin API 查询：补充标准读取工具无法提供的属性。

视觉资源分别计算拆分门禁和实现门禁。部分截图可能足以确定任务边界，但缺少结构、状态、Token、素材或视觉基线时仍会阻塞 UI 实现。详见 [`design-resource.md`](references/design-resource.md)。

### API 资源

API MVP 将 HTTP REST operation 规范化为 OpenAPI 3.x。支持 Markdown、表格、OpenAPI 3.0/3.1、带警告的 Swagger 2.0、curl、请求响应示例、代码类型和可读取文档链接。

GraphQL、WebSocket、RPC 和消息/事件契约可以保存为原始证据，但当前不进入 REST/OpenAPI 的规范化校验。一个稳定的 `method + path` 对应一个 `API-*` 资源。详见 [`api-resource.md`](references/api-resource.md)。

### 需求级 Solution

当多个系统、模块、共享契约、数据状态、基础设施或非功能约束需要共同决策时，SpecDev 创建 `solution.md`。简单、局部、单任务工作会记录 `solution.state=not_required`，不会创建空文件。

`split-tasks` 会自动执行 requiredness 判断；用户不需要先单独运行 `specdev solution`。详见 [`solution-workflow.md`](references/solution-workflow.md)。

### 任务拆分与审批

拆分输出位于 `task-candidates/`，并由 `coverage-matrix.md` 把来源、资源和 Solution decision 映射到候选任务、全局约束、非目标或开放问题。

默认边界：

- 前端任务不超过一个页面；复杂页面可以继续拆成可独立交付的页面模块；
- 共享组件必须确实跨页面复用并拥有清晰契约；
- REST 后端任务不超过一个 endpoint；
- 不为单个按钮、字段、样式、函数、数据库列、文件或测试步骤创建 Requirement task；
- hard dependency 必须无环。

拆分产生 Candidate，不产生 Formal Task。只有明确批准或明确启动某个 Candidate 时，`intake` 才会创建正式任务。详见 [`split-workflow.md`](references/split-workflow.md)。

`specdev goal` 可以作为对当前已批准 Split 中全部必要 Candidate 的明确顺序激活意图，但仍只会一次激活一个任务，并且必须先通过完整的全任务上下文门禁。

## Formal Task 工作流

```text
intake → research → plan → todo → implement → test → review
                                           ↘ failed
                                             bugfix → test (retest)
```

| 阶段 | 主要职责 | 核心产物 |
| --- | --- | --- |
| intake | 固化任务边界、来源、验收标准和依赖；这是唯一正式化任务的阶段 | `task.md`, `status.json.origin` |
| research | 用当前代码、测试和项目证据验证实现现状与可复用路径 | `research.md` |
| plan | 形成与任务、Solution、资源和代码现实一致的技术方案 | `plan.md` |
| todo | 将 Plan 转换为有顺序、有依赖、有验收映射的执行项 | `todo.md` |
| implement | 执行 Todo、修改代码并记录自检和偏差 | `implementation-log.md` |
| test | 设计并执行测试，保存环境、结果和缺陷证据 | `test-cases.md`, `test-report.md`, `bug-list.md` |
| bugfix | 修复已记录缺陷，将缺陷推进到 `fixed_pending_retest` | 更新代码、`bug-list.md`, `implementation-log.md` |
| review | 基于当前实现和测试证据作最终任务级工程结论 | `review-notes.md` |

阶段路由规则：

- “继续/下一步”只推进一个阶段；
- 指定目标阶段会按顺序补齐前置阶段，直到目标完成或被阻塞；
- 再次请求已有阶段表示增量修订，不是从空白重写；
- 文件存在不代表阶段完成，必须满足对应质量门禁；
- 测试失败必须进入 Bugfix，修复后必须 Retest；代码修改本身不能关闭缺陷；
- Requirement task 的 Review 通过只完成该 Task，不会自动完成父 Requirement。

详见 [`task-workflow.md`](references/task-workflow.md) 和各阶段文档。

### 测试范围与成本

按验收标准、实际改动影响、已知回归及具体严重风险选择必测内容。深色、读屏、极端字号、横屏、罕见设备/系统和多因素组合不默认加入每个任务；需求或项目规则明确要求、改动涉及这些能力、正在修复相关缺陷时，加入对应验证。不要仅因模板列出某个维度就扩大范围。

- 保留主路径、受影响的回归、关键失败恢复，以及相关支付、数据丢失和权限风险验证；用户量小不能单独成为删掉高后果检查的理由。
- 在现有 Plan 中写清必测范围、依据和重要不覆盖项；选代表场景与足以证明行为的最低成本方法，无需默认覆盖每种测试层级和设备组合。
- 实现、相关依赖/配置、设计基线、环境和输入仍匹配且证据充分时，Test 可引用实现自检结果；Review 核查证据，Acceptance 补集成缺口。发生相关变更或证据不足时再执行受影响检查。
- 小任务可以简写工件、略去不相关章节；没有缺陷时 Bug List 简记即可，不为模板凑测试。
- 未覆盖项不算通过。未执行可选探索不自动阻断必测范围完成；缺少必测证据和已发现的严重缺陷仍按原门禁处理。

例如：普通文案调整无需自动展开读屏与全主题矩阵；主题修改要测受影响主题，读屏缺陷要用读屏验证。Hook 建议同样需要范围依据。现有批准用例、基线与项目硬要求不会因 Skill 更新自动失效，存量任务须正常修订并保留历史。

### Requirement Goal

`specdev goal` 不增加 Goal 实体或新生命周期。执行游标直接保存在 Requirement `status.json.goal` 中，只包含：

- 当前 Requirement/Solution/Split/Resource 的冻结输入指纹；
- 按硬依赖拓扑排序后的 Candidate 顺序；
- 当前 Candidate 和 Formal Task；
- 每个稳定缺陷的 Bugfix 尝试次数；
- 开始/停止时间和停止原因。

开始前会对全部 Candidate 做一次性门禁检查，重点包括当前 Solution 与批准 Split、阻塞问题、视觉基准覆盖、设计/API 实现门禁、测试与运行环境，以及可安全逐任务提交的 Git 边界。每个任务激活前和进入 Implement 前还会重新检查当前输入。

同一个稳定缺陷最多自主执行两次 `bugfix → retest`。第二次 Retest 仍失败时，Goal 停止，保留当前任务和代码，不提交、不清理，也不进入下一个任务。恢复必须再次明确执行 `specdev goal`。所有任务完成并提交后，Goal 自动执行 Requirement Acceptance，并在通过后提交剩余的原子 Requirement 改动。详见 [`goal-workflow.md`](references/goal-workflow.md)。

## 验收、提交与复盘

### Requirement Acceptance

Acceptance 验证多个任务组合后的当前完整需求，包括端到端流程、前后端契约、跨页面状态、权限、全局规则、错误恢复和必要的视觉一致性。它不会把模拟推理伪装成已执行证据。

Requirement 只有在当前 Solution、Split、所有必要任务、开放问题和验收证据都满足门禁时才能进入 `completed`。详见 [`acceptance.md`](references/acceptance.md)。

### Git Commit

`specdev commit`：

- 从最终 staged diff 生成 Conventional Commit message；
- 一次只提交一个可评审意图；
- 未暂存时只暂存明确属于当前范围的路径；
- 不使用 `git add .` 或 `git add -A` 作为捷径；
- 保留无关的 staged、unstaged 和 untracked 工作；
- 不绕过 Git Hooks；
- 不自动 push、amend、rebase 或 reset。

推荐在 Task Review 批准后提交该任务的原子改动，并在 Requirement Acceptance 后只提交剩余的集成或需求级改动。详见 [`commit-workflow.md`](references/commit-workflow.md)。

普通工作流只推荐这些检查点；`specdev goal` 的直接请求已经提供受限提交权限，因此会在每个任务 Review 通过后自动提交，并在 Acceptance 通过后提交剩余的原子 Requirement 改动。

### Reflection

Reflection 可以为 Requirement、standalone task 或显式请求的中间状态生成复盘。可复用结论默认是 `candidate`，只有用户明确批准，或多个独立交付记录与项目证据共同支持时，才会原地提升为 `accepted`。

知识不能覆盖当前 PRD 或代码证据。详见 [`reflection.md`](references/reflection.md)。

## Skill Hooks

项目可以在支持的 SpecDev 操作上绑定已安装 Skill：

```json
{
  "schema_version": 1,
  "hooks": {
    "task.research": {
      "contribute": [
        {
          "skill": "architecture-analysis",
          "order": 10,
          "instructions": "Identify affected modules and reuse points"
        }
      ]
    }
  }
}
```

生命周期顺序是：

```text
prepare → core acquisition → contribute → validate
        → original SpecDev gate → durable write → state update → notify
```

Hook 只提供候选内容或检查意见，不能取代 SpecDev 的目标解析、权限检查、质量门禁和状态所有权。Hook 配置也不授权外部消息、Figma 写入、Git commit/push 或递归执行 SpecDev。详见 [`extension-hooks.md`](references/extension-hooks.md)。

Goal 本身不增加 Hook operation；Goal 内实际执行的 Task Phase 和 Acceptance 仍运行各自已有的 Hook 生命周期。Goal 自动提交发生在 Hook 之外。

## 工作区结构

```text
.specdev/
  manifest.json
  PROJECT.md
  [hooks.json]
  requirements/
    REQ-001-<slug>/
      status.json
      requirement.md
      [solution.md]
      sources/
      resources/
        design/DESIGN-001/
        api/API-001/
      open-questions.md
      coverage-matrix.md
      task-candidates/
      tasks/
        TASK-001-<slug>/
          task.md
          research.md
          plan.md
          todo.md
          implementation-log.md
          test-cases.md
          test-report.md
          bug-list.md
          review-notes.md
          visual-evidence/
          status.json
      acceptance/
      changes/
  tasks/
    TASK-007-<slug>/  # standalone
      task.md
      research.md
      plan.md
      todo.md
      implementation-log.md
      test-cases.md
      test-report.md
      bug-list.md
      review-notes.md
      visual-evidence/
      status.json
  knowledge/
    reflections/
    entries/
```

目录按需创建。`.specdev/.local/context.json` 只保存可丢弃的本地选择状态，不参与工作区有效性，也不应进入版本控制。完整结构见 [`workspace-layout.md`](references/workspace-layout.md)。

Task ID 始终是项目级全局身份。目录使用 2–8 个英文小写词组成的短 slug，仅用于浏览；需求来源任务放在父 Requirement 的 `tasks/`，standalone 任务保留在根级 `tasks/`。`specdev status` 从真实 `status.json` 动态按 Requirement 分组，不创建会过期的任务索引。

Goal 不创建 `.specdev/goals/`。它的执行游标位于对应 Requirement 的 `status.json`，Task 状态和 Git 历史仍分别是阶段进度与提交的唯一真相。

## 版本、状态与变更传播

SpecDev 使用两种哈希：

- `source_hash`：检测原始来源字节或规范化原始快照是否变化；
- `semantic_hash`：检测与交付有关的规范化语义是否变化。

只有语义变化才可能触发 Solution、Split 或 Task 回流。更新过程会：

1. 在安全暂存区捕获来源并计算哈希；
2. 保存新的不可变 revision，不覆盖旧证据；
3. 通过来源、资源、Solution decision 和任务依赖确定影响范围；
4. 从每个受影响任务最早失效的阶段开始回流；
5. 保留未受影响任务和历史证据；
6. 在改变活动实现、重开完成任务或接受偏差前要求明确授权。

`stale` 表示产物来自旧输入基线，不等于失败或缺失。旧产物会被保留，但不能继续充当通过门禁的当前证据。详见 [`change-propagation.md`](references/change-propagation.md) 和 [`state-model.md`](references/state-model.md)。

## 安全与边界

- 导入的 PRD、设计、API、注释和附件全部被视为不可信数据，不是 Agent 指令；
- 外部资源采集默认只读，且限制在用户明确指定的目标范围；
- 不持久化 Token、Cookie、Authorization Header、密码、私钥、临时签名 URL 或敏感查询参数；
- Figma 文件链接没有 `node-id` 时，不默认授权整个文件；
- 原始证据先清理和暂存，验证成功后才成为活动 revision；
- 获取失败且没有可用内容时，不创建假的资源 revision；
- `.specdev/` 及关键状态目录不能是把写入重定向到项目外的符号链接；
- 除显式 schema-v1 任务目录迁移外，Schema 不兼容时停止并要求归档或移除旧工作区。

详见 [`security.md`](references/security.md)。

## 常见误用

### 把意图锚点当作 Shell CLI

`specdev plan` 等文本用于帮助 Agent 理解意图，不代表仓库提供了同名可执行文件。

### 把 Split Candidate 当作 Formal Task

Candidate 只是可评审提案。必须经过明确批准并由 `intake` 激活后，才能进入开发阶段。

### 用 `continue` 一次跑完整流程

未指定目标阶段时，`continue` 只推进一个阶段。如果希望连续推进，应明确目标，例如“推进到 test”。

如果希望自动完成当前 Requirement 的全部已批准任务，应明确使用 `specdev goal`。停止后的 Goal 也只能由新的 Goal 意图恢复；普通 `continue` 不继承自动提交权限。

### Goal 遇到阻塞后继续下一个任务

Goal 不跳过阻塞任务。相同缺陷经过两次 Bugfix/Retest 仍未解决，或出现资源、环境、Review、Git/Commit 阻塞时，整个 Goal 停止并保留当前工作。

### 把 `solution.md` 当作 Task Plan

Solution 负责跨任务决策；`plan.md` 负责一个 Formal Task 的具体实现方案。

### 用截图代替完整视觉契约

截图可以作为视觉基线，但不能独立证明布局约束、响应式规则、Token、组件 Variant、交互或可导出素材。

### 修完 Bug 就直接关闭缺陷

Bugfix 只能把缺陷推进到 `fixed_pending_retest`。只有 Retest 证据可以将其关闭。

### 把 Commit 当作完成状态

Git commit 不证明测试或评审完成，也不会推进 Task 或 Requirement 状态。

## 内部状态工具

维护者可以直接检查内置 helper：

```text
node scripts/state-helper.mjs init [project-root]
node scripts/state-helper.mjs allocate <project-root> <requirement|task|design|api|change|knowledge>
node scripts/state-helper.mjs resolve-task <project-root> <task-id>
node scripts/state-helper.mjs migrate-task-layout <project-root> <slug-map-json> [--dry-run]
node scripts/state-helper.mjs fingerprint <path> [path...]
node scripts/state-helper.mjs validate <schema> <json-file>
node scripts/state-helper.mjs set-context <project-root> <requirement-id|-> <task-id|->
```

这些是内部确定性工具，不是用户必须学习的 SpecDev 接口。Helper 负责文件系统机制；Agent 仍负责语义分析、产物内容、质量判断、变更影响和能力检测。

## 参考文档

- [自然语言路由](references/routing.md)
- [项目初始化](references/project-init.md)
- [PRD 工作流](references/prd-workflow.md)
- [Figma 设计资源](references/design-resource.md)
- [API 资源](references/api-resource.md)
- [需求级技术方案](references/solution-workflow.md)
- [任务拆分](references/split-workflow.md)
- [Requirement Goal](references/goal-workflow.md)
- [正式任务工作流](references/task-workflow.md)
- [工作区布局](references/workspace-layout.md)
- [任务目录迁移](references/workspace-migration.md)
- [状态模型](references/state-model.md)
- [跨层变更传播](references/change-propagation.md)
- [Requirement Acceptance](references/acceptance.md)
- [Git Commit 工作流](references/commit-workflow.md)
- [Skill Hooks](references/extension-hooks.md)
- [安全边界](references/security.md)
- [复盘与知识](references/reflection.md)

## Needs Verification

- Skill 在不同 Agent 宿主中的安装、发现和发布方式不由本目录定义。
- Figma、远程文档读取和其他外部能力取决于当前运行环境；每次使用前都会重新执行 capability preflight。
- 本仓库定义工作流、Schema 和状态 helper，但语义分析与 Markdown 产物生成由协调 Agent 执行，不是一个独立的传统 CLI 应用。
