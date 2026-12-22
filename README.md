# spec-generator

用于生成、优化和对齐项目开发规范的 Codex 技能。

## 功能

- 根据项目事实和用户要求生成 `AGENTS.md` 与 `.agents/rules/`。
- 增量更新已有规范，保留手工维护内容。
- 按项目能力选择规则域，支持多项目分别处理。
- 推荐匹配技术栈的 Skills 和开源项目，经用户同意后更新 README。
- 按需查阅官方文档，检查规则引用、验证命令和占位符。

## 使用

将 `spec-generator/` 放入宿主支持的技能目录。在项目中请求生成或优化项目规范，例如：

> 为当前项目生成 AGENTS.md 和领域规则。

## 结构

```text
spec-generator/
├── SKILL.md
├── evals/            # 行为评估场景
├── references/       # 任务范围、项目事实、规范依据与交付
├── templates/        # 规范模板与检查清单
└── scripts/
    └── verify-parity.mjs
```

在仓库根目录运行 `node spec-generator/scripts/verify-parity.mjs` 检查技能元信息与入口引用。

行为评估场景位于 `spec-generator/evals/evals.json`。使用隔离的示例项目逐个运行提示词，对照断言检查实际产物；静态检查不会执行这些场景。
