# Skills

这是一个面向 Claude 插件市场的 Skills 仓库，用于集中分发可复用的 AI 工作流能力。仓库当前提供 `specdev`：一套以项目内规格为事实来源、覆盖需求到验收的研发交付流程。

本仓库不是独立应用，也没有需要启动的服务。使用者需要先让支持 Claude 插件市场的宿主加载本仓库，再在实际业务项目中调用已安装的 Skill。

## 项目概览

| 项目 | 当前值 |
| --- | --- |
| Marketplace 名称 | `skills` |
| Plugin 名称 | `skills` |
| Marketplace 版本 | `1.0.0` |
| 已发布 Skill | `specdev` |
| Plugin 严格模式 | `false` |

以上信息来自 [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json)。

## 适用场景

本仓库适合：

- 为 Claude 或兼容宿主安装项目级工作流；
- 在团队内共享可审查、可版本化的 Skill 指令与配套资源；
- 维护从需求、设计、接口到研发交付的标准流程；
- 将 Skill 的说明、参考资料、脚本和模板放在同一仓库中演进。

它不负责：

- 提供 Web 服务、命令行程序或 npm 包；
- 替代业务项目自己的源码、测试和发布流程；
- 自动提供 Figma 等外部系统权限；相关连接器仍需在宿主环境中配置。

## 安装与加载

### 前置条件

- 一个支持 Claude Plugin Marketplace 清单的宿主环境；
- 对本仓库的本地路径或远程仓库地址具有读取权限；
- 若要使用 `specdev` 的视觉分析能力，宿主应能访问 Figma，或由用户提供截图等替代输入。

### 操作步骤

1. 在宿主中将本仓库注册为插件市场来源。
2. 从该市场安装或启用名为 `skills` 的 Plugin。
3. 确认宿主能够发现 `specdev` Skill。
4. 切换到实际业务项目，再通过自然语言或 `specdev` 意图锚点启动工作流。

> **Needs Verification（需确认）**：本仓库没有固定 Claude Code 或其他宿主的版本，也没有声明对应的精确安装命令。请以所用宿主版本的插件市场入口为准；加载依据是仓库根目录的 [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json)。

## 快速开始

安装完成后，在需要管理的业务项目中发起对话。例如：

```text
specdev init
```

初始化后，可以继续提交需求：

```text
specdev prd 增加用户导出订单明细的能力，支持按时间范围筛选并导出 CSV
```

再根据项目已有资料补充设计、接口或实施阶段：

```text
specdev design <Figma node link>
specdev api <OpenAPI document or REST API information>
specdev solution
specdev split-tasks
specdev goal
```

这些写法是帮助 Skill 判断意图的可选锚点，不是需要在终端执行的 CLI 命令。`specdev` 会在目标项目中使用 `.specdev/` 保存可恢复的工作状态和交付产物。

## 可用 Skills

### specdev

`specdev` 是面向项目内规格驱动交付的工作流。它把需求来源、视觉资料、接口信息、技术方案、拆分候选项、正式任务、验收结果和复盘记录串成一条可追溯链路。

典型流程：

```text
初始化 → 录入 PRD → 收集视觉/API 资源 → 生成方案
       → 拆分任务 → 实施与测试 → 验收 → 复盘
```

核心特性：

- PRD 由用户手工提供，并保留原始输入和结构化产物；
- 视觉资源以 Figma 为主要来源，也可使用截图等用户提供的材料；
- API 资源支持 REST/OpenAPI 信息；
- 根据变更复杂度决定是否生成技术方案；
- 将大型需求拆成候选项，再转成可独立交付的正式任务；
- 对上下文完整且拆分已批准的需求，连续执行全部任务、逐任务提交并完成需求验收；
- 通过 `.specdev/` 持久化状态，支持继续、查看进度、验收和复盘。

详细的输入要求、工作流、目录结构、状态语义和故障处理请参阅：

- [specdev 使用文档](specdev/README.md)
- [specdev Skill 定义](specdev/SKILL.md)

## 仓库结构

```text
.
├── .claude-plugin/
│   └── marketplace.json     # 插件市场清单与 Skill 注册入口
├── specdev/
│   ├── SKILL.md             # Skill 主指令与工作流定义
│   ├── README.md            # 面向使用者的完整文档
│   ├── assets/              # 模板等静态资源
│   ├── references/          # 分阶段规则与参考资料
│   ├── schemas/             # 结构化数据约束
│   └── scripts/             # 状态管理辅助脚本
└── README.md                # 当前文档
```

## 开发与维护

### 修改现有 Skill

1. 先阅读目标 Skill 的 `SKILL.md`，确认触发条件、阶段顺序和输出约束。
2. 只修改与目标行为直接相关的主指令、参考资料、模板、Schema 或脚本。
3. 同步更新对应 Skill 的 `README.md`，避免使用说明与真实行为分离。
4. 检查清单路径、Markdown 链接、示例和脚本入口。

修改 `specdev` 时，还应确认：

- `.specdev/` 的目录和状态字段仍与文档一致；
- 阶段前置条件、完成条件和恢复行为没有互相冲突；
- Figma、截图、OpenAPI 等外部输入的能力边界写得清楚；
- 状态辅助脚本的调用示例与实际参数一致。

### 添加新 Skill

建议保持以下最小结构：

```text
<skill-name>/
├── SKILL.md
└── README.md
```

只有在确有需要时，再增加 `references/`、`assets/`、`schemas/` 或 `scripts/`。完成后，将新 Skill 的相对路径加入 [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) 中 `plugins[].skills` 列表，并更新本 README 的“可用 Skills”章节。

### 基础校验

当前仓库没有声明统一的构建系统或自动化测试命令。提交前至少应完成：

- 确认 `marketplace.json` 是合法 JSON，且注册路径真实存在；
- 检查每个 `SKILL.md` 的元数据和引用文件；
- 检查 README 中的相对链接；
- 对发生改动的脚本执行其帮助命令或最小无副作用用例；
- 查看 Git diff，避免混入无关文件或格式化变更。

`specdev` 状态辅助脚本可以用下面的命令检查入口是否正常：

```bash
node specdev/scripts/state-helper.mjs --help
```

这只验证脚本能够加载并展示帮助，不等同于完整的端到端工作流测试。

## 已知限制

- 仓库当前只发布一个 Skill，尚未形成跨 Skill 的统一测试框架。
- 外部连接器、模型能力和访问权限由宿主环境提供，不随本仓库安装。
- `specdev` 状态脚本面向当前 Schema；状态迁移限制见其[使用文档](specdev/README.md#版本状态与变更传播)。
- 当前仓库未提供许可证文件。对外分发、复制或二次发布前，需要由仓库维护者确认授权方式。

## 文档索引

- [插件市场清单](.claude-plugin/marketplace.json)
- [specdev 使用文档](specdev/README.md)
- [specdev Skill 定义](specdev/SKILL.md)
