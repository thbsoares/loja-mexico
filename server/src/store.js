import fs from 'node:fs';
import path from 'node:path';

/**
 * Persistência em arquivo JSON (escrita atômica tmp+rename), padrão Sazón.
 * ATENÇÃO produção: no Railway o filesystem é efêmero sem Volume — pedidos
 * somem a cada deploy/restart. Para produção séria: Postgres (plugin Railway)
 * mantendo esta interface, ou Volume montado em DATA_FILE.
 */
export class Store {
  constructor(file) {
    this.file = file;
    this.data = { orders: {}, webhooksProcessed: [] };
    if (file && fs.existsSync(file)) {
      try { this.data = JSON.parse(fs.readFileSync(file, 'utf8')); }
      catch { this.data = { orders: {}, webhooksProcessed: [] }; }
    }
    this.data.orders ??= {};
    this.data.webhooksProcessed ??= [];
  }
  save() {
    if (!this.file) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file);
  }
  createOrder(order) { this.data.orders[order.id] = order; this.save(); return order; }
  getOrder(id) { return this.data.orders[id] || null; }
  listOrders() { return Object.values(this.data.orders).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))); }
  updateOrder(id, changes) {
    const o = this.data.orders[id];
    if (!o) return null;
    Object.assign(o, changes); this.save(); return o;
  }
  webhookSeen(key) { return Boolean(key) && this.data.webhooksProcessed.includes(key); }
  markWebhook(key) {
    if (key && !this.data.webhooksProcessed.includes(key)) {
      this.data.webhooksProcessed.push(key); this.save();
    }
  }
}
