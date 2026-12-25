// Saying something to a gull nearby. The phrases are ready made, so nobody has to read anything they would rather not
export const PHRASES = ['Howya', 'Follow me', 'Any chips?', 'Thanks', 'Sorry!', 'Ha!'];
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C4.500 15.500 3 11.500 3 8.700A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 9 2.200c0 2.800-1.500 6.800-9 11.800Z"/></svg>';
export class Talk {
  constructor(w) { Object.assign(this, w); this.open = false; this.to = null; const e = this.el = document.createElement('div'); e.id = 'talk'; e.hidden = true; document.body.append(e); PHRASES.forEach((p, i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd>`; b.append(p); b.onclick = () => this.pick(i); e.append(b); }); const h = this.heart = document.createElement('button'); h.className = 'heart'; h.onclick = () => this.pick(6); e.append(h); }
  // whoever is closest, if anybody is close enough to hear
  near() { let b = null, d = 18; const p = this.net.gull.pos; for (const o of this.net.others.values()) { const e = o.live && o.k12 ? o.pos.distanceTo(p) : 1e9; if (e < d) { d = e; b = o; } } return b; }
  toggle() { if (this.open) { this.hide(); return; } const o = this.near(); if (!o) return; this.to = o; this.open = true; this.el.hidden = false; const f = this.net.pals.has(o.k12), h = this.heart; h.innerHTML = `<kbd>7</kbd>${HEART}`; h.append(f ? `${o.name} is a friend` : o.asked && Date.now() - o.asked < 6e4 ? `Say yes to ${o.name}` : `Be friends with ${o.name}`); h.disabled = f; }
  hide() { this.open = false; this.el.hidden = true; }
  pick(i) { if (!this.open) return; const o = this.to; if (i < 6) { this.net.tell({ t: 'say', i }); this.said(PHRASES[i], '', 1.4); this.fx('squawk'); } else if (this.net.others.has(o.id) && !this.net.pals.has(o.k12)) { this.net.tell({ t: 'pal', to: o.id }); if (!(o.asked && Date.now() - o.asked < 6e4)) this.said(`You asked ${o.name}`, 'They have a minute to say yes', 2.4); this.fx('click'); } this.hide(); }
  key(c) { const m = /^(?:Digit|Numpad)([1-7])$/.exec(c); if (!m || !this.open) return false; this.pick(+m[1] - 1); return true; }
}
