<script lang="ts">
	/**
	 * QuestNav. A short kinetic title, then the same calm, sectioned read as the CalcCharger page:
	 * one section per heading, a contents rail that marks where you are, and the team's photo and the
	 * pose diagram as figures.
	 */
	import Meta from '../../../lib/k/Meta.svelte';
	import Arrow from '../../../lib/k/Arrow.svelte';
	import { onMount } from 'svelte';
	import { asset, resolve } from '$app/paths';
	import Nav from '../../../lib/k/Nav.svelte';
	import Tx from '../../../lib/k/Tx.svelte';
	import Footer from '../../../lib/k/Footer.svelte';
	import QuestTitle from './QuestTitle.svelte';
	import QuestPose from './QuestPose.svelte';
	import CheapScene from '../../../lib/k/CheapScene.svelte';
	import { covers, projectPage, slug } from '../../../lib/projects';
	import { questnav } from '../../../lib/content';
	import { reveal } from '../../../lib/k/reveal';
	import { watchFrames } from '../../../lib/kit/motion';

	const pg = projectPage('QUESTNAV_PAGE', '/projects/questnav');
	const parts = pg.sections.map((s) => ({ title: s.title, id: slug(s.title.replace(/^The /, '')) }));

	// The title scene's small text: the two sentences from "The problem" its phrase comes from.
	const problem = pg.sections[0].lines[1];
	const why = problem.slice(0, problem.indexOf(' Cameras'));

	const photo = covers.questnav;
	const repo = 'https://github.com/QuestNav/QuestNav';
	const { stars, releases } = questnav.stats;
	const pose = {
		alt: 'Flow diagram. Headset tracking, VIO at up to 120 times a second, sends how far the headset moved into a Kalman filter. AprilTag sightings first go through checks for enough tags and distance. Ones that fail are dropped, and the rest go into the Kalman filter too. The filter blends the two and sends the result to the robot over NetworkTables.'
	} as const;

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

<Meta title={pg.meta.title} description={pg.meta.description} type="article" image="og/questnav.jpg" imageAlt="The QuestNav title, with the words Wheels slip in big letters below it and the letters of slip tipping off their line." />

<Nav here="projects" />

<main id="main">
	<QuestTitle display={pg.display} dates={pg.entry.dates} {why} />

	<div class="wrap intro">
		<p class="crumb label">
			<a href={resolve('/')}>Home</a> <span aria-hidden="true">/</span>
			<a href={`${resolve('/')}#projects`}>Projects</a> <span aria-hidden="true">/</span> QuestNav
		</p>
		{#each pg.intro as s (s)}<p class="lead"><Tx {s} /></p>{/each}
		<dl class="facts">
			<div><dt class="label">Runs on</dt><dd>Meta Quest 3 or 3S</dd></div>
			<div><dt class="label">Built with</dt><dd>Unity/C#, Java, Vue</dd></div>
			<div><dt class="label">My role</dt><dd>lead maintainer since February 2025</dd></div>
			<div>
				<dt class="label">Code</dt>
				<dd>
					<a class="stat" href={repo} rel="external"
						><span class="keep">{stars} stars,</span> <span class="keep">{releases} releases <Arrow dir="up-right" /></span></a
					>
				</dd>
			</div>
		</dl>
		<!-- the proof a recruiter looks for, up where they look (the same two buttons close the page) -->
		<p class="links">
			<a class="btn" href={repo} rel="external">Code on GitHub <Arrow dir="up-right" /></a>
			<a class="btn" href="https://questnav.gg" rel="external">Docs <Arrow dir="up-right" /></a>
		</p>

		<figure class="fig photo">
			<div class="img">
				<img
					src={asset(photo.src)}
					srcset="{asset('projects/questnav/questnav-5152-closeup-800.webp')} 800w, {asset(photo.src)} 1440w"
					sizes="(min-width: 1100px) 75vw, 100vw"
					alt={photo.alt}
					width={photo.width}
					height={photo.height}
				/>
			</div>
			<figcaption>
				<span class="label">Figure 1</span>
				<span><Tx s={pg.figure(2)} /></span>
			</figcaption>
		</figure>
	</div>

	<!-- the "expensive / cheap enough" scene, moved here from the home page (Sean, 2026-12-02): it's
	     about QuestNav, and it leads into The problem, which is about what the usual sensors cost -->
	<CheapScene />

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
					{#each sec.lines as s (s)}<p><Tx {s} /></p>{/each}

					{#if sec.title === 'How it works'}
						<figure class="fig svg">
							<div class="img">
								<QuestPose alt={pose.alt} />
							</div>
							<figcaption>
								<span class="label">Figure 2</span>
								<span><Tx s={pg.figure(4)} /> Redrawn from the QuestNav docs.</span>
							</figcaption>
						</figure>
					{/if}
				</section>
			{/each}

			<p class="back">
				<a class="btn fill" href={`${resolve('/')}#projects`}>All projects <Arrow /></a>
				<a class="btn" href={repo} rel="external">Code on GitHub <Arrow dir="up-right" /></a>
				<a class="btn" href="https://questnav.gg" rel="external">Docs <Arrow dir="up-right" /></a>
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
	.stat {
		text-decoration: none;
		border-bottom: 3px solid var(--shock);
	}
	.stat:hover {
		color: var(--shock-text);
	}
	/* a phone wraps it between the two numbers, never inside "20+ releases" */
	.keep {
		white-space: nowrap;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 8px;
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
	.photo {
		margin-top: clamp(40px, 7vh, 72px);
	}
	/* in line with the reading column below */
	@media (min-width: 1100px) {
		.photo {
			margin-left: calc((100% - var(--gutter)) * 0.25 + var(--gutter));
		}
	}
	.fig .img {
		background: var(--paper);
		border: 2px solid var(--ink);
	}
	.photo .img {
		background: var(--paper-2);
	}
	.fig img {
		width: 100%;
		height: auto;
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
	.back {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		padding: 24px 0;
	}
</style>
