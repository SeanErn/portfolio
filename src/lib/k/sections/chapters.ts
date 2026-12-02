/**
 * The home page's chapters, one per job plus Georgia Tech, in page order. The prose and the
 * display phrase come verbatim from COPY-ADD.md (copy.gen.ts). The role, place and dates come from
 * COPY.md's EXPERIENCE and EDUCATION rows, which the chapters replace on the home page, so each fact
 * is said once: the rows' resume lines and the education notes repeat the chapter prose, so only
 * their headings are kept here. The nav reads this list for its Experience entries.
 */
import { copy } from '../copy.gen';
import { education, experience } from '../site';

export type Chapter = {
	id: string;
	/** Index shown beside the heading. */
	n: string;
	title: string;
	/** Role, place and dates, one per line. */
	meta: string[];
	body: string[];
	/** The big type moment, left out while its sentence still has a [CHECK]. */
	display?: string;
	/** Slug of its project page. */
	project?: 'questnav' | 'frc-5152';
};

const job = (org: string) => {
	const j = experience.find((e) => e.org === org);
	return j ? [j.role, j.place, j.when] : [];
};

/** A block's paragraphs and its display phrase, if the sentence it comes from is confirmed. */
function block(key: string) {
	const lines = copy[key] ?? [];
	const body = lines.filter((l) => l.t === 'p').map((l) => l.s);
	const d = lines.find((l) => l.t === 'display')?.s;
	let display = d;
	if (d) {
		const para = body.find((s) => s.toLowerCase().includes(d.toLowerCase()));
		if (para) {
			const from = para.toLowerCase().indexOf(d.toLowerCase());
			const end = para.indexOf('.', from);
			const sentence = para.slice(from, end < 0 ? undefined : end + 1);
			if (sentence.includes('[CHECK]')) display = undefined;
		}
	}
	return { body, display };
}

export const jobs: Chapter[] = [
	{ id: 'speechify', n: '03.1', title: 'Speechify', meta: job('Speechify'), ...block('SPEECHIFY') },
	{
		id: 'questnav',
		n: '03.2',
		title: 'QuestNav',
		meta: job('QuestNav'),
		...block('QUESTNAV'),
		project: 'questnav'
	},
	{
		id: 'frc-5152',
		n: '03.3',
		title: 'FRC 5152',
		meta: job('FRC Team 5152'),
		...block('FRC5152'),
		project: 'frc-5152'
	},
	{ id: 'chick-fil-a', n: '03.4', title: 'Chick-fil-A', meta: job('Chick-fil-A'), ...block('CHICKFILA') },
	{ id: 'otsego', n: '03.5', title: 'Otsego IT', meta: job('Otsego Public Schools'), ...block('OTSEGO') }
];

export const school: Chapter = {
	id: 'georgia-tech',
	n: '04.1',
	title: 'Georgia Tech',
	// the GPA is in the prose ("I have a 4.0 so far")
	meta: [education.degree, education.when],
	...block('GEORGIATECH')
};
