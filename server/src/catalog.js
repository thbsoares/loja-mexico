// Catálogo do SERVIDOR — fonte da verdade dos preços (MXN, provisórios).
// O cliente manda só ids/pack/qty; o total é recalculado aqui.
// Espelha public/index.html: ao mudar preço, mude nos dois lugares.
export const SHIPPING_MXN = 0; // envío gratis provisório

export const PRODUCTS = {
  'air-fryer-7l': { name: 'Freidora de aire 7L', packs: [
    { label: '1 freidora de aire 7L', price: 1399 },
    { label: '2 freidoras de aire 7L', price: 2599 } ] },
  'licuadora-pro': { name: 'Licuadora profesional 2.1L', packs: [
    { label: '1 licuadora profesional 2.1L', price: 1499 },
    { label: '2 licuadoras profesionales', price: 2799 } ] },
  // Xiaomi originais (últimos lançamentos oficiais no México, mi.com/mx
  // 2026-12-30). Preço = oficial Xiaomi México por enquanto; preço final
  // depende do fornecedor. Sem pack de 2 robots.
  'xiaomi-h50': { name: 'Xiaomi Robot Vacuum H50', packs: [
    { label: '1 Xiaomi Robot Vacuum H50', price: 6999 } ] },
  'xiaomi-h50-pro': { name: 'Xiaomi Robot Vacuum H50 Pro', packs: [
    { label: '1 Xiaomi Robot Vacuum H50 Pro', price: 8999 } ] },
  'almohada-cervical': { name: 'Almohada cervical ergonómica', packs: [
    { label: '1 almohada cervical', price: 699 },
    { label: '2 almohadas cervicales', price: 999 } ] },
  'masajeador-cuello': { name: 'Masajeador shiatsu cuello y hombros con calor', packs: [
    { label: '1 masajeador shiatsu con calor', price: 1099 },
    { label: '2 masajeadores shiatsu', price: 1799 } ] },
  'plantillas-acolchonadas': { name: 'Plantillas acolchonadas', packs: [
    { label: '1 par de plantillas', price: 249 },
    { label: '2 pares de plantillas', price: 349 } ] },
};

export const BUMPS = {
  'masajeador-bump': { title: 'Masajeador shiatsu con calor', price: 899 },
  'almohada-bump': { title: 'Almohada cervical ergonómica', price: 549 },
  'plantillas-extra': { title: 'Par extra de plantillas acolchonadas', price: 149 },
  'kit-accesorios': { title: 'Kit de accesorios + molde de silicona', price: 249 },
  'kit-reposicion': { title: 'Kit de reposición: filtros y cepillos', price: 349 },
  'vaso-extra': { title: 'Vaso individual extra con tapa', price: 299 },
  'garantia-extendida': { title: 'Garantía extendida de 12 meses', price: 149 },
};

function bad(msg) { return Object.assign(new Error(msg), { status: 400 }); }

/** Recalcula o pedido a partir de ids. Nunca usa total/preço do cliente. */
export function calcularPedido({ items, bumps }) {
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
  return { lines, bumpLines, subtotal, shipping, total: subtotal + shipping, currency: 'MXN' };
}
