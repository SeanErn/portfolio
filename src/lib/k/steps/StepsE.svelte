<script lang="ts">
	/**
	 * Version E of the career-goals staircase: version C's flight of stairs, drawn isometric instead of
	 * in perspective. There's no vanishing point, so every step is the same size, and the camera is
	 * turned to the side, so the flight climbs up and to the right across the screen with its risers
	 * on the left-facing side and the copper stepped profile on the right-facing side.
	 *
	 * The words sit on the risers, in the risers' own plane (one 2D matrix per card, so they stay
	 * crisp and Firefox never needs preserve-3d). As you scroll, each step's words stand up onto
	 * their riser and its tread takes a light copper wash, as in C. If the flight is taller than the
	 * screen (phones), the view pans up the flight as you climb.
	 *
	 * `yaw` turns the camera to the side (0 looks straight at the risers, 45 is true isometric).
	 * `pitch` is how far it looks down (35 is true isometric). Phones cap the yaw so the risers stay
	 * wide enough for their words.
	 */
	import Scene from '../Scene.svelte';
	import Tx from '../Tx.svelte';
	import { clamp, ease, easeOut, lerp, seg, wght } from '../../kit/motion';

	let { yaw = 55, pitch = 22, depth = 1.25 }: { yaw?: number; pitch?: number; depth?: number } = $props();

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software engineering or SoC, chip or PCB design' }
	];
	const N = steps.length;
	const LAST = N - 1;
	const RAD = Math.PI / 180;

	let vw = $state(1440);
	let vh = $state(900);
	let capH = $state(32);
	let capW = $state(420);
	// each card's natural height in its own plane (transforms don't change it)
	let hs = $state(steps.map(() => 0));

	const g = $derived.by(() => {
		const narrow = vw < 700;
		const wide = vw >= 1000;
		const gutter = clamp(vw * 0.032, 16, 48);
		const th = (narrow ? Math.min(yaw, 30) : yaw) * RAD;
		const ph = pitch * RAD;
		// screen directions of the three world axes: x along a riser, y down, z toward you
		const ex = [Math.cos(th), Math.sin(th) * Math.sin(ph)];
		const ey = Math.cos(ph);
		const ez = [-Math.sin(th), Math.cos(th) * Math.sin(ph)];
		const F = narrow
			? clamp(Math.min(vw * 0.085, vh * 0.042), 26, 40)
			: wide
				? clamp(Math.min(vw * 0.034, vh * 0.056), 36, 68)
				: clamp(Math.min(vw * 0.046, vh * 0.04), 32, 50);
		// the flight is scaled down to fit, so the phrase starts a size up
		const f = narrow ? 15 : wide ? clamp(Math.min(vw * 0.0128, vh * 0.021), 16, 19.5) : 16;
		const nameW = 4.3 * F;
		const gap = 0.45 * F;
		const phraseW = clamp(21 * f, 290, 360);
		const padX = 0.4 * F;
		const padY = 0.34 * F;
		const nose = narrow ? 5 : 7;
		const cw = narrow ? Math.min(19 * f, vw - 2 * gutter - 2 * padX - 40) : wide ? nameW + gap + phraseW : clamp(24 * f, 300, 420);
		const W = cw + 2 * padX;
		const hEst = wide ? Math.max(0.86 * F, 3 * 1.38 * f) + padY : 0.86 * F + 10 + 3 * 1.38 * f + padY;
		// every riser is as tall as the tallest step's words, so the flight is even
		const hMax = Math.max(...steps.map((_, i) => hs[i] || hEst));
		const Hr = nose + 0.7 * padY + hMax;
		const D = (narrow ? 0.5 : depth) * Hr;
		// the top step's tread runs deeper, a landing
		const DL = 1.5 * D;
		const Z = LAST * D + DL;
		return { narrow, wide, gutter, ex, ey, ez, F, f, nameW, gap, cw, padX, padY, nose, W, Hr, D, DL, Z };
	});

	/** Screen offset-free projection of a world point (y up is negative, the floor is y = 0). */
	const proj = (x: number, y: number, z: number) => {
		const { ex, ey, ez } = g;
		return [x * ex[0] + z * ez[0], x * ex[1] + y * ey + z * ez[1]];
	};

	/** The flight's outline, for framing: every outer corner, and the left edge as a dense run of points. */
	const shape = $derived.by(() => {
		const { W, Hr, D, DL, Z } = g;
		const top = -N * Hr;
		const pts = [
			[0, 0, 0], [W, 0, 0], [0, -Hr, 0], [W, 0, -Z], [W, top, -Z], [0, top, -Z], [0, top, -LAST * D]
		].map(([x, y, z]) => proj(x, y, z));
		const xs = pts.map((q) => q[0]);
		const ys = pts.map((q) => q[1]);
		// the stepped left edge (the risers' and treads' left ends), which is what passes the caption
		const corners: number[][] = [proj(0, 0, 0)];
		for (let i = 0; i < N; i++) {
			corners.push(proj(0, -(i + 1) * Hr, -i * D), proj(0, -(i + 1) * Hr, -i * D - (i === LAST ? DL : D)));
		}
		corners.push(proj(W, top, -Z));
		const edge: number[][] = [];
		for (let j = 0; j < corners.length - 1; j++) {
			const [a, b] = [corners[j], corners[j + 1]];
			for (let t = 0; t < 1; t += 0.125) edge.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
		}
		edge.push(corners[corners.length - 1]);
		return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), edge };
	});

	/**
	 * One scale k, the horizontal offset, and the vertical offsets at the start and end of the climb.
	 * The flight is as big as fits: it may rise beside the caption, as long as its stepped left edge
	 * stays clear of the caption's words.
	 */
	const fit = $derived.by(() => {
		const { gutter, narrow } = g;
		const capTop = 52 + 0.04 * vh;
		const T = capTop;
		const B = vh - (narrow ? 20 : 28);
		const L = gutter;
		const R = vw - gutter;
		const cap = { x1: gutter + capW + (narrow ? 0 : 0.03 * vw), y1: capTop + capH + (narrow ? 22 : 30) };
		const bw = shape.x1 - shape.x0;
		const ox = (k: number) => (L + R) / 2 - (k * (shape.x0 + shape.x1)) / 2;
		const bottom = (k: number) => B - k * shape.y1;
		// does the flight at scale k, sitting oy, stay on screen and off the caption?
		const ok = (k: number, oy: number) => {
			if (oy + k * shape.y0 < T) return false;
			const x = ox(k);
			return shape.edge.every(([ex, ey]) => oy + k * ey >= cap.y1 || x + k * ex >= cap.x1);
		};
		const kMax = Math.min(narrow ? 1 : 1.3, (R - L) / bw);
		let k = kMax;
		if (!ok(k, bottom(k))) {
			let lo = 0.3, hi = kMax;
			for (let n = 0; n < 20; n++) {
				const m = (lo + hi) / 2;
				if (ok(m, bottom(m))) lo = m;
				else hi = m;
			}
			k = lo;
		}
		// phones: never shrink the words below about 0.86, pan up the flight instead
		const kMin = narrow ? 0.86 : 0.62;
		const pan = k < kMin;
		k = Math.max(k, kMin);
		const oyBottom = bottom(k);
		if (pan) {
			// start on the bottom step, end with the top step just under the caption
			return { k, ox: ox(k), oy0: oyBottom, oy1: cap.y1 - k * shape.y0 };
		}
		// room to spare above: end the climb that much higher, up to half of it
		let lift = 0;
		for (let lo = 0, hi = vh, n = 0; n < 16; n++) {
			const m = (lo + hi) / 2;
			if (ok(k, oyBottom - m)) lo = lift = m;
			else hi = m;
		}
		return { k, ox: ox(k), oy0: oyBottom, oy1: oyBottom - Math.min(lift / 2, 0.08 * vh) };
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
	const isUp = (p: number, a: number, i: number) => (i === 0 ? p >= 0.02 : a >= 0.8);

	const frame = (p: number) => {
		const c = climb(p);
		const oy = lerp(fit.oy0, fit.oy1, c / LAST);
		const { k, ox } = fit;
		const { W, Hr, D, DL, Z, nose, padX, ex, ey } = g;
		const P = (x: number, y: number, z: number) => {
			const [sx, sy] = proj(x, y, z);
			return [ox + k * sx, oy + k * sy];
		};
		const at = (x: number, y: number, z: number) => P(x, y, z).map((v) => v.toFixed(2)).join(',');
		const poly = (...q: string[]) => q.join(' ');
		const line = (...q: string[]) => 'M' + q.join('L');

		// the right-facing side: one stepped polygon, floor to landing
		const prof: string[] = [at(W, 0, 0)];
		for (let i = 0; i < N; i++) {
			const z = -i * D;
			const back = z - (i === LAST ? DL : D);
			prof.push(at(W, -i * Hr, z), at(W, -(i + 1) * Hr, z), at(W, -(i + 1) * Hr, back));
		}
		prof.push(at(W, 0, -Z));
		const side = poly(...prof);
		const profile = line(...prof.slice(1, -1));
		const back = line(at(W, -N * Hr, -Z), at(W, 0, -Z));

		const blocks = steps.map((_, i) => {
			const z = -i * D;
			const zb = z - (i === LAST ? DL : D);
			const y0 = -i * Hr;
			const y1 = -(i + 1) * Hr;
			return {
				i,
				riser: poly(at(0, y0, z), at(W, y0, z), at(W, y1, z), at(0, y1, z)),
				nose: poly(at(0, y1 + nose, z), at(W, y1 + nose, z), at(W, y1, z), at(0, y1, z)),
				tread: poly(at(0, y1, z), at(W, y1, z), at(W, y1, zb), at(0, y1, zb)),
				rule: line(at(0, y1, zb), at(0, y1, z), at(0, y0, z), at(W, y0, z)),
				lit: stand(p, c, i)
			};
		});

		// the words: a 2D matrix that lays the card into its riser's plane, hinged on the riser's bottom
		const cards = steps.map((_, i) => {
			const a = stand(p, c, i);
			const [tx, ty] = P(padX, -i * Hr, -i * D);
			const m = [k * ex[0], k * ex[1], 0, k * ey, tx, ty].map((v) => +v.toFixed(5));
			return { a, tf: `matrix(${m.join(',')})`, up: isUp(p, a, i), next: i < LAST ? stand(p, c, i + 1) : 0 };
		});
		return { side, profile, back, blocks, cards, pw: Math.max(1.5, 0.45 * nose * k) };
	};
</script>

<svelte:window bind:innerWidth={vw} />

<Scene label="Steps toward my career goals" length={160} still={1}>
	{#snippet children(p)}
		{@const fr = frame(p)}
		<div class="stairs" bind:clientHeight={vh} class:wide={g.wide} style:--nameW="{g.nameW}px" style:--gap="{g.gap}px" style:--F="{g.F}px" style:--f="{g.f}px">
			<p class="cap" bind:offsetHeight={capH} bind:offsetWidth={capW}>Here's how I'm planning to get there.</p>
			<svg class="flight" aria-hidden="true">
				<polygon class="side" points={fr.side} />
				<path class="rule" d={fr.back} />
				{#each fr.blocks as b (b.i)}
					<polygon class="tread" points={b.tread} />
					<!-- the copper wash on the treads you've climbed -->
					<polygon class="lit" points={b.tread} fill-opacity={b.lit} />
					<polygon class="face" points={b.riser} />
					<path class="rule" d={b.rule} />
					<!-- the copper nosing, the old flat staircase's tread line -->
					<polygon class="nose" points={b.nose} />
				{/each}
				<!-- the old flat staircase's copper line, on the flight's side -->
				<path class="profile" d={fr.profile} stroke-width={fr.pw} />
			</svg>
			<div class="cards" aria-hidden="true">
				{#each steps as s, i (s.when)}
					{@const cd = fr.cards[i]}
					<div class="card" style:width="{g.cw}px" style:transform={cd.tf}>
						<div class="lift" class:up={cd.up} style:padding-bottom="{g.padY}px" bind:offsetHeight={hs[i]}>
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
		/* the three face directions get three tones, the way an isometric drawing shades a block */
		--tread: color-mix(in srgb, var(--ink) 4%, var(--paper));
		--sideface: color-mix(in srgb, var(--ink) 8%, var(--paper));
	}
	.cap {
		position: absolute;
		top: calc(var(--bar) + 4cqh);
		left: var(--gutter);
		right: var(--gutter);
		max-width: 22em;
		width: fit-content;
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
	.tread {
		fill: var(--tread);
		stroke: var(--edge);
		stroke-width: 1;
	}
	.side {
		fill: var(--sideface);
		stroke: var(--edge);
		stroke-width: 1;
		stroke-linejoin: round;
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
		font-size: var(--F);
		line-height: 0.86;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	.what {
		display: block;
		margin-top: 10px;
		font-size: var(--f);
		line-height: 1.38;
		color: var(--ink-2);
	}
	.wide .lift {
		display: grid;
		grid-template-columns: var(--nameW) 1fr;
		column-gap: var(--gap);
		align-items: end;
	}
	.wide .what {
		margin: 0 0 calc(var(--F) * 0.02);
	}
</style>
