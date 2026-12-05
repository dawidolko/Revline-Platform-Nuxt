/*
 * Post-build step: inlines the small stylesheets so the first paint does not
 * wait for six requests, and adds a Content-Security-Policy and a Referrer-Policy meta
 * tag to every generated HTML page. GitHub Pages sets no headers, so the
 * policy travels in the page. Executable inline scripts are allowed by their
 * SHA-256 hash, so the policy needs neither unsafe-inline for scripts nor
 * unsafe-eval. The tags go in through prependToHead, which inserts them
 * literally, so a $& or $' in a value never splices the page.
 *
 *   node .tools/scripts/add-csp.mjs [output-dir]
 */

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { prependToHead } from './lib/inject.ts';

const outDir = resolve(process.argv[2] ?? '.output/public');
const SCRIPT = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
const DATA_TYPES = /type="(application\/json|application\/ld\+json)"/;

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'data' ? [] : pages(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function policy(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://api.nhtsa.gov",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

let count = 0;
for (const file of pages(outDir)) {
  const html = readFileSync(file, 'utf8').replace(
    /<link rel="stylesheet" href="(\/_nuxt\/[^"]+\.css)"[^>]*>/g,
    (tag, href) => {
      const css = readFileSync(join(outDir, href), 'utf8');
      return css.length < 24000 ? `<style>${css.replaceAll('url(../', 'url(/')}</style>` : tag;
    },
  );
  const hashes = new Set();
  for (const match of html.matchAll(SCRIPT)) {
    const attributes = match[1] ?? '';
    if (attributes.includes('src=') || DATA_TYPES.test(attributes) || !match[2].trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(match[2]).digest('base64')}'`);
  }
  const tags =
    `<meta http-equiv="Content-Security-Policy" content="${policy([...hashes])}">` +
    '<meta name="referrer" content="strict-origin-when-cross-origin">';
  writeFileSync(file, prependToHead(html, tags));
  count += 1;
}
console.log(`Content-Security-Policy added to ${count} pages.`);
