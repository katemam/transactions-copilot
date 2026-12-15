// Builds dist/index.html: one self-contained file with the CSS and the
// bundled JavaScript inlined, so it opens from disk or any static host.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const out = await build({ entryPoints: ['src/ui/app.js'], bundle: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = (await readFile('src/fonts.css', 'utf8')) + '\n' + (await readFile('src/styles.css', 'utf8'));
let html = await readFile('index.html', 'utf8');
html = html
  .replace(/<link rel="stylesheet" href="\.\/src\/fonts\.css">\n/, '')
  .replace(/<link rel="stylesheet" href="\.\/src\/styles\.css"><!--STYLES-->/, () => `<style>\n${css}\n</style>`)
  .replace(/<script type="module" src="\.\/src\/ui\/app\.js"><\/script><!--SCRIPT-->/, () => `<script>\n${js}</script>`);
if (html.includes('./src/')) throw new Error('build: a dev reference to ./src/ is left in dist/index.html');
await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', html);
console.log(`dist/index.html written (${(html.length / 1024).toFixed(0)} KB)`);
