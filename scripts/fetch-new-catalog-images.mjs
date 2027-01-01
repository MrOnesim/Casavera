import { mkdirSync, existsSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'images', 'products');
const CREDITS = path.join(ROOT, 'CREDITS.md');
const API = 'https://commons.wikimedia.org/w/api.php';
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
    action: 'query',
    generator: 'search',
    gsrsearch: term,
    gsrnamespace: '6',
    gsrlimit: '12',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '1200',
    format: 'json',
  });
  const response = await fetch(`${API}?${params}`, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Commons HTTP ${response.status}`);
  const data = await response.json();
  return Object.values(data.query?.pages || {})
    .map((page) => ({
      title: page.title,
      url: page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url,
      ext: page.imageinfo?.[0]?.extmetadata || {},
    }))
    .filter((item) => item.url && /\.(?:jpg|jpeg|png|webp)$/i.test(item.url))
    .filter((item) => !/(logo|icon|diagram|box art|poster|scan|cover)/i.test(item.title));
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
      creditLines.push(`prod-${id}-${index}.webp | ${results[index - 1].title} | Wikimedia Commons`);
    }

    if (wanted < 3) {
      console.warn(`Only ${wanted} images found for ${term}`);
    }
  } catch (error) {
    console.warn(`Skipped ${term}: ${error.message}`);
  }
  await sleep(1000);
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
