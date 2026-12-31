/**
 * Vite Plugin: Sitemap & Robots.txt Generator
 * Generates sitemap.xml and robots.txt during build
 * Uses catalog data for dynamic product/category routes
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://casavera.es';

// Load catalog data for dynamic routes
function loadCatalogData() {
  const catalogPath = path.join(__dirname, 'src/data/catalog.ts');
  const catalogContent = fs.readFileSync(catalogPath, 'utf-8');

  // Extract categories and products from the catalog file
  // We'll use a simple regex approach to get the data we need
  const categorySlugs = [];
  const productIds = [];

  // Match category slugs (e.g., "slug": "cocina")
  const slugMatches = catalogContent.match(/"slug"\s*:\s*"([^"]+)"/g);
  if (slugMatches) {
    for (const match of slugMatches) {
      const slug = match.match(/"slug"\s*:\s*"([^"]+)"/)[1];
      if (slug && !categorySlugs.includes(slug)) {
        categorySlugs.push(slug);
      }
    }
  }

  // Match product IDs (e.g., "id": "prod-01")
  const productMatches = catalogContent.match(/"id"\s*:\s*"(prod-\d+)"/g);
  if (productMatches) {
    for (const match of productMatches) {
      const id = match.match(/"id"\s*:\s*"(prod-\d+)"/)[1];
      if (id && !productIds.includes(id)) {
        productIds.push(id);
      }
    }
  }

  return { categorySlugs, productIds };
}

// Legal page slugs (from LegalContactView.tsx)
const legalPageSlugs = {
  'aviso-legal': 'aviso-legal',
  'privacidad': 'politica-privacidad',
  'cookies': 'politica-cookies',
  'condiciones': 'condiciones-generales',
  'devoluciones': 'politica-devoluciones',
  'garantias': 'garantias',
  'envios': 'informacion-envios',
};

// Static pages with their SEO properties
const staticPages = [
  { url: '/', changefreq: 'daily', priority: 1.0 },
  { url: '/catalogo', changefreq: 'daily', priority: 0.9 },
  { url: '/ofertas', changefreq: 'weekly', priority: 0.8 },
  { url: '/contacto', changefreq: 'monthly', priority: 0.6 },
  { url: '/seguimiento', changefreq: 'monthly', priority: 0.5 },
  { url: '/about', changefreq: 'monthly', priority: 0.5 },
  { url: '/legal/aviso-legal', changefreq: 'yearly', priority: 0.3 },
  { url: '/legal/politica-privacidad', changefreq: 'yearly', priority: 0.3 },
  { url: '/legal/politica-cookies', changefreq: 'yearly', priority: 0.3 },
  { url: '/legal/condiciones-generales', changefreq: 'yearly', priority: 0.3 },
  { url: '/legal/politica-devoluciones', changefreq: 'yearly', priority: 0.4 },
  { url: '/legal/garantias', changefreq: 'yearly', priority: 0.4 },
  { url: '/legal/informacion-envios', changefreq: 'yearly', priority: 0.4 },
];

// Pages to exclude from sitemap (auth, checkout, admin, etc.)
const excludedPaths = ['/auth', '/checkout', '/admin', '/account', '/tracking'];

function generateSitemap({ categorySlugs, productIds }) {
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

  // Category pages
  for (const slug of categorySlugs) {
    xml += '  <url>\n';
    xml += `    <loc>${BASE_URL}/categoria/${slug}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += '    <changefreq>weekly</changefreq>\n';
    xml += '    <priority>0.7</priority>\n';
    xml += '  </url>\n';
  }

  // Product pages
  for (const id of productIds) {
    xml += '  <url>\n';
    xml += `    <loc>${BASE_URL}/producto/${id}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += '    <changefreq>weekly</changefreq>\n';
    xml += '    <priority>0.8</priority>\n';
    xml += '  </url>\n';
  }

  xml += '</urlset>\n';
  return xml;
}

function generateRobotsTxt() {
  let txt = '# Robots.txt for CASAVERA\n';
  txt += `# Generated on ${new Date().toISOString()}\n\n`;
  txt += `User-agent: *\n`;
  txt += `Allow: /\n\n`;
  txt += `# Disallow private/admin areas\n`;
  txt += `Disallow: /auth\n`;
  txt += `Disallow: /checkout\n`;
  txt += `Disallow: /admin\n`;
  txt += `Disallow: /account\n`;
  txt += `Disallow: /tracking\n\n`;
  txt += `# Sitemap\n`;
  txt += `Sitemap: ${BASE_URL}/sitemap.xml\n`;
  return txt;
}

export function sitemapPlugin() {
  return {
    name: 'vite-plugin-sitemap',
    apply: 'build',
    async closeBundle() {
      try {
        // Load catalog data
        const { categorySlugs, productIds } = loadCatalogData();

        // Generate sitemap.xml
        const sitemap = generateSitemap({ categorySlugs, productIds });
        const sitemapPath = path.join(__dirname, 'dist/sitemap.xml');
        fs.writeFileSync(sitemapPath, sitemap);
        console.log(`✅ Sitemap generated at ${sitemapPath}`);
        console.log(`   Static pages: ${staticPages.length}`);
        console.log(`   Categories: ${categorySlugs.length}`);
        console.log(`   Products: ${productIds.length}`);
        console.log(`   Total URLs: ${staticPages.length + categorySlugs.length + productIds.length}`);

        // Generate robots.txt
        const robots = generateRobotsTxt();
        const robotsPath = path.join(__dirname, 'dist/robots.txt');
        fs.writeFileSync(robotsPath, robots);
        console.log(`✅ Robots.txt generated at ${robotsPath}`);
      } catch (error) {
        console.error('❌ Error generating sitemap/robots.txt:', error);
      }
    },
  };
}

export default sitemapPlugin;