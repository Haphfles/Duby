// The other games, each in its own room of this house: beforeidie.live/pipa/ shows what is at haphfles.github.io/Pipa/.
// They still live, and are updated, where they always were. Only the address people see is this one.
// A new game needs nothing here: /anything/ shows the repository of that name. Add a line only to give one a different name.
const FROM = 'https://haphfles.github.io';
const ROOMS = { pipa: 'Pipa', lukeni: 'voltadomundo', ollpheist: 'ollph-ist', typp: 'Typp' };
const NAMES = Object.fromEntries(Object.entries(ROOMS).map(([name, repo]) => [repo.toLowerCase(), name])); // the name to show for a repository
// what somebody saved at the old address comes along in the link. It never replaces anything that is already here
const MOVED = `<script>(()=>{const m=location.hash;if(!m.startsWith('#moved='))return;let h='';try{const[d,o]=JSON.parse(decodeURIComponent(m.slice(7)));if(typeof o==='string'&&/^#./.test(o))h=o;for(const k in d)if(!/^dublin-/.test(k)&&typeof d[k]==='string'&&localStorage.getItem(k)===null)localStorage.setItem(k,d[k])}catch(e){}history.replaceState(null,'',location.pathname+location.search+h)})()</script>`;
const go = (to, status = 302) => new Response(null, { status, headers: { location: to, 'cache-control': 'no-store' } });

export async function house(req, env) {
  const { pathname, search } = new URL(req.url), m = pathname.match(/^\/([\w][\w.-]*)(\/.*)?$/);
  if (!m || !/^(GET|HEAD)$/.test(req.method)) return null;
  const was = m[1].toLowerCase(), name = NAMES[was] ?? was, rest = m[2] ?? '/';
  if (name === 'duby') return go('/');
  if (name !== 'typp' && (m[1] !== name || !m[2])) return go(`/${name}${rest}${search}`);
  const from = env.GAMES ?? FROM, home = `${from}/${ROOMS[name] ?? name}`, headers = {};
  for (const h of ['range', 'if-none-match', 'if-modified-since', 'accept']) if (req.headers.has(h)) headers[h] = req.headers.get(h);
  const r = await fetch(home + rest + search, { method: req.method, headers, redirect: 'manual', cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, '300-599': 0 } } });
  const to = r.headers.get('location'); if (to) { const u = new URL(to, home + rest), a = new URL(home); return go(u.host === a.host && u.pathname.startsWith(a.pathname + '/') ? `/${name}${u.pathname.slice(a.pathname.length)}${u.search}` : u.href); }
  if (r.status === 404) return new Response('There is nothing here.\n', { status: 404 });
  const out = new Response(r.body, r); for (const h of ['x-github-request-id', 'x-served-by', 'x-proxy-cache', 'x-fastly-request-id', 'x-cache', 'x-cache-hits', 'x-timer', 'via', 'set-cookie']) out.headers.delete(h);
  if (!/text\/html/.test(out.headers.get('content-type') ?? '') || name === 'typp') return out;
  out.headers.delete('etag'); out.headers.set('cache-control', 'public, max-age=60'); let done = false;
  return new HTMLRewriter().on('head, meta, title, script, link', { element(e) { if (done) return; done = true; e.tagName === 'head' ? e.prepend(MOVED, { html: true }) : e.before(MOVED, { html: true }); } }).transform(out);
}
