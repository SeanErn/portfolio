/**
 * The site's words, shaped for the pages. Every sentence comes verbatim from COPY.md (copy.gen.ts);
 * this file only groups the lines. UI labels the design adds live in the components.
 */
import { copy, type Line } from './copy.gen';

const ps = (lines: Line[]) => lines.filter((l) => l.t === 'p').map((l) => l.s);

/** Split a block into entries at each ### heading: { title, lines }. */
function entries(lines: Line[]) {
	const out: { title: string; lines: string[] }[] = [];
	for (const l of lines) {
		if (l.t === 'h3') out.push({ title: l.s, lines: [] });
		else out.at(-1)?.lines.push(l.s);
	}
	return out;
}

export const welcome = ps(copy.WELCOME);
export const about = ps(copy.ABOUT);

/** Each job: org, the "Role · Place · Dates" line split into parts, then its paragraphs. */
export const experience = entries(copy.EXPERIENCE).map(({ title, lines: [meta, ...body] }) => {
	const [role, place, when] = meta.split(' · ');
	return { org: title, role, place, when, body };
});

export const education = entries(copy.EDUCATION).map(({ title, lines: [meta, ...body] }) => {
	const [degree, when, gpa] = meta.split(' · ');
	return { school: title, degree, when, gpa, body };
})[0];

const sk = ps(copy.SKILLS);
export const skills = [
	{ label: sk[0], items: sk[1].split(' · ') },
	{ label: sk[2], items: sk[3].split(' · ') }
];

const ld = ps(copy.LEADERSHIP);
export const leadership = {
	intro: ld[0],
	roles: ld.slice(1, 6).map((s) => {
		const [role, span] = s.split(' · ');
		return { role, span };
	}),
	activitiesLabel: ld[6],
	activities: ld[7].split(' · ')
};

const g = ps(copy.CAREER_GOALS);
export const goals = {
	longTerm: g[0],
	bridge: g[1],
	/** The four step paragraphs. Labels are keys only; the page shows just the paragraphs, which open with them. */
	steps: [
		{ label: 'This year', text: g[2] },
		{ label: 'Next', text: g[3] },
		{ label: 'Fall 2027', text: g[4] },
		{ label: 'After that', text: g[5] }
	]
};

export const resumeText = ps(copy.RESUME)[0];

const cc = copy.FEATURE_CALCCHARGER;
const ccEntries = entries(cc.slice(2));
export const calc = {
	title: cc[0].s,
	intro: cc[1].s,
	sections: ccEntries.filter((e) => e.title !== 'Figures'),
	/** [file, caption] for each figure, in order. */
	figures: (() => {
		const f = ccEntries.find((e) => e.title === 'Figures')!.lines;
		const out: { label: string; file: string; caption: string }[] = [];
		for (let i = 0; i < f.length; i += 2) {
			const [label, file] = f[i].split(' · ');
			out.push({ label, file, caption: f[i + 1] });
		}
		return out;
	})()
};

const ct = ps(copy.CONTACT);
export const contact = {
	intro: ct[0],
	email: ct[1].replace('Email: ', ''),
	github: ct[2].replace('GitHub: ', ''),
	linkedin: ct[3].replace('LinkedIn: ', ''),
	based: ct[4]
};

/** Page sections in order: id and nav label. */
export const sections = [
	{ id: 'welcome', label: 'Welcome' },
	{ id: 'about', label: 'About' },
	{ id: 'experience', label: 'Experience' },
	{ id: 'education', label: 'Education' },
	{ id: 'skills', label: 'Skills' },
	{ id: 'leadership', label: 'Leadership' },
	{ id: 'goals', label: 'Career goals' },
	{ id: 'resume', label: 'Resume' },
	{ id: 'projects', label: 'Projects' },
	{ id: 'contact', label: 'Contact' }
] as const;

/**
 * The live site's origin, with no trailing slash. Link previews (og:image, og:url) and the canonical
 * link need absolute URLs, so this is the one place to change if the site moves to another domain.
 */
export const siteOrigin = 'https://sean.ernstes.dev';
