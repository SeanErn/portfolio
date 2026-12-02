// Turns shared/COPY.md and shared/COPY-ADD.md into src/lib/k/copy.gen.ts, one entry per line, so the
// site keeps the exact wording. Both files' ## sections land in the same `copy` object, keyed by
// their ## IDs. A `### Display` heading and the line under it become one { t: 'display' } entry,
// the short phrase for that section's big type moment.
//   node scripts/gen-copy.mjs path/to/COPY.md [path/to/COPY-ADD.md]
// COPY-ADD.md defaults to the file next to COPY.md and is skipped if it doesn't exist.
import fs from 'node:fs';
import path from 'node:path';

const mainPath = process.argv[2] ?? '../shared/COPY.md';
const addPath = process.argv[3] ?? path.join(path.dirname(mainPath), 'COPY-ADD.md');

/** One file's ## sections. Text before the first ## (the designer notes) is skipped. */
function parse(src) {
	const blocks = {};
	let cur = null;
	let display = false;
	for (const raw of src.split('\n')) {
		const l = raw.trimEnd();
		if (l.startsWith('## ')) {
			cur = l.slice(3).trim();
			blocks[cur] = [];
			display = false;
			continue;
		}
		if (!cur || !l || l === '---') continue;
		if (l === '### Display') display = true;
		else if (display) {
			blocks[cur].push({ t: 'display', s: l });
			display = false;
		} else if (l.startsWith('### ')) blocks[cur].push({ t: 'h3', s: l.slice(4) });
		else if (l.startsWith('# ')) blocks[cur].push({ t: 'h1', s: l.slice(2) });
		else blocks[cur].push({ t: 'p', s: l });
	}
	return blocks;
}

/** A META block's pages: "Name (/path)", then "Title: …" and "Description: …". */
function pages(lines = []) {
	const out = [];
	for (const { s } of lines) {
		const m = s.match(/^(.*) \((\/[^)]*)\)$/);
		if (m) out.push({ page: m[1], path: m[2], title: '', description: '' });
		else if (s.startsWith('Title: ')) out.at(-1).title = s.slice(7);
		else if (s.startsWith('Description: ')) out.at(-1).description = s.slice(13);
	}
	return out;
}

const blocks = parse(fs.readFileSync(mainPath, 'utf8'));
const add = fs.existsSync(addPath) ? parse(fs.readFileSync(addPath, 'utf8')) : {};
const meta = pages(blocks.META);
const metaAdd = pages(add.META_ADD);
delete blocks.META;
delete add.META_ADD;
for (const [k, v] of Object.entries(add)) {
	if (k in blocks) throw new Error(`## ${k} is in both ${mainPath} and ${addPath}`);
	blocks[k] = v;
}

// Only the blocks a page reads ship in the site's JS, so production notes, cut chapters and unconfirmed
// claims in the copy files never go public. Add a key here when a page starts reading it.
const USED = [
	'WELCOME', 'ABOUT', 'EXPERIENCE', 'EDUCATION', 'SKILLS', 'LEADERSHIP', 'CAREER_GOALS', 'RESUME',
	'PROJECTS_INDEX', 'PROJECTS_INDEX_UPDATES', 'CONTACT', 'FEATURE_CALCCHARGER', 'GEORGIATECH',
	'QUESTNAV_PAGE', 'FRC5152_PAGE'
];
for (const k of Object.keys(blocks)) if (!USED.includes(k)) delete blocks[k];
// The figures each page actually shows (figure(n) in its +page.svelte). Every other entry in a
// ### Figures list is a designer's brief, so it's dropped (label and caption together).
const FIGURES_SHOWN = { QUESTNAV_PAGE: [2, 4], FRC5152_PAGE: [5] };
for (const [k, shown] of Object.entries(FIGURES_SHOWN)) {
	const lines = blocks[k];
	if (!lines) continue;
	for (let i = lines.length - 2; i >= 0; i--) {
		const m = /^Figure (\d+) · /.exec(lines[i].s);
		if (m && !shown.includes(+m[1])) lines.splice(i, 2);
	}
}
// Georgia Tech: the home page shows only the first paragraph, so unconfirmed lines after it stay out.
if (blocks.GEORGIATECH) blocks.GEORGIATECH = blocks.GEORGIATECH.filter((l, i) => i === 0 || !l.s.includes('[CHECK]'));
// In a ### Figures list, a figure whose caption is still a brief (it mentions Sean or carries a [CHECK])
// isn't on any page: drop its label and caption together, so figure(n) still finds the others.
for (const lines of Object.values(blocks)) {
	const at = lines.findIndex((l) => l.t === 'h3' && l.s === 'Figures');
	if (at < 0) continue;
	let i = at + 1;
	while (i < lines.length && lines[i].t !== 'h3' && lines[i].t !== 'display') {
		const label = lines[i];
		const cap = lines[i + 1];
		if (/^Figure \d+ · /.test(label.s) && cap && (/\bSean\b|\[CHECK\]/.test(cap.s) || /\[CHECK\]/.test(label.s))) lines.splice(i, 2);
		else {
			// keep the figure, minus any production note in brackets after its file name
			if (/^Figure \d+ · /.test(label.s)) label.s = label.s.replace(/\s*\(.*\)\s*$/, '');
			i += 2;
		}
	}
}

const out = `/**
 * Generated verbatim from COPY.md and COPY-ADD.md by scripts/gen-copy.mjs (one entry per line).
 * Don't edit by hand: change the copy files and regenerate, so the site keeps Sean's exact wording.
 * A 'display' entry is a section's short phrase for its big type moment (### Display in the source).
 */
export type Line = { t: 'h1' | 'h3' | 'p' | 'display'; s: string };
export type PageMeta = { page: string; path: string; title: string; description: string };

export const copy: Record<string, Line[]> = ${JSON.stringify(blocks, null, '\t')};

/** COPY.md's META: page titles and meta descriptions. */
export const meta: PageMeta[] = ${JSON.stringify(meta, null, '\t')};

/** COPY-ADD.md's META_ADD: titles and descriptions for the added project pages. */
export const metaAdd: PageMeta[] = ${JSON.stringify(metaAdd, null, '\t')};
`;
fs.writeFileSync(new URL('../src/lib/k/copy.gen.ts', import.meta.url), out);
for (const [k, v] of Object.entries(blocks))
	console.log(k, v.length, v.map((x, i) => `${i}:${x.t}:${x.s.slice(0, 36)}`).join(' | '));
console.log('meta', meta.length, 'metaAdd', metaAdd.length);
