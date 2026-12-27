// The weather in Dublin, São Paulo and Natal, each asked for once every ten minutes and handed to everybody.
// Weather: Open-Meteo (CC BY 4.0), or MET Norway (CC BY 4.0) when that does not answer
const air = (lat, lon, tz) => `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility&timezone=${encodeURIComponent(tz)}`, sea = (lat, lon, tz) => `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,wave_direction,wave_period,sea_surface_temperature,sea_level_height_msl&hourly=sea_level_height_msl&forecast_hours=3&timezone=${encodeURIComponent(tz)}`, met = (lat, lon) => `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`;
const place = (lat, lon, tz, slat, slon) => ({ air: air(lat, lon, tz), sea: sea(slat, slon, tz), met: met(lat, lon) });
// São Paulo has no sea of its own, so it borrows the one at Santos
export const SPOTS = { dub: place(53.3498, -6.2603, 'Europe/Dublin', 53.30, -5.95), sp: place(-23.5505, -46.6333, 'America/Sao_Paulo', -24.10, -46.20), rn: place(-5.7945, -35.2110, 'America/Fortaleza', -5.80, -35.05) };
const KEEP = 6e5, OLD = 3 * 36e5, HEAD = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };
const get = async u => { const r = await fetch(u, { headers: { 'user-agent': 'beforeidie.live Dublin in miniature' }, signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
// the same words as Open-Meteo uses
const code = s => /thunder/.test(s) ? 95 : /snow/.test(s) ? 73 : /sleet/.test(s) ? 66 : /lightrain/.test(s) ? 61 : /heavyrain/.test(s) ? 65 : /rain/.test(s) ? 63 : /fog/.test(s) ? 45 : /^clearsky/.test(s) ? 0 : /^fair/.test(s) ? 1 : /^partly/.test(s) ? 2 : 3;
export function norway(m) { const l = m.properties.timeseries, now = Date.now(), t = l.filter(q => Date.parse(q.time) <= now).pop() ?? l[0], d = t.data.instant.details, h = t.data.next_1_hours, s = h?.summary?.symbol_code ?? '', mm = h?.details?.precipitation_amount ?? 0, snow = /snow/.test(s); return { current: { interval: 3600, temperature_2m: d.air_temperature, precipitation: mm, snowfall: snow ? mm : 0, weather_code: code(s), cloud_cover: d.cloud_area_fraction, wind_speed_10m: d.wind_speed * 3.6, wind_direction_10m: d.wind_from_direction } }; }
const all = Object.fromEntries(Object.keys(SPOTS).map(k => [k, { air: null, sea: null, airAt: 0, seaAt: 0, busy: null }]));
async function ask(k) {
  const now = Date.now(), S = SPOTS[k], last = all[k], jobs = []; if (now - last.airAt > KEEP) jobs.push(get(S.air).then(a => { if (!a.current) throw 0; return a; }).catch(() => get(S.met).then(norway)).then(a => { last.air = a; last.airAt = now; })); if (now - last.seaAt > KEEP) jobs.push(get(S.sea).then(a => { last.sea = a; last.seaAt = now; }));
  await Promise.allSettled(jobs); if (now - last.airAt > OLD) last.air = null; if (now - last.seaAt > OLD) last.sea = null;
}
export async function weather(req) {
  const q = new URL(req.url).searchParams.get('at'), k = Object.hasOwn(SPOTS, q ?? '') ? q : 'dub', last = all[k]; const box = globalThis.caches?.default, key = new Request(new URL('/weather?at=' + k, req.url)), hit = await box?.match(key).catch(() => null); if (hit) return hit;
  await (last.busy ??= ask(k).finally(() => { last.busy = null; })); const whole = last.air && last.sea, r = new Response(JSON.stringify({ at: k, air: last.air, sea: last.sea }), { headers: { ...HEAD, 'cache-control': `public, max-age=${whole ? 300 : 20}` } }); if (whole) await box?.put(key, r.clone()).catch(() => { }); return r;
}
