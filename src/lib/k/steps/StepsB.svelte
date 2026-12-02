<script lang="ts">
	/**
	 * Career goals staircase, version B: two paths, one landing. The first three steps climb as in
	 * the current scene. The "After that" step is drawn as two parallel lanes, software above and
	 * hardware below (both words from the "Next" phrase). They leave the "Fall 2027" tread together,
	 * climb side by side and draw at the same speed, so they reach the join together: options, not a
	 * choice. From the join the 2030 landing runs right as its own tread, and "2030" stands on it.
	 *
	 * Layout is in px (see b/geometry.ts), worked out from the stage size and the measured height of
	 * each step's words, so the words always fit between the treads. Treads are SVG polylines cut to
	 * length by progress; words move only by transform and font weight.
	 */
	import { onMount } from 'svelte';
	import Scene from '../Scene.svelte';
	import Tx from '../Tx.svelte';
	import { clamp, easeOut, seg, wght } from '../../kit/motion';
	import { layout, cut, type Pt } from './b/geometry';

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software engineering or SoC, chip or PCB design' }
	];
	const lanes = ['software', 'hardware'];

	// When each step's words arrive.
	const WIN: [number, number][] = [
		[0.03, 0.17],
		[0.15, 0.29],
		[0.27, 0.41],
		[0.47, 0.61],
		[0.68, 0.82]
	];
	// both lanes draw over LANES, at one constant speed, so their heads stay side by side
	const LANES: [number, number] = [0.385, 0.6];
	// each tread draws a little ahead of its words; the landing draws once the lanes have joined
	const RAIL: [number, number][] = [[0.02, 0.13], [0.14, 0.25], [0.26, 0.36], LANES, LANES, [0.62, 0.72]];
	const SPLIT: [number, number] = [0.35, 0.395];
	const JOIN: [number, number] = [0.595, 0.64];
	const at = (p: number, w: [number, number]) => easeOut(seg(p, w[0], w[1]));
	const lin = (p: number, w: [number, number]) => seg(p, w[0], w[1]);

	let W = $state(0);
	let H = $state(0);
	let hs = $state([0, 0, 0, 0, 0]);
	let capH = $state(0);
	let bar = $state(52);

	onMount(() => {
		const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'));
		if (v > 0) bar = v;
	});

	const capTop = $derived(bar + H * 0.04);
	const capFs = $derived(clamp(W * 0.019, 20, 30));
	// Short screens: shrink the type a little at a time until the scene fits. Starts over at 1
	// whenever the stage changes size.
	let k = $state(1);
	let kFor = '';
	// after each change, wait two frames so the words are measured at the new size first
	let settled = $state(true);
	const L = $derived(layout(W || 1440, H || 900, hs, capTop + (capH || capFs * 1.2), clamp(W * 0.032, 16, 48), k));
	$effect(() => {
		const key = `${W}x${H}`;
		const ok = settled; // read first, so this runs again once the words are measured
		if (key !== kFor) {
			kFor = key;
			k = 1;
			settled = false;
			requestAnimationFrame(() => requestAnimationFrame(() => (settled = true)));
			return;
		}
		if (!ok || !W || hs.some((v) => !v) || L.over <= 1 || k <= 0.55) return;
		k = Math.max(0.55, k * Math.max(0.94, 1 - L.over / (2 * H)));
		settled = false;
		requestAnimationFrame(() => requestAnimationFrame(() => (settled = true)));
	});
	const pts = (a: Pt[]) => a.map((q) => q.join(',')).join(' ');
</script>

<Scene label="Steps toward my career goals" length={160} still={1}>
	{#snippet children(p)}
		{@const ts = WIN.map((w) => at(p, w))}
		{@const rails = L.rails.map((r, i) => cut(r, i === 3 || i === 4 ? lin(p, RAIL[i]) : at(p, RAIL[i])))}
		{@const pads = [
			[L.split, easeOut(seg(p, SPLIT[0], SPLIT[1]))],
			[L.join, easeOut(seg(p, JOIN[0], JOIN[1]))]
		] as [Pt, number][]}
		<div
			class="stairs"
			class:ready={W > 0}
			bind:clientWidth={W}
			bind:clientHeight={H}
			style:--F="{L.F}px"
			style:--fs="{L.fs}px"
			style:--lab="{L.lab}px"
			style:--gap="{L.gap}px"
		>
			<p class="cap" style:top="{capTop}px" style:font-size="{capFs}px" bind:offsetHeight={capH}>
				Here's how I'm planning to get there.
			</p>

			<svg class="rails" width={L.W} height={L.H} viewBox="0 0 {L.W} {L.H}" aria-hidden="true">
				{#each rails as r, i (i)}
					{#if r.t > 0}
						<polyline class="r{i}" points={pts(r.pts)} stroke-width={L.sw} />
					{/if}
				{/each}
				{#each [rails[3], rails[4]] as r, i (i)}
					{#if r.t > 0 && r.t < 1}
						{@const q = L.sw * 1.9}
						<rect x={r.head[0] - q / 2} y={r.head[1] - q / 2} width={q} height={q} />
					{/if}
				{/each}
				{#each pads as [c, s], i (i)}
					{@const q = L.sw * 2.6 * s}
					{#if q > 0}
						<rect class="pad" x={c[0] - q / 2} y={c[1] - q / 2} width={q} height={q} />
						<rect class="hole" x={c[0] - q / 5} y={c[1] - q / 5} width={q / 2.5} height={q / 2.5} />
					{/if}
				{/each}
			</svg>

			<ol>
				{#each steps as s, i (s.when)}
					{@const b = L.blocks[i]}
					{@const t = ts[i]}
					{@const next = i < 4 ? ts[i + 1] : 0}
					{@const sub = easeOut(seg(p, WIN[i][0] + 0.06, WIN[i][1] + 0.05))}
					{@const when = `translateX(${(1 - t) * 110}vw)`}
					{@const what = `translateY(${(1 - sub) * 125}%)`}
					{#if i < 4}
						<li class="step" style:left="{b.x}px" style:top="{b.y}px" style:width="{b.w}px" bind:offsetHeight={hs[i]}>
							<span class="when" style:transform={when} style:font-weight={wght(t - next * 0.85, 250, 860)}
								>{s.when}</span
							>
							<span class="m"><span class="what" style:transform={what}><Tx s={s.what} /></span></span>
						</li>
					{:else}
						<!-- 2030 stands on the landing; its phrase sits beside it (wide) or hangs under it -->
						<li class="last">
							<span
								class="when"
								style:left="{b.x}px"
								style:top="{b.y}px"
								style:transform={when}
								style:font-weight={wght(t, 250, 860)}>{s.when}</span
							>
							<span
								class="m ph"
								class:side={L.side}
								style:left="{L.phrase.x}px"
								style:top="{L.phrase.y}px"
								style:width="{L.phrase.w}px"
								bind:offsetHeight={hs[4]}
								><span class="what" style:transform={what}><Tx s={s.what} /></span></span
							>
						</li>
					{/if}
				{/each}
			</ol>

			{#each lanes as word, i (word)}
				{@const q = L.lanes[i]}
				<!-- each word shows as its own lane reaches it -->
				{@const lane = easeOut(seg(rails[3 + i].t, L.laneAt[i] - 0.06, Math.min(L.laneAt[i] + 0.14, 1)))}
				{@const d = (1 - lane) * 130}
				{@const slide = q.from === 'left' ? `translateX(${-d}%)` : `translateY(${q.from === 'below' ? d : -d}%)`}
				<span
					class="lane"
					aria-hidden="true"
					style:transform="translate({q.x}px, {q.y}px) translate({q.tx}, {q.ty})"
				>
					<span class="m"
><span class="label" style:transform={slide}>{word}</span></span>
				</span>
			{/each}
		</div>
	{/snippet}
</Scene>

<style>
	.stairs {
		position: absolute;
		inset: 0;
		visibility: hidden;
	}
	.stairs.ready {
		visibility: visible;
	}
	.cap {
		position: absolute;
		left: var(--gutter);
		right: var(--gutter);
		max-width: 22em;
		margin: 0;
		font-family: var(--display);
		font-weight: 560;
		letter-spacing: -0.015em;
		line-height: 1.2;
	}
	.rails {
		position: absolute;
		top: 0;
		left: 0;
		pointer-events: none;
	}
	.rails polyline {
		fill: none;
		stroke: var(--shock);
		stroke-linejoin: miter;
		stroke-linecap: square;
	}
	.rails rect {
		fill: var(--shock);
	}
	.rails .hole {
		fill: var(--paper);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.step {
		position: absolute;
		display: flex;
		flex-direction: column;
		margin: 0;
	}
	.last {
		position: absolute;
		top: 0;
		left: 0;
	}
	.last > * {
		position: absolute;
	}
	.when {
		display: block;
		font-family: var(--display);
		font-size: var(--F);
		line-height: 0.9;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	.m {
		display: block;
		overflow: hidden;
	}
	.step .m {
		margin-top: var(--gap);
	}
	.what {
		display: block;
		max-width: 34em;
		font-size: var(--fs);
		line-height: 1.35;
		color: var(--ink-2);
	}
	.lane {
		position: absolute;
		top: 0;
		left: 0;
		white-space: nowrap;
	}
	.lane .label {
		display: block;
		font-size: var(--lab);
		color: var(--shock-text);
	}
</style>
