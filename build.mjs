import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--presenter')) {
  throw new Error('用法：node build.mjs [--presenter]');
}
const presenter = args[0] === '--presenter';
const root = fileURLToPath(new URL('.', import.meta.url));
const out = join(root, presenter ? 'dist-presenter' : 'dist');
const courses = [];
const slugs = new Set(['assets']);

function requireFile(path) {
  if (!lstatSync(path).isFile()) throw new Error(`需要普通文件：${path}`);
  return path;
}

// course.json 仅存放可以公开的课程元数据。授课笔记单独保存在 notes.json。
const courseRoot = join(root, '课程');
for (const dir of readdirSync(courseRoot, { withFileTypes: true })) {
  if (!dir.isDirectory() || dir.name.startsWith('.')) continue;
  const src = join(courseRoot, dir.name);
  const manifest = join(src, 'course.json');
  if (!existsSync(manifest)) continue;
  const meta = JSON.parse(readFileSync(requireFile(manifest), 'utf8'));
  delete meta.presenter;
  const { slug, title, description, order, minutes } = meta;
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error(`${manifest} 的 slug 无效、重复或已保留：${slug}`);
  }
  if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' ||
      !Number.isFinite(order) || !Number.isFinite(minutes) || minutes <= 0) {
    throw new Error(`请检查 ${manifest} 的 title、description、order 和 minutes`);
  }
  slugs.add(slug);
  courses.push({ src, meta });
}
courses.sort((a, b) => a.meta.order - b.meta.order || a.meta.slug.localeCompare(b.meta.slug));

// 与 .dockerignore 同步，只发布静态资源。不跟随符号链接。
const assetExts = new Set('.css .js .mjs .json .svg .png .jpg .jpeg .webp .avif .gif .ico .woff .woff2 .ttf .otf .mp3 .mp4 .webm'.split(' '));
function copyAssets(src, dest) {
  if (!existsSync(src)) return;
  if (!lstatSync(src).isDirectory()) throw new Error(`需要资源目录：${src}`);
  mkdirSync(dest, { recursive: true });
  for (const item of readdirSync(src, { withFileTypes: true })) {
    const name = item.name;
    if (name.startsWith('.') || /notes|secret|credential|private[-_]?key/i.test(name)) continue;
    const from = join(src, name);
    const to = join(dest, name);
    if (item.isDirectory()) copyAssets(from, to);
    if (item.isFile() && assetExts.has(extname(name))) copyFileSync(from, to);
  }
}

// 先完整生成，避免出错时清空上一版。固定输出目录内不保留过期文件。
const stage = mkdtempSync(join(root, '.zen-build-'));
try {
  copyFileSync(requireFile(join(root, 'index.html')), join(stage, 'index.html'));
  copyAssets(join(root, 'assets'), join(stage, 'assets'));
  if (presenter) copyFileSync(requireFile(join(root, 'speaker.html')), join(stage, 'assets', 'speaker.html'));
  for (const { src, meta } of courses) {
    const dest = join(stage, meta.slug);
    mkdirSync(dest);
    for (const file of ['index.html', 'course.json', 'slides.js']) {
      copyFileSync(requireFile(join(src, file)), join(dest, file));
    }
    copyAssets(join(src, 'assets'), join(dest, 'assets'));
    const notes = join(src, 'notes.json');
    if (presenter && existsSync(notes)) {
      copyFileSync(requireFile(notes), join(dest, 'notes.json'));
      meta.presenter = true;
    }
  }
  writeFileSync(join(stage, 'courses.json'), JSON.stringify(courses.map(c => c.meta), null, 2) + '\n');
  if (existsSync(out)) {
    if (!lstatSync(out).isDirectory() || (readdirSync(out).length && !existsSync(join(out, 'courses.json')))) {
      throw new Error(`拒绝覆盖非课程构建目录：${out}`);
    }
    rmSync(out, { recursive: true });
  }
  renameSync(stage, out);
} finally {
  if (existsSync(stage)) rmSync(stage, { recursive: true });
}
console.log(`已生成 ${courses.length} 门课程（${presenter ? '本地讲者版' : '公开版'}）→ ${out}`);
