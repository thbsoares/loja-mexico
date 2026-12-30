# Casa Suave — servidor da loja (Railway)

Loja mexicana (6 itens, preços provisórios MXN) + checkout **OXXO/SPEI via XPag**.
Node ≥18, **zero dependências** (só stdlib). Serve `public/index.html` e a API.

## Rotas
- `GET /` — loja · `GET /health` — healthcheck
- `POST /api/orders` — cria pedido; **total recalculado no servidor** (`src/catalog.js`),
  cliente manda só `{method:"SPEI"|"OXXO", items:[{id,pack,qty,variant}], bumps:[ids], customer:{...}}`.
  Cria cobrança XPag `POST /cashin` (MXN; OXXO `generateCheckout:false`) com
  `external_id` único (`cs-...`) e `webhook_url`. Retorna CLABE/referência.
- `GET /api/orders/:id/status` — status sem dados pessoais.
- `POST /webhooks/xpag` — confirmação XPag, **idempotente** (e2e/transaction_id);
  marca `pago|falhou|expirou`. Produção exige assinatura HMAC
  (`X-Webhook-Signature`, chave = client secret); sandbox aceita `sandbox:true` sem assinatura.
- `POST /api/orders/:id/simulate` — **só sandbox**: força desfecho via `/sandbox/simulate`.

## Variáveis de ambiente
| Variável | Padrão | Uso |
|---|---|---|
| `PORT` | 3000 | Railway injeta |
| `XPAG_MODE` | `sandbox` | `sandbox` usa chaves públicas da doc; `production` exige as 3 abaixo |
| `XPAG_CLIENT_ID` / `XPAG_CLIENT_SECRET` | — | só produção, **nunca no repo/chat** |
| `PUBLIC_BASE_URL` | — | ex. `https://casasuave.com.mx` (webhook = `$PUBLIC_BASE_URL/webhooks/xpag`) |
| `DATA_FILE` | `./data/orders.json` | pedidos em JSON (ver limitação) |
| `XPAG_API_BASE` | `https://api.xpag.global` | raramente mudar |

## Limitação conhecida — persistência
Pedidos em arquivo JSON: no Railway o disco é **efêmero** sem Volume (some em
deploy/restart). Antes de vender de verdade: adicionar **Postgres** (plugin
Railway) ou Volume montado e apontar `DATA_FILE` para ele.

## Deploy no Railway (via GitHub)
1. Criar repo (privado) com esta pasta e conectar ao Railway: New Project →
   Deploy from GitHub repo. `railway.toml` já define start + healthcheck.
2. Variables: deixar `XPAG_MODE=sandbox` primeiro; gerar domínio Railway
   (Settings → Networking → Generate Domain) e testar compra sandbox ponta a ponta.
3. Produção: `XPAG_MODE=production`, `XPAG_CLIENT_ID`, `XPAG_CLIENT_SECRET`,
   `PUBLIC_BASE_URL=https://casasuave.com.mx`. Remover a barra "Modo de teste"
   de `public/index.html` e fazer 1 compra real pequena (SPEI e OXXO) antes de anunciar.

## Apontar casasuave.com.mx (Hostinger → Railway)
1. Railway → serviço → Settings → Networking → **Custom Domain**: `casasuave.com.mx`
   (e `www.casasuave.com.mx` se quiser). O Railway mostra o alvo CNAME.
   - Domínio raiz (apex) não aceita CNAME comum: usar o registro que o Railway
     indicar (ALIAS/ANAME ou A) — se a Hostinger não suportar, usar `www` como
     principal e redirecionar o raiz para `www` na Hostinger.
2. Hostinger → hPanel → Domínios → casasuave.com.mx → DNS/Nameservers → adicionar
   os registros exatamente como o Railway mostrar; remover A/CNAME conflitantes
   de `@`/`www` (parking da Hostinger).
3. Aguardar propagação + certificado automático do Railway; conferir
   `https://casasuave.com.mx/health`.
4. Se também registrou `casasuave.mx`: redirecionar para `casasuave.com.mx`
   (Hostinger → Redirecionamentos), sem apontar DNS dele para o Railway.

## Rodar local
```sh
npm start            # sandbox por padrão, http://localhost:3000
npm test
```
