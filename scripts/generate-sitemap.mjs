/**
 * CASAVERA Sitemap Generator
 * Generates sitemap.xml for SEO
 * Run with: node scripts/generate-sitemap.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://casavera.es';
const OUTPUT_PATH = path.join(__dirname, '../public/sitemap.xml');

// Static pages
const staticPages = [
  { url: '/', changefreq: 'daily', priority: 1.0 },
  { url: '/catalogo', changefreq: 'daily', priority: 0.9 },
  { url: '/ofertas', changefreq: 'weekly', priority: 0.8 },
  { url: '/contacto', changefreq: 'monthly', priority: 0.6 },
  { url: '/seguimiento', changefreq: 'monthly', priority: 0.5 },
  { url: '/aviso-legal', changefreq: 'yearly', priority: 0.3 },
  { url: '/privacidad', changefreq: 'yearly', priority: 0.3 },
  { url: '/cookies', changefreq: 'yearly', priority: 0.3 },
  { url: '/condiciones', changefreq: 'yearly', priority: 0.3 },
  { url: '/devoluciones', changefreq: 'yearly', priority: 0.4 },
  { url: '/garantias', changefreq: 'yearly', priority: 0.4 },
  { url: '/envios', changefreq: 'yearly', priority: 0.4 },
];

// Product data (simplified - in production, fetch from Supabase or catalog)
const products = [
  // These would be dynamically fetched in a real scenario
  // For now, we'll generate URLs based on known product IDs
];

function generateSitemap() {
  const today = new Date().toISOString().split('T')[0];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ';
  xml += 'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';

  // Static pages
  for (const page of staticPages) {
    xml += '  <url>\n';
    xml += `    <loc>${BASE_URL}${page.url}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
    xml += `    <priority>${page.priority}</priority>\n`;
    xml += '  </url>\n';
  }

  // Category pages (from known categories)
  const categories = [
    'cocina',
    'limpieza',
    'climatizacion',
    'cuidado-personal',
    'almacenamiento',
    'otros-hogar',
  ];

  for (const cat of categories) {
    xml += '  <url>\n';
    xml += `    <loc>${BASE_URL}/categoria/${cat}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += '    <changefreq>weekly</changefreq>\n';
    xml += '    <priority>0.7</priority>\n';
    xml += '  </url>\n';
  }

  // Product pages (32 products based on catalog)
  for (let i = 1; i <= 32; i++) {
    const id = i.toString().padStart(2, '0');
    xml += '  <url>\n';
    xml += `    <loc>${BASE_URL}/producto/prod-${id}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += '    <changefreq>weekly</changefreq>\n';
    xml += '    <priority>0.8</priority>\n';
    xml += '  </url>\n';
  }

  xml += '</urlset>\n';

  fs.writeFileSync(OUTPUT_PATH, xml);
  console.log(`Sitemap generated at ${OUTPUT_PATH}`);
  console.log(`Total URLs: ${staticPages.length + categories.length + 32}`);
}

generateSitemap();