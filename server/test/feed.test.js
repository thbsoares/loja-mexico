import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFeed, FEED_META } from '../src/feed.js';
import { PRODUCTS } from '../src/catalog.js';

test('feed Merchant Center: 12 itens completos', () => {
  const xml = buildFeed('https://casasuave.com.mx');
  assert.match(xml, /<rss version="2\.0" xmlns:g="http:\/\/base\.google\.com\/ns\/1\.0">/);
  const items = xml.match(/<item>/g) || [];
  assert.equal(items.length, 12);
  assert.equal(Object.keys(PRODUCTS).length, 12);
  for (const [slug, p] of Object.entries(PRODUCTS)) {
    assert.ok(xml.includes(`<g:id>${slug}</g:id>`), slug);
    assert.ok(xml.includes(`<g:link>https://casasuave.com.mx/#/p/${slug}</g:link>`), slug);
    assert.ok(xml.includes(`<g:price>${p.packs[0].price.toFixed(2)} MXN</g:price>`), slug);
    assert.ok(FEED_META[slug]?.gallery?.length >= 1, `galeria ${slug}`);
    assert.ok(FEED_META[slug]?.brand, `brand ${slug}`);
  }
  assert.equal((xml.match(/<g:availability>in_stock<\/g:availability>/g) || []).length, 12);
  assert.equal((xml.match(/<g:condition>new<\/g:condition>/g) || []).length, 12);
  assert.equal((xml.match(/<g:country>MX<\/g:country>/g) || []).length, 12);
  assert.ok(xml.includes('<g:identifier_exists>no</g:identifier_exists>')); // Dreamlab sem mpn/gtin
  assert.ok(!xml.includes('undefined'));
});
