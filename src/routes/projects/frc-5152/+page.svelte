<script lang="ts">
	/**
	 * FRC Team 5152 robot code. A short kinetic title, then the same calm, sectioned read as the
	 * CalcCharger page: one section per heading, a contents rail that marks where you are, the four
	 * seasons as a ledger, and a drawing of how the code is split.
	 */
	import Meta from '../../../lib/k/Meta.svelte';
	import Arrow from '../../../lib/k/Arrow.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Nav from '../../../lib/k/Nav.svelte';
	import Tx from '../../../lib/k/Tx.svelte';
	import Footer from '../../../lib/k/Footer.svelte';
	import FrcTitle from './FrcTitle.svelte';
	import CodeSplit from '../../../lib/k/CodeSplit.svelte';
	import { covers, projectPage, slug } from '../../../lib/projects';
	import { reveal } from '../../../lib/k/reveal';
	import { watchFrames } from '../../../lib/kit/motion';

	const pg = projectPage('FRC5152_PAGE', '/projects/frc-5152');
	const parts = pg.sections.map((s) => ({ title: s.title, id: slug(s.title.replace(/^The /, '')) }));

	/** "2023 · Charged Up" lines, each followed by its paragraph. */
	const isSeason = (s: string) => /^\d{4} · /.test(s);
	const seasons = (lines: string[]) =>
		lines.flatMap((s, i) => {
			if (!isSeason(s)) return [];
			const [year, game] = s.split(' · ');
			return [{ year, game, text: lines[i + 1] }];
		});

	const split = covers.frc;
	/** The team's GitHub organization (public: 5152_Rebuilt, 5152_Reefscape, 5152_Crescendo, 5152_Template). */
	const teamCode = 'https://github.com/5152Alotobots';

	let current = $state('');
	onMount(() => {
		const els = parts.map((p) => document.getElementById(p.id)).filter((e): e is HTMLElement => !!e);
		let hit = '';
		return watchFrames({
			read() {
				hit = '';
				for (const el of els) if (el.getBoundingClientRect().top < innerHeight * 0.32) hit = el.id;
			},
			write() {
				if (hit !== current) current = hit;
				return false;
			}
		});
	});
</script>

<Meta title={pg.meta.title} description={pg.meta.description} type="article" image="og/frc-5152.jpg" imageAlt="The FRC Team 5152 robot code title, with the words Writing code for other people to change in big letters below it." />

<Nav here="projects" />

<main id="main">
	<FrcTitle title={pg.title} display={pg.display} dates={pg.entry.dates} />

	<div class="wrap intro">
		<p class="crumb label">
			<a href={resolve('/')}>Home</a> <span aria-hidden="true">/</span>
			<a href={`${resolve('/')}#projects`}>Projects</a> <span aria-hidden="true">/</span> FRC Team 5152
		</p>
		{#each pg.intro as s (s)}<p class="lead"><Tx {s} /></p>{/each}
		<p class="gh">
			<a class="btn" href={teamCode} rel="external">Team code on GitHub <Arrow dir="up-right" /></a>
		</p>
		<dl class="facts">
			<div><dt class="label">Team</dt><dd>FRC 5152, the Alotobots</dd></div>
			<div><dt class="label">Seasons</dt><dd>2023 through 2026</dd></div>
			<div><dt class="label">My role</dt><dd>software team lead</dd></div>
			<div><dt class="label">Code</dt><dd>Java and WPILib</dd></div>
		</dl>
	</div>

	<div class="wrap doc">
		<nav class="toc" aria-label="On this page">
			<p class="label">On this page</p>
			<ol>
				{#each parts as p, i (p.id)}
					<li>
						<a href="#{p.id}" class:on={current === p.id} aria-current={current === p.id ? 'true' : undefined}
							><span class="i">{String(i + 1).padStart(2, '0')}</span>{p.title}</a
						>
					</li>
				{/each}
			</ol>
		</nav>

		<div class="read">
			{#each pg.sections as sec, i (sec.title)}
				<section id={parts[i].id} class="part" aria-labelledby="h-{parts[i].id}">
					<p class="no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
					<h2 id="h-{parts[i].id}" class="rv nw" use:reveal>
						<span class="m"><span class="ch" style:--i={0}>{sec.title}</span></span>
					</h2>
					{#if sec.title === 'Seasons'}
						<ol class="seasons">
							{#each seasons(sec.lines) as se (se.year)}
								<li>
									<p class="yr">{se.year}</p>
									<div>
										<h3 class="label">{se.game}</h3>
										<p><Tx s={se.text} /></p>
									</div>
								</li>
							{/each}
						</ol>
					{:else}
						{#each sec.lines as s (s)}<p><Tx {s} /></p>{/each}
					{/if}

					{#if sec.title === 'The code'}
						<figure class="fig svg">
							<div class="img">
								<CodeSplit alt={split.alt} responsive />
							</div>
							<figcaption>
								<span class="label">Figure 1</span>
								<span><Tx s={pg.figure(5)} /></span>
							</figcaption>
						</figure>
					{/if}
				</section>
			{/each}

			<p class="back">
				<a class="btn fill" href={`${resolve('/')}#projects`}>All projects <Arrow /></a>
				<a class="btn" href={resolve('/projects/questnav')}>QuestNav</a>
				<a class="btn" href={teamCode} rel="external">Team code on GitHub <Arrow dir="up-right" /></a>
			</p>
		</div>
	</div>
</main>

<Footer />

<style>
	.intro {
		padding-top: clamp(56px, 10vh, 120px);
	}
	.crumb {
		color: var(--ink-2);
		margin-bottom: 24px;
	}
	.crumb a {
		display: inline-block;
		/* a taller tap area with no change to the layout */
		padding-block: 12px;
		margin-block: -12px;
		text-decoration: none;
	}
	.crumb a:hover {
		color: var(--ink);
	}
	.lead + .lead {
		margin-top: 0.8em;
	}
	.lead {
		max-width: 28em;
		font-family: var(--display);
		font-size: clamp(22px, 2.2vw, 34px);
		font-weight: 500;
		line-height: 1.25;
		letter-spacing: -0.02em;
	}
	.gh {
		margin-top: 24px;
	}
	.facts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 var(--gutter);
		margin: 48px 0 0;
	}
	@media (min-width: 900px) {
		.facts {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.facts div {
		padding: 14px 0 18px;
		border-top: 2px solid var(--ink);
	}
	.facts dt {
		color: var(--ink-2);
	}
	.facts dd {
		margin: 6px 0 0;
		font-family: var(--display);
		font-size: clamp(19px, 1.7vw, 26px);
		font-weight: 620;
		letter-spacing: -0.02em;
		line-height: 1.2;
	}

	.doc {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0 var(--gutter);
		margin-top: clamp(40px, 8vh, 96px);
	}
	@media (min-width: 1100px) {
		.doc {
			grid-template-columns: 3fr 9fr;
		}
	}
	.toc {
		display: none;
	}
	@media (min-width: 1100px) {
		.toc {
			display: block;
			position: sticky;
			top: calc(var(--bar) + 32px);
			align-self: start;
			padding-top: 8px;
		}
	}
	.toc .label {
		color: var(--ink-2);
		margin-bottom: 12px;
	}
	.toc ol {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 2px solid var(--ink);
	}
	.toc a {
		display: flex;
		gap: 12px;
		padding: 9px 0;
		border-bottom: 1px solid var(--rule);
		font-family: var(--display);
		font-weight: 560;
		font-size: 17px;
		text-decoration: none;
		color: var(--ink-2);
	}
	.toc a .i {
		width: 1.8em;
		font-variant-numeric: tabular-nums;
	}
	.toc a:hover {
		color: var(--ink);
	}
	.toc a.on {
		color: var(--ink);
		font-weight: 760;
	}
	.toc a.on .i {
		color: var(--shock-text);
	}

	.read {
		min-width: 0;
	}
	.part {
		padding: clamp(40px, 7vh, 72px) 0 clamp(16px, 3vh, 32px);
		border-top: 2px solid var(--ink);
		font-size: clamp(18px, 1.45vw, 22px);
		line-height: 1.6;
	}
	.part:first-child {
		border-top: 0;
		padding-top: 0;
	}
	.part > p {
		max-width: 36em;
	}
	.part > p + p {
		margin-top: 1em;
	}
	.no {
		font-family: var(--display);
		font-weight: 800;
		font-size: 20px;
		color: var(--shock-text);
		letter-spacing: -0.02em;
		margin-bottom: 6px;
	}
	.part h2 {
		font-size: clamp(40px, 5.4vw, 88px);
		font-weight: 820;
		letter-spacing: -0.05em;
		line-height: 0.95;
		margin-bottom: clamp(20px, 3vh, 36px);
	}
	.m {
		display: block;
		overflow: hidden;
		padding-bottom: 0.1em;
		margin-bottom: -0.1em;
	}
	.ch {
		display: inline-block;
	}

	.fig {
		margin: 0 0 clamp(40px, 6vh, 64px);
	}
	.part .fig {
		margin: 40px 0 8px;
	}
	.fig .img {
		background: var(--paper);
		border: 2px solid var(--ink);
	}
	.fig.svg .img {
		display: flex;
		justify-content: center;
	}
	figcaption {
		display: grid;
		grid-template-columns: 1fr;
		gap: 6px var(--gutter);
		margin-top: 14px;
		max-width: 46em;
		font-size: 17px;
		line-height: 1.5;
	}
	@media (min-width: 700px) {
		figcaption {
			grid-template-columns: 7.5em 1fr;
		}
	}
	figcaption .label {
		padding-top: 0.3em;
		color: var(--shock-text);
	}
	.seasons {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
		max-width: 46em;
		border-bottom: 1px solid var(--rule);
	}
	.seasons li {
		display: grid;
		grid-template-columns: 1fr;
		gap: 4px var(--gutter);
		padding: 18px 0 22px;
		border-top: 1px solid var(--rule);
	}
	@media (min-width: 700px) {
		.seasons li {
			grid-template-columns: 4.4em 1fr;
		}
	}
	.yr {
		font-family: var(--display);
		font-size: clamp(30px, 2.6vw, 42px);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.seasons h3 {
		color: var(--shock-text);
		margin: 0.35em 0 6px;
	}
	.back {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		padding: 24px 0;
	}
</style>
