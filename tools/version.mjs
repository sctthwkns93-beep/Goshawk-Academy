// Stamps the app with a version, so an open or installed copy can tell that a newer one is live.
// Run before every push:  node tools/version.mjs
// Writes js/version.js (what the running app is) and version.json (what is on the website).
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));

// The number shown on the main menu: one higher than the live app's, so it goes up once a release.
// For a big release, give the number: node tools/version.mjs 1.0.00 (the menu shows it as v1.0).
// After that it goes up as v1.0.01, v1.0.02 and so on, always at least two digits (Scott).
const chosen = /^\d+\.\d+\.\d+$/.test(process.argv[2] || '') ? process.argv[2] : null;
try {
  const live = execSync('git show origin/main:js/release.js', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const [, start, last] = live.match(/'(\d+\.\d+)\.(\d+)'/);
  writeFileSync('js/release.js', live.replace(/'\d+\.\d+\.\d+'/, `'${chosen || `${start}.${String(Number(last) + 1).padStart(2, '0')}`}'`));
} catch { /* the live app has no number yet: keep the one in the file */ }

function walk(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => walk(join(path, name)));
}

const files = ['index.html', 'offline.html', 'sw.js', 'manifest.webmanifest', 'favicon.ico', 'css', 'js', 'img', 'fonts', 'audio']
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
