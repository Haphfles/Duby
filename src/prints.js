// The artwork. To use your own: put a square picture with a transparent background (PNG or SVG) in src/art, import it below and
// set it as `src` on a design. Keep a little empty space around the edge. Everything else (shirts, shop, other players) follows.
import clockwork from './art/clockwork.webp';
import inspector from './art/inspector.webp';
import wizard from './art/wizard.webp';
import trio from './art/trio.webp';
import eye from './art/eye.webp';
const P = Math.PI, circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 2 * P); g.fill(); }, line = (g, w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
// drawn by hand, cut out with the white kept so they hold up on a dark shirt
export const PRINTS = [
  { name: 'Clockwork', src: clockwork }, { name: 'Inspector', src: inspector }, { name: 'Wizard', src: wizard }, { name: 'The three', src: trio }, { name: 'Eye', src: eye },
];
// tattoo flash: one colour of ink, drawn on 256 x 256
export const FLASH = [
  { name: 'Anchor', draw(g) { g.lineWidth = 13; g.beginPath(); g.arc(128, 48, 20, 0, 7); g.stroke(); line(g, 14, [128, 68], [128, 218]); line(g, 13, [84, 98], [172, 98]); g.beginPath(); g.arc(128, 138, 78, .12 * P, .88 * P); g.stroke(); line(g, 12, [40, 176], [58, 150], [82, 176]); line(g, 12, [174, 176], [198, 150], [216, 176]); } },
  { name: 'Ma', draw(g) { g.beginPath(); g.moveTo(128, 222); g.bezierCurveTo(-30, 120, 56, 6, 128, 82); g.bezierCurveTo(200, 6, 286, 120, 128, 222); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(14, 112); g.lineTo(242, 96); g.lineTo(242, 150); g.lineTo(14, 166); g.fill(); g.restore(); line(g, 7, [20, 118], [236, 102]); line(g, 7, [20, 160], [236, 144]); g.save(); g.translate(128, 132); g.rotate(-.07); g.font = 'italic 800 46px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MA', 0, 2); g.restore(); } },
  { name: 'Shamrock', draw(g) { for (let i = 0; i < 3; i++) { g.save(); g.translate(128, 122); g.rotate(i * 2.094); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-70, -40, -48, -104, 0, -72); g.bezierCurveTo(48, -104, 70, -40, 0, 0); g.fill(); g.restore(); } g.lineWidth = 12; g.beginPath(); g.moveTo(128, 122); g.quadraticCurveTo(130, 186, 164, 224); g.stroke(); } },
  { name: 'Knot', draw(g) { g.lineWidth = 15; for (let i = 0; i < 3; i++) { g.save(); g.translate(128, 138); g.rotate(i * 2.094); g.beginPath(); g.arc(0, -46, 54, .15 * P, .85 * P, true); g.stroke(); g.restore(); } g.beginPath(); g.arc(128, 138, 60, 0, 7); g.lineWidth = 9; g.stroke(); } },
  { name: 'Wave', draw(g) { g.lineWidth = 12; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i < 3; i++) { const x = 34 + i * 64, y = 92 + k * 44; g.moveTo(x, y + 20); g.bezierCurveTo(x + 8, y - 34, x + 58, y - 30, x + 48, y + 2); g.bezierCurveTo(x + 40, y + 14, x + 28, y + 2, x + 36, y - 6); g.moveTo(x, y + 20); g.quadraticCurveTo(x + 34, y + 30, x + 64, y + 20); } g.stroke(); } } },
  { name: 'Chip fork', draw(g) { g.lineWidth = 16; line(g, 18, [128, 126], [128, 230]); g.beginPath(); g.moveTo(88, 26); g.lineTo(88, 92); g.quadraticCurveTo(88, 130, 128, 130); g.quadraticCurveTo(168, 130, 168, 92); g.lineTo(168, 26); g.stroke(); line(g, 16, [128, 26], [128, 126]); } },
  { name: 'Dub', draw(g) { g.font = '900 104px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DUB', 128, 122, 220); line(g, 9, [30, 190], [226, 190]); line(g, 9, [58, 208], [198, 208]); line(g, 9, [30, 56], [226, 56]); } },
  { name: 'Skull', draw(g) { g.beginPath(); g.arc(128, 104, 76, .82 * P, 2.18 * P); g.lineTo(170, 176); g.lineTo(170, 214); g.lineTo(86, 214); g.lineTo(86, 176); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; circle(g, 97, 118, 22); circle(g, 159, 118, 22); g.beginPath(); g.moveTo(128, 140); g.lineTo(142, 166); g.lineTo(114, 166); g.fill(); for (const x of [107, 128, 149]) line(g, 6, [x, 190], [x, 216]); g.restore(); } },
];
