<script lang="ts">
	import { onMount } from 'svelte';
	import { asset, resolve } from '$app/paths';
	import Hero from '../lib/kit/Hero.svelte';
	import Trace from '../lib/kit/Trace.svelte';
	import { registry } from '../lib/chapters/registry';
	import { chapters, person, resumePdf } from '../lib/content';

	let progress = $state(0);

	let current = $state<(typeof chapters)[number] | null>(null);

	const onScroll = () => {
		const max = document.documentElement.scrollHeight - innerHeight;
		progress = max > 0 ? scrollY / max : 0;
	};

	onMount(() => {
		// the 3D scene and canvases read theme colors at startup, so redraw when the OS flips light/dark
		const scheme = matchMedia('(prefers-color-scheme: dark)');
		const onScheme = () => location.reload();
		scheme.addEventListener('change', onScheme);
		// the chapter whose top most recently crossed the upper third of the screen
		const els = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
		const pick = () => {
			let hit: HTMLElement | null = null;
			for (const el of els) if (el.getBoundingClientRect().top < innerHeight * 0.35) hit = el;
			current = chapters.find((c) => c.id === hit?.dataset.chapter) ?? null;
		};
		pick();
		addEventListener('scroll', pick, { passive: true });
		return () => {
			removeEventListener('scroll', pick);
			scheme.removeEventListener('change', onScheme);
		};
	});
</script>

<svelte:head>
	<title>{person.name}</title>
	<meta
		name="description"
		content="Sean Ernstes: computer engineering at Georgia Tech, software engineer at Speechify, lead maintainer of QuestNav."
	/>
</svelte:head>

<svelte:window onscroll={onScroll} onresize={onScroll} />

<header class="chrome mono">
	<a href="#top" class="mark">S.Ernstes</a>
	<span class="now">
		{#if current}<b>{current.ref}</b> {current.label}{/if}
	</span>
	<span class="tools">
		<a href={resolve('/simple')}>Simple view</a>
		<a href={asset(resumePdf)} download>PDF</a>
	</span>
	<span class="pct" aria-hidden="true">
		<span class="bar"><span style:transform="scaleX({progress})"></span></span>
	</span>
</header>

<main id="top">
	<Trace />
	<Hero />
	{#each chapters as c (c.id)}
		{@const Chapter = registry[c.id]}
		<Chapter />
	{/each}
</main>

<style>
	main {
		position: relative;
		/* own stacking context, so the trace's z-index: -1 stays above the page background */
		isolation: isolate;
	}
	.chrome {
		position: fixed;
		z-index: 20;
		top: 0;
		left: 0;
		right: 0;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		padding: 14px var(--gutter);
		font-size: 11px;
		mix-blend-mode: var(--chrome-blend);
		pointer-events: none;
	}
	.chrome a {
		pointer-events: auto;
	}
	.tools {
		display: inline-flex;
		align-items: center;
		gap: 18px;
		margin-left: auto;
	}
	.tools a {
		text-decoration: none;
		border-bottom: 1px solid var(--rule);
	}
	.tools a:hover {
		color: var(--accent);
		border-color: var(--accent);
	}
	@media (max-width: 820px) {
		.now,
		.pct {
			display: none;
		}
		.tools {
			gap: 14px;
		}
	}
	.mark {
		text-decoration: none;
		font-weight: 500;
	}
	.now {
		color: var(--ink-2);
	}
	.now b {
		color: var(--accent);
		font-weight: 500;
		margin-right: 6px;
	}
	.pct {
		display: inline-flex;
		align-items: center;
	}
	.bar {
		width: 72px;
		height: 1px;
		background: var(--rule);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		background: var(--ink);
		transform-origin: left;
	}
</style>
