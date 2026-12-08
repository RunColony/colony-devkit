#!/usr/bin/env node
// Developer Certificate of Origin check (https://developercertificate.org). Node built-ins only.
//
//   node scripts/dco.mjs <head> <base>...
//
// Every commit reachable from <head> but from none of the <base> refs must carry a
// "Signed-off-by: Name <email>" trailer whose email matches the commit's author (`git commit -s`
// adds it). Merge commits and commits authored by GitHub bots (such as Dependabot) are skipped.
// Exits 1 when any commit is missing a sign-off.

import { execFileSync } from 'node:child_process';

const [head, ...bases] = process.argv.slice(2);
if (!head || !bases.length) {
  console.error('usage: node scripts/dco.mjs <head> <base>...');
  process.exit(2);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

const shas = git('rev-list', '--no-merges', head, '--not', ...bases).split('\n').filter(Boolean);
const isBot = (name, email) =>
  name.endsWith('[bot]') || /\[bot\]@users\.noreply\.github\.com$/i.test(email);

const missing = [];
let checked = 0;
for (const sha of shas) {
  const [name, email, message] = git('show', '-s', '--format=%an%x00%ae%x00%B', sha).split('\0');
  if (isBot(name, email)) continue;
  checked += 1;
  const signers = [...message.matchAll(/^Signed-off-by:[ \t]*[^<\n]*<([^>\n]+)>[ \t]*$/gim)].map(
    (m) => m[1].trim().toLowerCase(),
  );
  if (!signers.includes(email.trim().toLowerCase()))
    missing.push(`${sha.slice(0, 12)} ${name} <${email}>: ${message.split('\n')[0]}`);
}

if (missing.length) {
  console.log(`FAIL dco: ${missing.length} of ${checked} commits lack a Signed-off-by matching their author`);
  for (const line of missing) console.log(`     ${line}`);
  console.log(
    '\nSign off with `git commit -s`. To fix commits already pushed, run\n' +
      '`git rebase --signoff <base branch>` and push again with `--force-with-lease`.\n' +
      'See CONTRIBUTING.md for what signing off certifies.',
  );
  process.exit(1);
}
console.log(`ok   dco (${checked} commits checked, ${shas.length - checked} bot commits skipped)`);
