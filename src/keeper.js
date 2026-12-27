// For whoever looks after the island: open the page with #admin on the end of the address, and give the pass phrase.
// Every nest is marked on the map, with how long its owner has been away, and can be taken down
import * as THREE from 'three';
import { HUES } from './net.js';
import { ROWS, SKY, LOOK, scene } from './scene.js';
const P = new THREE.Vector3(), PASS = 'dublin-keeper', ago = t => { const h = (Date.now() - t) / 36e5; return h < 1.5 ? 'here now or just left' : h < 24 ? `${Math.round(h)} hours ago` : h < 48 ? 'yesterday' : `${Math.floor(h / 24)} days ago`; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const saved = v => { try { return v === undefined ? sessionStorage.getItem(PASS) : v ? sessionStorage.setItem(PASS, v) : sessionStorage.removeItem(PASS); } catch { return null; } };
export class Keeper {
  constructor(net) {
    this.net = net; this.pins = []; this.asked = false; const b = this.box = el('div'); b.id = 'keeper'; this.map = el('div'); this.map.id = 'kpins'; document.body.append(this.map, b); net.admin = m => this.hear(m);
    this.form = el('form'); const i = this.input = el('input'), n = this.note = el('p'), go = el('button', '', 'Open'); i.type = 'password'; i.placeholder = 'Pass phrase'; i.autocomplete = 'current-password'; i.setAttribute('aria-label', 'Pass phrase'); this.form.append(i, go, n); this.form.onsubmit = e => { e.preventDefault(); this.asked = true; this.pass = i.value.trim(); n.textContent = ''; this.ask(); }; b.append(this.form); this.set = el('div'); this.set.id = 'kset'; this.set.hidden = true; this.wait = el('div'); this.wait.id = 'kwait'; this.list = el('ul'); b.append(this.set, this.wait, this.list); setInterval(() => { if (this.form.hidden && !b.hidden && !document.hidden) this.ask(); }, 20000); this.pass = saved();
    b.addEventListener('keydown', e => e.stopPropagation());
  }
  ask() { if (!this.pass) return; if (!this.net.on) { this.note.textContent = 'Not connected to the server yet'; return; } this.net.tell({ t: 'admin', key: this.pass }); }
  hear(m) { if (m.no) { this.note.textContent = m.no; saved(''); return; } saved(this.pass); this.input.value = ''; this.form.hidden = true; if (m.scene) this.dress(m.scene); this.shirts(m.designs ?? []); this.draw(m.nests); }
  // shirts people drew, waiting for a yes
  shirts(l) {
    this.wait.replaceChildren(...l.map(d => { const o = el('div', 'kd'), p = el('div', 'kp'), t = el('div', 'kn'), say = (yes, name, icon) => { const b = el('button', 'ic'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>`; b.setAttribute('aria-label', `${name} ${d.name}’s shirt`); b.dataset.tip = name; b.onclick = () => { o.remove(); this.net.tell({ t: 'judge', k: d.k, v: d.v, yes }); }; return b; }; for (const s of [d.front, d.back]) if (/^data:image\/(webp|png);base64,/.test(s)) { const i = el('img'); i.src = s; i.alt = `Shirt drawn by ${d.name}`; p.append(i); } t.append(el('span', '', d.name), say(1, 'Approve', 'M5 12.500l4.500 4.500L19 7.500'), say(0, 'Refuse', 'M6 6l12 12M18 6 6 18')); o.append(p, t); return o; }));
  }
  // how the island looks, for everybody
  dress(set) {
    const q = scene(set), sky = el('div'), put = (k, v) => this.net.tell({ t: 'dress', k, v }), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; const look = el('div'); sky.className = look.className = 'kpick'; this.set.hidden = false;
    for (const [box, k, list] of [[sky, 'sky', SKY], [look, 'look', LOOK]]) for (const [id, name, d] of list) { const b = el('button', 'ic' + (q[k] === id ? ' now' : '')); b.innerHTML = svg(d); b.dataset.tip = name; b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', q[k] === id); b.onclick = () => put(k, id); box.append(b); }
    this.set.replaceChildren(sky, look, ...ROWS.map(r => { const l = el('label'), i = el('input'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = q[r.id] === 'on'; i.onchange = () => put(r.id, i.checked ? 'on' : 'off'); l.innerHTML = svg(`<path d="${r.icon}"/>`); l.append(el('span', '', r.name), i); return l; }));
  }
  draw(nests) {
    this.map.replaceChildren(); this.list.replaceChildren(el('li', 'k0', nests.length ? `${nests.length} ${nests.length === 1 ? 'nest' : 'nests'}` : 'No nests yet')); this.pins = nests.map(q => {
      const pin = el('i', '', q.name), li = el('li'), t = el('div'), x = el('button', 'ic'), hot = on => { pin.classList.toggle('hot', on); li.classList.toggle('hot', on); }; for (const e of [pin, li]) e.style.setProperty('--c', HUES[q.hue]); t.append(el('b', '', q.name), el('span', '', `${ago(q.seen)}, ${q.stash} chips`)); x.setAttribute('aria-label', `Remove ${q.name}’s nest`); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.300 10.500v5.500M13.700 10.500v5.500"/></svg>';
      let sure = 0; x.onclick = () => { if (!sure) { x.classList.add('sure'); x.textContent = 'Remove?'; sure = setTimeout(() => this.draw(nests), 4000); return; } clearTimeout(sure); this.net.tell({ t: 'raze', k: q.k }); }; const me = el('button', 'ic'); me.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 15.500a4 4 0 1 1 3.700-5.500H21v4h-2.500v-1.500h-2V14h-4.800A4 4 0 0 1 8 15.500ZM8 11.500v.01"/></svg>'; me.dataset.tip = 'This is me'; me.setAttribute('aria-label', `I am ${q.name}`); let mine = 0; me.onclick = () => { if (!mine) { mine = 1; me.classList.add('sure'); me.textContent = 'This is me?'; setTimeout(() => this.draw(nests), 4000); return; } this.net.tell({ t: 'rejoin', k: q.k }); }; if (q.k.split('+')[0] === this.net.k) me.hidden = true; li.append(t, me, x); li.onpointerenter = () => hot(true); li.onpointerleave = () => hot(false); this.list.append(li); this.map.append(pin); return { pin, p: q.p }; });
  }
  // the marks follow the map as it turns
  update(cam, open) {
    this.box.hidden = this.map.hidden = !open; if (!this.asked && this.net.known && this.pass) { this.asked = true; this.ask(); } if (!open) return;
    for (const { pin, p } of this.pins) { P.set(p[0], p[1] + 2, p[2]).project(cam); pin.style.transform = `translate(-50%,-100%) translate(${((P.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - P.y) / 2 * innerHeight).toFixed(1)}px)`; }
  }
}
