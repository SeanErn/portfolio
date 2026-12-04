/**
 * Everything the page says about Sean, straight from the resume (Oct 2026) plus Speechify.
 * Chapters read their facts from here; chapter-specific microcopy lives in the chapter itself.
 */

export const person = {
	name: 'Sean Ernstes',
	headline: 'Computer engineering student at Georgia Tech',
	location: 'Kalamazoo, MI and Atlanta, GA',
	email: 'seanern@gatech.edu',
	github: 'https://github.com/SeanErn',
	linkedin: 'https://www.linkedin.com/in/seanernstes',
	seeking: 'software engineering, SoC, chip and PCB design co-ops or internships starting fall 2027'
};

/** Reference designators double as chapter ids and nav labels, silkscreen-style. */
export const chapters = [
	{ id: 'speechify', ref: 'U1', label: 'Speechify' },
	{ id: 'questnav', ref: 'U2', label: 'QuestNav' },
	{ id: 'frc', ref: 'U3', label: 'FRC 5152' },
	{ id: 'cfa', ref: 'U4', label: 'Chick-fil-A' },
	{ id: 'otsego', ref: 'U5', label: 'Otsego IT' },
	{ id: 'gatech', ref: 'U6', label: 'Georgia Tech' },
	{ id: 'skills', ref: 'U7', label: 'Skills' },
	{ id: 'bom', ref: 'U8', label: 'Leadership' },
	{ id: 'contact', ref: 'U9', label: 'Contact' }
] as const;

export type ChapterId = (typeof chapters)[number]['id'];

export const speechify = {
	org: 'Speechify',
	role: 'Software Engineer',
	when: 'Nov 2026 – now',
	where: 'Remote',
	notes: [
		'I helped bring Speechify\'s text-to-speech to more platforms.',
		'I built internal AI tooling and automation for the engineering teams.',
		'I set up and managed the machines and VMs that tooling runs on.'
	]
};

export const questnav = {
	org: 'QuestNav',
	role: 'Lead Maintainer',
	when: 'Feb 2025 – now',
	where: 'Remote',
	notes: [
		'I designed the cross-platform VSLAM pipeline (Unity/C#, Java and Vue) that lets robots use a Meta Quest 3 or 3S to track where they are.',
		'The project has 140+ stars, 80+ forks and 400+ commits across 20+ releases, and FRC teams around the world use it in their robot code.',
		'It started as a tool for FIRST Robotics teams, and people now use it on other robots too.',
		'I built the GitHub Actions CI/CD that builds and releases it along with its docs.'
	],
	stats: { stars: '140+', forks: '80+', commits: '400+', releases: '20+' }
};

export const frc = {
	org: 'FRC 5152',
	role: 'Software Team Lead',
	when: 'Oct 2022 – May 2026',
	where: 'Otsego, MI',
	notes: [
		'I started teaching myself Java in 7th grade on an FTC team, and picked up WPILib from there.',
		'I joined in October 2022 and worked up to software lead over four seasons.',
		'I trained a team of seven so the work could keep going after I left.',
		'I programmed our autonomous and vision systems, and in that time the team earned 12+ awards and qualified for the FIRST World Championship twice.'
	],
	stats: { seasons: 4, team: 7, awards: '12+', worlds: 2 },
	/** Seasons as FRC game years. */
	seasons: ['2023', '2024', '2025', '2026']
};

export const cfa = {
	org: 'Chick-fil-A',
	role: 'Manager in Training (Shift Leader)',
	when: 'Jul 2023 – Nov 2026',
	where: 'Kalamazoo, MI',
	notes: [
		'I positioned and ran a crew of 15 during peak hours, serving 500+ guests a day while keeping speed of service under five minutes.',
		'I trained new hires on food safety.',
		'I was the one who sorted out equipment, staffing and order problems during a rush.'
	],
	stats: { crew: 15, guestsPerDay: '500+', serviceMinutes: 5, trained: 2, inspection: '100%', satisfaction: '88%+' }
};

export const otsego = {
	org: 'Otsego Public Schools',
	role: 'IT Intern',
	when: 'Jun – Aug 2022',
	where: 'Otsego, MI',
	notes: [
		'On a four-person IT team, I helped deploy 2,200+ Chromebooks across five schools in eight weeks.',
		'I used an Arduino tool that typed the enrollment steps into each Chromebook, which made enrollment about 12 times faster.',
		'I tagged every device and logged it into a central inventory database.'
	],
	stats: { devices: 2200, schools: 5, weeks: 8, team: 4, speedup: 12 }
};

export const gatech = {
	org: 'Georgia Institute of Technology',
	short: 'Georgia Tech',
	degree: 'B.S. Computer Engineering',
	when: 'Jun 2026 – expected 2030',
	gpa: '4.0',
	coursework: ['Digital Systems Design', 'Object-Oriented Programming (planned, summer 2027)'],
	teams: ['Chi Phi Fraternity']
};

export const skills = {
	technical: [
		'Java and WPILib (four seasons of FRC robot code)',
		'Object-oriented programming (Java and C#)',
		'C# and Unity (the QuestNav headset app)',
		'Visual SLAM, sensor fusion and Kalman filtering (how QuestNav tracks a robot)',
		'Computer vision (AprilTags in QuestNav and FRC)',
		'Autonomous systems (FRC autonomous routines)',
		'Protocol Buffers (QuestNav\'s headset-to-robot messages)',
		'Git and CI/CD (QuestNav\'s release pipeline)',
		'PCB design in KiCad (CalcCharger)',
		'Database administration'
	],
	professional: [
		'Team leadership (trained FRC 5152\'s software team of seven)',
		'Software project management (QuestNav releases and docs)',
		'Running a shift (a crew of 15 at Chick-fil-A)',
		'Coaching and onboarding (new hires at Chick-fil-A)'
	]
};

export const leadership = [
	{ qty: '4 yr', item: 'Student Council Representative' },
	{ qty: '4 yr', item: 'Class Officer' },
	{ qty: '4 yr', item: 'FIRST Robotics Programming Team Captain' },
	{ qty: '3 yr', item: 'Chick-fil-A Shift Leader' },
	{ qty: '2 yr', item: 'QuestNav Lead Maintainer' }
];

export const activities = [
	'FIRST Robotics',
	'Boy Scouts (Eagle Scout, 2025)',
	'Tennis',
	'National Honor Society',
	'Student Council',
	'Chi Phi Fraternity',
	'GT Propulsive Landers (avionics)'
];

/** The PDF resume served from static/ (the current one, with Speechify). */
export const resumePdf = 'Sean_Ernstes_Resume.pdf';
