// Feed Google Merchant Center (RSS 2.0 + namespace g).
// Preço/título vêm de catalog.js (fonte da verdade); aqui ficam só os
// metadados do feed: marca, mpn/gtin, categoria, descrição e galeria
// (fotos oficiais do fabricante, mesmas de public/index.html).
import { PRODUCTS, SHIPPING_MXN } from './catalog.js';

export const FEED_META = {
  "oster-air-fryer": {
    "brand": "Oster",
    "mpn": "CKSTAF75DSSDF",
    "cat": "Home & Garden > Kitchen & Dining > Kitchen Appliances > Deep Fryers",
    "description": "Modelo original CKSTAF75DSSDF de Oster: canasta familiar de 7.5 litros, panel digital y 10 programas preestablecidos. Más de 10 mil vendidas en la tienda oficial de Oster en Mercado Libre México.",
    "gallery": [
      "https://ostermx.vteximg.com.br/arquivos/ids/163739/SAP_2206240_1.jpg",
      "https://ostermx.vteximg.com.br/arquivos/ids/163740/SAP_2206240_2.jpg",
      "https://ostermx.vteximg.com.br/arquivos/ids/163741/SAP_2206240_3.jpg",
      "https://ostermx.vteximg.com.br/arquivos/ids/163742/SAP_2206240_4.jpg",
      "https://ostermx.vteximg.com.br/arquivos/ids/163743/SAP_2206240_5.jpg",
      "https://ostermx.vteximg.com.br/arquivos/ids/163744/SAP_2206240_6.jpg"
    ]
  },
  "ninja-bl610": {
    "brand": "Ninja",
    "mpn": "BL610",
    "cat": "Home & Garden > Kitchen & Dining > Kitchen Appliances > Blenders",
    "description": "Ninja Professional BL610 original, la más vendida en Mercado Libre México con más de 50 mil ventas: motor de 1000W, tecnología Total Crushing y vaso familiar de 2.1 litros.",
    "gallery": [
      "https://assets.sharkninja.com/image/upload/b_rgb:FFFFFF,c_pad,dpr_2.0,f_auto,g_north,h_700,q_auto,w_700/c_pad,h_700,w_700/SharkNinja-NA/BL610_01"
    ]
  },
  "tfal-ingenio-12": {
    "brand": "T-fal",
    "mpn": "L9739053",
    "cat": "Home & Garden > Kitchen & Dining > Cookware & Bakeware > Cookware > Cookware Sets",
    "description": "Set original Ingenio Preference L9739053: 12 piezas de acero inoxidable con recubrimiento antiadherente Titanium 6X sobre el inox, mango removible y apilado compacto.",
    "gallery": [
      "https://tfalmx.vteximg.com.br/arquivos/ids/158642/2100125560_L9739053_SET12INGENIOPREFERENCESS-1-.jpg",
      "https://tfalmx.vteximg.com.br/arquivos/ids/158643/2100125560_L9739053_SET12INGENIOPREFERENCESS-2-.jpg",
      "https://tfalmx.vteximg.com.br/arquivos/ids/158644/2100125560_L9739053_SET12INGENIOPREFERENCESS-3-.jpg",
      "https://tfalmx.vteximg.com.br/arquivos/ids/158645/2100125560_L9739053_SET12INGENIOPREFERENCESS-4-.jpg",
      "https://tfalmx.vteximg.com.br/arquivos/ids/158646/2100125560_L9739053_SET12INGENIOPREFERENCESS-5-.jpg",
      "https://tfalmx.vteximg.com.br/arquivos/ids/158647/2100125560_L9739053_SET12INGENIOPREFERENCESS-6-.jpg"
    ]
  },
  "hamilton-beach-40715": {
    "brand": "Hamilton Beach",
    "mpn": "40715",
    "cat": "Home & Garden > Kitchen & Dining > Kitchen Appliances > Coffee Makers & Espresso Machines > Espresso Machines",
    "description": "Hamilton Beach 40715 original, la cafetera espresso más vendida en Amazon México: bomba de 15 bares, vaporizador para espumar leche y portafiltro para café molido.",
    "gallery": [
      "https://hamiltonbeach.com/media/products/40715-VPA-01.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-02.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-03.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-04.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-05.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-06.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-07.jpg",
      "https://hamiltonbeach.com/media/products/40715-VPA-08.jpg"
    ]
  },
  "xiaomi-h50": {
    "brand": "Xiaomi",
    "mpn": "H50",
    "cat": "Home & Garden > Household Appliances > Vacuum Cleaners > Robotic Vacuums",
    "description": "Succión de 10,000 Pa y navegación láser LDS 360° para mapear tu casa. Su estación base todo en uno lava las mopas automáticamente, las seca y guarda el polvo en bolsa hasta por 75 días.",
    "gallery": [
      "https://i02.appmifile.com/296_item_mx/18/05/2026/e0739d1d98f737f6fc4d6df185f90701.png",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50/pc/xiaomirobotvacumh50_pc1.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50/pc/xiaomirobotvacumh50_pc4.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50/pc/xiaomirobotvacumh50_pc6.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50/pc/xiaomirobotvacumh50_pc7.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50/pc/xiaomirobotvacumh50_pc8.jpg"
    ]
  },
  "xiaomi-h50-pro": {
    "brand": "Xiaomi",
    "mpn": "H50 Pro",
    "cat": "Home & Garden > Household Appliances > Vacuum Cleaners > Robotic Vacuums",
    "description": "Succión de 15,000 Pa, brazos robóticos duales extensibles para limpiar bordes a 0 mm y detección láser gran angular de 129°. Su estación todo en uno lava las mopas y las seca con aire caliente en 2 horas.",
    "gallery": [
      "https://i02.appmifile.com/336_item_mx/18/05/2026/d254c6cd60c038f79efa82bb8b7c4ae8.png",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50-pro/pc/robotvacuumh50protp_pc1.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50-pro/pc/robotvacuumh50protp_pc3.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50-pro/pc/robotvacuumh50protp_pc5.jpg",
      "https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-robot-vacuum-h50-pro/pc/robotvacuumh50protp_pc6.jpg"
    ]
  },
  "eureka-blaze": {
    "brand": "Eureka",
    "mpn": "NES210",
    "cat": "Home & Garden > Household Appliances > Vacuum Cleaners",
    "description": "Eureka Blaze NES210 original, la aspiradora stick más vendida en Amazon México: se convierte en aspiradora de mano, pesa poco y su cable de 5 metros llega de cuarto en cuarto.",
    "gallery": [
      "https://mx.eureka.com/cdn/shop/files/1_4c8959fa-f67f-46d2-9b2f-d44b4dcb1332_600x600.jpg?v=1745286915",
      "https://mx.eureka.com/cdn/shop/files/123_600x600.jpg?v=1745286915",
      "https://mx.eureka.com/cdn/shop/files/1213_600x600.jpg?v=1745286915",
      "https://mx.eureka.com/cdn/shop/files/213123_600x600.jpg?v=1745286915",
      "https://mx.eureka.com/cdn/shop/files/11.19_-_NES210-07766_600x600.jpg?v=1745286659",
      "https://mx.eureka.com/cdn/shop/files/11.19_-_NES210-08034_600x600.jpg?v=1745286659"
    ]
  },
  "dreamlab-neck": {
    "brand": "Dreamlab",
    "cat": "Home & Garden > Linens & Bedding > Bedding > Pillows",
    "description": "Dreamlab Neck+ Estándar original: espuma con memoria y capa de gel fresco, forma contorneada que acompaña cabeza y cuello. El pack de 2 es de los más vendidos en Mercado Libre México.",
    "gallery": [
      "https://cdn.shopify.com/s/files/1/0031/2010/3513/files/7ALM_ALM-Neck__AMZ_1_Estandar_V02.jpg?v=1788375698&width=1200",
      "https://cdn.shopify.com/s/files/1/0031/2010/3513/files/7ALM_ALM-Neck__AMZ_2_Estandar_V01_07ce9127-1d37-4959-8fbc-ef1f202b14d3.jpg?v=1788375712&width=1200",
      "https://cdn.shopify.com/s/files/1/0031/2010/3513/files/7ALM_ALM-Neck__AMZ_3_Estandar_V01_d670812c-2ffb-460f-b556-33a739a0f0ba.jpg?v=1788376980&width=1200",
      "https://cdn.shopify.com/s/files/1/0031/2010/3513/files/7ALM_ALM-Neck__AMZ_4_Estandar_V01_30f431d1-3f5a-4f4d-b939-cf78e70f988a.jpg?v=1788377017&width=1200",
      "https://cdn.shopify.com/s/files/1/0031/2010/3513/files/7ALM_ALM-Neck__AMZ_5_Estandar_V02.jpg?v=1788377030&width=1200",
      "https://cdn.shopify.com/s/files/1/0031/2010/3513/files/7ALM_ALM-Neck__AMZ_7_Estandar_V01_b2583e8c-a3db-4903-b238-8652b754e54d.jpg?v=1788377077&width=1200"
    ]
  },
  "nekteck-lms801": {
    "brand": "Nekteck",
    "mpn": "LMS-801",
    "cat": "Health & Beauty > Health Care > Massage & Relaxation > Massagers",
    "description": "Nekteck LMS-801 original con cable: nodos shiatsu que amasan cuello, hombros y espalda, con calor agradable. El masajeador más vendido en Amazon México.",
    "gallery": [
      "https://cdn.shopify.com/s/files/1/0585/1755/3360/files/Nekteck_Shiatsu_Neck_and_Back_Massager-Black.png?v=1787819083&width=1200",
      "https://cdn.shopify.com/s/files/1/0585/1755/3360/files/Old_Woman_Use_Shiatsu_Neck_and_Back_Massager_On_Sofa.jpg?v=1787820264&width=1200",
      "https://cdn.shopify.com/s/files/1/0585/1755/3360/files/Man_Use_Shiatsu_Neck_Massager_In_Car.jpg?v=1787820263&width=1200",
      "https://cdn.shopify.com/s/files/1/0585/1755/3360/files/Young_Girl_Use_Shiatsu_Neck_Massager_On_Bed.jpg?v=1787820264&width=1200",
      "https://cdn.shopify.com/s/files/1/0585/1755/3360/files/Nekteck_Neck_And_Back_Massager_Package.jpg?v=1783576559&width=1200"
    ]
  },
  "drscholls-plantillas": {
    "brand": "Dr. Scholl's",
    "gtin": "888853590660",
    "cat": "Apparel & Accessories > Shoes > Shoe Accessories > Insoles & Inserts",
    "description": "Dr. Scholl's Energizing Comfort Massaging Gel originales: gel masajeador que amortigua talón y planta para caminar y estar de pie con más comodidad.",
    "gallery": [
      "https://cdn.shopify.com/s/files/1/0831/2032/4884/files/888853590660_ComfortEnergy_EnergizingComfort_M_ATF_PT01.webp?v=1787133051&width=1200",
      "https://cdn.shopify.com/s/files/1/0831/2032/4884/files/888853590660_ComfortEnergy_EnergizingComfort_M_ATF_PT02.webp?v=1787133051&width=1200",
      "https://cdn.shopify.com/s/files/1/0831/2032/4884/files/888853590660_ComfortEnergy_EnergizingComfort_M_ATF_PT03.webp?v=1787133051&width=1200",
      "https://cdn.shopify.com/s/files/1/0831/2032/4884/files/888853590660_ComfortEnergy_EnergizingComfort_M_ATF_PT04.webp?v=1787133051&width=1200",
      "https://cdn.shopify.com/s/files/1/0831/2032/4884/files/888853590660_ComfortEnergy_EnergizingComfort_M_ATF_PT05.webp?v=1787133051&width=1200",
      "https://cdn.shopify.com/s/files/1/0831/2032/4884/files/888853590677_ComfortEnergy_EnergizingComfort_W_ATF_PT01.webp?v=1787133067&width=1200"
    ]
  },
  "dreo-nomad-one": {
    "brand": "Dreo",
    "mpn": "DR-HTF007",
    "cat": "Home & Garden > Household Appliances > Climate Control Appliances > Fans",
    "description": "Dreo Nomad One DR-HTF007 original, el ventilador de torre más vendido en Amazon México: 92 cm, oscilación amplia, control remoto y modos para dormir.",
    "gallery": [
      "https://www.dreo.com/cdn/shop/files/DR-HTF007Black.png?v=1753330083&width=1080",
      "https://www.dreo.com/cdn/shop/files/HTF005-1.png?v=1753330086&width=1080",
      "https://www.dreo.com/cdn/shop/files/3_7cdfd3b5-2217-441d-8185-cea6153a0f3d.jpg?v=1753330093&width=1080",
      "https://www.dreo.com/cdn/shop/files/4_c00fedd0-2b90-4814-9bfb-41f9f86e493b.jpg?v=1753330096&width=1080",
      "https://www.dreo.com/cdn/shop/files/5_468ff201-def6-41b7-acd3-9b43a3fdfe13.jpg?v=1753330098&width=1080",
      "https://www.dreo.com/cdn/shop/files/6_bf49e04f-a603-40fc-b3ac-34abf83c496b.jpg?v=1753330100&width=1080"
    ]
  },
  "bestway-tritech-queen": {
    "brand": "Bestway",
    "mpn": "6713J",
    "cat": "Home & Garden > Linens & Bedding > Bedding > Air Mattresses",
    "description": "Bestway Tritech Queen 6713J original: 51 cm de altura, bomba eléctrica integrada que lo infla solo y estructura Tritech que mantiene su forma. El más vendido en Walmart México.",
    "gallery": [
      "https://cdn.shopify.com/s/files/1/0922/7167/3653/files/6713J.jpg?v=1759168239&width=1200",
      "https://cdn.shopify.com/s/files/1/0922/7167/3653/files/6713J_2.jpg?v=1759168239&width=1200",
      "https://cdn.shopify.com/s/files/1/0922/7167/3653/files/6713J_3.jpg?v=1759168239&width=1200",
      "https://cdn.shopify.com/s/files/1/0922/7167/3653/files/6713J_4.jpg?v=1759168239&width=1200",
      "https://cdn.shopify.com/s/files/1/0922/7167/3653/files/6713J_5.jpg?v=1759168239&width=1200",
      "https://cdn.shopify.com/s/files/1/0922/7167/3653/files/6713J_6.jpg?v=1759168239&width=1200"
    ]
  }
};

const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

export function buildFeed(baseUrl = 'https://casasuave.com.mx') {
  const base = baseUrl.replace(/\/$/, '');
  const items = Object.entries(PRODUCTS).map(([slug, p]) => {
    const m = FEED_META[slug] || {};
    const gallery = m.gallery || [];
    const price = p.packs[0].price.toFixed(2);
    const lines = [
      '    <item>',
      `      <g:id>${esc(slug)}</g:id>`,
      `      <g:title>${esc(p.name)}</g:title>`,
      `      <g:description>${esc(m.description || p.name)}</g:description>`,
      `      <g:link>${esc(base + '/#/p/' + slug)}</g:link>`,
    ];
    if (gallery[0]) lines.push(`      <g:image_link>${esc(gallery[0])}</g:image_link>`);
    for (const img of gallery.slice(1, 11)) lines.push(`      <g:additional_image_link>${esc(img)}</g:additional_image_link>`);
    lines.push(
      '      <g:availability>in_stock</g:availability>',
      `      <g:price>${price} MXN</g:price>`,
      '      <g:condition>new</g:condition>',
    );
    if (m.brand) lines.push(`      <g:brand>${esc(m.brand)}</g:brand>`);
    if (m.gtin) lines.push(`      <g:gtin>${esc(m.gtin)}</g:gtin>`);
    if (m.mpn) lines.push(`      <g:mpn>${esc(m.mpn)}</g:mpn>`);
    if (!m.gtin && !m.mpn) lines.push('      <g:identifier_exists>no</g:identifier_exists>');
    if (m.cat) lines.push(`      <g:google_product_category>${esc(m.cat)}</g:google_product_category>`);
    lines.push(
      '      <g:shipping>',
      '        <g:country>MX</g:country>',
      `        <g:price>${SHIPPING_MXN.toFixed(2)} MXN</g:price>`,
      '      </g:shipping>',
      '    </item>',
    );
    return lines.join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    '    <title>Casa Suave</title>',
    `    <link>${esc(base + '/')}</link>`,
    '    <description>Productos originales más vendidos en México. Paga en efectivo en OXXO o por SPEI.</description>',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
