import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { calcularPedido } from './catalog.js';
import { buildFeed } from './feed.js';
import { crearAdaptadorXPag, firmaValida, SANDBOX_KEYS } from './xpag.js';
import { Store } from './store.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export function configDesdeEnv(env = process.env) {
  const mode = (env.XPAG_MODE || 'sandbox').toLowerCase();
  if (!['sandbox', 'production'].includes(mode)) throw new Error('XPAG_MODE deve ser sandbox|production');
  const config = {
    port: Number(env.PORT || 3000),
    publicBaseUrl: (env.PUBLIC_BASE_URL || '').replace(/\/$/, ''),
    xpagMode: mode,
    xpagApiBase: (env.XPAG_API_BASE || 'https://api.xpag.global').replace(/\/$/, ''),
    // Sandbox: chaves públicas da doc por padrão. Produção: SÓ via env.
    xpagClientId: env.XPAG_CLIENT_ID || (mode === 'sandbox' ? SANDBOX_KEYS.id : ''),
    xpagClientSecret: env.XPAG_CLIENT_SECRET || (mode === 'sandbox' ? SANDBOX_KEYS.secret : ''),
    dataFile: env.DATA_FILE || path.join(ROOT, 'data', 'orders.json'),
    adminToken: env.ADMIN_TOKEN || '',
  };
  if (mode === 'production') {
    const faltan = [];
    if (!env.XPAG_CLIENT_ID) faltan.push('XPAG_CLIENT_ID');
    if (!env.XPAG_CLIENT_SECRET) faltan.push('XPAG_CLIENT_SECRET');
    if (!config.publicBaseUrl) faltan.push('PUBLIC_BASE_URL (webhook público)');
    if (faltan.length) throw new Error(`Produção incompleta, faltam: ${faltan.join(', ')}`);
  }
  return config;
}

const STATUS_MAP = { confirmed: 'pago', paid: 'pago', failed: 'falhou', expired: 'expirou', pending: 'aguardando_pagamento' };

export function crearApp(config) {
  const store = new Store(config.dataFile);
  const xpag = crearAdaptadorXPag(config);
  const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'));
  const adminHtml = fs.readFileSync(path.join(ROOT, 'public', 'admin.html'));

  function json(res, status, obj) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
    res.end(JSON.stringify(obj));
  }
  function leerCuerpo(req, limite = 64 * 1024) {
    return new Promise((resolve, reject) => {
      const partes = []; let total = 0;
      req.on('data', (c) => { total += c.length; if (total > limite) { reject(Object.assign(new Error('cuerpo demasiado grande'), { status: 413 })); req.destroy(); } else partes.push(c); });
      req.on('end', () => resolve(Buffer.concat(partes)));
      req.on('error', reject);
    });
  }
  async function leerJson(req) {
    const raw = await leerCuerpo(req);
    if (!raw.length) return {};
    try { return JSON.parse(raw.toString('utf8')); }
    catch { throw Object.assign(new Error('JSON inválido'), { status: 400 }); }
  }
  function refrescar(order) {
    if (order?.status === 'aguardando_pagamento' && order.charge?.expiresAt
        && Date.now() > new Date(order.charge.expiresAt).getTime()) {
      store.updateOrder(order.id, { status: 'expirou', updatedAt: new Date().toISOString() });
    }
    return order;
  }
  /** Vista pública: sem nome/email/whatsapp/endereço. */
  function vistaPublica(order) {
    refrescar(order);
    return {
      id: order.id, status: order.status, method: order.method,
      subtotal: order.subtotal, discount: order.discount || 0,
      shipping: order.shipping, total: order.total, currency: 'MXN', sandbox: order.sandbox,
      items: order.lines.map((l) => ({ label: l.label, qty: l.qty, lineTotal: l.lineTotal })),
      bumps: order.bumpLines.map((b) => ({ title: b.title, price: b.price })),
      charge: order.charge && {
        transactionId: order.charge.transactionId, clabe: order.charge.clabe,
        bankName: order.charge.bankName, beneficiary: order.charge.beneficiary,
        reference: order.charge.reference, barcode: order.charge.barcode,
        amount: order.charge.amount, fee: order.charge.fee,
        expireMinutes: order.charge.expireMinutes, expiresAt: order.charge.expiresAt,
      },
      createdAt: order.createdAt, paidAt: order.paidAt || null,
    };
  }
  function validarCliente(c = {}) {
    const bad = (m) => { throw Object.assign(new Error(m), { status: 400 }); };
    if (!c.name || String(c.name).trim().length < 5) bad('customer.name completo é obrigatório');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || '')) bad('customer.email inválido');
    if (String(c.whatsapp || '').replace(/\D/g, '').length < 10) bad('customer.whatsapp inválido');
    for (const f of ['street', 'colonia', 'city', 'state']) if (!c[f] || String(c[f]).trim().length < 2) bad(`customer.${f} é obrigatório`);
    if (!/^\d{5}$/.test(c.postalCode || '')) bad('customer.postalCode deve ter 5 dígitos');
    return { name: String(c.name).trim(), email: c.email, whatsapp: c.whatsapp,
             street: c.street, colonia: c.colonia, city: c.city, state: c.state, postalCode: c.postalCode };
  }

  /** Aplica evento de webhook de forma idempotente. Retorna {duplicate, order}. */
  function aplicarWebhook(payload) {
    const key = payload.e2e || payload.transaction_id || payload.request_number || null;
    const order = store.getOrder(payload.external_id);
    if (!order) return { unknown: true };
    if (store.webhookSeen(key) || (order.status === 'pago' && STATUS_MAP[payload.status] === 'pago')) {
      return { duplicate: true, order };
    }
    const nuevo = STATUS_MAP[payload.status];
    if (nuevo && order.status !== 'pago') {
      store.updateOrder(order.id, {
        status: nuevo, updatedAt: new Date().toISOString(),
        ...(nuevo === 'pago' ? { paidAt: new Date().toISOString(), fee: payload.fee ?? order.charge?.fee ?? null } : {}),
      });
    }
    store.markWebhook(key);
    return { duplicate: false, order: store.getOrder(order.id) };
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const p = url.pathname;

      if (req.method === 'GET' && p === '/health') {
        return json(res, 200, { ok: true, service: 'casa-suave', xpagMode: config.xpagMode });
      }
      if (req.method === 'GET' && p === '/feed.xml') {
        res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=3600' });
        return res.end(buildFeed(config.publicBaseUrl || 'https://casasuave.com.mx'));
      }
      if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
        return res.end(indexHtml);
      }


      if (req.method === 'GET' && (p === '/admin' || p === '/admin.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' });
        return res.end(adminHtml);
      }
      if (p.startsWith('/api/admin/')) {
        const token = req.headers['x-admin-token'] || '';
        if (!config.adminToken) return json(res, 503, { error: 'ADMIN_TOKEN não configurado no servidor' });
        const a = Buffer.from(String(token)); const b = Buffer.from(config.adminToken);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return json(res, 401, { error: 'token inválido' });
        if (req.method === 'GET' && p === '/api/admin/orders') {
          const orders = store.listOrders().map((o) => { refrescar(o); return o; });
          const pagos = orders.filter((o) => ['pago','enviado','entregue'].includes(o.status));
          return json(res, 200, {
            xpagMode: config.xpagMode,
            resumo: {
              pedidos: orders.length,
              pagos: pagos.length,
              aguardando: orders.filter((o) => o.status === 'aguardando_pagamento').length,
              receitaPaga: pagos.reduce((t, o) => t + (o.total || 0), 0),
              ticketMedio: pagos.length ? Math.round(pagos.reduce((t, o) => t + (o.total || 0), 0) / pagos.length) : 0,
            },
            orders,
          });
        }
        const mAdminStatus = p.match(/^\/api\/admin\/orders\/([\w-]+)\/status$/);
        if (req.method === 'POST' && mAdminStatus) {
          const order = store.getOrder(mAdminStatus[1]);
          if (!order) return json(res, 404, { error: 'pedido não encontrado' });
          const { status, tracking } = await leerJson(req);
          if (!['aguardando_pagamento','pago','enviado','entregue','cancelado','falhou','expirou'].includes(status)) {
            return json(res, 400, { error: 'status inválido' });
          }
          store.updateOrder(order.id, { status, ...(tracking !== undefined ? { tracking: String(tracking).slice(0,120) } : {}), updatedAt: new Date().toISOString() });
          return json(res, 200, { ok: true, order: store.getOrder(order.id) });
        }
        return json(res, 404, { error: 'rota admin não encontrada' });
      }

      if (req.method === 'POST' && p === '/api/orders') {
        const body = await leerJson(req);
        const method = String(body.method || '').toUpperCase();
        if (!['SPEI', 'OXXO'].includes(method)) throw Object.assign(new Error('method deve ser SPEI ou OXXO'), { status: 400 });
        const customer = validarCliente(body.customer);
        const calc = calcularPedido({ ...body, method }); // total do cliente é ignorado
        const id = `cs-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
        const order = store.createOrder({
          id, status: 'aguardando_pagamento', method, customer,
          lines: calc.lines, bumpLines: calc.bumpLines,
          subtotal: calc.subtotal, discount: calc.discount, discountRate: calc.discountRate,
          shipping: calc.shipping, total: calc.total,
          sandbox: config.xpagMode === 'sandbox', charge: null,
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        });
        const base = config.publicBaseUrl || `http://${req.headers.host}`;
        try {
          const charge = await xpag.crearCobro({ pedido: order, webhookUrl: `${base}/webhooks/xpag` });
          store.updateOrder(id, { charge, updatedAt: new Date().toISOString() });
        } catch (e) {
          store.updateOrder(id, { status: 'falhou', chargeError: e.message, updatedAt: new Date().toISOString() });
          return json(res, 502, { error: 'Não foi possível gerar a cobrança XPag', detail: e.message, orderId: id });
        }
        return json(res, 201, vistaPublica(store.getOrder(id)));
      }

      const mStatus = p.match(/^\/api\/orders\/([\w-]+)\/status$/);
      if (req.method === 'GET' && mStatus) {
        const order = store.getOrder(mStatus[1]);
        if (!order) return json(res, 404, { error: 'pedido não encontrado' });
        return json(res, 200, vistaPublica(order));
      }

      // Só sandbox: simula desfecho na XPag (dispara webhook real p/ nossa URL).
      const mSim = p.match(/^\/api\/orders\/([\w-]+)\/simulate$/);
      if (req.method === 'POST' && mSim) {
        if (config.xpagMode !== 'sandbox') return json(res, 403, { error: 'simulate só em sandbox' });
        const order = store.getOrder(mSim[1]);
        if (!order?.charge?.transactionId) return json(res, 404, { error: 'pedido/cobrança não encontrado' });
        const { outcome } = await leerJson(req);
        if (!['paid', 'failed', 'expired'].includes(outcome)) return json(res, 400, { error: 'outcome inválido' });
        const sim = await xpag.simular(order.charge.transactionId, outcome);
        // Se a XPag não alcança nosso webhook (localhost), aplica aqui:
        // payload dela quando vier, senão o desfecho confirmado por ela.
        if (sim.webhook_sent !== true) {
          aplicarWebhook(sim.webhook_payload || {
            type: 'cashin', sandbox: true, external_id: order.id,
            transaction_id: order.charge.transactionId,
            e2e: `sandbox-sim-${order.charge.transactionId}-${outcome}`,
            status: sim.new_status || { paid: 'confirmed', failed: 'failed', expired: 'expired' }[outcome],
            amount: order.total, fee: order.charge.fee,
          });
        }
        return json(res, 200, { simulated: true, newStatus: sim.new_status || null,
                                webhookSent: sim.webhook_sent === true, order: vistaPublica(store.getOrder(order.id)) });
      }

      if (req.method === 'POST' && p === '/webhooks/xpag') {
        const raw = await leerCuerpo(req);
        let payload;
        try { payload = JSON.parse(raw.toString('utf8')); }
        catch { return json(res, 400, { error: 'JSON inválido' }); }
        const sig = req.headers['x-webhook-signature'];
        const sandboxOk = config.xpagMode === 'sandbox' && payload.sandbox === true;
        if (!sandboxOk && !firmaValida(raw, sig, config.xpagClientSecret)) {
          return json(res, 401, { error: 'assinatura inválida' });
        }
        const r = aplicarWebhook(payload);
        if (r.unknown) return json(res, 200, { ok: true, unknownOrder: true }); // 200 p/ XPag não re-tentar infinito
        return json(res, 200, { ok: true, duplicate: r.duplicate === true, status: r.order.status });
      }

      return json(res, 404, { error: 'rota não encontrada' });
    } catch (e) {
      return json(res, e.status || 500, { error: e.message || 'erro interno' });
    }
  });
  return { server, store, aplicarWebhook };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const config = configDesdeEnv();
  const { server } = crearApp(config);
  server.listen(config.port, () => {
    console.log(`Casa Suave ouvindo :${config.port} · XPag ${config.xpagMode}`);
  });
}
