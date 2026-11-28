// Lists English strings used with t()/tn()/translate() that have no French
// translation in src/i18n/fr.js. Strings passed through variables (category
// names, status labels...) are not seen here: add those to fr.js by hand.
//
//   npm run i18n:check
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import fr from '../src/i18n/fr.js';

const STR = String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")`;
const patterns = [
  new RegExp(String.raw`\b(?:t|translate)\(\s*` + STR, 'g'),
  new RegExp(String.raw`\b(?:tn|translatePlural)\([^,]+,\s*` + STR + String.raw`\s*,\s*` + STR, 'g'),
  new RegExp(String.raw`\berrorText\([^,]+,\s*` + STR, 'g'),
];
const unquote = s => s.slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"');

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(jsx?|mjs)$/.test(name) && !path.endsWith(join('i18n', 'fr.js'))) yield path;
  }
}

const missing = new Map();
for (const file of files('src')) {
  const source = readFileSync(file, 'utf8');
  for (const re of patterns) {
    for (const m of source.matchAll(re)) {
      for (const raw of m.slice(1).filter(Boolean)) {
        const key = unquote(raw);
        if (!(key in fr)) missing.set(key, file);
      }
    }
  }
}

if (missing.size) {
  console.log(`${missing.size} string(s) without a French translation:`);
  for (const [key, file] of missing) console.log(`  ${file}: ${JSON.stringify(key)}`);
  process.exit(1);
}
console.log('Every t() string has a French translation.');
