<script lang="ts">
	/**
	 * U1 · Speechify. A sentence is read aloud, word by word, while its waveform is recorded
	 * underneath; once it has been read, the project caption comes in. Not scroll-driven: the clip
	 * plays once, in real time, the first time the section is half on screen, then rests on its last
	 * frame. Reduced motion shows that last frame straight away; under /lab the forced progress is
	 * the playback position. Everything is a pure function of the playback time t.
	 */
	import { getContext, onMount } from 'svelte';
	import ChapterHead from '../kit/ChapterHead.svelte';
	import { chapters, speechify as data } from '../content';
	import { FORCED_PROGRESS, seg, ease } from '../kit/motion';

	const ref = chapters.find((c) => c.id === 'speechify')!.ref;

	// ---- the sentence and its (illustrative) word timings --------------------------------------
	const SENTENCE =
		"I'm a software engineer at Speechify, and I helped bring its text-to-speech to more platforms.";
	/** Length of the read-aloud clip in seconds (≈180 words a minute). */
	const DUR = 5;

	const syllables = (w: string) => {
		const s = w.toLowerCase().replace(/[^a-z]/g, '');
		let n = (s.match(/[aeiouy]+/g) ?? []).length;
		if (s.length > 3 && s.endsWith('e') && !s.endsWith('le')) n--;
		return Math.max(1, n);
	};

	const WORDS = (() => {
		const raw = SENTENCE.split(' ').map((text) => {
			const syl = syllables(text);
			const pause = /,$/.test(text) ? 0.22 : 0.035;
			return { text, syl, len: 0.07 + syl * 0.17, pause };
		});
		const lead = 0.18;
		const tail = 0.24;
		const total = raw.reduce((a, w) => a + w.len + w.pause, 0);
		const k = (DUR - lead - tail) / total;
		let t = lead;
		return raw.map((w) => {
			const t0 = t;
			const t1 = t0 + w.len * k;
			t = t1 + w.pause * k;
			return { text: w.text, syl: w.syl, t0, t1 };
		});
	})();
	const END = WORDS[WORDS.length - 1].t1;
	/** Word-tier boundaries (contiguous intervals, split in the middle of each pause), Praat-style. */
	const BOUNDS = WORDS.map((w, i) => (i ? (WORDS[i - 1].t1 + w.t0) / 2 : w.t0)).concat(END);

	// ---- playback timeline (seconds) -----------------------------------------------------------
	/** The playhead fades in, then the clip plays, then the caption fades in. */
	const READ_A = 0.3;
	const READ_B = READ_A + DUR;
	const CAP_A = READ_B + 0.2;
	const CAP_B = CAP_A + 0.7;

	const forced = getContext<number | undefined>(FORCED_PROGRESS);
	let t = $state(forced !== undefined ? forced * CAP_B : 0);
	let root: HTMLElement;

	onMount(() => {
		if (forced !== undefined) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			t = CAP_B;
			return;
		}
		let raf = 0;
		const play = () => {
			const start = performance.now();
			const tick = (now: number) => {
				t = Math.min(CAP_B, (now - start) / 1000);
				if (t < CAP_B) raf = requestAnimationFrame(tick);
			};
			raf = requestAnimationFrame(tick);
		};
		const io = new IntersectionObserver(
			(entries) => {
				if (!entries.some((e) => e.isIntersecting)) return;
				io.disconnect();
				play();
			},
			{ threshold: 0.5 }
		);
		io.observe(root);
		return () => {
			io.disconnect();
			cancelAnimationFrame(raf);
		};
	});

	/** Deterministic pseudo-random 0..1. */
	const rnd = (i: number) => {
		const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
		return x - Math.floor(x);
	};

	/** Speech amplitude envelope 0..1 at time t (s): one bump per syllable, a noise floor between words. */
	const envelope = (t: number) => {
		for (let i = 0; i < WORDS.length; i++) {
			const w = WORDS[i];
			if (t < w.t0 || t >= w.t1) continue;
			const u = ((t - w.t0) / (w.t1 - w.t0)) * w.syl;
			const k = Math.min(w.syl - 1, Math.floor(u));
			const v = u - k;
			const bump = Math.sin(Math.PI * v ** 0.55) ** 1.3;
			return 0.04 + bump * (0.42 + 0.58 * rnd(i * 7 + k));
		}
		return 0.035;
	};

	// ---- geometry ------------------------------------------------------------------------------
	let W = $state(0);
	let H = $state(0);
	let stageW = $state(1440);
	/** Size of the instrument's mono type: 10.5px, growing a little on wide screens (to 13px at 2500). */
	const inst = $derived(Math.min(13, Math.max(10.5, 4 + stageW * 0.0036)));

	const g = $derived.by(() => {
		const w = Math.max(W, 240);
		const h = Math.max(H, 200);
		const narrow = w < 560;
		const x0 = narrow ? 80 : 104;
		const x1 = w - 4;
		const rulerY = 22;
		const top = 34;
		const bottom = h - 8;
		const cy = top + (bottom - top) * 0.42;
		const amp = (bottom - top) * 0.34;
		return {
			w,
			h,
			narrow,
			x0,
			x1,
			rulerY,
			top,
			bottom,
			cy,
			amp,
			tier0: bottom - 24,
			tier1: bottom - 2,
			xs: (t: number) => x0 + (t / DUR) * (x1 - x0)
		};
	});

	/** The recorded waveform: a zig-zag carrier under the speech envelope, sampled every pixel. */
	const wave = $derived.by(() => {
		const { x0, x1, cy, amp } = g;
		let d = '';
		for (let x = x0, i = 0; x <= x1; x += 1.6, i++) {
			const t = ((x - x0) / (x1 - x0)) * DUR;
			const c = (i % 2 ? 1 : -1) * (0.35 + 0.65 * rnd(i * 0.37)) ** 0.7;
			const y = cy - envelope(t) * amp * c;
			d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
		}
		return d;
	});

	/** Glyph advance of the word tier's mono, which is 1px under `inst` (IBM Plex Mono is 0.6em). */
	const glyph = $derived(0.6 * (inst - 1));

	/** Word-tier cells and their labels, each centred on its cell but kept inside the plot. */
	const cells = $derived(
		WORDS.map((w, i) => {
			const a = g.xs(BOUNDS[i]);
			const b = g.xs(BOUNDS[i + 1]);
			const text = w.text.replace(/[,.]$/, '').toLowerCase();
			const lw = text.length * glyph;
			const x = Math.min(Math.max((a + b) / 2, g.x0 + lw / 2), g.x1 - lw / 2);
			return { a, b, text, lw, x };
		})
	);

	type Cell = (typeof cells)[number];
	/** Two labels clash when they would come within 4px of each other. */
	const clash = (p: Cell, q: Cell) => Math.abs(p.x - q.x) < (p.lw + q.lw) / 2 + 4;

	/**
	 * The labels that rest on the tier: as many as fit without clashing, the ones that overhang
	 * their cell least first. A label may overhang into a neighbouring cell whose own label is off.
	 */
	const shown = $derived.by(() => {
		const over = (c: Cell) => c.lw - (c.b - c.a);
		const order = cells.map((_, i) => i).sort((i, j) => over(cells[i]) - over(cells[j]));
		const on = cells.map(() => false);
		for (const i of order) on[i] = !cells.some((c, j) => on[j] && clash(c, cells[i]));
		return on;
	});

	/** The current word's label always shows, hiding any resting label it clashes with. */
	const labelOn = (i: number, cur: number) =>
		i === cur || (shown[i] && (!cells[cur] || !clash(cells[i], cells[cur])));

	const ticks = $derived.by(() => {
		const out: { x: number; major: boolean; i: number }[] = [];
		for (let i = 0; i <= 50; i++) out.push({ x: g.x0 + (i / 50) * (g.x1 - g.x0), major: i % 5 === 0, i: i / 5 });
		return out;
	});

	// ---- per-frame state -----------------------------------------------------------------------
	function frame(t: number) {
		const rt = seg(t, READ_A, READ_B) * DUR;
		let cur = -1;
		for (let i = 0; i < WORDS.length; i++) if (WORDS[i].t0 <= rt) cur = i;
		const spoken = rt >= END;

		const armed = t <= READ_A;
		return {
			rt,
			cur: spoken ? WORDS.length : cur,
			playX: g.xs(rt),
			playOn: seg(t, 0, READ_A),
			running: !armed && !spoken,
			status: armed ? 'Armed' : spoken ? 'Stop' : 'Play',
			readout: armed
				? 't 0.00 s'
				: `t ${rt.toFixed(2)} s · word ${String(cur + 1).padStart(2, '0')}/${WORDS.length}`,
			capIn: ease(seg(t, CAP_A, CAP_B))
		};
	}

	const fmtClock = (t: number) => `0:${t.toFixed(1).padStart(4, '0')}`;

	const f = $derived(frame(t));
</script>

<section class="chapter" id="speechify" data-chapter="speechify" bind:this={root}>
	<div class="wrap" bind:clientWidth={stageW} style:--capin={f.capIn} style:--inst="{inst}px">
		<div class="head">
			<ChapterHead {ref} org={data.org} role={data.role} when={data.when} where={data.where} compact={stageW < 700} />
		</div>

		<div class="copy">
			<div class="read">
				<p class="mono label">
					<span>Read aloud</span>
					<span class="clock">{fmtClock(f.rt)} / {fmtClock(DUR)}</span>
				</p>
				<p class="sentence">
					{#each WORDS as w, i}<span class="w" class:done={i < f.cur} class:now={i === f.cur}
							>{w.text}</span
						>{' '}{/each}
				</p>
			</div>
			<div class="cap">
				<p class="mono label"><span class="k">Role</span><span>Software engineer</span></p>
				<p class="lead">More platforms.</p>
				<p class="body">
					Speechify reads text out loud. I helped bring it to more platforms, and I built internal
					AI tools for the engineering teams.
				</p>
			</div>
		</div>

		<figure class="scope">
			<div class="bar mono">
				<span class="mode">A0 · Voice · 1 ch analog</span>
				<span class="status" class:run={f.running}><i></i>{f.status}</span>
				<span class="readout">{f.readout}</span>
			</div>

			<div class="plot" bind:clientWidth={W} bind:clientHeight={H}>
				<svg width={g.w} height={g.h} viewBox="0 0 {g.w} {g.h}" aria-hidden="true">
					<defs>
						<clipPath id="u1-rec"><rect x={g.x0} y="0" width={Math.max(0, f.playX - g.x0)} height={g.h} /></clipPath>
					</defs>

					<!-- ruler -->
					<g class="ruler">
						<line x1={g.x0} x2={g.x1} y1={g.rulerY} y2={g.rulerY} class="axis" />
						{#each ticks as t}
							<line x1={t.x} x2={t.x} y1={g.rulerY} y2={g.rulerY - (t.major ? 7 : 3)} class="axis" />
							{#if t.major && (!g.narrow || t.i % 2 === 0)}
								<text
									x={t.x}
									y={g.rulerY - 11}
									class="num"
									text-anchor={t.i === 0 ? 'start' : t.i === 10 ? 'end' : 'middle'}>{(t.i * 0.5).toFixed(1)}</text
								>
							{/if}
						{/each}
						<text x="0" y={g.rulerY - 11} class="lbl dim">t / s</text>
					</g>

					<!-- ghost of the whole clip, the recorded part, the word tier -->
					<path d={wave} class="wave ghost" />
					<path d={wave} class="wave" clip-path="url(#u1-rec)" />

					<g class="tier">
						<line x1={g.x0} x2={g.x1} y1={g.tier0} y2={g.tier0} class="sep" />
						<line x1={g.x0} x2={g.x1} y1={g.tier1} y2={g.tier1} class="sep" />
						{#each cells as c, i}
							<line x1={c.a} x2={c.a} y1={g.tier0} y2={g.tier1} class="axis" />
							{#if i === cells.length - 1}<line x1={c.b} x2={c.b} y1={g.tier0} y2={g.tier1} class="axis" />{/if}
							{#if i === f.cur}
								<rect x={c.a} y={g.tier1 - 2} width={c.b - c.a} height="2" class="cur" />
							{/if}
							{#if labelOn(i, f.cur)}
								<text
									x={c.x}
									y={g.tier1 - 7}
									text-anchor="middle"
									class="word"
									class:said={i < f.cur}
									class:saying={i === f.cur}>{c.text}</text
								>
							{/if}
						{/each}
						<text x="0" y={g.tier1 - 7} class="lbl dim">words</text>
					</g>

					<text x="0" y={g.cy + 4} class="lbl"><tspan class="dim">A0</tspan> voice</text>

					<!-- playhead -->
					{#if f.playOn > 0}
						<g opacity={f.playOn}>
							<line x1={f.playX} x2={f.playX} y1={g.rulerY} y2={g.tier1} class="cursor" />
							<path d="M{f.playX - 4},{g.rulerY} L{f.playX + 4},{g.rulerY} L{f.playX},{g.rulerY + 6} Z" class="trig" />
						</g>
					{/if}
				</svg>
			</div>

			<figcaption class="mono">
				<span>Fig. 1 — Read aloud</span>
			</figcaption>
		</figure>
	</div>
</section>

<style>
	/* one screen tall */
	.wrap {
		height: 100vh;
		height: 100svh;
		display: grid;
		grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.38fr);
		grid-template-rows: auto minmax(0, 1fr);
		grid-template-areas:
			'head scope'
			'copy scope';
		column-gap: clamp(32px, 4vw, 64px);
		padding: 78px var(--gutter) 40px var(--rail);
	}
	.head {
		grid-area: head;
	}

	/* ---- copy ---- */
	.copy {
		grid-area: copy;
		display: grid;
		/* the caption sits at the foot of the column, but never more than 16rem under the sentence */
		grid-template-rows: auto minmax(28px, 16rem) auto;
		align-content: start;
		padding-top: 40px;
		min-height: 0;
	}
	.cap {
		grid-row: 3;
		opacity: var(--capin);
		transform: translateY(calc((1 - var(--capin)) * 12px));
	}
	.label {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		font-size: var(--inst);
		color: var(--ink-2);
		padding-bottom: 8px;
		margin-bottom: 14px;
		border-bottom: 1px solid var(--rule);
	}
	.clock {
		font-variant-numeric: tabular-nums;
	}
	.sentence {
		/* min(vw, vh): keeps growing on large screens without overflowing short, wide ones */
		font-size: clamp(1.45rem, min(2.35vw, 4.2vh), 3.25rem);
		font-stretch: 78%;
		font-weight: 600;
		line-height: 1.16;
		letter-spacing: -0.005em;
		max-width: 22ch;
	}
	.w {
		color: var(--ink-2);
		opacity: 0.42;
		padding: 0 0.07em;
		margin: 0 -0.07em;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.w.done {
		color: var(--ink);
		opacity: 1;
	}
	.w.now {
		color: var(--paper);
		background: var(--accent);
		opacity: 1;
	}
	.cap .k {
		color: var(--accent);
	}
	.lead {
		font-size: clamp(2.4rem, min(4.2vw, 7.5vh), 5.5rem);
		font-stretch: 62%;
		font-weight: 800;
		line-height: 0.9;
		text-transform: uppercase;
	}
	.body {
		margin-top: 10px;
		max-width: 40ch;
		font-size: clamp(1rem, 0.75vw, 1.25rem);
		line-height: 1.42;
		color: var(--ink-2);
	}

	/* ---- the instrument ---- */
	.scope {
		grid-area: scope;
		margin: 0;
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-top: 1px solid var(--ink);
		border-bottom: 1px solid var(--ink);
	}
	.bar {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'mode status' 'readout readout';
		gap: 4px 16px;
		padding: 9px 0 10px;
		border-bottom: 1px solid var(--rule);
		font-size: var(--inst);
		font-variant-numeric: tabular-nums;
	}
	.mode {
		grid-area: mode;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.readout {
		grid-area: readout;
		color: var(--ink-2);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.status {
		grid-area: status;
		display: inline-flex;
		align-items: center;
		gap: 7px;
		color: var(--ink-2);
	}
	.status i {
		width: 7px;
		height: 7px;
		border: 1px solid var(--ink);
	}
	.status.run {
		color: var(--accent);
	}
	.status.run i {
		background: var(--accent);
		border-color: var(--accent);
	}
	.plot {
		position: relative;
		flex: 1;
		min-height: 0;
		margin-top: 14px;
	}
	.plot svg {
		position: absolute;
		inset: 0;
		display: block;
		overflow: visible;
	}
	figcaption {
		padding: 9px 0;
		border-top: 1px solid var(--rule);
		font-size: calc(var(--inst) - 0.5px);
		color: var(--ink-2);
	}

	/* svg marks */
	.axis {
		stroke: var(--ink);
		stroke-width: 1;
	}
	.sep {
		stroke: var(--rule);
		stroke-width: 1;
	}
	.num,
	.lbl {
		font-family: var(--mono);
		font-size: var(--inst);
		letter-spacing: 0.04em;
		fill: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.num {
		fill: var(--ink-2);
		font-size: calc(var(--inst) - 0.5px);
	}
	.lbl {
		text-transform: uppercase;
	}
	.lbl .dim,
	.lbl.dim {
		fill: var(--ink-2);
		opacity: 0.8;
	}
	.wave {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.9;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	.wave.ghost {
		stroke-opacity: 0.16;
	}
	.word {
		font-family: var(--mono);
		font-size: calc(var(--inst) - 1px);
		fill: var(--ink-2);
		fill-opacity: 0.55;
		/* a paper halo, so a label that overhangs its cell reads over the boundary tick */
		stroke: var(--paper);
		stroke-width: 3px;
		paint-order: stroke;
	}
	.word.said {
		fill: var(--ink);
		fill-opacity: 1;
	}
	.word.saying {
		fill: var(--accent);
		fill-opacity: 1;
	}
	.cur,
	.trig {
		fill: var(--accent);
	}
	.cursor {
		stroke: var(--accent);
		stroke-width: 1;
	}

	/* ---- phone / narrow ---- */
	@media (max-width: 900px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto minmax(0, 1fr);
			grid-template-areas: 'head' 'copy' 'scope';
			row-gap: 18px;
			padding-top: 60px;
			padding-bottom: 26px;
		}
		.copy {
			grid-template-rows: none;
			padding-top: 0;
		}
		/* stacked in one cell, so the sentence fades out before the caption fades in */
		.read,
		.cap {
			grid-area: 1 / 1;
		}
		.read {
			opacity: clamp(0, 1 - 2 * var(--capin), 1);
		}
		.cap {
			opacity: clamp(0, 2 * var(--capin) - 1, 1);
		}
		.sentence {
			max-width: none;
			font-size: clamp(1.3rem, 5.4vw, 1.9rem);
		}
		.label {
			margin-bottom: 10px;
			padding-bottom: 6px;
		}
		.lead {
			font-size: 2.2rem;
		}
		.body {
			font-size: 0.95rem;
			margin-top: 6px;
		}
	}
</style>
