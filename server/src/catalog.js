// Catálogo do SERVIDOR — fonte da verdade dos preços (MXN, provisórios).
// O cliente manda só ids/pack/qty; o total é recalculado aqui.
// Espelha public/index.html: ao mudar preço, mude nos dois lugares.
// Regra Thiago (2026-12-30): só produto ORIGINAL, o mais popular/vendido
// no México, foto e info do fabricante. Nada genérico/paralelo.
export const SHIPPING_MXN = 0; // envío gratis provisório
// Decisão do dono (2026-12-30): SPEI -10% sobre subtotal; OXXO preço de lista.
export const SPEI_DISCOUNT_RATE = 0.10;

export const PRODUCTS = {
  // Cocina
  'oster-air-fryer': { name: 'Oster Freidora de Aire Digital DiamondForce 7.5L', packs: [
    { label: '1 Oster DiamondForce 7.5L', price: 1399 } ] },
  'ninja-bl610': { name: 'Ninja Professional BL610 2.1L', packs: [
    { label: '1 Ninja Professional BL610', price: 1399 } ] },
  'tfal-ingenio-12': { name: 'T-fal Ingenio Preference 12 piezas', packs: [
    { label: '1 set T-fal Ingenio Preference 12 pzas', price: 4999 } ] },
  'hamilton-beach-40715': { name: 'Hamilton Beach Espresso 40715 15 bar', packs: [
    { label: '1 Hamilton Beach Espresso 40715', price: 1199 } ] },
  // Limpieza (Xiaomi originais, últimos lançamentos oficiais MX mi.com/mx;
  // preço = oficial por enquanto, final depende do fornecedor)
  'xiaomi-h50': { name: 'Xiaomi Robot Vacuum H50', packs: [
    { label: '1 Xiaomi Robot Vacuum H50', price: 6999 } ] },
  'xiaomi-h50-pro': { name: 'Xiaomi Robot Vacuum H50 Pro', packs: [
    { label: '1 Xiaomi Robot Vacuum H50 Pro', price: 8999 } ] },
  'eureka-blaze': { name: 'Eureka Blaze NES210 aspiradora stick 3 en 1', packs: [
    { label: '1 Eureka Blaze NES210', price: 899 } ] },
  // Confort
  'dreamlab-neck': { name: 'Dreamlab Neck+ almohada cervical memory foam con gel', packs: [
    { label: '1 Dreamlab Neck+ Estándar', price: 499 },
    { label: '2 Dreamlab Neck+ Estándar', price: 799 } ] },
  'nekteck-lms801': { name: 'Nekteck masajeador shiatsu cuello y espalda con calor LMS-801', packs: [
    { label: '1 Nekteck LMS-801 con calor', price: 799 } ] },
  'drscholls-plantillas': { name: "Dr. Scholl's plantillas Energizing Comfort Massaging Gel", packs: [
    { label: "1 par Dr. Scholl's Energizing Comfort", price: 199 },
    { label: "2 pares Dr. Scholl's Energizing Comfort", price: 349 } ] },
  'dreo-nomad-one': { name: 'Dreo Nomad One ventilador de torre 92 cm', packs: [
    { label: '1 Dreo Nomad One DR-HTF007', price: 1299 } ] },
  'bestway-tritech-queen': { name: 'Bestway Tritech colchón inflable queen 51 cm', packs: [
    { label: '1 Bestway Tritech Queen 51 cm', price: 1099 } ] },
};

export const BUMPS = {
  'nekteck-bump': { title: 'Nekteck shiatsu con calor LMS-801', price: 699 },
  'dreamlab-bump': { title: 'Dreamlab Neck+ almohada cervical', price: 449 },
  'plantillas-extra': { title: "Par extra Dr. Scholl's Energizing Comfort", price: 149 },
  'kit-accesorios': { title: 'Kit de accesorios + molde de silicona', price: 249 },
  'kit-reposicion': { title: 'Kit de reposición: filtros y cepillos', price: 349 },
  'vaso-extra': { title: 'Vaso individual extra con tapa', price: 299 },
  'garantia-extendida': { title: 'Garantía extendida de 12 meses', price: 149 },
};

function bad(msg) { return Object.assign(new Error(msg), { status: 400 }); }

/** Recalcula o pedido a partir de ids. Nunca usa total/preço do cliente. */
export function calcularPedido({ items, bumps, method }) {
  if (!Array.isArray(items) || items.length === 0) throw bad('items é obrigatório');
  if (items.length > 20) throw bad('items demais');
  const lines = items.map((it) => {
    const p = PRODUCTS[it?.id];
    if (!p) throw bad(`produto desconhecido: ${it?.id}`);
    const packIdx = Number(it.pack ?? 0);
    const pack = p.packs[packIdx];
    if (!pack) throw bad(`pack inválido para ${it.id}`);
    const qty = Number(it.qty ?? 1);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw bad(`qty inválida para ${it.id}`);
    return { id: it.id, name: p.name, pack: packIdx, label: pack.label,
             variant: typeof it.variant === 'string' ? it.variant.slice(0, 60) : null,
             qty, unitPrice: pack.price, lineTotal: pack.price * qty };
  });
  const bumpIds = Array.isArray(bumps) ? [...new Set(bumps)] : [];
  if (bumpIds.length > 2) throw bad('máximo 2 order bumps');
  const bumpLines = bumpIds.map((id) => {
    const b = BUMPS[id];
    if (!b) throw bad(`bump desconhecido: ${id}`);
    return { id, title: b.title, price: b.price };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
                 + bumpLines.reduce((s, b) => s + b.price, 0);
  const shipping = SHIPPING_MXN;
  const metodo = String(method || '').toUpperCase();
  const round2 = (n) => Math.round(n * 100) / 100;
  const discount = metodo === 'SPEI' ? round2(subtotal * SPEI_DISCOUNT_RATE) : 0;
  const total = round2(subtotal - discount + shipping);
  return { lines, bumpLines, subtotal, discount,
           discountRate: discount ? SPEI_DISCOUNT_RATE : 0,
           method: metodo || null, shipping, total, currency: 'MXN' };
}
