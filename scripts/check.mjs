#!/usr/bin/env node
// Repository checks for colony-devkit. Node built-ins only: no package.json, no install step.
//
//   node scripts/check.mjs            run every check
//   node scripts/check.mjs json links run the named checks
//
// Checks: json, skills, public, links, tools, version, plugin. Exits 1 when any finding is reported.
// Set CHECK_BASE to a base ref (CI uses origin/<base branch>) to also require a version bump
// whenever plugins/colony/ changes.

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, normalize } from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

/** Tracked plus untracked-but-not-ignored files, relative to the repository root. */
const files = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
  { cwd: root, encoding: 'utf8' },
)
  .split('\0')
  .filter((f) => f && existsSync(join(root, f)));

const read = (f) => readFileSync(join(root, f), 'utf8');
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** Every *.json file parses. */
function json() {
  const out = [];
  for (const f of files.filter((f) => f.endsWith('.json'))) {
    try {
      JSON.parse(read(f));
    } catch (err) {
      out.push(`${f}: invalid JSON: ${err.message}`);
    }
  }
  return out;
}

/** Every SKILL.md opens with frontmatter carrying a valid name and a description. */
function skills() {
  const out = [];
  for (const f of files.filter((f) => basename(f) === 'SKILL.md')) {
    const fm = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(read(f));
    if (!fm) {
      out.push(`${f}:1: missing YAML frontmatter`);
      continue;
    }
    const field = (key) => new RegExp(`^${key}:[ \\t]*(.*)$`, 'm').exec(fm[1])?.[1].trim() ?? '';
    const name = field('name').replace(/^['"]|['"]$/g, '');
    if (!name) out.push(`${f}: frontmatter has no name`);
    else if (!/^[a-z0-9-]{1,64}$/.test(name))
      out.push(`${f}: name "${name}" must be lowercase letters, digits and hyphens (max 64)`);
    if (!field('description')) out.push(`${f}: frontmatter has no description`);
  }
  return out;
}

// Credentials and private material that must never reach a public repository.
const SECRET_PATTERNS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/sk-ant-[A-Za-z0-9_-]{20,}/, 'Anthropic API key'],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, 'GitHub token'],
  [/\bgithub_pat_[A-Za-z0-9_]{22,}\b/, 'GitHub fine-grained token'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key'],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}\b/, 'Slack token'],
  [/Bearer\s+[A-Za-z0-9._~+/=-]{24,}/, 'bearer token'],
];

// Private repositories this public repository must not reference (see .colony/conventions.md),
// stored as SHA-256 hashes of the lowercased name ("name" or "owner/name") so that this file does
// not name them itself. To add one:
//   node -e "console.log(require('node:crypto').createHash('sha256').update(process.argv[1].toLowerCase()).digest('hex'))" <name>
const PRIVATE_REFERENCE_HASHES = new Set([
  '53c49171a04ef60160f84662b86050ac86ba21cbdfaeee8606dcda5748e2be7c',
  '55f8203be5374cdaec38817c8d417a72a472fdb5a6557ae71131eb8ffdfda17b',
]);

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

/** The first token in `text` (a name or owner/name, or either part of owner/name) on the private list. */
function findPrivateReference(text) {
  for (const m of text.matchAll(/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?/g)) {
    const token = m[0].replace(/[._-]+$/, '');
    const candidates = [token, ...(token.includes('/') ? token.split('/') : [])];
    if (candidates.some((c) => PRIVATE_REFERENCE_HASHES.has(sha256(c.toLowerCase()))))
      return { index: m.index, match: token };
  }
  return null;
}

/** No credentials and no references to private repositories. */
function publicSafety() {
  const out = [];
  for (const f of files) {
    if (f === 'scripts/check.mjs' || f === 'LICENSE') continue;
    let text;
    try {
      text = read(f);
    } catch {
      continue;
    }
    if (text.includes('\0')) continue; // binary
    for (const [re, label] of SECRET_PATTERNS) {
      const m = re.exec(text);
      if (m) out.push(`${f}:${lineOf(text, m.index)}: looks like a ${label}`);
    }
    const ref = findPrivateReference(text);
    if (ref) out.push(`${f}:${lineOf(text, ref.index)}: references a private repository ("${ref.match}")`);
  }
  return out;
}

/** Relative links and images in Markdown point at files that exist. */
function links() {
  const out = [];
  for (const f of files.filter((f) => f.endsWith('.md'))) {
    const text = read(f).replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ' '));
    for (const m of text.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      const target = m[1];
      if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) continue; // URL, anchor
      const path = decodeURIComponent(target.split('#')[0].split('?')[0]);
      if (!path) continue;
      const resolved = path.startsWith('/') ? join(root, path) : join(root, dirname(f), path);
      if (!normalize(resolved).startsWith(root) || !existsSync(resolved))
        out.push(`${f}:${lineOf(text, m.index)}: broken link "${target}"`);
    }
  }
  return out;
}

/** Every colony_* tool and colony_act action a skill names exists in scripts/colony-tools.json. */
function tools() {
  const out = [];
  const snapshot = JSON.parse(read('scripts/colony-tools.json'));
  const knownTools = new Set(snapshot.tools);
  const knownActions = new Set(Object.keys(snapshot.actions));
  const report = (f, text, index, kind, name) =>
    out.push(`${f}:${lineOf(text, index)}: unknown ${kind} "${name}"`);
  for (const f of files.filter((f) => f.startsWith('plugins/colony/skills/') && f.endsWith('.md'))) {
    const text = read(f);
    for (const m of text.matchAll(/\bcolony_[a-z_]*[a-z]\b/g))
      if (!knownTools.has(m[0])) report(f, text, m.index, 'tool', m[0]);
    for (const m of text.matchAll(/action:\s*"([^"]+)"/g))
      if (!knownActions.has(m[1])) report(f, text, m.index, 'action', m[1]);
    if (f === 'plugins/colony/skills/mayor/references/actions.md') {
      let offset = 0;
      for (const line of text.split('\n')) {
        const cell = /^\|\s*`([^`]+)`\s*\|/.exec(line);
        if (cell && !knownActions.has(cell[1])) report(f, text, offset, 'action', cell[1]);
        offset += line.length + 1;
      }
    }
  }
  return out;
}

const MANIFEST = 'plugins/colony/.claude-plugin/plugin.json';
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** Compare two x.y.z versions: negative, zero or positive. */
const compareVersions = (a, b) => {
  const [pa, pb] = [a, b].map((v) => v.split('.').map(Number));
  return pa[0] - pb[0] || pa[1] - pb[1] || pa[2] - pb[2];
};

/**
 * The plugin carries a semver version, CHANGELOG.md's newest release section is that version,
 * and, when CHECK_BASE names a base ref, any change under plugins/colony/ raises the version.
 */
function version() {
  const out = [];
  const current = JSON.parse(read(MANIFEST)).version ?? '';
  if (!SEMVER.test(current)) return [`${MANIFEST}: version "${current}" is not x.y.z`];

  const changelog = existsSync(join(root, 'CHANGELOG.md')) ? read('CHANGELOG.md') : '';
  const newest = /^## \[(\d+\.\d+\.\d+)\]/m.exec(changelog)?.[1];
  if (newest !== current)
    out.push(`CHANGELOG.md: newest release section is ${newest ? `[${newest}]` : 'missing'}, expected [${current}]`);

  const base = process.env.CHECK_BASE;
  if (!base) return out;
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (git('rev-parse', '--verify', '--quiet', `${base}^{commit}`).status !== 0)
    return [...out, `CHECK_BASE "${base}" does not resolve to a commit (in CI, fetch the full history)`];
  const shown = git('show', `${base}:${MANIFEST}`);
  const previous = shown.status === 0 ? (JSON.parse(shown.stdout).version ?? '') : '';
  if (!SEMVER.test(previous)) return out; // no released version on the base yet
  const diff = git('diff', '--name-only', `${base}...HEAD`, '--', 'plugins/colony/');
  if (diff.status !== 0) return [...out, `cannot diff against ${base}: ${diff.stderr.trim()}`];
  const cmp = compareVersions(current, previous);
  if (cmp < 0) out.push(`${MANIFEST}: version ${current} is lower than ${previous} on ${base}`);
  else if (cmp === 0 && diff.stdout.trim())
    out.push(`${MANIFEST}: plugins/colony/ changed but version is still ${current}; bump it and add a CHANGELOG.md section`);
  return out;
}

/** The marketplace and the plugin pass `claude plugin validate --strict`. A missing CLI is a skip, or a failure in CI. */
function plugin() {
  const out = [];
  for (const target of ['.', 'plugins/colony']) {
    const result = spawnSync('claude', ['plugin', 'validate', '--strict', target], { cwd: root, encoding: 'utf8' });
    if (result.error?.code === 'ENOENT') {
      if (process.env.CI) return ['claude CLI not found (required when CI is set)'];
      return { skip: 'claude CLI not found' };
    }
    if (result.error) {
      out.push(`validate ${target}: ${result.error.message}`);
    } else if (result.status !== 0) {
      out.push(`validate ${target}: ${(result.stderr.trim() || result.stdout.trim()) || `exit ${result.status}`}`);
    }
  }
  return out;
}

const CHECKS = { json, skills, public: publicSafety, links, tools, version, plugin };

const ALIASES = { 'public-safety': 'public' };

const requested = process.argv.slice(2).map((name) => ALIASES[name] ?? name);
const unknown = requested.filter((name) => !(name in CHECKS));
if (unknown.length) {
  console.error(`Unknown check: ${unknown.join(', ')}. Known: ${Object.keys(CHECKS).join(', ')}`);
  process.exit(2);
}

let failed = 0;
for (const name of requested.length ? requested : Object.keys(CHECKS)) {
  const findings = CHECKS[name]();
  if (!Array.isArray(findings)) {
    console.log(`skip ${name} (${findings.skip})`);
    continue;
  }
  console.log(`${findings.length ? 'FAIL' : 'ok  '} ${name}`);
  for (const finding of findings) console.log(`     ${finding}`);
  failed += findings.length;
}
process.exit(failed ? 1 : 0);
