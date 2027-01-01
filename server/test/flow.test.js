import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularPedido } from '../src/catalog.js';
import { configDesdeEnv } from '../src/server.js';

test('total recalculado no servidor (pack 2 almohada + bump)', () => {
  const c = calcularPedido({ items: [{ id: 'dreamlab-neck', pack: 1, qty: 1 }], bumps: ['nekteck-bump'], total: 1 });
  assert.equal(c.total, 849 + 699);
});
test('produto/bump desconhecido e >2 bumps rejeitados', () => {
  assert.throws(() => calcularPedido({ items: [{ id: 'x' }] }));
  assert.throws(() => calcularPedido({ items: [{ id: 'drscholls-plantillas' }], bumps: ['a', 'b', 'c'] }));
});
test('sandbox é o padrão; produção exige chaves e URL pública', () => {
  assert.equal(configDesdeEnv({}).xpagMode, 'sandbox');
  assert.throws(() => configDesdeEnv({ XPAG_MODE: 'production' }), /XPAG_CLIENT_ID/);
});
test('SPEI -10% sobre subtotal; OXXO preço de lista', () => {
  const spei = calcularPedido({ items: [{ id: 'oster-air-fryer', pack: 0, qty: 1 }], method: 'SPEI' });
  assert.equal(spei.subtotal, 1799);
  assert.equal(spei.discount, 179.9);
  assert.equal(spei.total, 1619.1);
  const oxxo = calcularPedido({ items: [{ id: 'oster-air-fryer', pack: 0, qty: 1 }], method: 'OXXO' });
  assert.equal(oxxo.discount, 0);
  assert.equal(oxxo.total, 1799);
  const comBump = calcularPedido({ items: [{ id: 'dreamlab-neck', pack: 1 }], bumps: ['nekteck-bump'], method: 'spei' });
  assert.equal(comBump.subtotal, 1548);
  assert.equal(comBump.discount, 154.8);
  assert.equal(comBump.total, 1393.2);
});
