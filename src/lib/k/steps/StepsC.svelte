<script lang="ts">
	/**
	 * Version C of the career-goals staircase: the same five steps, built as a real flight of stairs in
	 * 3D. The risers face you and recede toward a vanishing point on the right, so the flight climbs up
	 * and to the right like the flat staircase did, and its side shows the old copper stepped line.
	 *
	 * As you scroll, the eye climbs: it starts level with the bottom step, looking at a blank wall of
	 * risers, and ends above the top one, looking down the whole flight. Each step's words stand up
	 * onto their riser as the eye reaches that step, and the tread under them takes a light copper
	 * wash. The newest step is set heaviest.
	 *
	 * The words are either hidden or fully standing. Scroll only decides which, and a short timed
	 * transition does the standing up, so wherever you stop, nothing sits half faded or tilted.
	 *
	 * The look is flat Kinetic: paper faces, rule-coloured edges, copper nosing and profile, so the type
	 * and the copper carry the scene.
	 *
	 * Firefox: there is no preserve-3d. The flight is projected here in script (one perspective, the same
	 * math a CSS 3D world would do) and drawn as about 35 SVG shapes, far blocks first so near ones
	 * cover them. The words are flat HTML laid over it with a 2D translate and scale, so they stay
	 * crisp. Only a card in its brief stand-up transition is rotated, and it ends on no transform at
	 * all. The camera only moves up and down, never toward the
	 * stairs, so each riser keeps one scale and its words never re-rasterize at a new size. Far risers
	 * are set larger so all five read at about one size. Framing is fitted from the projected corners.
	 */
	import Scene from '../Scene.svelte';
	import Tx from '../Tx.svelte';
	import { clamp, ease, easeOut, lerp, seg, wght } from '../../kit/motion';

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software engineering or SoC, chip or PCB design' }
	];
	const N = steps.length;
	const LAST = N - 1;

	let vw = $state(1440);
	let vh = $state(900);
	let capH = $state(32);
	// each card's natural height in its own plane (transforms don't change it)
	let hs = $state(steps.map(() => 0));

	const g = $derived.by(() => {
		const narrow = vw < 700;
		// short phones (an SE, or a phone with its browser bars showing) get a tighter flight
		const short = narrow && vh < 740;
		// wide screens set the name and its phrase side by side on the riser
		const wide = vw >= 1000;
		const gutter = clamp(vw * 0.032, 16, 48);
		const F = narrow
			? clamp(Math.min(vw * 0.092, vh * 0.044), 27, 46)
			: wide
				? clamp(Math.min(vw * 0.04, vh * 0.066), 40, 84)
				: clamp(Math.min(vw * 0.05, vh * 0.04), 36, 56);
		const f = narrow ? (short ? 14 : 14.5) : wide ? clamp(Math.min(vw * 0.0112, vh * 0.019), 15, 17) : 15;
		// perspective distance and depth of one tread
		const P = narrow ? 1.3 * vh : 1.05 * Math.max(vh, vw * 0.55);
		const D = narrow ? (short ? 0.06 : 0.075) * P : 0.11 * P;
		const s = (z: number) => P / (P - z);
		// far steps are set larger, so all five read at about one size
		const comp = steps.map((_, i) => s(-i * D) ** (narrow ? -0.7 : -0.8));
		const cL = comp[LAST];
		// name column (the widest name at full weight is 4.16em) and phrase column
		const nameW = 4.3 * F;
		const gap = 0.5 * F;
		const phraseW = clamp(22 * f, 300, 380);
		const padX = 0.4 * F;
		// the top step's tread runs deeper, a landing
		const DL = (narrow ? 1.2 : 1.6) * D;
		// the far corner of the landing, which ends up furthest right on screen
		const sFar = s(-LAST * D - DL);
		const R = vw - gutter * (narrow ? 0.5 : 1);
		// phones: the vanishing point sits just past the right edge and the risers are as wide as fits
		const vpPhone = vw * (short ? 1.02 : 1.06);
		const cw = narrow
			? Math.min(22 * f, ((R - vpPhone) / sFar + vpPhone - gutter) / cL - 2 * padX)
			: wide
				? nameW + gap + phraseW
				: clamp(26 * f, 300, 460);
		const padY = narrow ? (short ? 0.26 : 0.36) * F : 0.34 * F;
		const nose = narrow ? 5 : 7;
		// each riser is as tall as its own words, so the flight looks even after perspective
		const hEst = steps.map(
			(_, i) => ((wide ? Math.max(0.86 * F, 3 * 1.38 * f) : 0.86 * F + 10 + 2 * 1.38 * f) + padY) * comp[i]
		);
		const h = steps.map((_, i) => hs[i] || hEst[i]);
		const H = steps.map((_, i) => nose + 0.85 * padY * comp[i] + h[i]);
		// y of each tread (up is negative); riser i hangs from tread i down to tread i - 1
		const top = H.map((_, i) => -H.slice(1, i + 1).reduce((a, b) => a + b, 0));
		const W = (2 * padX + cw) * cL;
		// vanishing point (the eye's screen x): as far right as still keeps the landing on screen, so
		// the flight climbs to the right and its copper side shows
		const vpX = narrow ? vpPhone : Math.min(vw * 1.02, (R - (W + gutter) * sFar) / (1 - sFar));
		return { narrow, wide, gutter, F, f, P, D, DL, s, comp, nameW, gap, cw, padX, padY, nose, H, top, W, vpX, R };
	});

	/** Eye height at climb 0 (just over the bottom tread) and at the top (about a riser over it). */
	const eyes = $derived([-0.08 * g.H[0], g.top[LAST] - (g.narrow ? clamp((vh - 600) / 300, 0.3, 0.8) : 0.95) * g.H[0]]);

	/** Corners that bound the stairs: [x, y, z]. */
	const corners = $derived.by(() => {
		const { H, top, W, D, DL } = g;
		const pts: [number, number, number][] = [];
		for (let i = 0; i < N; i++) {
			const z = -i * D;
			const back = z - (i === LAST ? DL : D);
			const y = top[i];
			pts.push([0, y, z], [W, y, z], [0, y + H[i], z], [W, y + H[i], z], [W, y, back], [0, y, back]);
		}
		pts.push([W, H[0], -LAST * D - DL]);
		return pts;
	});

	/** Fit one scale k for both ends of the climb, and the screen offsets that go with it. */
	const fit = $derived.by(() => {
		const { gutter, s, vpX, narrow } = g;
		const T = 52 + 0.04 * vh + capH + (narrow ? 24 : 30);
		const B = vh - (narrow ? 20 : 28);
		const R = g.R;
		const box = (k: number, Ey: number) => {
			let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
			for (const [x, y, z] of corners) {
				const sz = s(z);
				const sx = vpX + (k * x - (vpX - gutter)) * sz;
				const sy = k * (y - Ey) * sz;
				x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
			}
			return { x0, x1, y0, y1 };
		};
		const fits = (k: number) =>
			eyes.every((Ey) => {
				const b = box(k, Ey);
				return b.x1 <= R && b.y1 - b.y0 <= B - T;
			});
		let k = 1;
		if (!fits(1)) {
			let lo = 0.4, hi = 1;
			for (let n = 0; n < 18; n++) {
				const m = (lo + hi) / 2;
				if (fits(m)) lo = m;
				else hi = m;
			}
			k = lo;
		}
		const b0 = box(k, eyes[0]);
		const b1 = box(k, eyes[1]);
		// start: sitting on the bottom of the frame; end: the whole flight centred in it
		const oy0 = B - b0.y1;
		const oy1 = (T + B) / 2 - (b1.y0 + b1.y1) / 2;
		return { k, oy0, oy1, Ex: (vpX - gutter) / k };
	});

	/** Climb 0..LAST: mostly steady, settling a little at each landing. */
	const climb = (p: number) => {
		const u = seg(p, 0.1, 0.84) * LAST;
		const i = Math.min(Math.floor(u), LAST - 1);
		return lerp(u, i + ease(u - i), 0.5);
	};
	/** 0 tipped forward onto the tread (and hidden), 1 standing on its riser. */
	const stand = (p: number, c: number, i: number) =>
		easeOut(i === 0 ? seg(p, 0.015, 0.1) : seg(c, i - 0.85, i - 0.12));

	/** Whether a step's words are up. The first step stands as soon as the scene pins. */
	const isUp = (p: number, a: number, i: number) => (i === 0 ? p >= 0.02 : a >= 0.8);

	/** Everything on screen for one progress value: the flight's shapes (far block first) and the cards. */
	const frame = (p: number) => {
		const c = climb(p);
		const t = c / LAST;
		const Ey = lerp(eyes[0], eyes[1], t);
		const oy = lerp(fit.oy0, fit.oy1, t);
		const { k, Ex } = fit;
		const { s, vpX, gutter, W, H, top, D, DL, nose, padX, comp } = g;
		const floor = H[0];
		const X = (x: number, z: number) => vpX + (k * x - (vpX - gutter)) * s(z);
		const Y = (y: number, z: number) => oy + k * (y - Ey) * s(z);
		const at = (x: number, y: number, z: number) => `${X(x, z).toFixed(2)},${Y(y, z).toFixed(2)}`;
		const line = (...pts: string[]) => 'M' + pts.join('L');
		// the eye is right of the flight, so its side shows
		const seeSide = W < Ex;
		const blocks = [];
		for (let i = LAST; i >= 0; i--) {
			const z = -i * D;
			const back = z - (i === LAST ? DL : D);
			const y = top[i];
			const yb = y + H[i];
			// a tread only shows from above
			const seeTread = Ey < y;
			const rule = [line(at(0, y, z), at(0, yb, z), at(W, yb, z))];
			if (seeTread) rule.push(line(at(0, y, z), at(0, y, back), at(W, y, back)));
			if (seeSide) rule.push(line(at(W, floor, z), at(W, floor, back)));
			if (seeSide && i === LAST) rule.push(line(at(W, y, back), at(W, floor, back)));
			const sz = k * s(z);
			const x0 = X(0, z);
			const y0 = Y(y, z);
			blocks.push({
				i,
				side: seeSide ? [at(W, y, z), at(W, y, back), at(W, floor, back), at(W, floor, z)].join(' ') : '',
				tread: seeTread ? [at(0, y, z), at(W, y, z), at(W, y, back), at(0, y, back)].join(' ') : '',
				riser: { x: x0, y: y0, w: X(W, z) - x0, h: Y(yb, z) - y0, n: nose * sz },
				rule: rule.join(''),
				// the old flat staircase's copper line, seen on the flight's side
				profile: seeSide ? line(at(W, yb, z), at(W, y, z), at(W, y, back)) : '',
				pw: Math.max(1.5, 0.45 * nose * sz),
				lit: stand(p, c, i)
			});
		}
		const cards = steps.map((_, i) => {
			const a = stand(p, c, i);
			const z = -i * D;
			const x0 = padX * comp[i];
			const y0 = top[i] + H[i];
			const tf = `translate(${X(x0, z).toFixed(2)}px, ${Y(y0, z).toFixed(2)}px) scale(${(k * s(z)).toFixed(5)})`;
			return { a, tf, up: isUp(p, a, i), next: i < LAST ? stand(p, c, i + 1) : 0 };
		});
		return { blocks, cards };
	};
</script>

<svelte:window bind:innerWidth={vw} />

<Scene label="Steps toward my career goals" length={160} still={1}>
	{#snippet children(p)}
		{@const f = frame(p)}
		<div class="stairs" bind:clientHeight={vh} class:wide={g.wide} style:--nameW="{g.nameW}px" style:--gap="{g.gap}px" style:--F="{g.F}px" style:--f="{g.f}px">
			<p class="cap" bind:offsetHeight={capH}>Here's how I'm planning to get there.</p>
			<svg class="flight" aria-hidden="true">
				{#each f.blocks as b (b.i)}
					<g>
						{#if b.side}<polygon class="face" points={b.side} />{/if}
						{#if b.tread}
							<polygon class="face" points={b.tread} />
							<!-- the copper wash on the treads you've climbed -->
							<polygon class="lit" points={b.tread} fill-opacity={b.lit} />
						{/if}
						<rect class="face" x={b.riser.x} y={b.riser.y} width={b.riser.w} height={b.riser.h} />
						<path class="rule" d={b.rule} />
						{#if b.profile}<path class="profile" d={b.profile} stroke-width={b.pw} />{/if}
						<!-- the copper nosing, the old flat staircase's tread line -->
						<rect class="nose" x={b.riser.x} y={b.riser.y} width={b.riser.w} height={b.riser.n} />
					</g>
				{/each}
			</svg>
			<div class="cards" aria-hidden="true">
				{#each steps as s, i (s.when)}
					{@const cd = f.cards[i]}
					<div class="card" style:width="{g.cw * g.comp[i]}px" style:--k={g.comp[i]} style:transform={cd.tf}>
						<div class="lift" class:up={cd.up} style:padding-bottom="{g.padY * g.comp[i]}px" bind:offsetHeight={hs[i]}>
							<span class="when" style:font-weight={wght(cd.a - cd.next * 0.85, 250, 860)}>{s.when}</span>
							<span class="what"><Tx s={s.what} /></span>
						</div>
					</div>
				{/each}
			</div>
			<!-- the same words, in order, for screen readers -->
			<ol class="sr">
				{#each steps as s (s.when)}
					<li>{s.when}: <Tx s={s.what} /></li>
				{/each}
			</ol>
		</div>
	{/snippet}
</Scene>

<style>
	.stairs {
		position: absolute;
		inset: 0;
		/* opaque, so an edge drawn twice where two faces meet looks the same as once */
		--edge: color-mix(in srgb, var(--ink) 17%, var(--paper));
		--lit: color-mix(in srgb, var(--shock) 16%, var(--paper));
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
	.flight {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.face {
		fill: var(--paper);
	}
	.lit {
		fill: var(--lit);
	}
	.rule {
		fill: none;
		stroke: var(--edge);
		stroke-width: 1;
	}
	.profile {
		fill: none;
		stroke: var(--shock);
		stroke-linejoin: miter;
	}
	.nose {
		fill: var(--shock);
	}
	.cards {
		position: absolute;
		inset: 0;
	}
	/* a zero-height hinge on the riser's bottom edge; the words stand up from it */
	.card {
		position: absolute;
		left: 0;
		top: 0;
		height: 0;
		transform-origin: 0 0;
	}
	.lift {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 100%;
		display: flex;
		flex-direction: column;
		/* down: lying forward off the riser's bottom edge, hidden. Going down is quicker than standing up */
		transform-origin: 50% 100%;
		transform: perspective(900px) rotateX(-26deg);
		opacity: 0;
		transition:
			opacity 0.16s linear,
			transform 0.16s ease-in;
	}
	.lift.up {
		transform: none;
		opacity: 1;
		transition:
			opacity 0.26s ease-out,
			transform 0.42s cubic-bezier(0.2, 0.75, 0.25, 1);
	}
	.what {
		transition: opacity 0.16s linear;
		opacity: 0;
	}
	.up .what {
		opacity: 1;
		transition: opacity 0.3s ease-out 0.14s;
	}
	@media (prefers-reduced-motion: reduce) {
		.lift,
		.what {
			transition: none !important;
		}
	}
	.when {
		font-family: var(--display);
		font-size: calc(var(--F) * var(--k));
		line-height: 0.86;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	.what {
		display: block;
		margin-top: calc(10px * var(--k));
		font-size: calc(var(--f) * var(--k));
		line-height: 1.38;
		color: var(--ink-2);
	}
	.wide .lift {
		display: grid;
		grid-template-columns: calc(var(--nameW) * var(--k)) 1fr;
		column-gap: calc(var(--gap) * var(--k));
		align-items: end;
	}
	.wide .what {
		margin: 0 0 calc(var(--F) * var(--k) * 0.02);
	}
	.what :global(mark.check) {
		font-size: calc(11px * var(--k));
	}
</style>
