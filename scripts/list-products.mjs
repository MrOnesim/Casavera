#!/usr/bin/env node
/**
 * Generate PRODUITS.md — complete product list from src/data/catalog.ts.
 * Usage: node scripts/list-products.mjs
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DEFAULT_GENERAL_SETTINGS } from '../src/lib/commerce.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogUrl = pathToFileURL(path.join(ROOT, 'src', 'data', 'catalog.ts')).href;
const { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_PROMOTIONS } = await import(catalogUrl);

const eur = (n) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(n) || 0);
const catName = new Map(INITIAL_CATEGORIES.map((c) => [c.id, c.name]));
const base = (p) => path.basename(p || '');

const published = INITIAL_PRODUCTS.filter((p) => p.published);
const prices = published.map((p) => p.price);
const avg = prices.reduce((s, v) => s + v, 0) / (prices.length || 1);
const offers = published.filter((p) => p.isOffer);
const news = published.filter((p) => p.isNew);
const featured = published.filter((p) => p.featured);
const lowStock = published.filter((p) => p.stock <= 5 && p.stock > 0);
const outStock = published.filter((p) => p.stock === 0);

const lines = [];
lines.push('# CASAVERA — Liste complète des produits');
lines.push('');
lines.push(`Généré depuis \`src/data/catalog.ts\` (${INITIAL_PRODUCTS.length} produits). Prix en euros, IVA inclus.`);
lines.push('');
lines.push('## Résumé boutique');
lines.push('');
lines.push(`- **${published.length} produits publiés** sur ${INITIAL_PRODUCTS.length} au catalogue (${INITIAL_CATEGORIES.length} catégories)`);
lines.push(`- Prix : de **${eur(Math.min(...prices))}** à **${eur(Math.max(...prices))}** (moyenne ${eur(avg)})`);
lines.push(`- Livraison : ${eur(DEFAULT_GENERAL_SETTINGS.shippingFee)} — gratuite dès ${eur(DEFAULT_GENERAL_SETTINGS.freeShippingThreshold)}`);
lines.push(`- TVA : ${DEFAULT_GENERAL_SETTINGS.vatRate} % incluse · Paiement : transfert bancaire vérifié`);
lines.push(`- Téléphone : ${DEFAULT_GENERAL_SETTINGS.supportPhone} · Email : ${DEFAULT_GENERAL_SETTINGS.supportEmail}`);
const promoStr = INITIAL_PROMOTIONS.filter((p) => p.active)
  .map((p) =>
    p.discountType === 'percent'
      ? `${p.code} (−${p.discountValue} %)`
      : `${p.code} (−${eur(p.discountValue)} dès ${eur(p.minSubtotal)})`
  )
  .join(' · ');
lines.push(`- Promotions actives : ${promoStr || 'aucune'}`);
lines.push(`- **Destacados** : ${featured.length} · **Ofertas** : ${offers.length} · **Novedades** : ${news.length}`);
lines.push(`- Stock faible (≤ 5) : ${lowStock.length} · Rupture : ${outStock.length}`);
if (lowStock.length) lines.push(`- Stock faible : ${lowStock.map((p) => `${p.sku} (${p.stock})`).join(', ')}`);
if (outStock.length) lines.push(`- Rupture de stock : ${outStock.map((p) => p.sku).join(', ')}`);
lines.push('');

for (const cat of INITIAL_CATEGORIES) {
  const prods = INITIAL_PRODUCTS.filter((p) => p.categoryId === cat.id);
  const pub = prods.filter((p) => p.published);
  lines.push(`## ${cat.name} (${pub.length} publiés)`);
  lines.push('');
  for (const p of prods) {
    const badges = [
      p.featured ? 'Destacado' : null,
      p.isNew ? 'Novedad' : null,
      p.isOffer ? 'Oferta' : null,
      !p.published ? 'NO PUBLICADO' : null,
    ].filter(Boolean);
    const disc =
      p.previousPrice && p.previousPrice > p.price
        ? ` (ancien ${eur(p.previousPrice)}, −${Math.round((1 - p.price / p.previousPrice) * 100)} %)`
        : '';
    lines.push(`### ${p.id} — ${p.name}${badges.length ? ` · [${badges.join(', ')}]` : ''}`);
    lines.push(`- **SKU** : ${p.sku} · **Marque** : ${p.brand || '—'}${p.model ? ` · **Modèle** : ${p.model}` : ''}`);
    lines.push(`- **Prix** : ${eur(p.price)}${disc} · **Stock** : ${p.stock} (${p.availability})`);
    if (p.shortDescription) lines.push(`- ${p.shortDescription}`);
    if (p.longDescription) lines.push(`- ${p.longDescription}`);
    const meta = [];
    if (p.weightKg !== undefined) meta.push(`Poids : ${p.weightKg} kg`);
    if (p.dimensions) meta.push(`Dimensions : ${p.dimensions}`);
    if (meta.length) lines.push(`- ${meta.join(' · ')}`);
    if (p.specs?.length)
      lines.push(`- **Caractéristiques** : ${p.specs.map((s) => `${s.label} : ${s.value}`).join(' · ')}`);
    lines.push(`- **Photos** : ${base(p.imageUrl)}${p.gallery?.length ? ` + ${p.gallery.map(base).join(', ')}` : ''}`);
    lines.push('');
  }
}

writeFileSync(path.join(ROOT, 'PRODUITS.md'), lines.join('\n'), 'utf8');
console.log(
  `PRODUITS.md généré — ${published.length} produits publiés (${INITIAL_PRODUCTS.length} au total), ` +
    `prix ${eur(Math.min(...prices))}–${eur(Math.max(...prices))}, offres ${offers.length}, nouveautés ${news.length}, destacados ${featured.length}, stock faible ${lowStock.length}, rupture ${outStock.length}.`
);
