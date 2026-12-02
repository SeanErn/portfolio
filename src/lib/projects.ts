/**
 * The project index. Adding a project is one entry here (newest first), plus a page under
 * src/routes/projects/<slug>/ when it has one (set `page` to its route).
 * Titles, summaries and dates are verbatim from COPY.md's PROJECTS_INDEX, or COPY-ADD.md's
 * PROJECTS_INDEX_UPDATES where that has a newer entry.
 */
import type { asset } from '$app/paths';
import type { RouteId } from '$app/types';
import { copy, metaAdd, type Line } from './k/copy.gen';

/** A file under static/, as asset() takes it. */
export type AssetPath = Parameters<typeof asset>[0];

export type Cover = {
	/** Path under static/, without a leading slash. */
	src: AssetPath;
	alt: string;
	width: number;
	height: number;
	/** How far the index crops in on it (the KiCad renders have wide margins). */
	zoom?: number;
	/** Shown under it, for a photo someone else took. */
	credit?: string;
};

export type Project = {
	slug: string;
	title: string;
	summary: string;
	/** "Dates · role or status" line, as written. */
	dates: string;
	tags: string[];
	cover?: Cover;
	/** The Discovery Project Feature. */
	featured?: boolean;
	/** Its own page, for resolve(). */
	page?: RouteId;
};

/** An index entry's summary and dates: the two lines under its ### heading. */
const at = (lines: Line[], title: string) => {
	const i = lines.findIndex((l) => l.t === 'h3' && l.s.startsWith(title));
	return { summary: lines[i + 1].s, dates: lines[i + 2].s };
};
const pi = copy.PROJECTS_INDEX;
const up = copy.PROJECTS_INDEX_UPDATES;

/** Shared with the project pages, so the index and the page show the same picture. */
export const covers = {
	questnav: {
		src: 'projects/questnav/questnav-5152-closeup-1440.webp',
		alt: "A white Meta Quest headset held in a red mount with black zip ties on FRC Team 5152's robot, its front cameras facing out, with an Ethernet cable plugged in below it and an orange light behind it.",
		width: 1440,
		height: 960,
		zoom: 1.04,
		credit: 'Photo by FRC Team 5152.'
	},
	frc: {
		src: 'projects/frc-5152/frc-5152-code-split.svg',
		alt: 'Diagram of how the robot code is split. A subsystem talks to one hardware interface. Behind the interface are two versions: a real one for the motors and sensors on the robot, and a simulated one that runs on a laptop.',
		width: 1100,
		height: 641
	}
} satisfies Record<string, Cover>;

export const projects: Project[] = [
	{
		slug: 'calccharger',
		title: 'CalcCharger',
		...at(pi, 'CalcCharger'),
		tags: ['PCB design', 'KiCad', 'USB-C'],
		cover: {
			// the KiCad render with its lavender background keyed out (the same cut-out the project page's
			// Figure 1 uses), so the board sits on the page in both schemes
			src: 'projects/calccharger/calccharger-top.webp',
			alt: 'KiCad render of the top of the CalcCharger board, a small dark green rectangle. U1, the static protection chip, sits in the middle, with C1 and C2 beside it, R1 and R2 at the right, and SEAN ERNSTES CalcCharger A on the silkscreen.',
			width: 673,
			height: 310
		},
		featured: true,
		page: '/projects/calccharger'
	},
	{
		slug: 'questnav',
		title: 'QuestNav',
		...at(up, 'QuestNav'),
		tags: ['Unity/C#', 'Java', 'Vue', 'Visual SLAM', 'Open source'],
		cover: covers.questnav,
		page: '/projects/questnav'
	},
	{
		slug: 'frc-5152',
		title: 'FRC Team 5152 robot software',
		...at(up, 'FRC Team 5152'),
		tags: ['Java', 'WPILib', 'Computer vision'],
		cover: covers.frc,
		page: '/projects/frc-5152'
	}
];

export const projectsIntro = pi[0].s;

/**
 * A project page's copy block (QUESTNAV_PAGE, FRC5152_PAGE) and its META_ADD entry: the # title,
 * the intro paragraphs before the first ###, one entry per ### section, and the ### Display phrase
 * for its title scene. The ### Figures notes are for designers, so they're left out of the
 * sections; `figure(n)` returns the caption written for figure n.
 */
export function projectPage(key: string, path: RouteId) {
	const sections: { title: string; lines: string[] }[] = [];
	const intro: string[] = [];
	let title = '';
	let display = '';
	for (const l of copy[key]) {
		if (l.t === 'h1') title = l.s;
		else if (l.t === 'display') display = l.s;
		else if (l.t === 'h3') sections.push({ title: l.s, lines: [] });
		else (sections.at(-1)?.lines ?? intro).push(l.s);
	}
	const notes = sections.find((s) => s.title === 'Figures')?.lines ?? [];
	return {
		title,
		intro,
		display,
		sections: sections.filter((s) => s.title !== 'Figures'),
		figure: (n: number) => notes[notes.findIndex((s) => s.startsWith(`Figure ${n} · `)) + 1],
		meta: metaAdd.find((m) => m.path === path)!,
		/** Its index entry, for the dates line and tags. */
		entry: projects.find((p) => p.page === path)!
	};
}

/** Lowercase-hyphen id for a heading. */
export const slug = (s: string) =>
	s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
