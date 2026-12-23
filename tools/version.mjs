// Stamps the app with a version, so an open or installed copy can tell that a newer one is live.
// Run before every push:  node tools/version.mjs
// Writes js/version.js (what the running app is) and version.json (what is on the website).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));

function walk(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => walk(join(path, name)));
}

const files = ['index.html', 'offline.html', 'sw.js', 'manifest.webmanifest', 'favicon.ico', 'css', 'js', 'img', 'fonts']
  .flatMap(walk).filter((path) => path !== 'js/version.js').sort();

const hash = createHash('sha256');
for (const path of files) hash.update(path).update(readFileSync(path));
const version = hash.digest('hex').slice(0, 12);

// The files fetched afresh on update: the page, styles and code. Pictures already in use are
// checked by the app itself.
const code = [...files.filter((p) => p === 'index.html' || /^(css|js)\//.test(p)), 'js/version.js'];

writeFileSync('js/version.js', `// Written by tools/version.mjs. Do not edit by hand.\nexport const VERSION = '${version}';\n`);
writeFileSync('version.json', `${JSON.stringify({ version, files: code })}\n`);
console.log(`Version ${version} (${code.length} files of code)`);
