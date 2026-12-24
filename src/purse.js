// What your gull is worth. The server keeps the purse when there is one; on your own, this browser does, by the same rules
import * as rules from '../server/src/rules.js';
export { rules };
export class Purse {
  constructor(store) { this.store = store; this.p = rules.fresh(); try { const o = JSON.parse(store.get('dublin-purse')); if (o?.room) this.p = { ...this.p, ...o }; } catch { } this.p.hue0 ??= 0; this.net = null; this.on = () => { }; }
  static price(id) { return rules.HOME[id] ?? 0; }
  get cap() { return rules.cap(this.p); } get room() { return this.cap - this.p.carry; } get all() { return this.p.carry + this.p.stash; }
  got(p, rule, out) { Object.assign(this.p, p); this.on(rule, out ?? {}); }
  ask(rule, msg, ...args) { if (this.net?.on && this.net.known) { this.net.tell({ t: rule, ...msg }); return; } if (this.net?.url && this.net.ws) return; const out = rules[rule](this.p, ...args); this.store.set('dublin-purse', JSON.stringify(this.p)); this.on(rule, typeof out === 'number' ? { spilt: out } : out); }
  earn(what, name) { this.ask('earn', { what, name }, what, Date.now(), name); }
  bank() { if (this.p.carry) this.ask('bank', {}); }
  buy(kind, id, p) { this.ask('buy', { kind, id, p }, kind, id, p); }
  move(i, p) { this.ask('move', { i, p }, i, p); }
  gather(n) { this.ask('gather', { n }, n, Date.now()); }
  grow(i) { this.ask('grow', { i }, i); }
  sell(i) { this.ask('sell', { i }, i); }
}
