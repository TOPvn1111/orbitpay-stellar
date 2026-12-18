import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMemo, validateInvoice, paymentUri, matchPayment } from './invoice.js';
const recipient = 'G' + 'A'.repeat(55);
test('memo fits Stellar text memo limit', () => assert.ok(makeMemo('Design', '25', recipient).length <= 28));
test('validates invoice', () => {
  assert.equal(validateInvoice({ title: 'Design', amount: '25.5', recipient }), '');
  assert.match(validateInvoice({ title: '', amount: '25', recipient }), /Title/);
  assert.match(validateInvoice({ title: 'x', amount: '1.12345678', recipient }), /7 decimal/);
});
test('builds SEP-7 payment URI', () => assert.match(paymentUri({ title: 'Design', amount: '25', recipient, memo: 'ORB-12345678' }), /^web\+stellar:pay\?/));
test('matches only exact memo payment', () => {
  const inv = { amount: '25', recipient, memo: 'ORB-12345678' };
  assert.equal(matchPayment(inv, [{ to: recipient, asset_type: 'native', amount: '25.0000000', memo: 'ORB-12345678' }]).amount, '25.0000000');
  assert.equal(matchPayment(inv, [{ to: recipient, asset_type: 'native', amount: '25', memo: 'wrong' }]), null);
});
