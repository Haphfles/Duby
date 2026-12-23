// Bundles everything into one double-clickable HTML file.
import { build } from 'esbuild'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = process.argv[2] ?? root; fs.mkdirSync(out, { recursive: true });
const r = await build({ entryPoints: [path.join(root, 'src/main.js')], bundle: true, format: 'esm', minify: true, write: false, loader: { '.glb': 'binary' }, legalComments: 'inline', target: 'es2022' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); const html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8').replace('<!--APP-->', () => '<script type="module">\n' + js + '\n</script>');
fs.writeFileSync(path.join(out, 'index.html'), html); console.log((html.length / 1e6).toFixed(2) + ' MB', path.join(out, 'index.html'));
