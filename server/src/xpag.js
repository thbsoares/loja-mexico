import crypto from 'node:crypto';

/**
 * Adaptador XPag (padrão do backend Sazón, adaptado p/ loja física).
 * Doc pública: POST https://api.xpag.global/cashin, headers
 * X-Client-Id/X-Client-Secret, currency MXN, method SPEI|OXXO,
 * OXXO generateCheckout:false devolve payee_data {reference, barcode},
 * webhook_url no corpo, external_id volta no webhook.
 * Webhook produção: header X-Webhook-Signature = HMAC-SHA256 hex do corpo
 * cru com chave = client_secret. Sandbox envia sem assinatura + sandbox:true
 * (verificado no Sazón em 2026-12-27).
 * A API exige User-Agent de navegador (sem ele: 403 Cloudflare 1010).
 */
export const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// Chaves PÚBLICAS de sandbox da documentação XPag — só teste, sem dinheiro real.
export const SANDBOX_KEYS = { id: 'xpagsandbox_00000000', secret: '202620262026202620262026' };

export function crearAdaptadorXPag(config) {
  const headers = {
    'Content-Type': 'application/json',
    'User-Agent': UA,
    'X-Client-Id': config.xpagClientId,
    'X-Client-Secret': config.xpagClientSecret,
  };
  async function post(path, body) {
    const resp = await fetch(`${config.xpagApiBase}${path}`, {
      method: 'POST', headers, body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data.ok === false) {
      throw Object.assign(
        new Error(`XPag recusou (${resp.status}): ${data.error_code || data.message || 'sem detalhe'}`),
        { status: 502, xpag: data });
    }
    return data;
  }
  return {
    sandbox: config.xpagMode === 'sandbox',
    async crearCobro({ pedido, webhookUrl }) {
      const esOxxo = pedido.method === 'OXXO';
      const body = {
        currency: 'MXN', method: pedido.method, amount: pedido.total,
        description: `Casa Suave - Pedido ${pedido.id}`,
        external_id: pedido.id,
        ...(webhookUrl ? { webhook_url: webhookUrl } : {}),
      };
      if (esOxxo) {
        body.generateCheckout = false;
        body.payerData = { name: pedido.customer.name, email: pedido.customer.email };
      } else {
        body.name = pedido.customer.name;
      }
      const d = await post('/cashin', body);
      const pd = d.payee_data || {};
      const expireMinutes = typeof d.expire_minutes === 'number' ? d.expire_minutes
        : (esOxxo ? 12 * 24 * 60 : 24 * 60);
      return {
        transactionId: d.transaction_id || null,
        requestNumber: d.request_number || null,
        status: d.status || 'pending',
        sandbox: d.sandbox === true,
        amount: typeof d.amount === 'number' ? d.amount : pedido.total,
        fee: typeof d.fee === 'number' ? d.fee : null,
        clabe: d.clabe || pd.clabe || null,
        bankName: d.bank_name || pd.bank_name || null,
        beneficiary: d.beneficiary || pd.beneficiary || null,
        reference: pd.reference || d.voucher_reference || d.reference || null,
        barcode: pd.barcode || d.barcode || null,
        expireMinutes,
        expiresAt: new Date(Date.now() + expireMinutes * 60000).toISOString(),
      };
    },
    /** Só sandbox: força desfecho; a XPag dispara o webhook p/ webhook_url da cobrança. */
    async simular(transactionId, outcome) {
      if (config.xpagMode !== 'sandbox') throw Object.assign(new Error('simulate só em sandbox'), { status: 403 });
      return post('/sandbox/simulate', { transaction_id: transactionId, outcome });
    },
  };
}

/** Assinatura do webhook de produção (HMAC-SHA256 hex do corpo cru). */
export function firmaValida(rawBody, signature, secret) {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(String(signature).trim().toLowerCase());
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
