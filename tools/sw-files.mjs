// Regenerates the FILES list in sw.js from the app files on disk. Run: node tools/sw-files.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function appFiles(root = '.') {
  const out = ['index.html', 'manifest.webmanifest'];
  const walk = (d) => readdirSync(join(root, d)).sort().forEach((f) => {
    const p = `${d}/${f}`;
    if (statSync(join(root, p)).isDirectory()) walk(p); else out.push(p);
  });
  ['css', 'js', 'icons'].forEach(walk);
  return out.sort();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const sw = readFileSync('sw.js', 'utf8');
  const list = ["  './',", ...appFiles().map((f) => `  './${f}',`)].join('\n');
  writeFileSync('sw.js', sw.replace(/const FILES = \[[\s\S]*?\];/, `const FILES = [\n${list}\n];`));
  console.log('sw.js: ' + appFiles().length + ' files');
}
