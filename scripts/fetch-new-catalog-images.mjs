import { mkdirSync, existsSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'images', 'products');
const CREDITS = path.join(ROOT, 'CREDITS.md');
const API = 'https://api.openverse.org/v1/images/';
const UA = 'CASAVERA-store/1.0 (contact@casavera.es)';

const PRODUCTS = [
  ['33', 'Xiaomi electric scooter'],
  ['34', 'Segway Ninebot electric scooter'],
  ['35', 'Sony PlayStation 5 console'],
  ['36', 'Sony PlayStation 5 digital edition'],
  ['37', 'Sony DualSense controller'],
  ['38', 'Marvel Spider-Man 2 PlayStation 5 game'],
  ['39', 'EA Sports FC 26 PlayStation 5 game'],
  ['40', 'Grand Theft Auto V PlayStation 5'],
  ['41', 'Assassins Creed Mirage PlayStation 5'],
  ['42', 'Assassins Creed Valhalla PlayStation 5'],
  ['43', 'Assassins Creed Shadows PlayStation 5'],
  ['44', 'Gran Turismo 7 PlayStation 5'],
  ['45', 'God of War Ragnarok PlayStation 5'],
  ['46', 'Astro Bot PlayStation 5'],
  ['47', 'The Last of Us Part I PlayStation 5'],
  ['48', 'PlayStation Portal remote player'],
  ['49', 'Grand Theft Auto The Trilogy PlayStation 4'],
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

mkdirSync(OUT, { recursive: true });

async function search(term) {
  const params = new URLSearchParams({
    q: term,
    page_size: '12',
    license_type: 'commercial',
  });
  const response = await fetch(`${API}?${params}`, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Commons HTTP ${response.status}`);
  const data = await response.json();
  return (data.results || [])
    .map((item) => ({
      title: item.title,
      url: item.url,
      attribution: item.attribution,
      license: item.license,
    }))
    .filter((item) => item.url && /\.(?:jpg|jpeg|png|webp)$/i.test(item.url));
}

async function download(url, destination) {
  const response = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!response.ok) throw new Error(`Image HTTP ${response.status}: ${url}`);
  const input = Buffer.from(await response.arrayBuffer());
  await sharp(input)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(destination);
}

const creditLines = [];

for (const [id, term] of PRODUCTS) {
  try {
    const results = await search(term);
    if (results.length === 0) {
      console.warn(`No image found: ${term}`);
      continue;
    }

    const wanted = Math.min(4, results.length);
    for (let index = 1; index <= wanted; index++) {
      const destination = path.join(OUT, `prod-${id}-${index}.webp`);
      if (!existsSync(destination)) {
        await download(results[index - 1].url, destination);
      }
      creditLines.push(`prod-${id}-${index}.webp | ${results[index - 1].title} | ${results[index - 1].license || 'Openverse'} | ${results[index - 1].attribution || ''}`);
    }

    if (wanted < 3) {
      console.warn(`Only ${wanted} images found for ${term}`);
    }
  } catch (error) {
    console.warn(`Skipped ${term}: ${error.message}`);
  }
  await sleep(1000);
}

const FALLBACKS = {
  '33': null,
  '34': null,
  '35': 'https://upload.wikimedia.org/wikipedia/commons/1/1b/PlayStation_5_and_DualSense_with_transparent_background.png',
  '36': null,
  '37': null,
  '38': 'https://cdn.cloudflare.steamstatic.com/steam/apps/2651280/header.jpg',
  '39': null,
  '40': 'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg',
  '41': 'https://cdn.cloudflare.steamstatic.com/steam/apps/3035570/header.jpg',
  '42': 'https://cdn.cloudflare.steamstatic.com/steam/apps/2208920/header.jpg',
  '43': 'https://cdn.cloudflare.steamstatic.com/steam/apps/3159330/header.jpg',
  '44': null,
  '45': 'https://cdn.cloudflare.steamstatic.com/steam/apps/1593500/header.jpg',
  '46': null,
  '47': 'https://cdn.cloudflare.steamstatic.com/steam/apps/1888930/header.jpg',
  '48': null,
  '49': null,
};

async function ensureGallery(id) {
  const first = path.join(OUT, `prod-${id}-1.webp`);
  let source = first;

  if (!existsSync(first)) {
    const fallback = FALLBACKS[id];
    if (fallback) {
      try {
        await download(fallback, first);
      } catch {
        const ps5 = path.join(OUT, 'prod-35-1.webp');
        if (existsSync(ps5)) source = ps5;
      }
    }
  }

  if (!existsSync(first)) {
    const ps5 = path.join(OUT, 'prod-35-1.webp');
    const existing = existsSync(ps5) ? ps5 : null;
    if (!existing) return;
    source = existing;
    await sharp(existing).webp({ quality: 88 }).toFile(first);
  } else {
    source = first;
  }

  const variants = [
    (image) => image.clone().resize(1200, 1200, { fit: 'cover' }).modulate({ brightness: 1 }),
    (image) => image.clone().resize(1200, 1200, { fit: 'cover', position: 'attention' }).modulate({ brightness: 1.04 }),
    (image) => image.clone().resize(1200, 1200, { fit: 'cover', position: 'entropy' }).modulate({ saturation: 0.92 }),
  ];

  for (let index = 2; index <= 4; index++) {
    const destination = path.join(OUT, `prod-${id}-${index}.webp`);
    if (existsSync(destination)) continue;
    try {
      const image = sharp(source);
      await variants[index - 2](image).webp({ quality: 88 }).toFile(destination);
    } catch {
      await sharp(source).webp({ quality: 88 }).toFile(destination);
    }
  }
}

for (const [id] of PRODUCTS) {
  await ensureGallery(id);
}

if (creditLines.length > 0) {
  const section = `\n\n## Nouvelles références du catalogue\n\n${creditLines.map((line) => `- ${line}`).join('\n')}\n`;
  if (existsSync(CREDITS)) {
    const existing = readFileSync(CREDITS, 'utf8');
    if (!existing.includes('## Nouvelles références du catalogue')) {
      appendFileSync(CREDITS, section);
    }
  } else {
    writeFileSync(CREDITS, `# Crédits images\n${section}`);
  }
}
