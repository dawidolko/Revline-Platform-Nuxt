/*
 * Literal HTML insertion for the post-build steps. String.replace with a
 * string replacement expands $&, $', $` and $1 inside the inserted text, so a
 * policy, a hash or any generated text holding those sequences could splice
 * other parts of the page into it. These helpers pass a function instead,
 * which inserts the text exactly as given.
 */

export function replaceOnce(html: string, pattern: string | RegExp, content: string): string {
  return html.replace(pattern, () => content);
}

export function prependToHead(html: string, tags: string): string {
  return html.replace(/<head([^>]*)>/, (open) => `${open}${tags}`);
}
