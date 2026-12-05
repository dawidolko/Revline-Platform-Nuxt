/*
 * Unit tests of the post-build HTML insertion: text holding $&, $', $` or $1
 * goes into the page literally and never splices other parts of the page in.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prependToHead, replaceOnce } from '../../.tools/scripts/lib/inject.ts';

const page =
  '<!doctype html><html lang="pl"><head data-x="1"><title>T</title></head><body></body></html>';
const data = "policy $' and $& and $` and $1";

test('tags go right after <head> exactly as given', () => {
  const html = prependToHead(page, `<meta content="${data}">`);
  assert.equal(
    html,
    `<!doctype html><html lang="pl"><head data-x="1"><meta content="${data}"><title>T</title></head><body></body></html>`,
  );
  assert.equal(html.match(/<html/g)?.length, 1);
});

test('replaceOnce inserts replacement patterns literally', () => {
  assert.equal(replaceOnce(page, '<body>', `<body>${data}`).includes(`<body>${data}</body>`), true);
  assert.equal(
    replaceOnce(page, /<title>T<\/title>/, data).includes(`<head data-x="1">${data}</head>`),
    true,
  );
});
