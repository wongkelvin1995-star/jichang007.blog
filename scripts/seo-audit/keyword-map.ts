import { mkdirSync, writeFileSync } from 'node:fs';
import { KEYWORDS } from '../../src/data/keywords.ts';

const total = KEYWORDS.reduce((n, k) => n + 1 + k.secondary.length, 0);
const body = [
  '# 关键词与 URL 映射（由 src/data/keywords.ts 生成）', '', `共 ${total} 个关键词，归并到 ${KEYWORDS.length} 个主要 URL。同一搜索意图只保留一个主要页面。`, '',
  '| 层级 | 核心关键词 | 主要 URL |', '| --- | --- | --- |', ...KEYWORDS.map((k) => `| ${k.tier} | ${k.primary} | \`${k.url}\` |`), '',
  ...KEYWORDS.flatMap((k) => [
    `## ${k.primary} — \`${k.url}\``, '',
    `- 次级关键词：${k.secondary.join('、') || '无'}`, `- 搜索意图：${k.intent}`, `- Title：${k.title}`, `- Description：${k.description}`, `- H1：${k.h1}`,
    `- 内容价值：${k.value}`, `- 内部链接方向：${k.links.map((l) => `\`${l}\``).join('、')}`, `- 潜在冲突与处理：${k.conflicts}`, '',
  ]),
].join('\n');
mkdirSync('docs', { recursive: true });
writeFileSync('docs/seo-keyword-map.md', body);
writeFileSync('docs/KEYWORD-MAP.md', body);
console.log(`已生成关键词映射：${total} 词 / ${KEYWORDS.length} URL`);
