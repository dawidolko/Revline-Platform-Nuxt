/*
 * Post-build step: writes one small static page for every old Polish path in
 * shared/redirects.ts. Each page refreshes to the new address at once, names it
 * in a canonical link and a visible link, and carries noindex so search engines
 * follow the new address and keep the old one out of the index. Run it before
 * add-csp.mjs so the pages get the same policy as every other page.
 *
 *   node .tools/scripts/add-redirects.mjs [output-dir]
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { REDIRECTS } from '../../shared/redirects.ts';

const outDir = resolve(process.argv[2] ?? '.output/public');
const SITE = 'https://revline.dawidolko.pl';

for (const [from, to] of REDIRECTS) {
  const target = `${SITE}${to}`;
  const dir = join(outDir, from);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Revline: ta strona została przeniesiona</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${to}">
<link rel="canonical" href="${target}">
<style>body{font:1.1rem/1.5 system-ui,sans-serif;margin:3rem 1rem;max-width:40rem}a{color:#003399}</style>
</head>
<body>
<p>Ta strona jest teraz pod nowym adresem: <a href="${to}">${target}</a></p>
</body>
</html>
`,
  );
}
console.log(`${REDIRECTS.length} redirect pages written.`);
