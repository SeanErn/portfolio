<script lang="ts">
	/**
	 * Career goals as a staircase built out of its own words. Each step's name sets itself letter by
	 * letter in a copper hairline, then fills out to a heavy block. Under it a copper tread draws in
	 * as a hairline and thickens with the word, and the phrase rises in under the tread. The newest
	 * word stays copper; the ones you've climbed past turn ink. The treads stay copper: they are the
	 * stair.
	 *
	 * Wide screens: a real stair profile. Each step is a column, word on the tread and phrase under
	 * it, and a copper riser climbs from one tread to the next before the next word drops in. The
	 * rise is sized to the screen height so the stair runs corner to corner.
	 * Narrow screens: the words stack, each one a step to the right on an equal-length tread, so the
	 * treads step out on both ends like a stair seen from the side.
	 *
	 * Motion is transform, opacity and font weight only, all inside Scene's sticky stage. Each
	 * column is sized for the heavy weight (measured widths below), so the weight change never moves
	 * anything else.
	 */
	import Scene from '../Scene.svelte';
	import Tx from '../Tx.svelte';
	import { ease, easeOut, lerp, seg, wght } from '../../kit/motion';

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software engineering or SoC, chip or PCB design' }
	];
	const n = steps.length;

	// Heavy (900) widths of each word in em at the letter spacing below, measured in Firefox with
	// Inter Tight.
	const W = [4.21, 2.08, 4.15, 4.39, 2.53];

	// Wide layout: each column is the word or the phrase measure (--P), whichever is wider, plus a
	// little clearance from the riser on its left (--pad, none on the first step) and before the next
	// riser (--g, none on the last). They're CSS so they follow --F.
	const col = (i: number) => `max(${W[i]} * var(--F), var(--P))`;
	const run = (i: number) => `(${i ? 'var(--pad) + ' : ''}${col(i)}${i < n - 1 ? ' + var(--g)' : ''})`;
	const X = steps.map((_, i) =>
		i ? `calc(${Array.from({ length: i }, (_, j) => run(j)).join(' + ')})` : '0px'
	);
	const T = `calc(${steps.map((_, i) => run(i)).join(' + ')})`;

	const letters = steps.map((s) => [...s.when].map((c) => (c === ' ' ? ' ' : c)));

	// When each step starts. Every step gets the same share of the scroll; the last one lands at
	// about 0.87 and then holds.
	const S = (i: number) => 0.035 + i * 0.17;
	const SET = 0.045; // spread of the letter starts
	const DROP = 0.03; // how long one letter takes to drop in
	const W0 = 0.075; // hairline to heavy
	const W1 = 0.12;
	const R0 = 0.095; // phrase rises
	const R1 = 0.155;

	const letterT = (p: number, i: number, j: number) => {
		const m = letters[i].length;
		const a = S(i) + (m > 1 ? (SET * j) / (m - 1) : 0);
		return easeOut(seg(p, a, a + DROP));
	};
	const heavy = (p: number, i: number) => ease(seg(p, S(i) + W0, S(i) + W1));
	// copper while it's the newest step; it hands over to ink in one quick flip, right as the next
	// word lands heavy (a slow crossfade reads as a muddy brown)
	const copper = (p: number, i: number) =>
		i < n - 1 ? 1 - seg(p, S(i + 1) + W1 - 0.012, S(i + 1) + W1) : 1;
	// the ink copy sits under the copper one. It only switches on as the copper starts to leave, so
	// it never shows as a dark fringe around a copper word, and the last word has none at all
	const inked = (p: number, i: number) => (i < n - 1 && p >= S(i + 1) + W1 - 0.012 ? 1 : 0);
	const rise = (p: number, i: number) => easeOut(seg(p, S(i) + R0, S(i) + R1));
	// the tread draws out under the letters as they land, then thickens with the word
	const tread = (p: number, i: number) => easeOut(seg(p, S(i), S(i) + 0.07));
	// the riser climbs up from the tread below just before the word arrives
	const riser = (p: number, i: number) => ease(seg(p, S(i) - 0.04, S(i) + 0.005));
</script>

<Scene label="Steps toward my career goals" length={160} still={1} shortH="110vw">
	{#snippet children(p)}
		<div class="stairs">
			<p class="cap">Here's how I'm planning to get there.</p>
			<ol style:--n={n} style:--T={T}>
				{#each steps as s, i (s.when)}
					{@const r = rise(p, i)}
					{@const h = heavy(p, i)}
					<li class="step" style:--i={i} style:--x={X[i]} style:--col={col(i)}>
						{#if i > 0}
							<span class="riser" aria-hidden="true" style:transform="scale({lerp(1 / 3, 1, h)}, {riser(p, i)})"
							></span>
						{/if}
						<span class="tread" aria-hidden="true" style:transform="scale({tread(p, i)}, {lerp(1 / 3, 1, h)})"
						></span>
						<span class="sr">{s.when}</span>
						<span
							class="when"
							aria-hidden="true"
							style:font-weight={wght(h, 100, 900)}
							style:--c={copper(p, i)}
							style:--k={inked(p, i)}
						>
							{#each letters[i] as ch, j (j)}
								{@const t = letterT(p, i, j)}
								<span class="l" class:sp={ch === ' '} style:opacity={t} style:transform="translateY({(t - 1) * 0.6}em)"
									><span class="g ink">{ch}</span><span class="g cu">{ch}</span></span
								>
							{/each}
						</span>
						<span class="m"
							><span class="what" style:opacity={r} style:transform="translateY({(1 - r) * 105}%)"
								><Tx s={s.what} /></span
							></span
						>
					</li>
				{/each}
			</ol>
		</div>
	{/snippet}
</Scene>

<style>
	.stairs {
		/* caption size */
		--cs: clamp(20px, 1.9vw, 30px);
		/* phrase size, line height, and the narrowest a phrase column gets (a sixth of the width at most) */
		--ps: clamp(14px, 1.1vw, 17px);
		--pl: calc(var(--ps) * 1.35);
		--avail: calc(100cqw - 2 * var(--gutter));
		--P: min(var(--ps) * 14, var(--avail) / 6.4);
		/* the stair's box: below the caption, above a bottom margin */
		--top: calc(var(--bar) + 4cqh + 1.2 * var(--cs) + 6cqh);
		--H: calc(100cqh - var(--top) - 6cqh);
		/* tread: gap under the word box (clears the descender of "y"), thickness, and the gap down to
		   the phrase. The lowest phrase hangs --ph under the bottom tread: three lines and room to rise. */
		--th: 3px;
		--tg: calc(var(--F) * 0.2);
		--pg: calc(var(--F) * 0.2 + 4px);
		--ph: calc(var(--F) * 0.2 + 4px + 3.3 * var(--pl));
		/* word size. Each column is the wider of its word and a phrase, so the total width is the
		   largest of these six sums (none, one, two... of the words wider than a phrase, widest words
		   first); every one has to fit. Word widths add up to 17.36F and the clearances to 2.24F. The
		   height term keeps the stair at least 1.1F a step tall. */
		--F: min(
			(var(--avail) - 5 * var(--P)) / 2.24,
			(var(--avail) - 4 * var(--P)) / 6.63,
			(var(--avail) - 3 * var(--P)) / 10.84,
			(var(--avail) - 2 * var(--P)) / 14.99,
			(var(--avail) - var(--P)) / 17.52,
			var(--avail) / 19.6,
			(var(--H) - 4px - 3.3 * var(--pl)) / 5.6,
			124px
		);
		--pad: calc(var(--F) * 0.22);
		--g: calc(var(--F) * 0.34);
		/* the rise fills the height, between 1.1 and 2.4 word heights */
		--R: clamp(var(--F) * 1.1, (var(--H) - var(--F) - var(--ph)) / 4, var(--F) * 2.4);
		position: absolute;
		inset: 0;
		container-type: inline-size;
	}
	.cap {
		position: absolute;
		top: calc(var(--bar) + 4cqh);
		left: var(--gutter);
		right: var(--gutter);
		max-width: 22em;
		font-family: var(--display);
		font-size: var(--cs);
		font-weight: 560;
		letter-spacing: -0.015em;
		line-height: 1.2;
	}
	ol {
		/* the whole stair, top of the last word down to the bottom phrase, centred in the box. The
		   list's own top is the top tread. */
		--h: calc(var(--F) + 4 * var(--R) + var(--ph));
		list-style: none;
		margin: 0;
		padding: 0;
		position: absolute;
		left: calc(var(--gutter) + max(0px, (var(--avail) - var(--T)) / 2));
		top: calc(var(--top) + max(0px, (var(--H) - var(--h)) / 2) + var(--F));
	}
	/* each step is placed at its tread: the word stands on it, the phrase hangs under it */
	.step {
		position: absolute;
		left: var(--x);
		top: calc((var(--n) - 1 - var(--i)) * var(--R));
		width: calc(var(--col) + min(var(--i), 1) * var(--pad));
	}
	.tread {
		position: absolute;
		left: 0;
		top: 0;
		/* reach the next riser and cover its corner; the last tread stops at its phrase */
		width: calc(100% + var(--g) + var(--th));
		height: var(--th);
		background: var(--shock);
		transform-origin: 0 0;
		will-change: transform;
	}
	.step:last-child .tread {
		width: 100%;
	}
	/* up from the tread below to this one */
	.riser {
		position: absolute;
		left: 0;
		top: 0;
		width: var(--th);
		height: calc(var(--R) + var(--th));
		background: var(--shock);
		transform-origin: 0 100%;
		will-change: transform;
	}
	.when {
		position: absolute;
		left: calc(min(var(--i), 1) * var(--pad));
		bottom: calc(100% + var(--tg));
		width: max-content;
		font-family: var(--display);
		font-size: var(--F);
		line-height: 0.8;
		letter-spacing: -0.04em;
		white-space: nowrap;
	}
	.l {
		display: inline-block;
		position: relative;
		will-change: transform, opacity;
	}
	.g {
		display: block;
	}
	/* the word space, a touch wider than the font's so heavy words don't run together */
	.sp {
		width: 0.26em;
	}
	.ink {
		opacity: var(--k);
	}
	.cu {
		position: absolute;
		inset: 0;
		color: var(--shock);
		opacity: var(--c);
	}
	.m {
		display: block;
		overflow: hidden;
		margin-top: var(--pg);
		margin-left: calc(min(var(--i), 1) * var(--pad));
		/* room for the rise to start below without clipping the descenders of the last line */
		padding-bottom: 0.15em;
	}
	.what {
		display: block;
		font-size: var(--ps);
		line-height: 1.35;
		color: var(--ink-2);
		/* even lines, so "check" or a last word doesn't end up alone on a line */
		text-wrap: balance;
	}

	/* Narrow or portrait: the words stack, each one a step to the right on a tread of the same length,
	   with its phrase between it and the step below. The rows are in normal flow from the bottom up,
	   so each one is as tall as its own phrase and they can't run into each other. Only transform,
	   opacity and font weight change, and the words are out of flow, so nothing reflows while it
	   moves. No risers here: they would cut through the words. */
	@media (max-width: 999px), (max-aspect-ratio: 1/1) {
		.stairs {
			--dx: 9cqw;
			--F: min(12cqw, 7cqh, 96px);
			--ps: clamp(14px, 1.9cqw, 16px);
			--pg: 9px;
			/* air between a phrase and the word above it */
			--air: clamp(10px, 3.2cqh, 34px);
			--L: calc(var(--avail) - 4 * var(--dx));
		}
		ol {
			display: flex;
			flex-direction: column-reverse;
			left: var(--gutter);
			right: var(--gutter);
			top: auto;
			bottom: 6cqh;
		}
		.step {
			position: relative;
			left: auto;
			top: auto;
			width: auto;
			margin-left: calc(var(--i) * var(--dx));
			/* room for the word, which stands on the tread above the row's box */
			margin-top: calc(var(--F) * 0.8 + var(--tg) + var(--air));
		}
		.riser {
			display: none;
		}
		.tread,
		.step:last-child .tread {
			width: var(--L);
		}
		.when {
			left: 0;
		}
		.m {
			margin-left: 0;
			margin-top: calc(var(--th) + var(--pg));
		}
		.what {
			max-width: 26em;
		}
	}
	@media (max-width: 520px) {
		.stairs {
			--dx: 8cqw;
			--F: min(11.5cqw, 6.6cqh);
		}
	}
	/* short phones: smaller type and tighter rows so all five fit under the caption */
	@media (max-width: 520px) and (max-height: 720px) {
		.stairs {
			--dx: 7cqw;
			--F: min(10cqw, 5.4cqh);
			--ps: 13px;
			--pg: 6px;
			--air: 1.4cqh;
		}
		.what {
			line-height: 1.3;
		}
	}
</style>
