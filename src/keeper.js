// For whoever looks after the island: open the page with #admin on the end of the address, and give the pass phrase.
// Every nest is marked on the map, with how long its owner has been away, and can be taken down
import * as THREE from 'three';
import { HUES } from './net.js';
const P = new THREE.Vector3(), PASS = 'dublin-keeper', ago = t => { const h = (Date.now() - t) / 36e5; return h < 1.5 ? 'here now or just left' : h < 24 ? `${Math.round(h)} hours ago` : h < 48 ? 'yesterday' : `${Math.floor(h / 24)} days ago`; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const saved = v => { try { return v === undefined ? sessionStorage.getItem(PASS) : v ? sessionStorage.setItem(PASS, v) : sessionStorage.removeItem(PASS); } catch { return null; } };
export class Keeper {
  constructor(net) {
    this.net = net; this.pins = []; this.asked = false; const b = this.box = el('div'); b.id = 'keeper'; this.map = el('div'); this.map.id = 'kpins'; document.body.append(this.map, b); net.admin = m => this.hear(m);
    this.form = el('form'); const i = this.input = el('input'), n = this.note = el('p'), go = el('button', '', 'Open'); i.type = 'password'; i.placeholder = 'Pass phrase'; i.autocomplete = 'current-password'; i.setAttribute('aria-label', 'Pass phrase'); this.form.append(i, go, n); this.form.onsubmit = e => { e.preventDefault(); this.asked = true; this.pass = i.value.trim(); n.textContent = ''; this.ask(); }; b.append(this.form); this.list = el('ul'); b.append(this.list); this.pass = saved();
    b.addEventListener('keydown', e => e.stopPropagation());
  }
  ask() { if (!this.pass) return; if (!this.net.on) { this.note.textContent = 'Not connected to the server yet'; return; } this.net.tell({ t: 'admin', key: this.pass }); }
  hear(m) { if (m.no) { this.note.textContent = m.no; saved(''); return; } saved(this.pass); this.input.value = ''; this.form.hidden = true; this.draw(m.nests); }
  draw(nests) {
    this.map.replaceChildren(); this.list.replaceChildren(el('li', 'k0', nests.length ? `${nests.length} ${nests.length === 1 ? 'nest' : 'nests'}` : 'No nests yet')); this.pins = nests.map(q => {
      const pin = el('i', '', q.name), li = el('li'), t = el('div'), x = el('button', 'ic'), hot = on => { pin.classList.toggle('hot', on); li.classList.toggle('hot', on); }; for (const e of [pin, li]) e.style.setProperty('--c', HUES[q.hue]); t.append(el('b', '', q.name), el('span', '', `${ago(q.seen)}, ${q.stash} chips`)); x.setAttribute('aria-label', `Remove ${q.name}’s nest`); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.300 10.500v5.500M13.700 10.500v5.500"/></svg>';
      let sure = 0; x.onclick = () => { if (!sure) { x.classList.add('sure'); x.textContent = 'Remove?'; sure = setTimeout(() => this.draw(nests), 4000); return; } clearTimeout(sure); this.net.tell({ t: 'raze', k: q.k }); }; li.append(t, x); li.onpointerenter = () => hot(true); li.onpointerleave = () => hot(false); this.list.append(li); this.map.append(pin); return { pin, p: q.p }; });
  }
  // the marks follow the map as it turns
  update(cam, open) {
    this.box.hidden = this.map.hidden = !open; if (!this.asked && this.net.known && this.pass) { this.asked = true; this.ask(); } if (!open) return;
    for (const { pin, p } of this.pins) { P.set(p[0], p[1] + 2, p[2]).project(cam); pin.style.transform = `translate(-50%,-100%) translate(${((P.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - P.y) / 2 * innerHeight).toFixed(1)}px)`; }
  }
}
