#!/usr/bin/env node
/**
 * CASAVERA — Vérification des images produits.
 *
 * Contrôle pour chaque produit du catalogue :
 *   - entre MIN_PRODUCT_IMAGES et MAX_PRODUCT_IMAGES images (imageUrl + gallery),
 *   - fichiers présents et WebP valides (>= 400 px),
 *   - cohérence du nommage prod-XX-N.webp,
 *   - absence de fichiers orphelins dans public/images/products/.
 *
 * Usage : node scripts/audit-images.mjs  (ou npm run audit:images)
 */
import { readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { MIN_PRODUCT_IMAGES, MAX_PRODUCT_IMAGES } from '../src/lib/commerce.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'public', 'images', 'products');
const catalogUrl = pathToFileURL(path.join(ROOT, 'src', 'data', 'catalog.ts')).href;
const { INITIAL_PRODUCTS } = await import(catalogUrl);

const errors = [];
const referenced = new Set();
let total = 0;

for (const p of INITIAL_PRODUCTS) {
  const files = [p.imageUrl, ...(p.gallery ?? [])];
  if (files.length < MIN_PRODUCT_IMAGES || files.length > MAX_PRODUCT_IMAGES) {
    errors.push(`${p.id}: ${files.length} images (attendu ${MIN_PRODUCT_IMAGES} à ${MAX_PRODUCT_IMAGES})`);
  }
  for (let i = 0; i < files.length; i++) {
    const base = path.basename(files[i] || '');
    const expected = `${p.id}-${i + 1}.webp`;
    if (base !== expected) errors.push(`${p.id}: ${base} ≠ ${expected}`);
    if (referenced.has(base)) errors.push(`${p.id}: référence dupliquée ${base}`);
    referenced.add(base);
    const full = path.join(DIR, base);
    if (!existsSync(full)) {
      errors.push(`${p.id}: fichier manquant ${base}`);
      continue;
    }
    total++;
    try {
      const meta = await sharp(full).metadata();
      if (meta.format !== 'webp') errors.push(`${base}: format ${meta.format} ≠ webp`);
      if ((meta.width ?? 0) < 400 || (meta.height ?? 0) < 400) {
        errors.push(`${base}: résolution trop faible ${meta.width}×${meta.height}`);
      }
    } catch (err) {
      errors.push(`${base}: WebP illisible (${err.message})`);
    }
  }
}

for (const f of readdirSync(DIR).sort()) {
  if (!referenced.has(f)) errors.push(`fichier orphelin: ${f}`);
}

if (errors.length) {
  console.error(`✗ Audit images échoué (${errors.length} anomalie(s)) :`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(
  `✓ Audit images OK — ${INITIAL_PRODUCTS.length} produits, ${total} images WebP, ${MIN_PRODUCT_IMAGES} à ${MAX_PRODUCT_IMAGES} images par produit, aucun fichier orphelin.`
);
