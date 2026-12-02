<script lang="ts">
	/**
	 * U4 · Chick-fil-A — "Peak hour", drawn as a top-down drive-thru site plan.
	 * Scroll drives a shift clock through the lunch rush, 10:30 → 14:00. Cars come in on two ordering
	 * lanes, merge, stop at the window and leave; the queue builds through the peak. The 15 crew stand
	 * at their posts, and the facts the scene doesn't show sit under the plan from the start.
	 *
	 * Car motion runs on its own "display time" (a deterministic queue simulation precomputed at load),
	 * so cars move smoothly while the clock races. Clock, arrivals and per-car timers are illustrative.
	 */
	import Pinned from '../kit/Pinned.svelte';
	import ChapterHead from '../kit/ChapterHead.svelte';
	import { chapters, cfa as data } from '../content';
	import { clamp, lerp, ease } from '../kit/motion';

	const ref = chapters.find((c) => c.id === 'cfa')!.ref;
	const CREW = data.stats.crew;
	const LIMIT = data.stats.serviceMinutes;

	// ── Illustrative service day ────────────────────────────────────────────────────────────────
	const OPEN = 390; // 06:30
	const T0 = 630; // 10:30, where the scene opens
	const T1 = 840; // 14:00, where it ends
	const gauss = (t: number, m: number, s: number) => Math.exp(-((t - m) ** 2) / (2 * s * s));
	const density = (t: number) => 0.22 + 0.6 * gauss(t, 480, 38) + 2.2 * gauss(t, 752, 48);

	let DMAX = 0;
	for (let t = OPEN + 0.5; t < T1; t++) DMAX = Math.max(DMAX, density(t));
	const load = (t: number) => density(t) / DMAX;

	/** Illustrative order-to-window time in minutes; peaks around 4:20, under the 5:00 limit. */
	const svcMinutes = (t: number) => 2.4 + 1.8 * load(t) ** 1.1 + 0.12 * Math.sin(t / 7);

	// ── Clock and display time τ, both linear in p ──────────────────────────────────────────────
	// The morning (τ 0..TAU0, opening → 10:30) is simulated but never shown, so the lot already has
	// cars on it when the scene opens. 5 τ per vh of scroll.
	const TAU0 = 125;
	const TAU1 = 775;
	const timeAt = (p: number) => lerp(T0, T1, p);
	const tauAt = (p: number) => lerp(TAU0, TAU1, p);
	const clockOfTau = (tau: number) => (tau < TAU0 ? lerp(OPEN, T0, tau / TAU0) : timeAt((tau - TAU0) / (TAU1 - TAU0)));
	const hhmm = (t: number) => {
		const m = Math.floor(t);
		return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
	};
	const mss = (v: number) => {
		const s = Math.floor(v * 60);
		return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
	};

	// ── Site plan geometry (viewBox 760 × 470) ──────────────────────────────────────────────────
	type Pt = [number, number];
	type Path = { x: Float64Array; y: Float64Array; c: Float64Array; len: number };
	function makePath(pts: Pt[]): Path {
		const n = pts.length;
		const x = new Float64Array(n), y = new Float64Array(n), c = new Float64Array(n);
		for (let i = 0; i < n; i++) {
			x[i] = pts[i][0];
			y[i] = pts[i][1];
			if (i) c[i] = c[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
		}
		return { x, y, c, len: c[n - 1] };
	}
	function at(P: Path, s: number) {
		s = clamp(s, 0, P.len);
		let lo = 0, hi = P.c.length - 1;
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (P.c[m] <= s) lo = m;
			else hi = m;
		}
		const u = (s - P.c[lo]) / (P.c[hi] - P.c[lo] || 1);
		const dx = P.x[hi] - P.x[lo], dy = P.y[hi] - P.y[lo];
		return { x: P.x[lo] + dx * u, y: P.y[lo] + dy * u, a: (Math.atan2(dy, dx) * 180) / Math.PI };
	}
	const line = (a: Pt, b: Pt, n = 2): Pt[] =>
		Array.from({ length: n }, (_, i) => [lerp(a[0], b[0], i / (n - 1)), lerp(a[1], b[1], i / (n - 1))]);
	const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 14): Pt[] =>
		Array.from({ length: n }, (_, i) => {
			const a = lerp(a0, a1, i / (n - 1));
			return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
		});

	const LANE_Y = [365, 415];
	const MERGE_X0 = 380;
	const MERGE_X1 = 470;
	const ORDER_X = 300;
	const WIN_Y = 240;
	const pre = (y: number): Pt[] => [
		...line([-50, y], [MERGE_X0, y]),
		...Array.from({ length: 12 }, (_, i): Pt => {
			const u = (i + 1) / 12;
			return [lerp(MERGE_X0, MERGE_X1, u), lerp(y, 390, ease(u))];
		})
	];
	const trunk: Pt[] = [
		...line([MERGE_X1, 390], [630, 390]).slice(1),
		...arc(630, 340, 50, Math.PI / 2, 0).slice(1),
		...line([680, 340], [680, 140]).slice(1),
		...arc(630, 140, 50, 0, -Math.PI / 2).slice(1),
		...line([630, 90], [-60, 90]).slice(1)
	];
	const LANES = LANE_Y.map((y) => makePath([...pre(y), ...trunk]));
	const PRE = makePath(pre(LANE_Y[0])).len; // merge point (same for both lanes)
	const S_MERGE0 = MERGE_X0 + 50;
	const S_ORDER = ORDER_X + 50;
	const S_WIN = PRE + (630 - MERGE_X1) + (Math.PI / 2) * 50 + (340 - WIN_Y);
	const LEN = LANES[0].len;

	function offset(P: Path, d: number, from = 0, to = P.x.length) {
		let s = '';
		for (let i = from; i < to; i++) {
			const j = Math.min(i + 1, P.x.length - 1), k = Math.max(i - 1, 0);
			const dx = P.x[j] - P.x[k], dy = P.y[j] - P.y[k];
			const l = Math.hypot(dx, dy) || 1;
			s += `${s ? 'L' : 'M'}${(P.x[i] + (dy / l) * d).toFixed(1)} ${(P.y[i] - (dx / l) * d).toFixed(1)}`;
		}
		return s;
	}
	const NPRE = pre(LANE_Y[0]).length;
	// Curbs: outer edge of each ordering lane, then both sides of the single lane.
	const curbs = [offset(LANES[0], 20, 0, NPRE), offset(LANES[1], -20, 0, NPRE), offset(LANES[0], 20, NPRE - 1), offset(LANES[0], -20, NPRE - 1)];

	// ── Queue simulation in display time τ ──────────────────────────────────────────────────────
	const DT = 0.25;
	const V = 8; // plan units per τ
	const GAP = 40;
	type Car = {
		id: number; arr: number; lane: number; dO: number; dW: number; svc: number;
		s: number; st: number; tO: number; tW: number; tWa: number; k0: number; track: number[]; trunk: boolean; q: boolean;
	};
	function rng(seed: number) {
		let a = seed;
		return () => {
			a = (a + 0x6d2b79f5) | 0;
			let t = Math.imul(a ^ (a >>> 15), 1 | a);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}
	const cars: Car[] = [];
	const trunkOrder: Car[] = [];
	{
		const r = rng(7);
		// arrivals: inverse of cumulative rate λ(τ)
		const rate = (tau: number) => 0.006 + 0.15 * load(clockOfTau(tau)) ** 1.5;
		let acc = r() * 0.5;
		for (let tau = 0; tau < TAU1; tau += 0.5) {
			acc += rate(tau) * 0.5;
			if (acc >= 1) {
				acc -= 1 + (r() - 0.5) * 0.5;
				cars.push({
					id: cars.length, arr: tau, lane: 0, dO: 5 + r() * 5, dW: 10 + r() * 6, svc: 0,
					s: -1, st: 0, tO: 0, tW: 0, tWa: 0, k0: 0, track: [], trunk: false, q: false
				});
			}
		}
		const lanesOf: Car[][] = [[], []];
		let tail: Car | null = null;
		let first = 0;
		// run until the last car has left, so cars still in line at 14:00 have their window times
		for (let k = 0; first < cars.length; k++) {
			const tau = k * DT;
			for (let i = first; i < cars.length; i++) {
				const c = cars[i];
				if (c.arr > tau) break;
				if (c.st === 6) continue;
				if (c.s < 0) {
					// pick the emptier lane, then wait for room at the entry
					if (!c.q) {
						c.q = true;
						const n0 = lanesOf[0].filter((x) => !x.trunk && x.st !== 6).length;
						const n1 = lanesOf[1].filter((x) => !x.trunk && x.st !== 6).length;
						c.lane = n0 < n1 ? 0 : n1 < n0 ? 1 : c.id % 2;
						lanesOf[c.lane].push(c);
					}
					const q = lanesOf[c.lane];
					const ahead = q[q.indexOf(c) - 1];
					if (ahead && (ahead.s < 0 || ahead.s < GAP)) continue;
					c.s = 0;
					c.st = 1;
					c.k0 = k;
				}
				let lim = LEN + 100;
				if (!c.trunk) {
					const q = lanesOf[c.lane];
					const ahead = q[q.indexOf(c) - 1];
					if (ahead && ahead.st !== 6) lim = Math.min(lim, ahead.s - GAP);
					if (tail && tail.st !== 6) lim = Math.min(lim, tail.s - GAP);
					if (c.s > S_MERGE0 - GAP) {
						// zipper: yield to the other lane's car if it is further into the merge
						for (const o of lanesOf[1 - c.lane]) {
							if (!o.trunk && o.st >= 1 && o.st !== 6 && o.s >= c.s && o.s > S_MERGE0 - GAP) lim = Math.min(lim, o.s - GAP);
						}
					}
				} else {
					// follow the car that entered the single lane before this one
					const ahead = trunkOrder[trunkOrder.indexOf(c) - 1];
					if (ahead && ahead.st !== 6) lim = Math.min(lim, ahead.s - GAP);
				}
				if (c.st === 1) lim = Math.min(lim, S_ORDER);
				if (c.st === 3) lim = Math.min(lim, S_WIN);
				const ns = Math.max(c.s, Math.min(c.s + V * DT, lim));
				c.s = ns;
				if (c.st === 1 && c.s >= S_ORDER - 0.01) {
					c.st = 2;
					c.tO = tau;
					c.svc = Math.min(LIMIT - 0.3, svcMinutes(clockOfTau(tau)));
				} else if (c.st === 2 && tau >= c.tO + c.dO) c.st = 3;
				else if (c.st === 3 && c.s >= S_WIN - 0.01) {
					c.st = 4;
					c.tWa = tau;
				} else if (c.st === 4 && tau >= c.tWa + c.dW) {
					c.st = 5;
					c.tW = tau;
				}
				if (!c.trunk && c.s >= PRE) {
					c.trunk = true;
					trunkOrder.push(c);
					tail = c;
				}
				c.track.push(c.s);
				if (c.s >= LEN) c.st = 6;
			}
			while (first < cars.length && cars[first].st === 6) first++;
		}
	}

	/** Cars on the plan at display time τ. */
	function carsAt(tau: number) {
		const k = tau / DT;
		const out: { id: number; x: number; y: number; a: number; timed: boolean }[] = [];
		let timed = -1;
		let timer = 0;
		let lane = 0;
		for (const c of cars) {
			if (c.arr > tau) break;
			const j = k - c.k0;
			if (!c.track.length || j < 0 || j >= c.track.length - 1) {
				if (c.track.length && j < 0) lane++; // arrived, waiting to get on the plan
				continue;
			}
			const s = lerp(c.track[Math.floor(j)], c.track[Math.floor(j) + 1], j - Math.floor(j));
			const q = at(LANES[c.lane], s);
			if (q.x < -30) continue;
			if (c.tW === 0 || tau < c.tW) lane++;
			// time the oldest car that has ordered but not yet left the window
			if (timed < 0 && c.tO && tau >= c.tO && (c.tW === 0 || tau < c.tW)) {
				timed = c.id;
				const end = c.tW || c.tO + 1e9;
				timer = c.svc * clamp((tau - c.tO) / (end - c.tO));
			}
			out.push({ id: c.id, x: q.x, y: q.y, a: q.a, timed: false });
		}
		for (const o of out) o.timed = o.id === timed;
		return { list: out, timed, timer, inLane: lane };
	}

	// ── Crew posts ─────────────────────────────────────────────────────────────────────────────
	const POSTS: Pt[] = [
		[420, 200], // kitchen
		[598, 226], // window
		[230, 390], // order-taker on the median
		[460, 200],
		[566, 252], // bagging
		[598, 262], // window
		[160, 390], // order-taker
		[500, 200],
		[642, 300], // runner
		[420, 262],
		[90, 390], // order-taker
		[460, 262],
		[642, 172], // runner
		[566, 292], // headset / order entry
		[500, 262]
	];

	// Only the facts the left panel and the scene don't already show.
	const facts: { v: string; k: string; c?: string }[] = [
		{ v: data.stats.inspection, k: 'Health-inspection compliance', c: 'trained new hires on food safety' },
		{ v: data.stats.satisfaction, k: 'Guest satisfaction' }
	];
</script>

<div class="chapter" id="cfa" data-chapter="cfa">
	<Pinned length={130}>
		{#snippet children(p)}
			{@const t = timeAt(p)}
			{@const v = carsAt(tauAt(p))}
			<div class="wrap">
				<div class="left">
					<div>
						<ChapterHead {ref} org={data.org} role={data.role} when={data.when} where={data.where} compact />
						<p class="lede">Shift lead through the lunch rush at the drive-thru: put fifteen people where the line needs them, and keep it moving.</p>
					</div>

					<dl class="readouts">
						<div class="clock">
							<dt class="mono">Shift clock</dt>
							<dd class="big">{hhmm(t)}</dd>
						</div>
						<div>
							<dt class="mono">Guests today</dt>
							<dd class="num">{data.stats.guestsPerDay}</dd>
						</div>
						<div>
							<dt class="mono">Crew positioned</dt>
							<dd class="num">{CREW}<span>/{CREW}</span></dd>
						</div>
						<div>
							<dt class="mono">Cars in line</dt>
							<dd class="num">{String(v.inLane).padStart(2, '0')}</dd>
						</div>
						<div class="gauge">
							<dt class="mono">
								<span class="lbl2">Order → window{#if v.timed >= 0}<em>&nbsp;· car {String(v.timed + 1).padStart(3, '0')}</em>{/if}</span>
								<span class="val">{v.timed >= 0 ? mss(v.timer) : '–:––'}</span>
							</dt>
							<dd>
								<svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
									<line x1="0" x2="300" y1="18" y2="18" class="hair" />
									{#each [0, 1, 2, 3, 4, 5, 6] as m}
										<line x1={m * 50} x2={m * 50} y1="12" y2="18" class="hair" />
									{/each}
									<rect x="250" y="4" width="50" height="14" class="over" />
									<line x1="250" x2="250" y1="0" y2="26" class="limit" />
									<rect x="0" y="15" width={v.timed < 0 ? 0 : (v.timer / 6) * 300} height="6" class="bar" />
								</svg>
								<span class="mono scale"><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>limit 5:00</i></span>
							</dd>
						</div>
					</dl>
				</div>

				<div class="main">
					<div class="cell">
						<figure class="plan">
							<svg viewBox="0 0 760 470" aria-label="Top-down drive-thru: two ordering lanes merge into one, past the window to the exit">
								<!-- parking stalls -->
								{#each Array(7) as _, i}
									<line x1={14 + i * 30} x2={14 + i * 30} y1="135" y2="185" class="paint" />
									<line x1={14 + i * 30} x2={14 + i * 30} y1="265" y2="315" class="paint" />
								{/each}
								<line x1="14" x2="194" y1="135" y2="135" class="paint" />
								<line x1="14" x2="194" y1="315" y2="315" class="paint" />

								<!-- curbs and lane paint -->
								{#each curbs as d}<path {d} class="curb" />{/each}
								<line x1="0" x2={MERGE_X0} y1="390" y2="390" class="dash" />
								<line x1={ORDER_X + 14} x2={ORDER_X + 14} y1="347" y2="383" class="paint" />
								<line x1={ORDER_X + 14} x2={ORDER_X + 14} y1="397" y2="433" class="paint" />
								<line x1="662" x2="698" y1={WIN_Y - 14} y2={WIN_Y - 14} class="paint" />
								{#each [[110, 365], [110, 415], [560, 390]] as [x, y]}
									<path d="M{x - 8} {y - 6}L{x} {y}L{x - 8} {y + 6}" class="paint" />
								{/each}
								<path d="M680 300l-6 8M680 300l6 8M680 300v18" class="paint" />
								<path d="M80 90l8 -6M80 90l8 6M80 90h20" class="paint" />

								<!-- order points: menu board + speaker post -->
								<rect x={ORDER_X - 30} y="326" width="34" height="8" class="board" />
								<circle cx={ORDER_X + 14} cy="338" r="3" class="post" />
								<rect x={ORDER_X - 30} y="444" width="34" height="8" class="board" />
								<circle cx={ORDER_X + 14} cy="440" r="3" class="post" />

								<!-- building -->
								<rect x="230" y="135" width="390" height="180" class="floor" />
								<path d="M620 {WIN_Y - 18}V135H230V315H620V{WIN_Y + 18}" class="wall" />
								<rect x="616" y={WIN_Y - 18} width="8" height="36" class="win" />
								<rect x="392" y="170" width="132" height="120" class="zone" />

								<!-- crew -->
								{#each POSTS as [x, y]}
									<circle cx={x} cy={y} r="5" class="crew" class:out={y > 330 || x > 630} />
								{/each}

								<!-- cars -->
								{#each v.list as c (c.id)}
									<g class="car" class:timed={c.timed} transform="translate({c.x} {c.y}) rotate({c.a})">
										<rect x="-15" y="-8" width="30" height="16" rx="3.5" />
										<path d="M5 -6.5Q8 0 5 6.5M-9 -6Q-11 0 -9 6" />
									</g>
								{/each}
							</svg>
							<span class="mono lbl" style:left="0%" style:top="12%">← Exit</span>
							<span class="mono lbl" style:left="0%" style:top="96%">Entry · 2 lanes →</span>
							<span class="mono lbl" style:left="51.6%" style:top="64.5%">Kitchen</span>
							<span class="mono lbl dim" style:left="1.8%" style:top="26%">Parking</span>
							<span class="mono lbl opt" style:left="92.6%" style:top="51%">Window</span>
							<span class="mono lbl" style:left="41%" style:top="96%">← Order point</span>
							<span class="mono lbl" style:left="1.8%" style:top="70.5%">Order-takers<span class="wide">&nbsp;· tablets</span></span>
							<span class="mono lbl opt" style:left="92.6%" style:top="36.6%">Runners</span>
							<span class="mono lbl dim" style:left="62%" style:top="96%">Merge → one lane</span>
						</figure>
					</div>

					<div class="facts">
						<p class="mono cap">Per shift, as shift leader</p>
						<ul>
							{#each facts as row}
								<li>
									<span class="v">{row.v}</span>
									<span><b>{row.k}</b>{#if row.c}<span class="mono">{row.c}</span>{/if}</span>
								</li>
							{/each}
						</ul>
					</div>
				</div>
			</div>
		{/snippet}
	</Pinned>
</div>

<style>
	.wrap {
		height: 100%;
		display: grid;
		/* Past ~1900px the left column and the small type grow with the viewport (the max(…, vw) terms),
		   so they keep pace with the site plan instead of shrinking beside it. */
		grid-template-columns: minmax(260px, max(340px, 17.9vw)) minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		column-gap: clamp(32px, 4vw, 64px);
		row-gap: 20px;
		padding: 72px var(--gutter) 28px var(--rail);
	}
	.left {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
		min-height: 0;
	}
	.lede {
		margin-top: 18px;
		max-width: 30ch;
		font-size: max(15px, 0.78vw);
		line-height: 1.4;
		color: var(--ink-2);
	}

	/* ── readouts ── */
	.readouts {
		margin: 0;
		display: grid;
		grid-template-columns: 1fr 1fr 1fr;
		gap: 16px 18px;
		border-top: 1px solid var(--ink);
		padding-top: 14px;
	}
	.readouts > div {
		min-width: 0;
	}
	dt {
		color: var(--ink-2);
		font-size: max(10px, 0.52vw);
		display: flex;
		justify-content: space-between;
		gap: 8px;
		white-space: nowrap;
	}
	dd {
		margin: 2px 0 0;
		font-variant-numeric: tabular-nums;
	}
	.clock,
	.gauge {
		grid-column: 1 / -1;
	}
	.big {
		font-size: clamp(64px, 7.4vw, 116px);
		font-stretch: 62%;
		font-weight: 800;
		line-height: 0.86;
		letter-spacing: -0.01em;
	}
	.num {
		font-size: max(32px, 1.68vw);
		font-stretch: 70%;
		font-weight: 700;
		line-height: 1;
	}
	.num span {
		color: var(--ink-2);
		font-weight: 500;
		font-size: max(20px, 1.05vw);
	}
	.gauge em {
		font-style: normal;
		color: var(--accent);
	}
	.gauge .val {
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.gauge svg {
		display: block;
		width: 100%;
		height: 26px;
		margin-top: 4px;
	}
	.scale {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		font-size: max(9.5px, 0.5vw);
		color: var(--ink-2);
		margin-top: 2px;
	}
	.scale i {
		font-style: normal;
	}
	.scale i:last-child {
		text-align: right;
		white-space: nowrap;
	}
	.hair {
		stroke: var(--ink);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.over {
		fill: none;
		stroke: var(--rule);
		vector-effect: non-scaling-stroke;
	}
	.bar {
		fill: var(--accent);
	}
	.limit {
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: 3 3;
		vector-effect: non-scaling-stroke;
	}

	/* ── site plan, facts under it ── */
	.main {
		display: flex;
		flex-direction: column;
		gap: 20px;
		min-width: 0;
		min-height: 0;
	}
	.cell {
		flex: 1 1 0;
		position: relative;
		min-height: 0;
		container-type: size;
	}
	/* Sits at the bottom of its cell, right on the facts; any spare height goes above it. */
	.plan {
		position: absolute;
		bottom: 0;
		left: 0;
		margin: 0;
		width: min(100cqw, 100cqh * 1.617);
		aspect-ratio: 760 / 470;
	}
	.plan svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}
	.curb {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.25;
		vector-effect: non-scaling-stroke;
	}
	.paint {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.dash {
		stroke: var(--ink-2);
		stroke-width: 1;
		stroke-dasharray: 8 6;
		vector-effect: non-scaling-stroke;
	}
	.board {
		fill: var(--ink);
	}
	.post {
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.floor {
		fill: var(--paper-2);
	}
	.wall {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
		vector-effect: non-scaling-stroke;
	}
	.win {
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.zone {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1;
		stroke-dasharray: 3 3;
		vector-effect: non-scaling-stroke;
	}
	.crew {
		fill: var(--ink);
		stroke: var(--ink);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.crew.out {
		stroke: var(--paper);
		stroke-width: 2;
	}
	.car rect {
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 1.25;
		vector-effect: non-scaling-stroke;
	}
	.car path {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.car.timed rect {
		fill: var(--accent);
		stroke: var(--accent);
	}
	.car.timed path {
		stroke: var(--paper);
	}
	.lbl {
		position: absolute;
		font-size: max(10px, 0.52vw);
		white-space: nowrap;
		transform: translateY(-50%);
	}
	.lbl.dim {
		color: var(--ink-2);
	}

	.facts {
		flex: none;
	}
	.cap {
		color: var(--accent);
		max-width: max(780px, 41vw);
		padding-bottom: 8px;
		border-bottom: 1px solid var(--ink);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		max-width: max(780px, 41vw);
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 32px;
		font-variant-numeric: tabular-nums;
	}
	li {
		display: grid;
		grid-template-columns: max(clamp(64px, 7.5vw, 112px), 5.9vw) minmax(0, 1fr);
		gap: 0 20px;
		align-items: baseline;
		padding: 16px 0;
		border-bottom: 1px solid var(--rule);
	}
	li b {
		display: block;
		font-weight: 620;
		font-stretch: 85%;
		font-size: max(19px, 1vw);
		line-height: 1.15;
	}
	li .mono {
		display: block;
		margin-top: 4px;
		color: var(--ink-2);
		font-size: max(10px, 0.52vw);
		line-height: 1.4;
	}
	.v {
		font-size: max(clamp(22px, 2.6vw, 34px), 1.8vw);
		font-stretch: 70%;
		font-weight: 760;
		white-space: nowrap;
	}

	/* On a narrow plan (phones, or a squeezed desktop cell) the labels shrink and the optional ones go. */
	@container (max-width: 460px) {
		.lbl {
			font-size: 8px;
		}
		.lbl.dim,
		.lbl.opt {
			display: none;
		}
	}
	/* On the narrowest phones the full order-takers label would run into the order point. */
	@container (max-width: 350px) {
		.lbl .wide {
			display: none;
		}
	}

	@media (max-width: 820px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto minmax(0, 1fr);
			row-gap: 12px;
			padding-top: 56px;
			padding-bottom: 18px;
		}
		.left {
			display: contents;
		}
		.lede {
			display: none;
		}
		/* The plan sits in flow right under the readouts with the facts under it, so the gaps stay fixed
		   whatever the phone's height. */
		.main {
			container-type: size;
			gap: 28px;
		}
		.cell {
			flex: none;
			container-type: normal;
		}
		.plan {
			position: relative;
			/* leave room for the facts (~76px) and the gap above them */
			width: min(100cqw, (100cqh - 104px) * 1.617);
		}
		.readouts {
			grid-template-columns: 1fr 1fr 1fr;
			align-items: end;
			gap: 8px 12px;
			padding-top: 10px;
		}
		.big {
			font-size: 50px;
		}
		.num {
			font-size: 24px;
		}
		.num span {
			font-size: 15px;
		}
		.cap {
			padding-bottom: 4px;
		}
		ul {
			column-gap: 16px;
		}
		li {
			grid-template-columns: auto minmax(0, 1fr);
			gap: 0 10px;
			padding: 8px 0;
		}
		li .mono {
			display: none;
		}
		li b {
			font-size: 14px;
		}
		.v {
			font-size: 19px;
		}
	}
	@media (max-width: 500px) {
		dt {
			font-size: 9px;
		}
	}
</style>
