#!/usr/bin/env node
/**
 * Convert bundled product/category/hero photos to WebP (quality 78).
 * Updates scripts/image-manifest.json + CREDITS.md filenames in place.
 * Run `node scripts/generate-catalog.mjs` afterwards to refresh catalog.ts.
 */
import sharp from 'sharp';
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  unlinkSync,
  statSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMG_ROOT = path.join(ROOT, 'src', 'assets', 'images');
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'image-manifest.json');
const CREDITS_PATH = path.join(ROOT, 'CREDITS.md');

const dirs = [
  path.join(IMG_ROOT, 'products'),
  path.join(IMG_ROOT, 'categories'),
  IMG_ROOT,
];

const renames = new Map(); // oldFileName -> newFileName
let beforeBytes = 0;
let afterBytes = 0;
let converted = 0;

for (const dir of dirs) {
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) {
    if (!/\.(jpe?g|png)$/i.test(name)) continue;
    const srcPath = path.join(dir, name);
    const base = name.replace(/\.(jpe?g|png)$/i, '');
    const outName = `${base}.webp`;
    const outPath = path.join(dir, outName);
    const before = statSync(srcPath).size;
    const buf = await sharp(srcPath).webp({ quality: 78 }).toBuffer();
    writeFileSync(outPath, buf);
    const after = statSync(outPath).size;
    if (after < before) {
      unlinkSync(srcPath);
      renames.set(name, outName);
      converted++;
    } else {
      unlinkSync(outPath); // keep original if WebP is not smaller
    }
    beforeBytes += renames.has(name) ? before : before;
    afterBytes += renames.has(name) ? after : before;
  }
}

if (renames.size === 0) {
  console.log('No images converted (already WebP or none found).');
  process.exit(0);
}

// Update manifest filenames
const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
const renameFile = (f) => renames.get(f) || f;
for (const [id, files] of Object.entries(manifest.products || {})) {
  manifest.products[id] = files.map(renameFile);
}
for (const [id, files] of Object.entries(manifest.categories || {})) {
  manifest.categories[id] = files.map(renameFile);
}
if (manifest.hero) manifest.hero = renameFile(manifest.hero);
for (const c of manifest.credits || []) c.file = renameFile(c.file);
writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

// Update CREDITS.md filenames
if (existsSync(CREDITS_PATH)) {
  let md = readFileSync(CREDITS_PATH, 'utf8');
  for (const [oldName, newName] of renames) {
    md = md.split(oldName).join(newName);
  }
  md = md.replace(/Todas las fotografías/, 'Todas las fotografías (formato WebP)');
  writeFileSync(CREDITS_PATH, md);
}

console.log(
  `Converted ${converted} images: ${(beforeBytes / 1048576).toFixed(1)} MB -> ${(afterBytes / 1048576).toFixed(1)} MB`
);
console.log('Now run: node scripts/generate-catalog.mjs');
