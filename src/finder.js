// The computer in the nest: every gull has a number, and the number finds the gull
import { HUES } from './net.js';
const $ = id => document.getElementById(id), num = n => '#' + String(n).padStart(4, '0'), day = t => new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Dublin' }).format(t);
const long = s => { const m = Math.floor(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }, ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'Today' : d < 2 ? 'Yesterday' : d < 60 ? `${d} days ago` : day(t); };
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
export { num };
export class Finder {
  constructor(w) { // net, fx
    Object.assign(this, w); this.open = false; this.box = $('pc'); this.in = $('pcin'); this.out = $('pcout'); this.net.found = m => this.show(m); $('pcx').onclick = () => this.hide(); this.box.addEventListener('keydown', e => { if (e.key === 'Escape') this.hide(); e.stopPropagation(); }); this.box.addEventListener('keyup', e => e.stopPropagation());
    $('pcf').onsubmit = e => { e.preventDefault(); this.ask(parseInt(this.in.value.replace(/\D/g, ''), 10)); };
  }
  start() { this.open = true; this.box.hidden = false; this.in.value = ''; this.fx('ring'); if (this.net.no) this.ask(this.net.no); else this.say(this.net.on ? 'You get your own number after a minute of playing' : 'No connection'); if (!document.body.classList.contains('touch')) this.in.focus(); }
  hide() { this.open = false; this.box.hidden = true; this.in.blur(); }
  say(t) { this.out.replaceChildren(el('p', '', t)); }
  ask(n) { if (!(n > 0)) return; if (!this.net.on) return this.say('No connection'); this.want = n; this.net.tell({ t: 'find', no: n }); }
  show({ no, g }) {
    if (!this.open || no !== this.want) return; if (!g) { this.say(`No gull has the number ${num(no)}`); return; }
    const top = el('div', 'pt'), b = el('b', '', g.name); b.style.setProperty('--c', HUES[g.hue]); top.append(b, el('span', '', num(no))); const l = el('dl'), row = (k, v) => l.append(el('dt', '', k), el('dd', '', v));
    row('Hatched', day(g.born)); row('Time on the island', long(g.played)); row('Last seen', g.here ? 'Here now' : ago(g.seen)); row('Home', g.home ? g.home > 1 ? `${g.home} nests` : g.rooms ? `A nest with ${g.rooms} extra ${g.rooms > 1 ? 'rooms' : 'room'}` : 'A nest' : 'None yet'); row('Landmarks perched on', g.perches); row('Hats', g.hats); row('Friends', g.pals); this.out.replaceChildren(top, l);
  }
}
