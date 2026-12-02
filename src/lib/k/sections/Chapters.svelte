<script lang="ts">
	/**
	 * Experience and Education as chapters. Each group opens with a small numbered h2 label (the
	 * chapters are h3s under it). Experience lists its chapters as jump links, then one chapter per
	 * job. Education is the one Georgia Tech chapter.
	 * QuestNav and FRC 5152 each end in a short scroll scene built from their display phrase. The
	 * others set theirs as big type in the chapter.
	 */
	import Chapter from './Chapter.svelte';
	import QuestNavScene from './QuestNavScene.svelte';
	import FrcScene from './FrcScene.svelte';
	import { jobs, school } from './chapters';
	import { covers } from '../../projects';

	const scenes = new Set(['questnav', 'frc-5152']);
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
	{#each jobs as c, i (c.id)}
		<Chapter
			{c}
			first={i === 0}
			big={!scenes.has(c.id)}
			figure={c.id === 'questnav' ? photo : undefined}
		/>
		{#if c.id === 'questnav'}<QuestNavScene />{/if}
		{#if c.id === 'frc-5152'}<FrcScene />{/if}
	{/each}
</section>

<section id="education" class="group" aria-labelledby="h-education">
	<div class="wrap glabel">
		<h2 class="seclabel label" id="h-education"><span>04</span>Education</h2>
	</div>
	<Chapter c={school} first />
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
		color: var(--ink-2);
		text-decoration: none;
	}
	.jump a:hover {
		color: var(--ink);
		text-decoration: underline;
	}
</style>
