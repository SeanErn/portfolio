/**
 * The Short home page's work, in the full page's chapter order and with the same ids and numbers,
 * so the Nav menu's chapter links (which read chapters.ts) land on them here too.
 * - Speechify, Chick-fil-A and Otsego are compact rows: org, role/place/dates, and the first line
 *   under the job in COPY.md's EXPERIENCE (its resume line).
 * - QuestNav and FRC 5152 keep their chapter, cut to its first paragraph (FRC 5152: first two).
 * - Georgia Tech is a compact row with the first paragraph of its chapter.
 * All text is verbatim from copy.gen.ts.
 */
import { education, experience } from '../site';
import { jobs, school, type Chapter } from '../sections/chapters';

export type Row = { id: string; n: string; org: string; meta: string[]; line: string };

const job = (id: string) => jobs.find((j) => j.id === id)!;

function row(id: string, org: string): Row {
	const e = experience.find((x) => x.org === org)!;
	return { id, n: job(id).n, org, meta: [e.role, e.place, e.when], line: e.body[0] };
}

/** A chapter with only its first paragraphs. */
const cut = (c: Chapter, n = 1): Chapter => ({ ...c, body: c.body.slice(0, n) });

export const speechify = row('speechify', 'Speechify');
export const questnav = cut(job('questnav'));
// two paragraphs: the second has the sentence the swerve scene right after it is built from
export const frc = cut(job('frc-5152'), 2);
export const later = [row('chick-fil-a', 'Chick-fil-A'), row('otsego', 'Otsego Public Schools')];

export const gt: Row = {
	id: school.id,
	n: school.n,
	org: school.title,
	meta: [education.degree, education.when, education.gpa],
	line: school.body[0]
};
