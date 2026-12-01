/*
 * Scans the tracked files for credentials committed by mistake.
 *
 *   node .tools/scripts/check-secrets.mjs
 *
 * The repository is public, so a key pasted into a tracked file would be
 * readable by anyone. Revline needs no keys today; this guard keeps it that
 * way. Only tracked files are scanned, and only the first characters of a
 * finding are printed, so the check never copies a secret into a CI log.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const patterns = [
  { name: 'Groq API key', regex: /\bgsk_[A-Za-z0-9]{20,}\b/ },
  { name: 'OpenAI API key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Anthropic API key', regex: /\bsk-ant-[A-Za-z0-9-]{20,}\b/ },
  { name: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Slack token', regex: /\bxox[abpr]-[A-Za-z0-9-]{20,}\b/ },
  { name: 'Private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const skip = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|pdf|zip|gz|mp4|webm)$/i;
const self = '.tools/scripts/check-secrets.mjs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && file !== self && !skip.test(file));

const findings = [];
for (const file of files) {
  let contents;
  try {
    contents = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  for (const pattern of patterns) {
    const match = pattern.regex.exec(contents);
    if (!match) continue;
    const line = contents.slice(0, match.index).split('\n').length;
    findings.push(`${file}:${line}  ${pattern.name} (${match[0].slice(0, 6)}…)`);
  }
}

if (findings.length === 0) {
  console.log(`No credentials found in ${files.length} tracked files.`);
  process.exit(0);
}
console.error(`Possible credentials in tracked files:\n  ${findings.join('\n  ')}`);
console.error('\nRemove the value, keep it in a GitHub Actions secret, and rotate it.');
process.exit(1);
