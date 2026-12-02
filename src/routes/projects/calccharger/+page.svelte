<script lang="ts">
	/**
	 * The Discovery Project Feature. A kinetic title sequence, then a calm, sectioned read that works
	 * projected at the showcase: big type, one section per heading, a contents rail that marks where
	 * you are.
	 */
	import Meta from '../../../lib/k/Meta.svelte';
	import Arrow from '../../../lib/k/Arrow.svelte';
	import { onMount } from 'svelte';
	import { asset, resolve } from '$app/paths';
	import Nav from '../../../lib/k/Nav.svelte';
	import Tx from '../../../lib/k/Tx.svelte';
	import Footer from '../../../lib/k/Footer.svelte';
	import CalcHero from '../../../lib/k/CalcHero.svelte';
	import CalcConcept from './CalcConcept.svelte';
	import BoardScene from '../../../lib/board3d/BoardScene.svelte';
	import { calc } from '../../../lib/k/site';
	import type { AssetPath } from '../../../lib/projects';
	import { reveal } from '../../../lib/k/reveal';
	import { watchFrames } from '../../../lib/kit/motion';

	const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
	const parts = [...calc.sections.map((s) => s.title), 'Figures'].map((title) => ({
		title,
		id: slug(title.replace(/^The /, ''))
	}));

	/** From the KiCad bill of materials (CalcCharger_BOM.csv). */
	const bom = [
		{ refs: 'C1', value: '4.7 µF', part: 'Samsung CL21A475KAQNNNE', qty: 1 },
		{ refs: 'C2', value: '100 nF', part: 'Samsung CL21B104KBCNNNC', qty: 1 },
		{ refs: 'J1', value: 'USB-C receptacle', part: 'GCT USB4085-GF-A', qty: 1 },
		{ refs: 'J2', value: 'Mini-B plug, vertical', part: 'Hirose UX20-MB-5P', qty: 1 },
		{ refs: 'R1, R2', value: '5.1 kΩ', part: 'YAGEO RC0805FR-075K1L', qty: 2 },
		{ refs: 'U1', value: 'Static protection', part: 'ST USBLC6-2SC6', qty: 1 }
	];

	const alts: Record<string, string> = {
		'CalcCharger_pcb_top.png':
			'KiCad render of the top of the CalcCharger board, a small dark green rectangle. U1, the static protection chip, sits in the middle, with C1 and C2 beside it, R1 and R2 at the right, and SEAN ERNSTES CalcCharger A on the silkscreen.',
		'CalcCharger_pcb_bottom.png':
			'KiCad render of the bottom of the CalcCharger board. J1, the USB-C receptacle, is at the left, J2, the Mini-B plug, is at the right, and ECE 1100 and a small chicken-head logo are printed on the silkscreen between them.',
		'CalcCharger_concept.svg':
			"To-scale drawing of the board on the calculator, from the front and from above. The board plugs into the Mini-B port on the top edge, the USB-C cable leaves at the calculator's right edge, and the board stays inside the calculator's thickness."
	};

	/** The KiCad renders now ship with their background removed, so the board sits on the page. */
	const cutouts: Record<string, string> = {
		'CalcCharger_pcb_top.png': 'calccharger-top.webp',
		'CalcCharger_pcb_bottom.png': 'calccharger-bottom.webp'
	};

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

<Meta title="CalcCharger · Sean Ernstes" description="CalcCharger, a small USB-C board for a graphing calculator, from the first idea through two design reviews to fab files." type="article" image="og/calccharger.jpg" imageAlt="The CalcCharger name beside a 3D model of the board." />

<Nav here="calccharger" />

<main id="main">
	<CalcHero />

	<div class="wrap intro">
		<p class="crumb label">
			<a href={resolve('/')}>Home</a> <span aria-hidden="true">/</span>
			<a href={`${resolve('/')}#projects`}>Projects</a> <span aria-hidden="true">/</span> CalcCharger
		</p>
		<p class="lead"><Tx s={calc.intro} /></p>
		<dl class="facts">
			<div><dt class="label">Board</dt><dd>about 26 by 11.3 mm, two layers</dd></div>
			<div><dt class="label">Designed in</dt><dd>KiCad</dd></div>
			<div><dt class="label">Fab files</dt><dd>exported November 9, 2026</dd></div>
			<div><dt class="label">Status</dt><dd>not ordered yet</dd></div>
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
			{#each calc.sections as sec, i (sec.title)}
				<section id={parts[i].id} class="part" aria-labelledby="h-{parts[i].id}">
					<p class="no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
					<h2 id="h-{parts[i].id}" class="rv nw" use:reveal>
						<span class="m"><span class="ch" style:--i={0}>{sec.title}</span></span>
					</h2>
					{#each sec.lines as s, j (s)}
						<p><Tx {s} /></p>
						{#if sec.title === 'The process' && j === 0}
							<figure class="sch">
								<div class="img">
									<img
										src={asset('projects/calccharger/calccharger-schematic-1490.webp')}
										srcset="{asset('projects/calccharger/calccharger-schematic-860.webp')} 860w, {asset(
											'projects/calccharger/calccharger-schematic-1490.webp'
										)} 1490w"
										sizes="(max-width: 600px) 760px, (max-width: 1100px) 90vw, 900px"
										alt="The CalcCharger schematic in KiCad. VBUS runs from J1, the USB4085 USB-C receptacle, to J2, the UX20 Mini-B plug, with C1 (4.7 µF) and C2 (100 nF) to ground. R1 and R2, both 5.1 kΩ, pull CC1 and CC2 to ground. Both D+ pins and both D- pins on J1 are joined and run through U1, the USBLC6-2SC6, to J2. SBU1, SBU2 and the Mini-B ID pin aren't connected."
										width="1490"
										height="1018"
										loading="lazy"
									/>
								</div>
								<figcaption>
									<span class="label">Schematic</span>
									<span>The whole circuit, drawn in KiCad.</span>
								</figcaption>
							</figure>
						{:else if sec.title === 'The process' && j === 2}
							<figure class="sch ds">
								<div class="img">
									<img
										src={asset('projects/calccharger/hirose-pattern-1450.webp')}
										srcset="{asset('projects/calccharger/hirose-pattern-725.webp')} 725w, {asset(
											'projects/calccharger/hirose-pattern-1450.webp'
										)} 1450w"
										sizes="(max-width: 460px) 92vw, 420px"
										alt="Hirose's recommended PC board pattern for the UX20-MB-5P, mounting side, with dimensions in millimetres. Five 0.8 mm through holes for the contacts sit in two rows, with two 0.9 mm holes and four slotted holes for the shell. Cross-hatched strips above and below the contacts mark areas where no copper is allowed."
										width="1450"
										height="1650"
										loading="lazy"
									/>
								</div>
								<figcaption>
									<span class="label">Datasheet</span>
									<span>Part of Hirose's drawing for the Mini-B plug, showing the hole pattern for the board. I used this drawing to fix the footprint.</span>
								</figcaption>
							</figure>
						{/if}
					{/each}

					{#if sec.title === 'The process'}
						<div class="b3">
							<BoardScene />
						</div>
						<figure class="bom">
							<table>
								<caption class="label">Bill of materials</caption>
								<thead>
									<tr><th scope="col">Ref</th><th scope="col">Part</th><th scope="col">Part number</th><th scope="col">Qty</th></tr>
								</thead>
								<tbody>
									{#each bom as r (r.refs)}
										<tr><td>{r.refs}</td><td>{r.value}</td><td>{r.part}</td><td>{r.qty}</td></tr>
									{/each}
								</tbody>
							</table>
						</figure>
					{/if}
				</section>
			{/each}

			<section id="figures" class="part figs" aria-labelledby="h-figures">
				<p class="no" aria-hidden="true">{String(parts.length).padStart(2, '0')}</p>
				<h2 id="h-figures" class="rv nw" use:reveal>
					<span class="m"><span class="ch" style:--i={0}>Figures</span></span>
				</h2>
				{#each calc.figures as f (f.file)}
					{@const cut = cutouts[f.file]}
					<figure class="fig" class:svg={f.file.endsWith('.svg')} class:cut={!!cut}>
						<div class="img">
							{#if f.file === 'CalcCharger_concept.svg'}
								<CalcConcept alt={alts[f.file]} />
							{:else}
								<img
									src={asset(`projects/calccharger/${cut ?? f.file}` as AssetPath)}
									alt={alts[f.file]}
									width={cut ? 673 : f.file.endsWith('.svg') ? 860 : 1100}
									height={cut ? 310 : f.file.endsWith('.svg') ? 900 : 641}
									loading="lazy"
								/>
							{/if}
						</div>
						<figcaption>
							<span class="label">{f.label}</span>
							<span><Tx s={f.caption} /></span>
						</figcaption>
					</figure>
				{/each}
			</section>

			<p class="back">
				<a class="btn fill" href={`${resolve('/')}#projects`}>All projects <Arrow /></a>
				<a class="btn" href={resolve('/')}>Home</a>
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

	.b3 {
		margin-top: 40px;
	}
	/* the KiCad schematic keeps KiCad's own light sheet in both themes, framed like the figures */
	.sch {
		margin: 40px 0;
	}
	.sch .img {
		border: 2px solid var(--ink);
		background: rgb(245 244 239);
		max-width: 900px;
	}
	.sch img {
		display: block;
		width: 100%;
		height: auto;
	}
	/* the datasheet drawing is black on white and taller than wide, so it stays narrower */
	/* centered under the text, which is 36em wide, not in the whole column */
	.sch.ds {
		max-width: 36em;
	}
	.sch.ds .img {
		background: #fff;
		max-width: 420px;
		margin-inline: auto;
	}
	.sch.ds figcaption {
		max-width: 420px;
		margin-inline: auto;
		grid-template-columns: 1fr;
	}
	/* phones: shown at a readable size (its pin labels are about 4px when shrunk to fit), scrolled sideways */
	@media (max-width: 600px) {
		.sch:not(.ds) .img {
			overflow-x: auto;
		}
		.sch:not(.ds) img {
			width: 760px;
			max-width: none;
		}
	}
	.bom {
		margin: 40px 0 8px;
		overflow-x: auto;
	}
	table {
		width: 100%;
		max-width: 46em;
		border-collapse: collapse;
		font-size: 16px;
		line-height: 1.35;
	}
	caption {
		text-align: left;
		color: var(--ink-2);
		padding-bottom: 10px;
	}
	th,
	td {
		text-align: left;
		padding: 9px 14px 9px 0;
		border-bottom: 1px solid var(--rule);
		vertical-align: top;
	}
	th {
		font-weight: 650;
		border-bottom: 2px solid var(--ink);
	}
	td:first-child {
		font-weight: 650;
		white-space: nowrap;
	}
	td:last-child,
	th:last-child {
		text-align: right;
		padding-right: 0;
	}
	/* phones: the long part numbers set the table's width, so it gets a size smaller and they can
	   break, or the Qty column is cut off below 390px */
	@media (max-width: 420px) {
		table {
			font-size: 14px;
		}
		th,
		td {
			padding-right: 8px;
		}
		td:last-child,
		th:last-child {
			padding-right: 0;
		}
		td:nth-child(3) {
			overflow-wrap: anywhere;
		}
	}

	.fig {
		margin: 0 0 clamp(40px, 6vh, 64px);
	}
	.fig .img {
		background: var(--paper);
		border: 2px solid var(--ink);
	}
	.fig img {
		width: 100%;
		height: auto;
	}
	/* phones: Figure 3 at its full drawing size (its labels are about 4px when shrunk to fit), scrolled sideways */
	@media (max-width: 600px) {
		.fig.svg .img {
			overflow-x: auto;
			justify-content: flex-start;
		}
		.fig.svg .img :global(svg.cc) {
			min-width: 860px;
		}
	}
	.fig.svg .img {
		display: flex;
		justify-content: center;
	}
	/* the board on its own, at about its render's own size */
	.fig.cut .img {
		background: none;
		border: 0;
		border-top: 2px solid var(--ink);
		padding-top: clamp(20px, 3vh, 32px);
	}
	.fig.cut img {
		max-width: 720px;
	}
	.fig.svg img {
		max-width: 760px;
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
