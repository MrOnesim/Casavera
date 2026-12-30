// One-off: remove manifest entries whose downloaded Commons photos do not
// match the REAL catalog product names (audited against src/data/catalog.ts).
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'scripts', 'image-manifest.json');
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));

const BAD_PRODUCTS = ['prod-28'];
const BAD_CATEGORIES = [];

function purge(map, ids, dir) {
  for (const id of ids) {
    const files = map[id] || [];
    for (const f of files) {
      const p = path.join(dir, f);
      if (existsSync(p)) unlinkSync(p);
      manifest.credits = manifest.credits.filter((c) => c.file !== f);
    }
    delete map[id];
    console.log(`purged ${id}: ${files.join(', ')}`);
  }
}

purge(manifest.products, BAD_PRODUCTS, path.join(ROOT, 'src', 'assets', 'images', 'products'));
purge(manifest.categories, BAD_CATEGORIES, path.join(ROOT, 'src', 'assets', 'images', 'categories'));

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log('manifest updated; credits remaining:', manifest.credits.length);
