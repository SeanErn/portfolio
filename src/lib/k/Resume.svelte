<script lang="ts">
	/**
	 * The resume as a printed sheet on the poster: the intro line from COPY.md, an at-a-glance strip
	 * of resume facts, two big actions, and page one shown as paper on a copper backing sheet. The
	 * sheet is a rendered image of the PDF (static/resume-page1-*.webp, made with pdftoppm from the
	 * same PDF), so it reads the same on phones, where inline PDFs often fail. Clicking it opens the
	 * PDF. The only motion is a one-shot opacity fade when it first shows and the tilt easing out on
	 * hover, both off under reduced motion.
	 */
	import { asset } from '$app/paths';
	import Arrow from './Arrow.svelte';
	import Head from './Head.svelte';
	import Tx from './Tx.svelte';
	import { reveal } from './reveal';
	import { copy } from './copy.gen';
	import { gatech, person, questnav, resumePdf, speechify } from '../content';

	let { n }: { n?: string } = $props();

	const intro = copy.RESUME.filter((l) => l.t === 'p').map((l) => l.s);
	const pdf = asset(resumePdf);
	const fileName = resumePdf.split('/').pop()!;
	const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
	const finish = gatech.when.split('– ').pop()!;

	const glance = [
		{ k: 'Now', v: [`${speechify.role}, ${speechify.org}`, `${questnav.role}, ${questnav.org}`] },
		{ k: 'School', v: [gatech.short, `${gatech.degree}, ${finish}`] },
		{ k: 'Based in', v: [person.location] },
		{ k: 'Looking for', v: [cap(person.seeking)] }
	];
</script>

<Head {n} title="Resume" id="h-resume" />

<div class="resume">
	<div class="text">
		{#each intro as s (s)}<p class="lead"><Tx {s} /></p>{/each}
		<p class="acts">
			<a class="btn fill big" href={pdf} download={fileName}
				>Download PDF <Arrow dir="down" /></a
			>
			<a class="btn big" href={pdf} target="_blank" rel="noopener"
				>Open in a new tab <Arrow dir="up-right" /></a
			>
		</p>
	</div>

	<dl class="glance">
		{#each glance as g (g.k)}
			<div class="fact">
				<dt class="label">{g.k}</dt>
				{#each g.v as v (v)}<dd>{v}</dd>{/each}
			</div>
		{/each}
	</dl>

	<figure class="stage" use:reveal>
		<p class="tab mono" aria-hidden="true"><span>{fileName}</span><span>1 page</span></p>
		<a class="sheet" href={pdf} target="_blank" rel="noopener" aria-label="Open my resume PDF in a new tab">
			<span class="back" aria-hidden="true"></span>
			<span class="paper">
				<img
					src={asset('resume-page1-800.webp')}
					srcset="{asset('resume-page1-800.webp')} 800w, {asset('resume-page1-1600.webp')} 1600w"
					sizes="(min-width: 1000px) 46vw, 92vw"
					width="1600"
					height="2071"
					alt="Page one of my resume, with my experience, education, skills and leadership."
					loading="lazy"
					decoding="async"
				/>
			</span>
		</a>
	</figure>
</div>

<style>
	.resume {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas:
			'text'
			'stage'
			'glance';
		gap: clamp(36px, 6vh, 56px) var(--gutter);
		margin-top: clamp(28px, 5vh, 56px);
	}
	.text {
		grid-area: text;
	}
	.glance {
		grid-area: glance;
	}
	.stage {
		grid-area: stage;
	}
	@media (min-width: 1000px) {
		.resume {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-areas: none;
			grid-template-rows: auto 1fr;
			align-items: start;
		}
		.text {
			grid-column: 1 / span 5;
			grid-row: 1;
		}
		.glance {
			grid-column: 1 / span 5;
			grid-row: 2;
		}
		.stage {
			grid-column: 7 / -1;
			grid-row: 1 / span 2;
		}
	}

	.lead {
		max-width: 22em;
		font-family: var(--display);
		font-size: clamp(21px, 1.9vw, 28px);
		font-weight: 520;
		line-height: 1.22;
		letter-spacing: -0.015em;
	}
	.lead + .lead {
		margin-top: 0.6em;
	}

	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 28px;
	}
	.big {
		min-height: 58px;
		padding: 0.55em 1.3em;
		font-size: clamp(17px, 1.3vw, 20px);
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	@media (max-width: 480px) {
		.acts .big {
			flex: 1 1 100%;
			justify-content: space-between;
		}
	}

	/* at a glance: poster-style fact rows under a heavy rule */
	.glance {
		margin: 0;
		border-top: 6px solid var(--ink);
	}
	.fact {
		display: grid;
		grid-template-columns: 7.5em minmax(0, 1fr);
		gap: 4px 16px;
		padding: 14px 0 16px;
		border-bottom: 1px solid var(--rule);
	}
	.fact dt {
		grid-column: 1;
		grid-row: 1 / span 3;
		padding-top: 0.45em;
		color: var(--shock-text);
	}
	.fact dd {
		grid-column: 2;
		margin: 0;
		font-family: var(--display);
		font-size: clamp(18px, 1.5vw, 22px);
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.25;
	}
	.fact dd + dd {
		font-weight: 450;
		color: var(--ink-2);
	}
	@media (max-width: 420px) {
		.fact {
			grid-template-columns: minmax(0, 1fr);
		}
		.fact dt {
			grid-row: auto;
			padding-top: 0;
		}
		.fact dd {
			grid-column: 1;
		}
	}

	/* the sheet: page one on paper, a copper sheet tilted behind it */
	.stage {
		margin: 0;
		/* room for the tilt and the backing sheet so nothing pokes past the gutter */
		padding: 0 clamp(10px, 1.6vw, 22px) clamp(14px, 2vw, 26px);
		width: 100%;
		max-width: calc((100svh - var(--bar) - 96px) * 0.773 + 44px);
		min-width: 0;
		justify-self: center;
	}
	@media (max-width: 999px) {
		.stage {
			max-width: 620px;
		}
	}
	.tab {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 0 0 12px;
		color: var(--ink-2);
	}
	.tab span:first-child {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sheet {
		position: relative;
		display: block;
		aspect-ratio: 1600 / 2071;
		color: inherit;
	}
	.back,
	.paper {
		position: absolute;
		inset: 0;
	}
	.back {
		background: var(--shock);
		transform: translate(10px, 12px) rotate(2.2deg);
	}
	.paper {
		overflow: hidden;
		background: #fff;
		outline: 2px solid var(--ink);
		transform: rotate(-1.1deg);
	}
	.paper img {
		width: 100%;
		height: 100%;
	}
	.sheet:focus-visible {
		outline: none;
	}
	.sheet:focus-visible .paper {
		outline: 4px solid var(--shock);
		outline-offset: 4px;
	}
	@media (max-width: 600px) {
		.back {
			transform: translate(6px, 8px) rotate(1.6deg);
		}
		.paper {
			transform: rotate(-0.7deg);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.back,
		.paper {
			transition: transform 0.5s cubic-bezier(0.2, 0.7, 0, 1);
		}
		.sheet:hover .paper,
		.sheet:focus-visible .paper {
			transform: none;
		}
		.sheet:hover .back,
		.sheet:focus-visible .back {
			transform: translate(14px, 16px) rotate(3deg);
		}
		/* one-shot fade when the sheet first comes on screen (reveal.ts) */
		:global(.js) .stage:global(.rv) {
			opacity: 0;
		}
		:global(.js) .stage:global(.rv.in) {
			opacity: 1;
			transition: opacity 0.9s ease 0.1s;
		}
	}
</style>
