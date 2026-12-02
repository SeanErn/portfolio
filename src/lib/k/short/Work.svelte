<script lang="ts">
	/**
	 * Experience and Education, cut down for the Short home page. Speechify, Chick-fil-A, Otsego and
	 * Georgia Tech are compact rows. QuestNav and FRC 5152 keep a chapter with its opening text and a
	 * link to their project page. The one scroll moment is the swerve scene after FRC 5152; QuestNav's
	 * phrase is set big in its chapter instead.
	 */
	import Chapter from '../sections/Chapter.svelte';
	import FrcScene from '../sections/FrcScene.svelte';
	import Row from './Row.svelte';
	import { jobs } from '../sections/chapters';
	import { covers } from '../../projects';
	import { frc, gt, later, questnav, speechify } from './rows';

	const photo = {
		...covers.questnav,
		src: 'projects/questnav/questnav-5152-closeup-800.webp',
		width: 800,
		height: 533,
		credit: 'Photo by FRC Team 5152.'
	} as const;
</script>

<section id="experience" class="group" aria-labelledby="h-experience">
	<div class="wrap glabel">
		<h2 class="seclabel label" id="h-experience"><span>03</span>Experience</h2>
		<nav class="jump" aria-label="Experience">
			<ul>
				{#each jobs as c (c.id)}<li><a class="label" href="#{c.id}">{c.title}</a></li>{/each}
			</ul>
		</nav>
	</div>
	<div class="wrap rows first">
		<Row r={speechify} />
	</div>
	<Chapter c={questnav} figure={photo} />
	<Chapter c={frc} big={false} />
	<FrcScene />
	<div class="wrap rows">
		{#each later as r (r.id)}<Row {r} />{/each}
	</div>
</section>

<section id="education" class="group" aria-labelledby="h-education">
	<div class="wrap glabel">
		<h2 class="seclabel label" id="h-education"><span>04</span>Education</h2>
	</div>
	<div class="wrap rows first">
		<Row r={gt} />
	</div>
</section>

<style>
	.glabel {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px 32px;
		padding-top: clamp(96px, 16vh, 180px);
	}
	.seclabel {
		display: flex;
		gap: 14px;
		color: var(--ink);
	}
	.seclabel span {
		min-width: 2.2em;
		color: var(--shock-text);
	}
	.jump ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 4px 0;
	}
	.jump li:not(:last-child)::after {
		content: '/' / '';
		margin: 0 10px;
		color: var(--shock-text);
	}
	.jump a {
		/* taller tap target, same look */
		display: inline-block;
		padding: 8px 0;
		margin: -4px 0;
		color: var(--ink-2);
		text-decoration: none;
	}
	.jump a:hover {
		color: var(--ink);
		text-decoration: underline;
	}
	/* the cut chapters have too little text for Chapter's two columns on wide screens (the right
	   half stayed empty), so they keep its one-column measure */
	.group :global(.chap .body) {
		columns: auto;
		max-width: 40em;
	}
	.rows.first {
		margin-top: clamp(28px, 5vh, 56px);
	}
	/* after the swerve scene, the rows pick up where the chapters left off */
	.rows:not(.first) {
		margin-top: clamp(8px, 2vh, 24px);
	}
</style>
