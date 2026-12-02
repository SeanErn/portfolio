<script lang="ts">
	/**
	 * U3 · FRC 5152. The four seasons as a ledger, scrubbed by scroll: the software lane runs across
	 * the seasons and the career facts land on it. The numbers come straight from content.ts.
	 */
	import Pinned from '../kit/Pinned.svelte';
	import ChapterHead from '../kit/ChapterHead.svelte';
	import { chapters, frc } from '../content';
	import { seg, ease } from '../kit/motion';

	const ref = chapters.find((c) => c.id === 'frc')!.ref;

	const notes = [
		'Taught myself Java and WPILib, then led software for four seasons, moving up to Software Lead.',
		'Managed and trained a team of seven, so the work keeps going after I leave.',
		'Programmed the autonomous and vision systems behind 12+ awards; helped the team qualify for the FIRST World Championship twice.'
	];

	const pad2 = (n: number) => String(n).padStart(2, '0');

	const seasons = frc.seasons;
	const teamN = frc.stats.team;
	const awardsN = parseInt(frc.stats.awards, 10);
	const worldsN = frc.stats.worlds;

	/** The season axis is drawn from the start and the stat cells rest ghosted at zero, so the sheet is
	 * never an empty frame while the chapter scrolls in. The lane, cells and counts build over the
	 * first 84 vh of the 96 vh pin; the rest holds the finished ledger. */
	const frame = (p: number) => {
		const L = seg(p, 0, 0.875);
		const sig = ease(seg(L, 0.1, 0.55));
		return {
			L,
			sig,
			seasonsDone: Math.min(4, Math.max(0, Math.ceil(sig * 4 - 0.03))),
			team: Math.round(seg(L, 0.45, 0.66) * teamN),
			awards: Math.floor(seg(L, 0.55, 0.86) * awardsN),
			worlds: (L > 0.74 ? 1 : 0) + (L > 0.82 ? 1 : 0),
			cell: (i: number) => 0.2 + 0.8 * ease(seg(L, 0.3 + i * 0.1, 0.44 + i * 0.1)),
			note: L < 0.4 ? 0 : L < 0.6 ? 1 : 2
		};
	};
</script>

<div class="chapter" id="frc" data-chapter="frc">
	<Pinned length={96}>
		{#snippet children(p)}
			{@const f = frame(p)}
			<div class="wrap">
				<div class="copy">
					<ChapterHead {ref} org={frc.org} role={frc.role} when={frc.when} where={frc.where} compact />
					<ol class="notes">
						{#each notes as n, i}
							<li class:on={f.note === i}><span class="mono">{pad2(i + 1)}</span><p>{n}</p></li>
						{/each}
					</ol>
				</div>

				<figure class="sheet" aria-label="Season ledger">
					<header class="sh-head">
						<span class="mono sh-title">Season ledger</span>
					</header>

					<div class="ledger">
						<div class="timeline">
							<div class="cols">
								{#each seasons as s, i}
									<div class="col" class:done={f.seasonsDone > i}>
										<span class="mono">Season {pad2(i + 1)}</span>
										<b>{s}</b>
									</div>
								{/each}
							</div>
							<div class="track">
								<span class="mono lane">Software</span>
								<div class="lanebox">
									<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
										<line x1="0" y1="9" x2="100" y2="9" class="base" />
										<defs>
											<clipPath id="frc-lane"><rect x="-1" y="-5" width={101 * f.sig} height="20" /></clipPath>
										</defs>
										<polyline points="0,9 1.2,9 1.2,2 100,2" class="sw" clip-path="url(#frc-lane)" />
									</svg>
									{#each [0, 1, 2, 3, 4] as b}
										<i class="via" class:lit={f.sig * 100 >= b * 25 - 0.5 && f.sig > 0} style:left="{b * 25}%"></i>
									{/each}
								</div>
							</div>
							<div class="ends mono">
								<span style:opacity={ease(seg(f.L, 0.08, 0.2))}>{frc.when.split('–')[0].trim()} · taught myself Java + WPILib</span>
								<span class="lead" style:opacity={ease(seg(f.L, 0.5, 0.6))}>{frc.when.split('–')[1].trim()} · {frc.role}</span>
							</div>
						</div>

						<dl class="stats">
							<div style:opacity={f.cell(0)}>
								<dt class="mono">Seasons led</dt>
								<dd><b>{f.seasonsDone}</b></dd>
								<p class="mono cap">2023 – 2026 game years</p>
							</div>
							<div style:opacity={f.cell(1)}>
								<dt class="mono">Team trained</dt>
								<dd><b>{f.team}</b></dd>
								<p class="marks">
									{#each Array(teamN) as _, i}<i class="sq" class:on={i < f.team}></i>{/each}
								</p>
							</div>
							<div style:opacity={f.cell(2)}>
								<dt class="mono">Awards</dt>
								<dd><b>{f.awards}{f.awards >= awardsN ? '+' : ''}</b></dd>
								<p class="marks">
									{#each Array(awardsN) as _, i}<i class="tk" class:on={i < f.awards}></i>{/each}
								</p>
							</div>
							<div style:opacity={f.cell(3)}>
								<dt class="mono">Worlds qualifications</dt>
								<dd><b>×{f.worlds}</b></dd>
								<p class="marks">
									{#each Array(worldsN) as _, i}<i class="dia" class:on={i < f.worlds}></i>{/each}
									<span class="mono cap">FIRST Championship</span>
								</p>
							</div>
						</dl>
					</div>
				</figure>
			</div>
		{/snippet}
	</Pinned>
</div>

<style>
	.wrap {
		height: 100%;
		display: grid;
		grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
		align-items: center;
		gap: clamp(28px, 4vw, 64px);
		padding: 72px var(--gutter) 28px var(--rail);
	}

	/* ── copy ── */
	.notes {
		list-style: none;
		margin: 28px 0 0;
		padding: 0;
		display: grid;
		gap: 14px;
	}
	.notes li {
		display: grid;
		grid-template-columns: 26px 1fr;
		gap: 8px;
		color: var(--ink-2);
		font-size: 15px;
		line-height: 1.4;
		transition: color 0.3s;
	}
	.notes li .mono {
		font-size: 10px;
		padding-top: 3px;
		color: var(--ink-2);
	}
	.notes li.on {
		color: var(--ink);
	}
	.notes li.on .mono {
		color: var(--accent);
	}

	/* ── sheet frame ── */
	.sheet {
		margin: 0;
		justify-self: end;
		/* The ledger is about 0.4 of its width tall, so a short viewport narrows the sheet to fit. */
		width: min(100%, calc((100svh - 100px) * 2.5));
		container: frc-sheet / inline-size;
		border: 1px solid var(--ink);
		background: var(--paper);
		display: grid;
	}
	.sh-head {
		padding: 8px 14px;
		border-bottom: 1px solid var(--ink);
	}
	.sh-title {
		font-size: clamp(11px, 1.24cqi, 15.4px);
	}

	/* ── ledger ── */
	/* Sizes are clamp(px, cqi of the sheet, 1.4 × px): unchanged up to the ~890px sheet it was drawn
	   at, then the ledger grows with the sheet, but only to 1.4× (a ~1250px sheet) so it stays at the
	   copy column's scale on very wide screens. The svh terms give tall viewports a taller ledger. */
	.ledger {
		padding: 10px 14px 12px;
		display: grid;
		gap: clamp(max(22px, 4svh), 2.5cqi, 31px);
		--lane: clamp(70px, 7.9cqi, 98px);
	}
	.cols {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		margin-left: var(--lane);
	}
	.col {
		display: grid;
		gap: 2px;
		padding: 0 0 8px 10px;
		border-left: 1px solid var(--rule);
	}
	.col .mono {
		font-size: clamp(9.5px, 1.07cqi, 13.3px);
		color: var(--ink-2);
	}
	.col b {
		font-size: clamp(clamp(2rem, 4.2vw, 3.6rem), 6.5cqi, 5rem);
		line-height: 0.9;
		font-weight: 800;
		font-stretch: 62%;
		font-variant-numeric: tabular-nums;
		color: var(--ink-2);
		transition: color 0.2s;
	}
	.col.done b {
		color: var(--ink);
	}
	.track {
		display: grid;
		grid-template-columns: var(--lane) 1fr;
		align-items: center;
	}
	.lane {
		font-size: clamp(9.5px, 1.07cqi, 13.3px);
		color: var(--ink-2);
	}
	.lanebox {
		position: relative;
		height: clamp(max(34px, 5svh), 3.8cqi, 48px);
	}
	.lanebox svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.lanebox svg :global(*) {
		vector-effect: non-scaling-stroke;
	}
	.base {
		stroke: var(--ink-2);
		stroke-opacity: 0.4;
		stroke-dasharray: 2 3;
	}
	.sw {
		fill: none;
		stroke: var(--accent);
		stroke-width: clamp(2px, 0.225cqi, 2.8px);
	}
	.via {
		position: absolute;
		top: 20%;
		translate: -50% -50%;
		width: clamp(10px, 1.12cqi, 14px);
		height: clamp(10px, 1.12cqi, 14px);
		border-radius: 50%;
		border: 1.5px solid var(--ink-2);
		background: var(--paper);
	}
	.via.lit {
		border: 2.5px solid var(--accent);
	}
	.ends {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 8px 0 0 var(--lane);
		font-size: clamp(10px, 1.12cqi, 14px);
		color: var(--ink-2);
	}
	.ends .lead {
		color: var(--ink);
		text-align: right;
	}

	.stats {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
	}
	/* Each cell carries its own piece of the top rule, so the rule builds with the cells. */
	.stats > div {
		display: grid;
		align-content: start;
		gap: 6px;
		padding: 12px 12px 4px 14px;
		border-top: 1px solid var(--ink);
		border-left: 1px solid var(--rule);
	}
	.stats > div:first-child {
		padding-left: 0;
		border-left: 0;
	}
	.stats dt {
		font-size: clamp(9.5px, 1.07cqi, 13.3px);
		color: var(--ink-2);
	}
	.stats dd {
		margin: 0;
	}
	.stats dd b {
		font-size: clamp(clamp(2.6rem, 5.4vw, 4.6rem), 8.3cqi, 6.4rem);
		line-height: 0.88;
		font-weight: 800;
		font-stretch: 62%;
		font-variant-numeric: tabular-nums;
	}
	.cap {
		font-size: clamp(9px, 1cqi, 12.6px);
		color: var(--ink-2);
	}
	.marks {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px;
		min-height: 14px;
	}
	.sq {
		width: clamp(9px, 1cqi, 12.6px);
		height: clamp(9px, 1cqi, 12.6px);
		border: 1px solid var(--ink);
	}
	.sq.on {
		background: var(--ink);
	}
	.tk {
		width: clamp(2px, 0.225cqi, 2.8px);
		height: clamp(12px, 1.35cqi, 16.8px);
		background: var(--rule);
	}
	.tk.on {
		background: var(--ink);
	}
	.dia {
		width: clamp(9px, 1cqi, 12.6px);
		height: clamp(9px, 1cqi, 12.6px);
		rotate: 45deg;
		border: 1.5px solid var(--ink-2);
		margin: 0 3px;
	}
	.dia.on {
		border-color: var(--accent);
		background: var(--accent);
	}
	.marks .cap {
		margin-left: 6px;
	}

	/* ── narrow ── */
	@media (max-width: 900px) {
		.wrap {
			grid-template-columns: 1fr;
			align-content: center;
			gap: 20px;
			padding-top: 60px;
		}
		.copy {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
			gap: 24px;
			align-items: end;
		}
		.notes {
			margin: 0;
		}
		.sheet {
			justify-self: center;
		}
	}
	@media (max-width: 700px) {
		.wrap {
			gap: 14px;
			padding-top: 52px;
			padding-bottom: 12px;
		}
		.copy {
			grid-template-columns: 1fr;
			gap: 12px;
		}
		.notes {
			gap: 6px;
		}
		.notes li {
			font-size: 12.5px;
			grid-template-columns: 20px 1fr;
			gap: 4px;
		}
		.sh-head {
			padding: 4px 10px;
		}
		.ledger {
			padding: 6px 8px 8px;
			gap: 8px;
		}
	}
	@container frc-sheet (max-width: 660px) {
		.ledger {
			gap: 10px;
		}
		.cols,
		.ends {
			margin-left: 0;
		}
		.track {
			grid-template-columns: 1fr;
		}
		.lane {
			display: none;
		}
		.lanebox {
			height: 22px;
		}
		.col {
			padding: 0 0 4px 6px;
		}
		.col .mono {
			font-size: 10px;
		}
		.col b {
			font-size: clamp(1.6rem, 7cqi, 2.6rem);
		}
		/* Stacked, so each label stays on one line instead of both wrapping raggedly. */
		.ends {
			flex-direction: column;
			gap: 2px;
			font-size: 10px;
			margin-top: 4px;
		}
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
		.stats > div {
			padding: 5px 6px 6px 0;
			gap: 3px;
			border-left: 0;
		}
		.stats > div:nth-child(even) {
			padding-left: 6px;
			border-left: 1px solid var(--rule);
		}
		.stats dt {
			font-size: 10px;
			line-height: 1.2;
			min-height: 2.4em;
		}
		.stats dd b {
			font-size: clamp(2rem, 8.5cqi, 3.2rem);
		}
		.stats .cap {
			display: none;
		}
		.sq {
			width: 6px;
			height: 6px;
		}
		.tk {
			height: 8px;
		}
		.marks {
			gap: 3px;
		}
	}
</style>
