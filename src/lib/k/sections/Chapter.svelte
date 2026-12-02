<script lang="ts">
	/**
	 * One chapter of the home page: the kinetic heading, the role, place and dates down the side, the
	 * display phrase set big, then the prose. The phrase is lifted from the prose, so screen readers
	 * skip it. Its words rise out of their masks and ink up once, when it first shows (the same
	 * one-shot reveal as the headings). Chapters with a scroll scene leave the phrase to the scene.
	 */
	import { asset, resolve } from '$app/paths';
	import Head from '../Head.svelte';
	import Tx from '../Tx.svelte';
	import { reveal } from '../reveal';
	import type { Cover } from '../../projects';
	import type { Chapter } from './chapters';

	let {
		c,
		big = true,
		first = false,
		figure
	}: {
		c: Chapter;
		/** Set the display phrase here (false when a scene sets it). */
		big?: boolean;
		/** First chapter under a group label: sits closer to it. */
		first?: boolean;
		figure?: Cover & { credit: string };
	} = $props();

	const words = $derived(big && c.display ? c.display.split(' ') : []);
	const page = $derived(c.project ? resolve(`/projects/${c.project}`) : undefined);
</script>

<section id={c.id} class="chap wrap" class:first aria-labelledby="h-{c.id}">
	<Head n={c.n} title={c.title} id="h-{c.id}" level={3} size="l" />
	<div class="grid">
		<p class="meta label">
			{#each c.meta as m, i (i)}{#if i}<br />{/if}<Tx s={m} />{/each}
		</p>
		<div class="main">
			{#if words.length}
				<p class="disp" aria-hidden="true" use:reveal>
					{#each words as w, i (i)}<span class="m"
							><span class="hold">{w}</span><span class="ch" style:--i={i * 2}>{w}</span></span
						>{' '}{/each}
				</p>
			{/if}
			<div class="body">
				{#each c.body as s (s)}<p><Tx {s} /></p>{/each}
			</div>
		</div>
		{#if page || figure}
			<div class="extra">
				{#if page}
					<p><a class="btn" href={page}>More on {c.title} <span aria-hidden="true">→</span></a></p>
				{/if}
				{#if figure}
					<figure class="fig">
						<div class="crop">
							<img
								src={asset(figure.src)}
								alt={figure.alt}
								width={figure.width}
								height={figure.height}
								loading="lazy"
							/>
						</div>
						<figcaption class="label">{figure.credit}</figcaption>
					</figure>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.chap {
		padding-top: clamp(56px, 8vh, 104px);
	}
	.chap.first {
		padding-top: clamp(28px, 5vh, 56px);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: var(--gutter);
		row-gap: 24px;
		margin-top: clamp(22px, 3vh, 36px);
	}
	.grid > * {
		grid-column: 1 / -1;
	}
	.meta {
		color: var(--ink-2);
		line-height: 1.6;
		border-top: 2px solid var(--ink);
		padding-top: 12px;
	}
	@media (min-width: 900px) {
		.grid {
			grid-template-rows: auto 1fr;
			row-gap: 28px;
		}
		.meta {
			grid-column: 1 / 4;
			grid-row: 1;
			align-self: start;
		}
		.main {
			grid-column: 4 / -1;
			grid-row: 1 / span 2;
		}
		.extra {
			grid-column: 1 / 4;
			grid-row: 2;
			align-self: start;
		}
	}

	.disp {
		max-width: 15em;
		margin-bottom: clamp(20px, 3.4vh, 36px);
		font-family: var(--display);
		font-size: clamp(36px, 4.8vw, 84px);
		font-weight: 820;
		letter-spacing: -0.045em;
		line-height: 0.94;
	}
	.m {
		display: inline-block;
		overflow: hidden;
		/* room for descenders inside the mask */
		padding-bottom: 0.12em;
		margin-bottom: -0.12em;
		vertical-align: top;
	}
	/* each word inks up in place: a hidden copy at the final weight holds its width, so the
	   phrase wraps the same while it reveals and nothing below it moves */
	.m {
		position: relative;
	}
	.hold {
		visibility: hidden;
	}
	.ch {
		display: inline-block;
		position: absolute;
		left: 0;
		top: 0;
	}

	.body {
		max-width: 40em;
	}
	.body p + p {
		margin-top: 1em;
	}
	@media (min-width: 1200px) {
		.body {
			max-width: none;
			columns: 2;
			column-gap: var(--gutter);
		}
		.body p {
			break-inside: avoid;
		}
	}

	.extra {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.fig {
		margin: 0;
		max-width: 440px;
	}
	.crop {
		overflow: hidden;
		aspect-ratio: 4 / 3;
		background: var(--paper-2);
	}
	.crop img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 45%;
	}
	.fig figcaption {
		margin-top: 8px;
		color: var(--ink-2);
		text-transform: none;
		letter-spacing: 0.02em;
	}
</style>
