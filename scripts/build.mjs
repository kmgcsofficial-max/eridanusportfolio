import { build } from 'esbuild';
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { routes } from '../shared/seo.js';

const single = process.argv.includes('--single');
const out = 'dist';
// Unpublished projects must never reach the browser bundle.
const published = { name: 'published', setup(b) { b.onLoad({ filter: /shared[\\/]content\.json$/ }, async a => {
  const c = JSON.parse(await readFile(a.path, 'utf8'));
  c.projects = c.projects.filter(p => p.published);
  return { contents: JSON.stringify(c), loader: 'json' };
}); } };
const result = await build({
  entryPoints: { app: 'client/src/main.jsx' }, bundle: true, minify: true, format: 'esm', jsx: 'automatic',
  outdir: out, write: false, plugins: [published], logLevel: 'warning',
  define: { 'process.env.NODE_ENV': '"production"', SINGLE_FILE: String(single) },
  nodePaths: process.env.NODE_PATH ? [process.env.NODE_PATH] : []
});
const js = result.outputFiles[0].text;
const css = await readFile('client/src/styles.css', 'utf8');
const html = await readFile('client/index.html', 'utf8');
if (single) {
  await mkdir('preview', { recursive: true });
  await writeFile('preview/eridanus-preview.html', html
    .replace(/<link rel="icon"[^>]*>/, '')
    .replace('<link rel="stylesheet" href="/app.css">', () => `<style>${css}</style>`)
    .replace('<script type="module" src="/app.js"></script>', () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`));
} else {
  await rm(out, { recursive: true, force: true });
  await cp('client/public', out, { recursive: true });
  await writeFile(`${out}/app.js`, js);
  await writeFile(`${out}/app.css`, css);
  await writeFile(`${out}/index.html`, html);
}
console.log('built', single ? 'preview' : 'dist', Math.round(js.length / 1024) + ' kB js', Object.keys(routes({})).length + ' static routes');
