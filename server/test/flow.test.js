import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularPedido } from '../src/catalog.js';
import { configDesdeEnv } from '../src/server.js';

test('total recalculado no servidor (pack 2 almohada + bump)', () => {
  const c = calcularPedido({ items: [{ id: 'almohada-cervical', pack: 1, qty: 1 }], bumps: ['masajeador-bump'], total: 1 });
  assert.equal(c.total, 999 + 899);
});
test('produto/bump desconhecido e >2 bumps rejeitados', () => {
  assert.throws(() => calcularPedido({ items: [{ id: 'x' }] }));
  assert.throws(() => calcularPedido({ items: [{ id: 'plantillas-acolchonadas' }], bumps: ['a', 'b', 'c'] }));
});
test('sandbox é o padrão; produção exige chaves e URL pública', () => {
  assert.equal(configDesdeEnv({}).xpagMode, 'sandbox');
  assert.throws(() => configDesdeEnv({ XPAG_MODE: 'production' }), /XPAG_CLIENT_ID/);
});
