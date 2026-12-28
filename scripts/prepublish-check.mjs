#!/usr/bin/env node
/**
 * Deterministic pre-publish check for RTS AI writing.
 *
 * Scans every Markdown file in src/content/writing/ whose frontmatter says
 * status: 'published' and fails (exit 1) with file names and line numbers when:
 *   - reviewed is not true
 *   - title is missing or outside 15-70 characters
 *   - description is missing or outside 50-160 characters
 *   - the body contains a raw "# " H1 (the layout already renders the single H1)
 *   - heading levels are skipped (for example ## followed by ####)
 *   - a Markdown image is missing alt text
 *   - a forbidden term appears (standalone banned codename, banned acronym, banned brand label)
 *   - a common AI-slop cliche appears
 *   - coverImage is set but coverAlt is missing or under 15 characters,
 *     or the coverImage file does not exist under public/
 * Drafts are listed but not checked, because they are never built.
 *
 * Usage: npm run check
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT_DIR = join(ROOT, 'src', 'content', 'writing');

const TITLE_MIN = 15, TITLE_MAX = 70;
const DESC_MIN = 50, DESC_MAX = 160;

const FORBIDDEN = [
  { re: new RegExp('\\bAn' + 'dor\\b', 'i'), label: 'standalone "' + 'An' + 'dor' + '" (write "And/Or" or "And/Or Code")' },
  { re: new RegExp('\\bBYO' + 'SAAS\\b', 'i'), label: '"' + 'BYO' + 'SAAS' + '"' },
  { re: new RegExp('\\bmas' + 'ter[\\s-]+brand\\b', 'i'), label: '"' + 'Master' + ' brand' + '"' },
];

const CLICHES = [
  /in today'?s fast[- ]paced/i,
  /\bdelve\b/i,
  /\bgame[- ]changer\b/i,
  /\brevolutioni[sz]e[sd]?\b/i,
  /\bunlock(s|ing)? the power\b/i,
  /\btapestry\b/i,
  /\bin conclusion\b/i,
  /\bin the ever[- ]evolving\b/i,
  /\bnavigat(e|ing) the landscape\b/i,
];

function listMarkdown(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listMarkdown(p));
    else if (/\.mdx?$/.test(name)) out.push(p);
  }
  return out.sort();
}

/** Minimal YAML frontmatter reader for the flat key: value fields used here. */
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') return { data: null, bodyStart: 0, lines, fmEnd: 0 };
  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') { end = i; break; }
  }
  if (end === -1) return { data: null, bodyStart: 0, lines, fmEnd: 0 };
  const data = {};
  for (let i = 1; i < end; i++) {
    const m = lines[i].match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (v === 'true') v = true;
    else if (v === 'false') v = false;
    data[m[1]] = v;
  }
  return { data, bodyStart: end + 1, lines, fmEnd: end };
}

const charLen = (s) => [...String(s)].length;

const errors = [];
const notes = [];
const err = (file, line, msg) => errors.push({ file, line, msg });

let files = [];
try { files = listMarkdown(CONTENT_DIR); } catch (e) {
  console.error('Cannot read ' + relative(ROOT, CONTENT_DIR) + ': ' + e.message);
  process.exit(1);
}

let published = 0, drafts = 0;

for (const path of files) {
  const file = relative(ROOT, path);
  const text = readFileSync(path, 'utf8');
  const { data, bodyStart, lines, fmEnd } = parseFrontmatter(text);

  if (!data) {
    err(file, 1, 'Missing or unterminated frontmatter block (--- ... ---).');
    continue;
  }
  const status = typeof data.status === 'string' ? data.status.trim() : '';
  if (status === 'draft') { drafts++; notes.push(file + ': draft, skipped (not built).'); continue; }
  if (status !== 'published') {
    err(file, 1, 'status must be "published" or "draft" (found ' + JSON.stringify(data.status ?? null) + ').');
    continue;
  }
  published++;

  if (data.reviewed !== true) {
    err(file, 1, 'reviewed must be true before publishing (found ' + JSON.stringify(data.reviewed ?? null) + ').');
  }

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) err(file, 1, 'title is missing.');
  else if (charLen(title) < TITLE_MIN || charLen(title) > TITLE_MAX)
    err(file, 1, 'title is ' + charLen(title) + ' characters; it must be ' + TITLE_MIN + '-' + TITLE_MAX + '.');

  const desc = typeof data.description === 'string' ? data.description.trim() : '';
  if (!desc) err(file, 1, 'description is missing.');
  else if (charLen(desc) < DESC_MIN || charLen(desc) > DESC_MAX)
    err(file, 1, 'description is ' + charLen(desc) + ' characters; it must be ' + DESC_MIN + '-' + DESC_MAX + ' (used as the meta description).');

  // Cover art: if coverImage is set, coverAlt must be descriptive and the file must exist under public/.
  if (typeof data.coverImage === 'string' && data.coverImage.trim() !== '') {
    const cover = data.coverImage.trim();
    const alt = typeof data.coverAlt === 'string' ? data.coverAlt.trim() : '';
    const fmLine = (key) => { for (let i = 1; i < fmEnd; i++) if (lines[i].startsWith(key + ':')) return i + 1; return 1; };
    if (!alt) err(file, fmLine('coverImage'), 'coverImage is set but coverAlt is missing. Add a coverAlt of at least 15 characters.');
    else if (charLen(alt) < 15) err(file, fmLine('coverAlt'), 'coverAlt is ' + charLen(alt) + ' characters; it must be at least 15.');
    const rel = cover.replace(/^\/+/, '');
    const target = join(ROOT, 'public', rel);
    if (/^https?:/i.test(cover) || rel.split('/').includes('..')) err(file, fmLine('coverImage'), 'coverImage must be a local path under public/, e.g. /images/writing/name.png (found ' + JSON.stringify(cover) + ').');
    else if (!existsSync(target)) err(file, fmLine('coverImage'), 'coverImage file not found: public/' + rel + '.');
  } else if (typeof data.coverAlt === 'string' && data.coverAlt.trim() !== '') {
    err(file, 1, 'coverAlt is set but coverImage is missing.');
  }

  for (let i = 1; i < fmEnd; i++) {
    for (const f of FORBIDDEN) if (f.re.test(lines[i])) err(file, i + 1, 'Forbidden term in frontmatter: ' + f.label + '.');
  }

  let inFence = false;
  let prevLevel = 1; // the layout renders the page H1
  for (let i = bodyStart; i < lines.length; i++) {
    const raw = lines[i];
    const lineNo = i + 1;
    if (/^\s*(```|~~~)/.test(raw)) { inFence = !inFence; continue; }
    if (inFence) continue;

    const h = raw.match(/^\s{0,3}(#{1,6})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      if (level === 1) err(file, lineNo, 'Raw "# " H1 in the body. The layout already renders the title as the single H1; start sections at ##.');
      else if (level > prevLevel + 1) err(file, lineNo, 'Skipped heading level: h' + prevLevel + ' followed by h' + level + '.');
      if (level > 1) prevLevel = level;
    }
    if (/^\s{0,3}=+\s*$/.test(raw) && i > bodyStart && lines[i - 1].trim() !== '')
      err(file, lineNo, 'Setext H1 (underlined with "=") in the body. The layout already renders the single H1.');

    const imgRe = /!\[([^\]]*)\]\(([^)]*)\)|!\[([^\]]*)\]\[([^\]]*)\]/g;
    let m;
    while ((m = imgRe.exec(raw))) {
      const alt = (m[1] ?? m[3] ?? '').trim();
      if (!alt) err(file, lineNo, 'Image is missing alt text: ' + m[0]);
    }
    const htmlImg = /<img\b[^>]*>/gi;
    while ((m = htmlImg.exec(raw))) {
      if (!/\balt\s*=\s*["'][^"']+["']/i.test(m[0])) err(file, lineNo, 'HTML <img> is missing alt text.');
    }

    for (const f of FORBIDDEN) if (f.re.test(raw)) err(file, lineNo, 'Forbidden term: ' + f.label + '.');

    const seen = new Set();
    for (const c of CLICHES) {
      const hit = raw.match(c);
      if (hit && !seen.has(hit[0].toLowerCase())) {
        seen.add(hit[0].toLowerCase());
        err(file, lineNo, 'AI-slop cliche: "' + hit[0] + '". Rewrite it in plain, specific language.');
      }
    }
  }
}

console.log('Pre-publish check: ' + files.length + ' Markdown file(s) in src/content/writing/ (' + published + ' published, ' + drafts + ' draft).');
for (const n of notes) console.log('  - ' + n);

if (errors.length) {
  console.error('\nFAILED: ' + errors.length + ' problem(s) found.\n');
  for (const e of errors) console.error('  ' + e.file + ':' + e.line + '  ' + e.msg);
  console.error('\nFix the problems above, then run "npm run check" again. Nothing should be published until this passes.');
  process.exit(1);
}
console.log('\nPASSED: every published piece is reviewed and meets the metadata, structure, alt-text, terminology, and plain-language rules.');
