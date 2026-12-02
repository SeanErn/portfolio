<script lang="ts">
	/**
	 * Career goals as a staircase, version A: a "you are here" marker.
	 *
	 * The whole route waits as a dashed copper hairline with an outlined name on every step. A copper
	 * marker climbs it as you scroll, drawing the solid trace behind it like a PCB trace being routed.
	 * The step it stands on is set heavy and large, steps it has passed settle a little smaller and
	 * lighter, each via it has routed through fills in, and "I'm here" stays pinned to the first step,
	 * where Sean is today.
	 *
	 * Only transform, opacity and font-weight move, all inside Scene's sticky stage.
	 */
	import Scene from '../Scene.svelte';
	import Tx from '../Tx.svelte';
	import { ease, lerp, seg } from '../../kit/motion';

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software engineering or SoC, chip or PCB design' }
	];
	const last = steps.length - 1;

	/** Climb k (1..4) takes the marker from step k-1 to step k. Holds sit between the climbs, and
	 * the first climb starts almost as soon as the stage pins. */
	const climb = (p: number, k: number) => {
		const a = 0.025 + (k - 1) * 0.21;
		return ease(seg(p, a, a + 0.14));
	};

	type Phase = { h1: number; up: number; h2: number };
	/** A climb walks the route: along the rest of the tread, up the riser, onto the next tread. */
	const phases = (t: number): Phase => ({
		h1: seg(t, 0, 0.3),
		up: seg(t, 0.3, 0.7),
		h2: seg(t, 0.7, 1)
	});

	const state = (p: number) => {
		const ph = [{ h1: 0, up: 0, h2: 1 } as Phase];
		for (let k = 1; k <= last; k++) ph.push(phases(climb(p, k)));
		// j: tread ends reached, q: rests reached on the next tread, y: risers climbed (CSS turns these
		// into the marker's offset with the breakpoint's rest point --R)
		let j = 0;
		let q = 0;
		let y = 0;
		for (let k = 1; k <= last; k++) {
			j += ph[k].h1;
			q += ph[k].h2;
			y += ph[k].up;
		}
		const out = steps.map((_, i) => {
			const into = ph[i];
			const away = i < last ? ph[i + 1] : { h1: 0, up: 0, h2: 0 };
			// the emphasis hands over while the marker is on the riser: the step it leaves lets go from
			// partway along the tread, the step above takes over from halfway up
			const arrive = i === 0 ? 1 : ease(seg(into.up + into.h2, 0.5, 2));
			const leave = i < last ? ease(seg(away.h1 + away.up, 0.3, 1.7)) : 0;
			return {
				a: into.h2,
				b: away.h1,
				riser: away.up,
				big: arrive * (1 - leave),
				// a passed step stays set solid enough that the finished staircase reads as a poster
				w: Math.round(leave > 0 ? lerp(860, 520, leave) : lerp(380, 860, arrive)),
				fill: arrive * (1 - 0.2 * leave),
				// the via fills once the marker has routed through it
				via: i === 0 ? ease(seg(away.h1, 0, 0.6)) : leave,
				line: 1 - arrive,
				say: i === 0 ? 1 : ease(seg(into.up + into.h2, 1, 2))
			};
		});
		return { j, q, y, steps: out };
	};
</script>

<Scene label="Steps toward my career goals" length={160} still={1} shortH="96vw">
	{#snippet children(p)}
		{@const st = state(p)}
		<div class="stairs">
			<p class="cap">Here's how I'm planning to get there.</p>
			<ol>
				{#each steps as s, i (s.when)}
					{@const v = st.steps[i]}
					<li class="step" style:--i={i}>
						<span class="route" aria-hidden="true">
							<span class="plan"></span>
							<span class="trace" style:--a={v.a} style:--b={v.b}></span>
							{#if i < last}
								<span class="rplan"></span>
								<span class="rtrace" style:transform="scaleY({v.riser})"></span>
							{/if}
							<span class="stop"><span class="via" style:opacity={v.via}></span></span>
						</span>
						<span class="nm" style:--k={v.big} style:font-weight={v.w}>
							<span class="line" aria-hidden="true" style:opacity={v.line}>{s.when}</span>
							<span class="fill" style:opacity={v.fill}>{s.when}</span>
						</span>
						<span class="m" style:--k={v.big}
							><span class="what" style:transform="translateY({(1 - v.say) * 125}%)"><Tx s={s.what} /></span
							></span
						>
					</li>
				{/each}
			</ol>
			<span class="here">I'm here</span>
			<span class="dot" aria-hidden="true" style:--j={st.j} style:--q={st.q} style:--y={st.y}></span>
		</div>
	{/snippet}
</Scene>

<style>
	.stairs {
		--dx: 16.5vw;
		--dy: 14.2cqh;
		--F: clamp(40px, 5.6vw, 104px);
		--y0: 76cqh;
		/* trace thickness, and the scale of a name that isn't the current step */
		--T: 8px;
		--s: 0.64;
		--D: 20px;
		--R: 0.24;
		position: absolute;
		inset: 0;
	}
	@media (min-width: 701px) and (max-width: 1100px) {
		.stairs {
			--dx: 15vw;
			--dy: 13.6cqh;
			--F: clamp(40px, 5.9vw, 64px);
			--y0: 78cqh;
			--s: 0.64;
		}
	}
	@media (max-width: 700px) {
		.stairs {
			--dx: 6.5vw;
			--dy: 14.6cqh;
			--F: 10.5vw;
			--y0: 77cqh;
			--T: 6px;
			--s: 0.7;
			--D: 16px;
			--R: 0.42;
		}
	}
	.cap {
		position: absolute;
		top: calc(var(--bar) + 4cqh);
		left: var(--gutter);
		right: var(--gutter);
		max-width: 22em;
		font-family: var(--display);
		font-size: clamp(20px, 1.9vw, 30px);
		font-weight: 560;
		letter-spacing: -0.015em;
		line-height: 1.2;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.step {
		position: absolute;
		left: calc(var(--gutter) + var(--i) * var(--dx));
		/* treads sit exactly one riser apart; each step's words hang below its tread */
		top: calc(var(--y0) - var(--i) * var(--dy));
		width: max(var(--dx) * 1.6, 15em);
		max-width: calc(100vw - var(--gutter) * 2 - var(--i) * var(--dx));
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-top: 18px;
		/* clear of the riser coming up from the step below */
		padding-left: calc(min(var(--i), 1) * 16px);
	}

	/* The route. The plan is a dashed hairline on the centre of the trace; the trace is drawn over it. */
	.route {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--dx);
		height: var(--T);
	}
	.plan,
	.trace,
	.rplan,
	.rtrace {
		position: absolute;
	}
	/* the plan runs centre line to centre line, so its corners meet without ticks poking past */
	.plan {
		left: 0;
		right: calc(var(--T) / 2 - 1px);
		top: calc(50% - 1px);
		height: 2px;
		background: repeating-linear-gradient(90deg, var(--shock) 0 7px, transparent 7px 12px);
	}
	.step:not(:first-child) .plan {
		left: calc(var(--T) / -2 - 1px);
	}
	/* the route ends at the last stop, so nothing is left dashed once the marker gets there */
	.step:last-child .plan {
		right: calc((1 - var(--R)) * 100%);
	}
	.trace {
		inset: 0;
		background: var(--shock);
		transform: scaleX(calc(var(--R) * var(--a) + (1 - var(--R)) * var(--b)));
		transform-origin: 0 0;
	}
	.rplan,
	.rtrace {
		right: 0;
		bottom: 0;
		width: var(--T);
		height: calc(var(--dy) + var(--T));
	}
	.rplan {
		bottom: calc(var(--T) / 2 - 1px);
		height: calc(var(--dy) + 2px);
		background: repeating-linear-gradient(0deg, var(--shock) 0 7px, transparent 7px 12px);
		background-size: 2px 100%;
		background-repeat: no-repeat;
		background-position: center bottom;
	}
	.rtrace {
		background: var(--shock);
		transform-origin: 50% 100%;
	}
	/* each step's stop on the route, a small via */
	.stop {
		position: absolute;
		top: 50%;
		left: calc(var(--R) * 100%);
		width: calc(var(--T) + 6px);
		height: calc(var(--T) + 6px);
		margin: calc(var(--T) / -2 - 3px) 0 0 calc(var(--T) / -2 - 3px);
		border: 2px solid var(--shock);
		border-radius: 50%;
		background: var(--paper);
	}
	.via {
		position: absolute;
		inset: -1px;
		border-radius: 50%;
		background: var(--shock);
	}

	/* names: an outline that waits, a fill that arrives; size moves by scale only */
	.nm {
		position: relative;
		display: block;
		font-family: var(--display);
		font-size: var(--F);
		line-height: 0.9;
		letter-spacing: -0.045em;
		white-space: nowrap;
		transform: scale(calc(var(--s) + (1 - var(--s)) * var(--k)));
		transform-origin: 0 0;
	}
	.fill,
	.line {
		display: block;
	}
	/* the fill sits over the outline so a crossfade never dips */
	.fill {
		position: absolute;
		inset: 0;
	}
	/* An outline from shadows under a paper fill: unlike text-stroke it draws no overlapping contours
	   inside the variable font's glyphs or where tight letters touch. */
	.line {
		--o: calc(1.05px / var(--s));
		--d: calc(0.74px / var(--s));
		color: var(--paper);
		text-shadow:
			var(--o) 0 0 var(--ink),
			calc(var(--o) * -1) 0 0 var(--ink),
			0 var(--o) 0 var(--ink),
			0 calc(var(--o) * -1) 0 var(--ink),
			var(--d) var(--d) 0 var(--ink),
			calc(var(--d) * -1) var(--d) 0 var(--ink),
			var(--d) calc(var(--d) * -1) 0 var(--ink),
			calc(var(--d) * -1) calc(var(--d) * -1) 0 var(--ink);
	}
	.m {
		display: block;
		overflow: hidden;
		margin-top: 8px;
		/* follow the name up as it shrinks */
		transform: translateY(calc((1 - var(--k)) * (1 - var(--s)) * -0.9 * var(--F)));
	}
	.what {
		display: block;
		max-width: 19em;
		font-size: clamp(14px, 1.15vw, 17px);
		line-height: 1.35;
		color: var(--ink-2);
	}

	/* the marker: a copper dot with a ring, centred on the tip of the trace */
	.dot {
		position: absolute;
		left: calc(var(--gutter) + var(--R) * var(--dx));
		top: calc(var(--y0) + var(--T) / 2);
		width: var(--D);
		height: var(--D);
		margin: calc(var(--D) / -2) 0 0 calc(var(--D) / -2);
		border-radius: 50%;
		background: var(--shock);
		box-shadow:
			0 0 0 4px var(--paper),
			0 0 0 6px var(--shock);
		transform: translate(
			calc(
				((1 - var(--R)) * var(--j) + var(--R) * var(--q)) * var(--dx) -
					(var(--j) - var(--q)) * var(--T) / 2
			),
			calc(var(--y) * -1 * var(--dy))
		);
	}
	/* pinned to the first step: where I am today. Set like the phrases, not as a tiny caption, so it
	   reads at a glance on every screen. */
	.here {
		position: absolute;
		left: calc(var(--gutter) + var(--R) * var(--dx) - 1px);
		bottom: calc(100% - var(--y0) + var(--D) / 2 + 14px);
		padding-left: 11px;
		font-size: clamp(15px, 1.2vw, 19px);
		font-weight: 650;
		line-height: 1.1;
		letter-spacing: -0.005em;
		color: var(--shock-text);
		white-space: nowrap;
	}
	.here::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.15em;
		/* down to the top of the first stop, under the marker while it rests there */
		bottom: calc(var(--D) / -2 - 11px);
		width: 2px;
		background: var(--shock);
	}
	@media (max-width: 700px) {
		.step {
			padding-top: 15px;
			padding-left: calc(min(var(--i), 1) * 12px);
			width: auto;
			right: var(--gutter);
		}
		.what {
			max-width: 22em;
		}
		.dot {
			box-shadow:
				0 0 0 3px var(--paper),
				0 0 0 5px var(--shock);
		}
	}
	/* On phones the first tread is too short to hold the label above it, so it hangs below the first
	   stop instead and the first name moves down to make room. */
	@media (max-width: 700px) {
		.step:first-child {
			padding-top: 46px;
		}
		.here {
			top: calc(var(--y0) + var(--D) / 2 + 12px);
			bottom: auto;
			padding-left: 10px;
			font-size: 16px;
		}
		.here::before {
			/* up to the bottom of the first stop */
			top: calc(var(--T) + 3px - var(--D) / 2 - 12px);
			bottom: 0.15em;
		}
	}
	/* Short phones: a riser is too low for the big 2030 over three lines of phrase, so everything
	   sets a little tighter. */
	@media (max-width: 700px) and (max-height: 700px) {
		.stairs {
			--dy: 15cqh;
			--y0: 78cqh;
			--F: 9vw;
		}
		.step {
			padding-top: 12px;
		}
		.m {
			margin-top: 6px;
		}
		.what {
			font-size: 13px;
			line-height: 1.3;
		}
	}
</style>
