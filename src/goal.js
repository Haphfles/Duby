// The first thing to do on the island: a nest of your own. Asked once a visit, then kept as a small reminder until it is built
import { NEST } from '../server/src/rules.js';
import { OAKS } from './docks.js';
const { hypot, min } = Math, ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const BOWL = 'M3 12.500c1 5 4.500 7.500 9 7.500s8-2.500 9-7.500M2.500 12.500h19M5 15.500l13.500-1.200M7 18.200l11.500-1.400M8.500 12.300c0-2.300 1-4 2.300-4s2.200 1.700 2.200 4M13 10.200c.4-1.200 1.100-1.900 1.900-1.900 1.200 0 2.100 1.700 2.100 4', TWIG = 'M4 19.500 19 5M9.500 14.200 8 8.500M13.500 10.300l5.500 1.700M6.500 17l5.500.8', TREE = 'M12 21v-7M12 17l-3-2.500M12 3a5 5 0 0 0-4.700 3.300A4.300 4.300 0 0 0 7.500 14.800h9a4.300 4.300 0 0 0 .2-8.500A5 5 0 0 0 12 3Z';
export class Goal {
  constructor(w) {
    Object.assign(this, w); const c = this.card = document.createElement('div'); c.id = 'first'; c.hidden = true; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Build your nest'); c.innerHTML = `${ic(BOWL)}<h2>Build your nest</h2><p>Your place on the island. Chips are safe there, and friends can find you.</p><ol><li>${ic(TWIG)}<b>${NEST} twigs</b><span>Brush through trees</span></li><li>${ic(TREE)}<b>A hidden spot</b><span>The old oaks are good</span></li><li><kbd>B</kbd>${ic(BOWL)}<b>Hold to build</b><span>Anywhere you can stand</span></li></ol><button class="go">Find twigs</button><button class="no">Later</button>`;
    const p = this.pill = document.createElement('button'); p.id = 'goal'; p.hidden = true; p.innerHTML = `${ic(BOWL)}<b></b><i><u></u></i>`; const m = this.mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); m.id = 'twk'; m.setAttribute('class', 'pin'); m.setAttribute('viewBox', '0 0 24 24'); m.toggleAttribute('hidden', true); m.innerHTML = `<path d="${TWIG}"/>`;
    document.body.append(c, p, m); this.wait = 0; this.asked = false; c.querySelector('.go').onclick = () => this.shut(); c.querySelector('.no').onclick = () => this.shut(); p.onclick = () => this.ask();
  }
  oaks() { return OAKS; }
  get open() { return !this.card.hidden; }
  ask() { this.asked = true; this.card.hidden = false; this.still(); this.card.querySelector('.go').focus(); }
  shut() { if (!this.open) return; this.card.hidden = true; this.back(); }
  step(dt, ready, n, p) {
    if (!ready) { this.wait = 0; this.pill.hidden = true; this.mark.toggleAttribute('hidden', true); if (this.open) this.card.hidden = true; return; }
    if (!this.asked && (this.wait += dt) > 1.4) this.ask(); if (this.open || !this.asked) { this.pill.hidden = true; return; } const full = n >= NEST; this.pill.hidden = false; const s = full ? document.body.classList.contains('touch') ? 'Find a spot, hold the nest' : 'Find a spot, hold B' : `${n}/${NEST} twigs`; if (s !== this.s) { this.s = s; this.pill.querySelector('b').textContent = s; this.pill.querySelector('u').style.width = min(1, n / NEST) * 100 + '%'; this.pill.classList.toggle('full', full); this.mark.firstChild.setAttribute('d', full ? TREE : TWIG); }
    if ((this.look = (this.look ?? 0) - dt) < 0) { this.look = .5; let b = null, d = 1e9; if (full) for (const o of OAKS) { const q = hypot(o.x - p.x, o.z - p.z); if (q < d) { d = q; b = { x: o.x, y: o.fork.y + 6, z: o.z }; } } else { for (const q of this.twigs.fallen) if (!(q.gone > 0)) { const e = hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; b = q; } } for (const q of this.twigs.trees) if (q.left && q.s > .5) { const e = hypot(q.x - p.x, q.z - p.z) + 6; if (e < d) { d = e; b = { x: q.x, y: q.y + q.s, z: q.z }; } } } this.to = b; }
    this.pin(this.to, full ? 1 : 1.2, !!this.to);
  }
}
