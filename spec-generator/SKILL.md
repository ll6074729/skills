---
name: spec-generator
description: 为项目生成、优化或对齐开发规范，包括 AGENTS.md 与 .agents/rules/，并可推荐相关 Skills 和开源项目。当用户要求编写项目规范、整理开发约定、更新已有项目规则或为项目推荐 Skills 和开源项目时使用。
---

# 项目规范生成器

根据用户目标、项目现状和已确认的约定，生成可执行、可维护的项目规范。仅按用户授权更新 README，其余修改限于规范文档，不修改业务代码、依赖或运行配置。本技能不包含 AI 开发工作流接入与工具安装流程。

## 工作流程

1. 阅读 [任务与范围](references/01-intake.md)，识别任务类型、待确认决策和已有规范，先记录已明确事项。
2. 阅读 [项目事实](references/02-stack.md)，按项目边界核对目录、技术栈、配置和实际验证命令。核实事实后，返回 intake 提示，逐个询问仍未明确的决策，每次只问一个问题。
3. 阅读 [规范依据](references/03-research.md)，区分已有事实、用户决定和建议。技术细节不确定时按需查阅官方资料。
4. 阅读 [生成与交付](references/04-generate-deliver.md)，按范围生成或增量更新规范，执行自检并交付。用户需要推荐时，读取 [推荐与 README](references/05-recommendations.md) 执行推荐与授权更新流程。

## 原则

- 按实际项目类型和能力裁剪规则，支持应用、库、CLI 和多项目工作区。
- AGENTS.md 必须包含模板中的「AI 开发准则」完整章节（Karpathy Guidelines），完整保留不裁剪。
- 同一约定只维护一处，其他位置引用。引用必须指向实际存在的文件。
- 推荐须匹配项目技术栈并核实来源。仅在用户明确同意后更新目标项目 README。
- 保留用户维护内容。遇到冲突或需要覆盖已有约定时说明差异并取得确认。
- 不虚构工具、命令、目录或验证结果。未知项明确标注。
- 规范应给出适用范围、具体要求和可行的验证方式。按需设置审查要求。
- 默认使用中文，用户指定语言时遵循其要求。保留代码标识符和命令原文。

## 模板

按需读取 [AGENTS 模板](templates/AGENTS.template.md)、[规则模板](templates/rule-file.template.md)、[规则域映射](templates/rule-domain-mapping.md) 和 [组件模板](templates/framework-components.template.md)。写入前使用 [门禁](templates/pre-flight-gate.md)，交付前使用 [清单](templates/checklist.md)。
