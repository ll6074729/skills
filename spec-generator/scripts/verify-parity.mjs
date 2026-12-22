#!/usr/bin/env node
// 验证技能资源结构与静态约束，行为评估见 evals/evals.json。
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const read = file => readFileSync(path.join(root, file), 'utf8');
const skill = read('SKILL.md');
if (!/^---\nname: spec-generator\ndescription: .+\n---\n/.test(skill)) {
  errors.push('技能元信息不完整');
}
const markdownFiles = ['SKILL.md', ...['references', 'templates', 'evals'].flatMap(dir =>
  readdirSync(path.join(root, dir)).filter(file => file.endsWith('.md')).map(file => path.join(dir, file)))];
const contents = new Map(markdownFiles.map(file => [file, read(file)]));
const anchorsFor = markdown => {
  const anchors = new Set();
  for (const match of markdown.matchAll(/\bid=["']([^"']+)["']/g)) anchors.add(match[1]);
  for (const match of markdown.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const heading = match[1]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .trim()
      .replace(/\s+/g, '-');
    let anchor = heading;
    let suffix = 0;
    while (anchors.has(anchor)) anchor = `${heading}-${++suffix}`;
    anchors.add(anchor);
  }
  return anchors;
};
for (const file of markdownFiles) {
  for (const match of contents.get(file).matchAll(/\]\(([^)]+)\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:)/.test(target)) continue;
    const [filePart, fragmentPart] = target.split('#', 2);
    let decodedFilePart = filePart;
    try {
      if (filePart) decodedFilePart = decodeURIComponent(filePart);
    } catch {
      errors.push(`${file} 链接编码无效 ${target}`);
      continue;
    }
    const resolved = decodedFilePart
      ? path.resolve(root, path.dirname(file), decodedFilePart)
      : path.resolve(root, file);
    if (!existsSync(resolved)) {
      errors.push(`${file} 引用不存在 ${target}`);
      continue;
    }
    if (fragmentPart && resolved.endsWith('.md')) {
      let fragment;
      try { fragment = decodeURIComponent(fragmentPart); } catch { fragment = fragmentPart; }
      const linkedFile = path.relative(root, resolved).split(path.sep).join('/');
      const linkedContents = contents.get(linkedFile) ?? readFileSync(resolved, 'utf8');
      if (!anchorsFor(linkedContents).has(fragment)) errors.push(`${file} 锚点不存在 ${target}`);
    }
  }
}
const agentsTemplate = read('templates/AGENTS.template.md');
for (const pattern of [
  /AI 开发准则（必含）/, /karpathy-guidelines/,
  /先思考后编码（Think Before Coding）/, /简单优先（Simplicity First）/,
  /外科手术式修改（Surgical Changes）/, /目标驱动执行（Goal-Driven Execution）/
]) {
  if (!pattern.test(agentsTemplate)) errors.push('AGENTS 模板缺少准则：' + pattern);
}
const intake = read('references/01-intake.md');
for (const phrase of ['每次只问一个问题', '不要把多项决策合并', '不询问是否接入 AI 开发工作流']) {
  if (!intake.includes(phrase)) errors.push(`提问流程缺少约束：${phrase}`);
}
const questionCount = [...intake.matchAll(/^> [^-].*[？?]$/gm)].length;
if (questionCount < 13) errors.push(`提问流程不完整：检测到 ${questionCount} 个独立问题，至少应有 13 个`);
try {
  const data = JSON.parse(read('evals/evals.json'));
  const ids = new Set();
  if (!Array.isArray(data.evals)) errors.push('评估场景必须为数组');
  let assertionCount = 0;
  for (const item of data.evals ?? []) {
    if (item.id == null || ids.has(item.id) || !item.prompt || !item.expected_output) {
      errors.push('评估场景重复或缺少必要内容');
    }
    if (!Array.isArray(item.assertions) || item.assertions.length === 0 || item.assertions.some(value => typeof value !== 'string' || !value.trim())) {
      errors.push(`评估场景 ${item.id ?? '(无 ID)'} 缺少有效断言`);
    } else {
      assertionCount += item.assertions.length;
    }
    ids.add(item.id);
  }
  if (!ids.size || data.skill_name !== 'spec-generator') errors.push('评估场景配置无效');
  if (!errors.length) console.log(`评测配置有效：${ids.size} 个场景，${assertionCount} 条断言`);
} catch (error) {
  errors.push('评估场景读取失败：' + error.message);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`静态检查通过，已检查 ${markdownFiles.length} 个 Markdown 文件、文件引用与锚点`);
}
