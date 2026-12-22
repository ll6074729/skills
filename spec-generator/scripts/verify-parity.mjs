#!/usr/bin/env node
// 检查技能入口和资源引用。
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(path.join(root, 'SKILL.md'), 'utf8');
const errors = [];
if (!/^---\nname: spec-generator\ndescription: .+\n---\n/.test(skill)) {
  errors.push('技能元信息不完整');
}
for (const match of skill.matchAll(/\]\((references\/[^)]+|templates\/[^)]+)\)/g)) {
  if (!existsSync(path.join(root, match[1]))) errors.push('引用不存在 ' + match[1]);
}
// AGENTS.md 模板必须包含完整的 AI 开发准则（Karpathy Guidelines）章节
const agentsTemplate = readFileSync(path.join(root, 'templates/AGENTS.template.md'), 'utf8');
const karpathyRequired = [
  /AI 开发准则（必含）/,
  /karpathy-guidelines/,
  /先思考后编码（Think Before Coding）/,
  /简单优先（Simplicity First）/,
  /外科手术式修改（Surgical Changes）/,
  /目标驱动执行（Goal-Driven Execution）/,
];
for (const pattern of karpathyRequired) {
  if (!pattern.test(agentsTemplate)) errors.push('AGENTS 模板缺少 AI 开发准则内容：' + pattern);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('技能元信息与资源引用检查通过');
}
