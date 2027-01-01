import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAppPath, parseAppRoute } from './routing.ts';

function parsePath(path: string) {
  const url = new URL(path, 'https://casavera.test');
  return parseAppRoute(url.pathname, url.search);
}

test('builds and parses public page URLs', () => {
  const pages = [
    ['home', '/', { view: 'home' }],
    ['catalog', '/catalogo', { view: 'catalog', categoryId: 'all', searchQuery: '' }],
    ['offers', '/ofertas', { view: 'offers' }],
    ['checkout', '/pago', { view: 'checkout' }],
    ['contact', '/contacto', { view: 'contact' }],
    ['about', '/sobre-nosotros', { view: 'about' }],
    ['auth', '/login', { view: 'auth' }],
    ['account', '/cuenta', { view: 'account' }],
    ['admin', '/admin', { view: 'admin' }],
  ] as const;

  for (const [view, path, expected] of pages) {
    assert.equal(buildAppPath(view), path);
    assert.deepEqual(parsePath(path), expected);
  }
});

test('preserves product, catalog filters, tracking code, and legal page in URLs', () => {
  assert.deepEqual(parsePath(buildAppPath('product', { productId: 'prod 42' })), {
    view: 'product',
    productId: 'prod 42',
  });
  assert.deepEqual(
    parsePath(buildAppPath('catalog', { categoryId: 'gaming', searchQuery: 'PS5 slim' })),
    { view: 'catalog', categoryId: 'gaming', searchQuery: 'PS5 slim' }
  );
  assert.deepEqual(
    parsePath(buildAppPath('tracking', { trackingCode: 'CV-2027-1234' })),
    { view: 'tracking', trackingCode: 'CV-2027-1234' }
  );
  assert.deepEqual(parsePath('/legal/cookies'), { view: 'legal', legalPage: 'cookies' });
});

test('routes unknown paths and invalid legal pages to not found', () => {
  assert.deepEqual(parseAppRoute('/unexpected/page'), { view: 'not-found' });
  assert.deepEqual(parseAppRoute('/legal/not-a-page'), { view: 'not-found' });
});
