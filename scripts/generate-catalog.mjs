#!/usr/bin/env node
/**
 * Generate src/data/catalog.ts from the current catalog data + the
 * downloaded real photos (scripts/image-manifest.json).
 *
 * - Keeps every existing product/category/promotion field untouched.
 * - Points imageUrl at the 1st local photo and gallery at the 2nd.
 * - Adds prod-31 (kitchen scale) and prod-32 (food processor) so the
 *   store ships 32 references (requirement: at least 30).
 *
 * Usage: node scripts/generate-catalog.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(
  readFileSync(path.join(ROOT, 'scripts', 'image-manifest.json'), 'utf8')
);

const catalogUrl = pathToFileURL(path.join(ROOT, 'src', 'data', 'catalog.ts')).href;
const { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_PROMOTIONS } = await import(catalogUrl);

const prodImg = (file) => `/src/assets/images/products/${file}`;
const catImg = (file) => `/src/assets/images/categories/${file}`;

const NEW_PRODUCTS = [
  {
    id: 'prod-31',
    sku: 'CV-HOG-031',
    name: 'Báscula de cocina digital de precisión',
    brand: 'Casavera',
    model: 'CV-KS05',
    categoryId: 'otros-hogar',
    shortDescription: 'Báscula digital de 5 kg con precisión de 1 g, pantalla LCD retroiluminada y función de tara.',
    longDescription: 'Plataforma de vidrio templado de 23 × 17 cm fácil de limpiar, con conversión de unidades g/ml/lb:oz y apagado automático. Ideal para repostería precisa y control diario de porciones.',
    price: 24.9,
    previousPrice: 34.9,
    stock: 22,
    weightKg: 0.4,
    dimensions: '23 × 17 × 2 cm',
    availability: 'en_stock',
    published: true,
    featured: false,
    isNew: true,
    isOffer: true,
    specs: [
      { label: 'Capacidad máxima', value: '5 kg' },
      { label: 'Precisión', value: '1 g' },
      { label: 'Unidades', value: 'g / ml / lb:oz' },
      { label: 'Alimentación', value: '2 pilas AAA (incluidas)' },
    ],
    relatedIds: ['prod-01', 'prod-09', 'prod-32'],
    updatedAt: undefined,
  },
  {
    id: 'prod-32',
    sku: 'CV-HOG-032',
    name: 'Procesador de alimentos multifunción',
    brand: 'Casavera',
    model: 'CV-FP12',
    categoryId: 'cocina',
    shortDescription: 'Robot de cocina 850 W con bol de 2,1 L, cuchilla picadora, disco rallador y batidor para masas ligeras.',
    longDescription: 'Pica, ralla, rebana, amasa y bate con dos velocidades y función pulso. Bol graduado de 2,1 litros con tapa de seguridad y compartimento para guardar accesorios. Base antideslizante y piezas aptas para lavavajillas.',
    price: 89.0,
    previousPrice: 119.0,
    stock: 14,
    weightKg: 3.8,
    dimensions: '22 × 21 × 38 cm',
    availability: 'en_stock',
    published: true,
    featured: true,
    isNew: true,
    isOffer: true,
    specs: [
      { label: 'Potencia', value: '850 W' },
      { label: 'Capacidad del bol', value: '2,1 litros' },
      { label: 'Velocidades', value: '2 + pulso' },
      { label: 'Accesorios', value: 'Cuchilla, disco rallador, batidor' },
    ],
    relatedIds: ['prod-05', 'prod-09', 'prod-01'],
    updatedAt: undefined,
  },
];

function withLocalImages(product) {
  const files = manifest.products[product.id] || [];
  if (files.length < 2) {
    throw new Error(`Missing photos for ${product.id} (found ${files.length}) — run fetch-product-images.mjs first`);
  }
  return {
    ...product,
    imageUrl: prodImg(files[0]),
    gallery: files.slice(1).map(prodImg),
  };
}

// Dedupe: previous generations may already contain prod-31/32.
const baseProducts = INITIAL_PRODUCTS.filter(
  (p) => !NEW_PRODUCTS.some((n) => n.id === p.id)
);
const products = [...baseProducts.map(withLocalImages), ...NEW_PRODUCTS.map(withLocalImages)];

const categories = INITIAL_CATEGORIES.map((cat) => {
  const files = manifest.categories[cat.id] || [];
  if (files.length < 1) throw new Error(`Missing category photo for ${cat.id}`);
  return { ...cat, imageUrl: catImg(files[0]) };
});

if (!manifest.hero) throw new Error('Missing hero photo in manifest');
const heroUrl = `/src/assets/images/${manifest.hero}`;

// Remove `undefined` valued keys so the emitted JSON stays clean.
const clean = (v) =>
  JSON.parse(
    JSON.stringify(v, (_k, val) => (val === undefined ? undefined : val))
  );

const header = `import type { Category, Product, Promotion } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGO INICIAL — 32 productos con fotografías reales.
// Las fotos proceden de Wikimedia Commons (ver CREDITS.md en la raíz) y se
// bundlean localmente en src/assets/images/. Cada producto define su imagen
// principal (imageUrl) y una segunda foto en gallery, visible en la ficha.
// Se sincroniza en Supabase desde el panel administrativo
// (Productos → «Sincronizar catálogo»), tras lo cual el administrador puede
// editar, publicar/despublicar y subir nuevas imágenes (bucket público
// 'product-images').
// Generado por scripts/generate-catalog.mjs — no editar a mano los importes
// de imagen sin antes regenerar las fotos con scripts/fetch-product-images.mjs.
// ─────────────────────────────────────────────────────────────────────────────

export const HERO_IMAGE_URL = '${heroUrl}';
`;

const body = `export const INITIAL_CATEGORIES: Category[] = ${JSON.stringify(clean(categories), null, 2)};

export const INITIAL_PROMOTIONS: Promotion[] = ${JSON.stringify(clean(INITIAL_PROMOTIONS), null, 2)};

export const INITIAL_PRODUCTS: Product[] = ${JSON.stringify(clean(products), null, 2)};
`;

writeFileSync(path.join(ROOT, 'src', 'data', 'catalog.ts'), header + '\n' + body);
console.log(`catalog.ts regenerated: ${products.length} products, ${categories.length} categories, ${INITIAL_PROMOTIONS.length} promotions, hero=${heroUrl}`);
