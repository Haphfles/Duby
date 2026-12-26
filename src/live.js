// Real Dublin: clock, sun, moon, weather and Dublin Bay sea state.
import { clamp, sm, mix } from './layout.js';
const D = Math.PI / 180, LAT = 53.33, LON = -6.2;
const { sin, cos, asin, atan2, floor, max } = Math;
const days = ms => ms / 864e5 + 2440587.5 - 2451545;
function toSky(ra, dec, d) { const lst = (280.16 + 360.9856235 * d + LON) * D, H = lst - ra, p = LAT * D; const alt = asin(sin(p) * sin(dec) + cos(p) * cos(dec) * cos(H)), az = atan2(sin(H), cos(H) * sin(p) - Math.tan(dec) * cos(p)) + Math.PI; return { alt, az, v: [cos(az) * cos(alt), sin(alt), sin(az) * cos(alt)] }; } // x north, z east
const ec = 23.4397 * D;
export function sun(ms) { const d = days(ms), M = (357.5291 + .98560028 * d) * D, L = M + (1.9148 * sin(M) + .02 * sin(2 * M)) * D + 102.9372 * D + Math.PI; return { ...toSky(atan2(sin(L) * cos(ec), cos(L)), asin(sin(ec) * sin(L)), d), L }; }
export function moon(ms) { const d = days(ms), L = (218.316 + 13.176396 * d) * D, M = (134.963 + 13.064993 * d) * D, F = (93.272 + 13.22935 * d) * D, l = L + 6.289 * D * sin(M), b = 5.128 * D * sin(F); const o = toSky(atan2(sin(l) * cos(ec) - Math.tan(b) * sin(ec), cos(l)), asin(sin(b) * cos(ec) + cos(b) * sin(ec) * sin(l)), d); o.phase = ((l - sun(ms).L) / (2 * Math.PI) % 1 + 1) % 1; return o; }
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Dublin', hour: '2-digit', minute: '2-digit' });
export const clock = ms => fmt.format(ms);
// next time today that the sun reaches a height, rising or setting (for previewing the day)
export function when(kind, now = Date.now()) {
  const h = +fmt.format(now).slice(0, 2), m = +fmt.format(now).slice(3), t0 = now - (h * 60 + m) * 6e4; if (kind === 'day') return peak(t0) - 36e5 * 1.2; if (kind === 'night') return t0 + 21.5 * 36e5;
  const want = 6 * D; let best = t0; for (let i = 0; i < 1440; i += 3) { const a = sun(t0 + i * 6e4).alt, b = sun(t0 + (i + 3) * 6e4).alt; if (kind === 'dawn' ? a < want && b >= want : a >= want && b < want) best = t0 + i * 6e4; } return best;
}
const peak = t0 => { let m = -9, k = t0; for (let i = 0; i < 1440; i += 5) { const a = sun(t0 + i * 6e4).alt; if (a > m) { m = a; k = t0 + i * 6e4; } } return k; };

const WMO = { 0: 'Clear', 1: 'Mostly clear', 2: 'Bright spells', 3: 'Overcast', 45: 'Fog', 48: 'Freezing fog', 51: 'Drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Icy drizzle', 57: 'Icy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Icy rain', 67: 'Icy rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Showers', 81: 'Showers', 82: 'Lashing', 85: 'Snow showers', 86: 'Snow showers', 95: 'Thunder', 96: 'Thunder and hail', 99: 'Thunder and hail' };
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export class Live {
  constructor() { // a typical day, until the feeds answer
    this.temp = null; this.cloud = .55; this.rain = 0; this.snow = 0; this.wind = 20; this.from = 235; this.gust = 32; this.vis = 25000; this.code = 2; this.wave = .7; this.waveFrom = 150; this.period = 4; this.seaT = null; this.tide = 0; this.rising = null; this.air = false; this.water = false; this.at = 0; this.onchange = null;
  }
  async refresh() {
    this.at = Date.now(); const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status); return r.json(); }, n = (v, d) => Number.isFinite(v) ? v : d;
    const [a, b] = await Promise.allSettled([
      get('https://api.open-meteo.com/v1/forecast?latitude=53.3498&longitude=-6.2603&current=temperature_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility&timezone=Europe%2FDublin'),
      get('https://marine-api.open-meteo.com/v1/marine?latitude=53.30&longitude=-5.95&current=wave_height,wave_direction,wave_period,sea_surface_temperature,sea_level_height_msl&hourly=sea_level_height_msl&forecast_hours=3&timezone=Europe%2FDublin')]);
    if (a.status === 'fulfilled') { const c = a.value.current, hr = 3600 / n(c.interval, 900); this.air = true; this.temp = n(c.temperature_2m, null); this.cloud = n(c.cloud_cover, 55) / 100; this.rain = n(c.precipitation, 0) * hr; this.snow = n(c.snowfall, 0) * hr; this.wind = n(c.wind_speed_10m, 20); this.from = n(c.wind_direction_10m, 235); this.gust = n(c.wind_gusts_10m, this.wind); this.vis = n(c.visibility, 25000); this.code = n(c.weather_code, 2); if (this.code >= 51 && this.code < 70 && this.rain < .3) this.rain = .3; } else this.air = false;
    if (b.status === 'fulfilled') { const c = b.value.current, h = b.value.hourly?.sea_level_height_msl ?? []; this.water = true; this.wave = n(c.wave_height, .7); this.waveFrom = n(c.wave_direction, 150); this.period = n(c.wave_period, 4); this.seaT = n(c.sea_surface_temperature, null); this.tide = clamp(n(c.sea_level_height_msl, 0), -2.4, 2.4); this.rising = h.length > 1 ? h[1] > h[0] : null; } else this.water = false;
    this.onchange?.();
  }
  step() { if (!document.hidden && Date.now() - this.at > (this.air && this.water ? 10 : 1.5) * 6e4) this.refresh(); }
  get sky() { return this.snow > 0 && this.code < 70 ? 'Snow' : WMO[this.code] ?? 'Changeable'; }
  get windName() { return COMPASS[Math.round(this.from / 45) % 8]; }
  get windV() { const a = (this.from + 180) * D; return [cos(a), sin(a)]; } // the way it blows: x north, z east
}

// the light for the moment, taken from the real sun and moon over Dublin
const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// the sky behind the island, top, middle and bottom: clear, overcast, raining, and the two ends of the day
const PAL = { day: ['#5a98d4', '#8dbfe8', '#c4e0f1'], dull: ['#94a0a9', '#afb7bc', '#c6cac9'], rain: ['#5f6a74', '#7b868e', '#969ea2'], flake: ['#a9b4c0', '#c3ccd5', '#dce1e5'], dusk: ['#5b76b5', '#d58ba9', '#f5a565'], dawn: ['#7d9fd4', '#eab0bd', '#fac791'], night: ['#0f1736', '#1f2752', '#3a3b69'], murk: ['#1b212e', '#282e3c', '#393f4d'] };
for (const k in PAL) PAL[k] = PAL[k].map(hex);
export function light(ms, L) {
  const s = sun(ms), m = moon(ms), e = s.alt / D, c = L.cloud, over = Math.pow(c, 1.8), am = s.az < Math.PI, night = 1 - sm(-7, .5, e), low = (1 - sm(5, 15, e)) * (1 - night);
  // true bearing and true height; only very high orbs are eased down so they stay in the picture
  const aim = o => { const a = o.alt / D, h = (a < 22 ? a : 22 + (a - 22) * .27) * D; return [cos(o.az) * cos(h), sin(h), sin(o.az) * cos(h)]; };
  s.dir = aim(s); m.dir = aim(m); const tab = [[-1.2, [1, .26, .08], 0], [.6, [1, .34, .12], 2.4], [4, [1, .50, .24], 6.2], [9, [1, .66, .42], 8.2], [16, [1, .80, .60], 8.6], [35, [1, .92, .80], 7.4], [62, [1, .96, .90], 7]]; let k = 0; while (k < tab.length - 2 && e > tab[k + 1][0]) k++; const q = clamp((e - tab[k][0]) / (tab[k + 1][0] - tab[k][0]), 0, 1), sunI = mix(tab[k][2], tab[k + 1][2], q) * (1 - .86 * over);
  const full = (1 - cos(m.phase * 2 * Math.PI)) / 2, up = sm(0, 7, m.alt / D), moonI = night * ((.7 + 1.9 * full) * up * (1 - .72 * over) + .22), useSun = sunI > moonI && e > -1.1, key = useSun ? s.dir : up > .12 ? m.dir : [-.45, .62, .64];
  const col = mix3(tab[k][1], tab[k + 1][1], q), keyI = useSun ? sunI : moonI, fill = mix(mix(.74, 1.05, over) * mix(1, .92, low), 1.0, night);
  // colour at sunrise and sunset needs a sun to make it: cloud takes most of it away, rain nearly all
  const wet = L.rain > 0 && !(L.snow > 0) ? sm(0, .8, L.rain) * .45 + .55 : 0, flake = L.snow > 0 ? 1 : 0, fire = low * (1 - .78 * sm(.5, .95, c)) * (1 - .7 * wet), bg = [0, 1, 2].map(i => { let v = mix3(PAL.day[i], PAL.dull[i], sm(.35, .9, c)); v = mix3(mix3(v, PAL.flake[i], flake * .8), PAL.rain[i], wet); v = mix3(v, PAL[am ? 'dawn' : 'dusk'][i], fire); return mix3(v, mix3(PAL.night[i], PAL.murk[i], max(over, wet)), night); });
  let wT = mix3([.055, .43, .43], [.09, .30, .33], over), wD = mix3([.006, .115, .160], [.012, .085, .115], over); wT = mix3(wT, [.10, .33, .40], low * .6); wT = mix3(wT, [.012, .075, .125], night); wD = mix3(wD, [.002, .012, .034], night);
  return { sun: s, moon: m, key, keyColor: useSun ? col : [.58, .72, 1], keyI, fill, sunC: col, sunOn: sm(-1.5, .8, e) * (1 - sm(.72, .95, c)), moonOn: up * night * (1 - .75 * over), bg, wT, wD, night, exposure: mix(mix(.98, 1.12, over) * mix(1, 1.1, low), 1.3, night), elev: e, hour: +clock(ms).slice(0, 2) };
}
