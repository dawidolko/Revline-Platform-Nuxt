/*
 * Unit tests of the JSON-LD serializer: a value that tries to close the script
 * element stays inside it, no raw <, >, & or line separator survives, and the
 * escaped text parses back to the same data.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serializeJsonLd } from '../../shared/json-ld.ts';

const separators = String.fromCharCode(0x2028, 0x2029);
const hostile = `</script><script>alert(1)</script> & ${separators}`;

test('a value never closes the script element', () => {
  const text = serializeJsonLd({ '@type': 'NewsArticle', headline: hostile });
  assert.doesNotMatch(text, /<\/script/i);
  assert.doesNotMatch(text, /[<>&]/);
  assert.equal(
    [...separators].some((char) => text.includes(char)),
    false,
  );
});

test('the escaped text parses back to the original value', () => {
  assert.deepEqual(JSON.parse(serializeJsonLd({ name: hostile, list: [hostile] })), {
    name: hostile,
    list: [hostile],
  });
});
