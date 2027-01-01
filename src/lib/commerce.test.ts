import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  canTransitionPaymentStatus,
  computeAvailability,
  countProductImages,
  productImageCountError,
  filterProducts,
  generateOrderCode,
  isValidIbanFormat,
  isPromotionExpired,
  isValidSpanishPostalCode,
  validateReceiptSubmission,
} from './commerce.ts';
import type { Promotion } from '../types';

test('calculateCartTotals applies shipping fee below threshold and free shipping above', () => {
  const settings = { shippingFee: 6.9, freeShippingThreshold: 120, vatRate: 21 };
  const low = calculateCartTotals([{ price: 45, quantity: 2 }], settings);
  assert.equal(low.subtotal, 90);
  assert.equal(low.shippingFee, 6.9);
  assert.equal(low.total, 96.9);

  const high = calculateCartTotals([{ price: 150, quantity: 1 }], settings);
  assert.equal(high.subtotal, 150);
  assert.equal(high.shippingFee, 0);
  assert.equal(high.total, 150);
});

test('calculateCartTotals applies percentage and fixed promotions accurately', () => {
  const settings = { shippingFee: 6.9, freeShippingThreshold: 120, vatRate: 21 };
  const percentPromo: Promotion = {
    id: 'p1',
    code: 'CASAVERA10',
    discountType: 'percent',
    discountValue: 10,
    minSubtotal: 50,
    active: true,
  };
  const result = calculateCartTotals([{ price: 100, quantity: 2 }], settings, percentPromo);
  assert.equal(result.subtotal, 200);
  assert.equal(result.discount, 20);
  assert.equal(result.shippingFee, 0);
  assert.equal(result.total, 180);
  assert.equal(result.vatIncluded, 31.24);
});

test('promotion expiry is inclusive through the selected expiry date', () => {
  const duringExpiryDay = Date.parse('2027-01-01T18:00:00.000Z');
  const afterExpiryDay = Date.parse('2027-01-02T00:00:00.000Z');
  assert.equal(isPromotionExpired('2027-01-01', duringExpiryDay), false);
  assert.equal(isPromotionExpired('2027-01-01', afterExpiryDay), true);
  assert.equal(isPromotionExpired(undefined, afterExpiryDay), false);
  assert.equal(isPromotionExpired('not-a-date', duringExpiryDay), true);

  const expiredTotals = calculateCartTotals(
    [{ price: 100, quantity: 1 }],
    { shippingFee: 0, freeShippingThreshold: 1000, vatRate: 21 },
    {
      id: 'expired',
      code: 'OLD10',
      discountType: 'percent',
      discountValue: 10,
      minSubtotal: 0,
      active: true,
      expiresAt: '2020-01-01',
    }
  );
  assert.equal(expiredTotals.discount, 0);
});

test('computeAvailability categorizes stock levels properly', () => {
  assert.equal(computeAvailability(0), 'agotado');
  assert.equal(computeAvailability(3), 'pocas_unidades');
  assert.equal(computeAvailability(12), 'en_stock');
});

test('validateReceiptSubmission blocks invalid mime types and oversized files', () => {
  const badMime = validateReceiptSubmission({
    mimeType: 'application/x-executable',
    fileSize: 1000,
    maxSizeMb: 5,
    transferDate: '2027-02-10',
    transferAmount: 199,
    transferReference: 'CV-2027-AB12',
  });
  assert.equal(badMime.valid, false);

  const tooBig = validateReceiptSubmission({
    mimeType: 'application/pdf',
    fileSize: 6 * 1024 * 1024,
    maxSizeMb: 5,
    transferDate: '2027-02-10',
    transferAmount: 199,
    transferReference: 'CV-2027-AB12',
  });
  assert.equal(tooBig.valid, false);

  const ok = validateReceiptSubmission({
    mimeType: 'image/png',
    fileSize: 512 * 1024,
    maxSizeMb: 5,
    transferDate: '2027-02-10',
    transferAmount: 199,
    transferReference: 'CV-2027-AB12',
  });
  assert.equal(ok.valid, true);
});

test('canTransitionPaymentStatus never allows non-admin auto-confirmation', () => {
  assert.equal(canTransitionPaymentStatus('pendiente_de_pago', 'pago_confirmado', false), false);
  assert.equal(canTransitionPaymentStatus('justificante_recibido', 'pago_confirmado', false), false);
  assert.equal(canTransitionPaymentStatus('pendiente_de_pago', 'justificante_recibido', false), true);
  assert.equal(canTransitionPaymentStatus('justificante_recibido', 'pago_confirmado', true), true);
});

test('Spanish postal code and IBAN validation work', () => {
  assert.equal(isValidSpanishPostalCode('28001'), true);
  assert.equal(isValidSpanishPostalCode('08015'), true);
  assert.equal(isValidSpanishPostalCode('99000'), false);
  assert.equal(isValidIbanFormat('ES91 2100 0418 4502 0005 1332'), true);
  assert.equal(isValidIbanFormat('12345'), false);
});

test('filterProducts filters by category, query, offers, and sorts correctly', () => {
  const sample = [
    { name: 'Cafetera espresso', sku: 'CV-COC-002', brand: 'Casavera', categoryId: 'cocina', price: 229, published: true, stock: 8, isOffer: true },
    { name: 'Robot aspirador', sku: 'CV-LIM-009', brand: 'Casavera', categoryId: 'limpieza', price: 349, published: true, stock: 4, isOffer: false },
    { name: 'Oculto', sku: 'CV-HID-999', brand: 'Casavera', categoryId: 'cocina', price: 10, published: false, stock: 5, isOffer: true },
  ];
  assert.equal(filterProducts(sample, {}).length, 2);
  assert.equal(filterProducts(sample, { query: 'espresso' }).length, 1);
  assert.equal(filterProducts(sample, { onlyOffers: true }).length, 1);
  assert.equal(filterProducts(sample, { categoryId: 'limpieza' })[0].sku, 'CV-LIM-009');
  assert.equal(filterProducts(sample, { sort: 'price_desc' })[0].price, 349);
});

test('generateOrderCode uses CV-YEAR-SUFFIX format', () => {
  const code = generateOrderCode(new Date('2027-02-15T10:00:00Z'), 'AB12CD');
  assert.equal(code, 'CV-2027-AB12CD');
});

test('product image count must be between 3 and 5', () => {
  assert.match(productImageCountError('/a.webp', ['/b.webp']) ?? '', /al menos 3/);
  assert.equal(productImageCountError('/a.webp', ['/b.webp', '/c.webp']), null);
  assert.match(productImageCountError('/a.webp', ['/b', '/c', '/d', '/e', '/f']) ?? '', /máximo 5/);
  assert.equal(countProductImages('/a.webp', ['/a.webp', '/b.webp']), 2);
});
