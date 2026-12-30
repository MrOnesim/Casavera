#!/usr/bin/env node
/**
 * CASAVERA — Download REAL product photographs from Wikimedia Commons.
 *
 * For every product/category/hero entry it searches Commons, picks up to
 * WANT suitable photos (raster, enough resolution, sane aspect ratio,
 * irrelevant file types filtered out) and downloads ~1100px thumbnails into
 * src/assets/images/products/ (or .../categories/, .../hero-*.jpg).
 *
 * Resumable + license-safe:
 *   - scripts/image-manifest.json records files AND their credits
 *     (author / license / source page);
 *   - an entry is only skipped when its files exist AND every file has a
 *     registered credit; otherwise it is re-downloaded (old files removed);
 *   - CREDITS.md is regenerated from the manifest on every run.
 *
 * Retries with exponential backoff on Wikimedia's "search is too busy".
 *
 * Usage: node scripts/fetch-product-images.mjs
 */
import { mkdirSync, writeFileSync, existsSync, readFileSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PRODUCTS = path.join(ROOT, 'src', 'assets', 'images', 'products');
const OUT_CATEGORIES = path.join(ROOT, 'src', 'assets', 'images', 'categories');
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'image-manifest.json');
const CREDITS_PATH = path.join(ROOT, 'CREDITS.md');
const WANT = 2;
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'CASAVERA-store-demo/1.0 (pedidos@casavera.es) node-fetch-script';
const CALL_DELAY_MS = 1500;

const PRODUCTS = [
  // cocina (9)
  { id: 'prod-01', terms: ['air fryer', 'airfryer basket'] },
  { id: 'prod-02', terms: ['espresso machine', 'coffee machine espresso'] },
  {
    id: 'prod-03',
    titles: [
      'File:Close-up of espresso machine with two brown coffee cups.jpg',
      'File:Making coffee with a coffee machine in a kitchen.jpg',
    ],
    terms: ['fully automatic espresso machine'],
  },
  {
    id: 'prod-04',
    titles: [
      'File:Food Processor 2.jpg',
      'File:Elektrische keukenrobot van het merk Electrostar - INDUS V09862.JPG',
    ],
    terms: ['multifunction food processor'],
  },
  {
    id: 'prod-05',
    titles: ['File:Frullatore Disney Ariete Smoothie Maker.jpg'],
    terms: ['blender smoothie fruit', 'electric blender kitchen'],
  },
  { id: 'prod-06', terms: ['panini press', 'sandwich maker grill'] },
  { id: 'prod-07', terms: ['electric kettle boiling water', 'stainless steel electric kettle', 'kitchen electric kettle'] },
  { id: 'prod-08', terms: ['centrifugal juicer', 'fruit juicer appliance', 'juicer making juice kitchen', 'electric juicer oranges'] },
  { id: 'prod-09', terms: ['stand mixer kitchen', 'KitchenAid stand mixer', 'stand mixer bowl dough'] },
  // limpieza (5)
  { id: 'prod-10', terms: ['robot vacuum', 'robot vacuum cleaner floor'] },
  { id: 'prod-11', terms: ['cordless vacuum cleaner', 'stick vacuum'] },
  { id: 'prod-12', terms: ['garment steamer', 'clothing steamer vertical'] },
  { id: 'prod-13', terms: ['window cleaning robot', 'robotic window cleaner', 'glass cleaning robot machine'] },
  {
    id: 'prod-14',
    titles: [
      'File:Panasonic MCE8013 vacuum cleaner close.jpg',
      'File:2007-09-02 Small vacuum cleaner.jpg',
    ],
    terms: ['carpet shampooer machine', 'wet vacuum home cleaner'],
  },
  // climatizacion (5)
  { id: 'prod-15', terms: ['ceramic space heater', 'ceramic fan heater room'] },
  {
    id: 'prod-16',
    titles: ['File:Oil Heater 5293.jpg', 'File:Oil heater2.jpg'],
    terms: ['oil filled radiator'],
  },
  {
    id: 'prod-17',
    titles: [
      'File:Air dehumidifier with a European plug.jpg',
      'File:SHARP DEHUMIDIFIER DW-CE15F-W CONTROL PANEL.jpg',
    ],
    terms: ['dehumidifier'],
  },
  {
    id: 'prod-18',
    titles: [
      'File:Rectangular air purifier HEPA filter & activated carbon filter.jpg',
      'File:Air Purifier (Levoit LV-H133) (49318569197).jpg',
    ],
    terms: ['HEPA air purifier'],
  },
  { id: 'prod-19', terms: ['ultrasonic humidifier', 'cool mist humidifier bedroom'] },
  // cuidado-personal (6)
  { id: 'prod-20', terms: ['pedestal standing fan', 'electric standing fan'] },
  {
    id: 'prod-21',
    titles: [
      'File:Hair Dryer (8622935150).jpg',
      'File:DSC 7671 A hairstylist dries a clients hair inside a cozy salon surrounded by mirrors supplies and a tidy cart of tools.jpg',
    ],
    terms: ['hair dryer salon'],
  },
  { id: 'prod-22', terms: ['ceramic hair straightener', 'hair straightening iron'] },
  { id: 'prod-23', terms: ['electric shaver', 'rotary shaver men'] },
  {
    id: 'prod-24',
    titles: [
      'File:Olivia Wein steaming Isla Lune cotton pajamas 2026.jpg',
      'File:Ruhagőzölő.jpg',
    ],
    terms: ['garment steamer steam clothes'],
  },
  { id: 'prod-25', terms: ['curling iron hair styling', 'electric hair curler', 'curling wand hair', 'hair rollers curler'] },
  // almacenamiento (4)
  { id: 'prod-26', terms: ['shoe cabinet hallway', 'wooden shoe rack', 'shoe storage furniture'] },
  {
    id: 'prod-27',
    titles: [
      'File:Orange plastic storage container on top of a stack.jpg',
      'File:1990s Dynoplast Norway stackable plastic storage bin model 6734.jpg',
      'File:Clear plastic bin.jpg',
    ],
    terms: ['plastic storage box home', 'storage tote container', 'plastic bin storage'],
  },
  {
    id: 'prod-28',
    titles: [
      'File:Samla, IKEA Delft (2020) 02.jpg',
      'File:Blue plastic storage organizer boxes for screws.jpg',
    ],
    terms: ['IKEA SAMLA storage box', 'plastic storage boxes stack'],
  },
  { id: 'prod-29', terms: ['sewing machine', 'domestic sewing machine'] },
  // otros-hogar (3)
  {
    id: 'prod-30',
    titles: ['File:Heated Towel Rail.jpg', 'File:Towel rails radiator with hanger.jpg'],
    terms: ['heated towel rail'],
  },
  { id: 'prod-31', terms: ['digital kitchen scale', 'kitchen weighing scale', 'electronic kitchen scale'] },
  { id: 'prod-32', terms: ['food processor appliance', 'food processor bowl blade', 'cuisinart food processor'] },
];

const CATEGORIES = [
  { id: 'cocina', terms: ['kitchen appliances countertop', 'kitchen utensils'] },
  {
    id: 'limpieza',
    titles: [
      'File:Dyson V6 cordless stick vacuum.jpg',
      'File:Dyson Cyclone V10 Absolute cordless stick vacuum.jpg',
    ],
    terms: ['robot vacuum carpet', 'modern vacuum cleaner carpet', 'vacuuming carpet home'],
  },
  { id: 'climatizacion', terms: ['air conditioning living room', 'fan living room'] },
  { id: 'cuidado-personal', terms: ['hair salon interior', 'hair styling tools', 'beauty salon'] },
  {
    id: 'almacenamiento',
    titles: [
      'File:EFTA00001876 - Well-organized kitchen pantry with shelves stocked with food items and supplies including jars of condiments and cleaning products.jpg',
      'File:Container storage at a kitchen pantry with different types of food items in jars and bottles at home.jpg',
    ],
    terms: ['tidy closet folded clothes', 'organized shelves home', 'pantry shelves organized'],
  },
  { id: 'otros-hogar', terms: ['sewing thread spools', 'sewing kit notions', 'embroidery thread craft'] },
];

const HERO = { id: 'hero', terms: ['modern kitchen interior', 'kitchen interior appliances'] };

const BAD_TITLE = /(diagram|logo|icon|screenshot|chart|drawing|poster|sketch|plan\b|blueprint|label|certificate|stamp|coin|banknote|charcoal|contact sheet|advert|edwardian|ofen|fireplace|tiled stove|tile stove|factory yard|recycling|shipping crate|pallet|boutique|mannequin|magazine|journal \(|breeder|sportsman|electrolux model|sale rack|second-hand|secondhand|convenience store|water heater|evening post|home journal|ride-on scrubber|scrubber machine)/i;

const usedTitles = new Set();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Manifest (files + credits) with resume support ──
let manifest = { products: {}, categories: {}, hero: null, credits: [] };
if (existsSync(MANIFEST_PATH)) {
  try {
    const prev = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    manifest = {
      products: prev.products || {},
      categories: prev.categories || {},
      hero: prev.hero || null,
      credits: Array.isArray(prev.credits) ? prev.credits : [],
    };
  } catch {
    // start fresh
  }
}

// One-time recovery: credits written to CREDITS.md by older script versions
// (without manifest credits) are re-parsed so those files are not re-fetched.
if (manifest.credits.length === 0 && existsSync(CREDITS_PATH)) {
  try {
    const md = readFileSync(CREDITS_PATH, 'utf8');
    let currentLicense = '';
    for (const line of md.split('\n')) {
      const sec = line.match(/^## Licencia: (.+?) \(\d+ imágenes?\)/);
      if (sec) {
        currentLicense = sec[1];
        continue;
      }
      const row = line.match(/^\| (\S+\.(?:jpe?g|png)) \| (.*?) \| (.*?) \| \[fuente\]\((.*?)\) \|$/);
      if (row && currentLicense) {
        manifest.credits.push({
          file: row[1],
          title: row[2],
          author: row[3],
          license: currentLicense,
          page: row[4],
        });
      }
    }
    if (manifest.credits.length > 0) {
      console.log(`Recovered ${manifest.credits.length} credits from existing CREDITS.md`);
    }
  } catch {
    // ignore
  }
}

const creditedFiles = new Set(manifest.credits.map((c) => c.file));

function saveManifest() {
  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

async function searchCommons(term) {
  const url =
    `${API}?action=query&generator=search&gsrsearch=${encodeURIComponent(term + ' filetype:bitmap')}` +
    `&gsrnamespace=6&gsrlimit=14&prop=imageinfo&iiprop=url|extmetadata|size|mime` +
    `&iiurlwidth=1100&format=json`;

  const backoffs = [2000, 4000, 8000, 16000, 30000];
  let lastError = null;
  for (let attempt = 0; attempt <= backoffs.length; attempt++) {
    try {
      const resp = await fetch(url, { headers: { 'User-Agent': UA } });
      if (resp.status === 429 || resp.status === 503 || resp.status === 403) {
        lastError = `HTTP ${resp.status}`;
      } else if (!resp.ok) {
        throw new Error(`API ${resp.status}`);
      } else {
        const json = await resp.json();
        if (json?.error) {
          lastError = json.error.code || 'api-error';
        } else {
          const pages = json?.query?.pages ? Object.values(json.query.pages) : [];
          pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
          return { pages, hardError: false };
        }
      }
    } catch (err) {
      lastError = err.message;
    }
    if (attempt < backoffs.length) {
      console.warn(`    … busy (${lastError}), retrying in ${backoffs[attempt] / 1000}s`);
      await sleep(backoffs[attempt]);
    }
  }
  return { pages: [], hardError: true, error: lastError };
}

// Curated mode: fetch one exact Commons file by title (used for prod-29).
async function fetchOneByTitle(title) {
  const url =
    `${API}?action=query&titles=${encodeURIComponent(title)}` +
    `&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1100&format=json`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      const pages = json?.query?.pages ? Object.values(json.query.pages) : [];
      const p = pages[0];
      const ii = p?.imageinfo?.[0];
      if (!p || !ii) return null;
      if (!['image/jpeg', 'image/png'].includes(ii.mime)) return null;
      if ((ii.width || 0) < 700 || (ii.height || 0) < 500) return null;
      if (usedTitles.has(p.title)) return null;
      return { page: p, ii };
    } catch (err) {
      console.warn(`  ! title fetch failed (${title}): ${err.message} — retry ${attempt + 1}/3`);
      if (attempt < 2) await sleep(3000 * (attempt + 1));
    }
  }
  return null;
}

function pickCandidates(pages, count) {
  const out = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    if (!['image/jpeg', 'image/png'].includes(ii.mime)) continue;
    if (BAD_TITLE.test(p.title || '')) continue;
    if (usedTitles.has(p.title)) continue;
    const w = ii.width || 0;
    const h = ii.height || 0;
    if (w < 700 || h < 500) continue;
    const ratio = w / h;
    if (ratio < 0.65 || ratio > 2.6) continue; // skip ultra-tall/ultra-wide
    out.push({ page: p, ii });
    if (out.length >= count) break;
  }
  return out;
}

async function downloadOne(candidate, outDir, baseName) {
  const { page, ii } = candidate;
  const src = ii.thumburl || ii.url;
  const ext = (src.split('?')[0].match(/\.(jpe?g|png|webp)$/i)?.[1] || 'jpg').toLowerCase();
  const fileName = `${baseName}.${ext === 'jpeg' ? 'jpg' : ext}`;
  const resp = await fetch(src, { headers: { 'User-Agent': UA } });
  if (!resp.ok) throw new Error(`Download ${resp.status} ${src}`);
  const buf = Buffer.from(await resp.arrayBuffer());
  if (buf.length < 20_000) throw new Error(`File too small (${buf.length}b) ${src}`);
  writeFileSync(path.join(outDir, fileName), buf);
  usedTitles.add(page.title);

  const meta = ii.extmetadata || {};
  const stripHtml = (s) => (s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  const credit = {
    file: fileName,
    page: ii.descriptionurl || '',
    title: (page.title || '').replace(/^File:/, ''),
    author: stripHtml(meta.Artist?.value) || 'see source page',
    license: stripHtml(meta.LicenseShortName?.value) || 'see source page',
  };
  // Replace any stale credit for the same file name, then append.
  manifest.credits = manifest.credits.filter((c) => c.file !== fileName).concat(credit);
  creditedFiles.add(fileName);
  return fileName;
}

function removeEntryFiles(files, dir) {
  for (const f of files || []) {
    try {
      if (existsSync(path.join(dir, f))) unlinkSync(path.join(dir, f));
    } catch {
      // ignore
    }
    manifest.credits = manifest.credits.filter((c) => c.file !== f);
    creditedFiles.delete(f);
  }
}

async function fetchSet(entry, outDir, kind) {
  const wanted = kind === 'hero' ? 1 : WANT;
  const prev =
    kind === 'products' ? manifest.products[entry.id]
    : kind === 'categories' ? manifest.categories[entry.id]
    : manifest.hero ? [manifest.hero] : null;

  const complete =
    prev &&
    prev.length >= wanted &&
    prev.every((f) => existsSync(path.join(outDir, f))) &&
    prev.every((f) => creditedFiles.has(f));
  if (complete) {
    console.log(`  = ${entry.id}: already downloaded & credited (${prev.join(', ')})`);
    return prev;
  }
  if (prev) removeEntryFiles(prev, outDir); // partial or uncredited → refresh

  const files = [];

  // Curated exact titles first (when defined), then term search as fallback.
  if (Array.isArray(entry.titles) && entry.titles.length) {
    for (const t of entry.titles) {
      if (files.length >= wanted) break;
      const cand = await fetchOneByTitle(t);
      if (!cand) {
        console.warn(`  ! curated title not usable: ${t}`);
        continue;
      }
      try {
        files.push(await downloadOne(cand, outDir, `${entry.id}-${files.length + 1}`));
      } catch (err) {
        console.warn(`  ! curated download failed for ${t}: ${err.message}`);
      }
    }
  }

  // Accumulate across search terms until `wanted` files are collected
  // (some terms yield a single usable candidate).
  for (const term of entry.terms) {
    if (files.length >= wanted) break;
    const { pages, hardError, error } = await searchCommons(term);
    if (hardError) {
      console.warn(`  ! search failed for "${term}": ${error}`);
      continue;
    }
    const candidates = pickCandidates(pages, wanted - files.length);
    if (candidates.length === 0) {
      console.warn(`  ! no suitable candidates for "${term}" (${entry.id}) — next term`);
      continue;
    }
    for (let i = 0; i < candidates.length; i++) {
      if (files.length >= wanted) break;
      try {
        const file = await downloadOne(candidates[i], outDir, `${entry.id}-${files.length + 1}`);
        files.push(file);
      } catch (err) {
        console.warn(`  ! download failed for ${candidates[i].page.title}: ${err.message}`);
      }
    }
    await sleep(600);
  }
  if (files.length === 0) {
    console.error(`  ✗ FAILED to get images for ${entry.id}`);
    return null;
  }
  if (files.length < wanted) {
    console.warn(`  ! ${entry.id}: only ${files.length}/${wanted} images found`);
  }
  if (kind === 'products') manifest.products[entry.id] = files;
  else if (kind === 'categories') manifest.categories[entry.id] = files;
  else manifest.hero = files[0];
  saveManifest();
  console.log(`  ✓ ${entry.id}: ${files.join(', ')}`);
  return files;
}

function writeCreditsFile() {
  const byLicense = new Map();
  for (const c of manifest.credits) {
    const key = c.license || 'unknown';
    if (!byLicense.has(key)) byLicense.set(key, []);
    byLicense.get(key).push(c);
  }
  let md = `# Créditos fotográficos — CASAVERA\n\nTodas las fotografías de producto son imágenes **reales** tomadas de\nWikimedia Commons (no generadas por IA). Se listan abajo con su autoría y\nlicencia, conforme a los requisitos de cada licencia.\n\n`;
  md += `Total: ${manifest.credits.length} imágenes con licencia registrada.\n\n`;
  for (const [license, items] of byLicense) {
    md += `## Licencia: ${license} (${items.length} imágenes)\n\n`;
    md += `| Archivo | Obra | Autor | Fuente |\n|---|---|---|---|\n`;
    for (const it of items) {
      md += `| ${it.file} | ${it.title} | ${it.author} | [fuente](${it.page}) |\n`;
    }
    md += `\n`;
  }
  writeFileSync(CREDITS_PATH, md);
}

async function main() {
  mkdirSync(OUT_PRODUCTS, { recursive: true });
  mkdirSync(OUT_CATEGORIES, { recursive: true });

  console.log('Downloading real product photos from Wikimedia Commons (resumable, credit-aware)…');

  for (const p of PRODUCTS) {
    await fetchSet(p, OUT_PRODUCTS, 'products');
    await sleep(CALL_DELAY_MS);
  }
  for (const c of CATEGORIES) {
    await fetchSet(c, OUT_CATEGORIES, 'categories');
    await sleep(CALL_DELAY_MS);
  }
  await fetchSet(HERO, path.join(ROOT, 'src', 'assets', 'images'), 'hero');

  saveManifest();
  writeCreditsFile();

  const failed = [
    ...PRODUCTS.filter((p) => (manifest.products[p.id]?.length || 0) < WANT),
    ...CATEGORIES.filter((c) => (manifest.categories[c.id]?.length || 0) < 1),
  ].map((e) => e.id);
  console.log('\nDone. manifest: scripts/image-manifest.json — credits: CREDITS.md');
  if (failed.length) console.log(`FAILED/INCOMPLETE ids: ${failed.join(', ')}`);
  else console.log('All products, categories and hero have images.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
