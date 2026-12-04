// 用法：npm run import:benchmarks
// 测试图片 → WebP（public/images/benchmarks），并记录尺寸。发布前须人工确认图片不含 IP、订阅链接、账号。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

interface Entry { file: string; airport: string; report?: string; alt: string; reviewed: boolean }
const root = process.cwd();
const list = JSON.parse(readFileSync(join(root, 'imports/benchmark-images/images.json'), 'utf8')) as Entry[];
const outDir = join(root, 'public/images/benchmarks');
mkdirSync(outDir, { recursive: true });
const manifest: Record<string, { src: string; width: number; height: number; alt: string }> = {};
for (const item of list) {
  if (!item.reviewed) { console.warn(`跳过未做敏感信息复核的图片：${item.file}`); continue; }
  const name = `${item.report ?? `${item.airport}-latency`}.webp`;
  const info = await sharp(join(root, 'imports/benchmark-images', item.file)).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(outDir, name));
  manifest[item.report ?? item.airport] = { src: `/images/benchmarks/${name}`, width: info.width, height: info.height, alt: item.alt };
  console.log(`${name} ${info.width}×${info.height} ${Math.round(info.size / 1024)} KB`);
}
writeFileSync(join(root, 'imports/image-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
