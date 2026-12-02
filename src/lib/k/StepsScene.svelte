<script lang="ts">
	/**
	 * Career goals as a staircase. Each step's name slides in along a shock-coloured tread, one step
	 * up from the last, and the newest step is set heaviest. Phrases are lifted from the goals text.
	 * "This year" is already in place when the scene pins, so only the four steps after it move.
	 */
	import Scene from './Scene.svelte';
	import Tx from './Tx.svelte';
	import { easeOut, seg, wght } from '../kit/motion';

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software engineering or SoC, chip or PCB design' }
	];
	// The later steps arrive 24vh of scroll apart and each caption starts 0.06 after its name. Every
	// beat keeps its length (0.21 for a name, 0.19 for a caption); only the gaps between them were
	// trimmed, so the 2030 caption is in place by p = 0.85 and the last frame holds for the rest.
	// The first step doesn't move.
	const at = (p: number, i: number) => (i ? easeOut(seg(p, (i - 1) * 0.2, 0.21 + (i - 1) * 0.2)) : 1);
	const rise = (p: number, i: number) =>
		i ? easeOut(seg(p, 0.06 + (i - 1) * 0.2, 0.25 + (i - 1) * 0.2)) : 1;
	/** splits off the last word and its CHECK chip, which stay on one line so the chip never wraps alone */
	const split = (s: string) => {
		const i = s.endsWith(' [CHECK]') ? s.lastIndexOf(' ', s.length - 9) : -1;
		return i < 0 ? [s, ''] : [s.slice(0, i + 1), s.slice(i + 1)];
	};

	/**
	 * How many lines the longest caption takes, so every riser holds it. The CSS guesses (2, or 3 on
	 * phones) until this measures; a caption's width never depends on the name size this changes, so
	 * one pass settles it. Transforms don't change offsetHeight, so it measures mid-animation too.
	 */
	let whats: HTMLElement[] = $state([]);
	let lines = $state(0);
	$effect(() => {
		const els = whats.filter(Boolean);
		if (!els.length) return;
		const measure = () => {
			let n = 0;
			for (const el of els) {
				const lh = parseFloat(getComputedStyle(el).lineHeight);
				if (lh > 0) n = Math.max(n, Math.round(el.offsetHeight / lh));
			}
			if (n) lines = n;
		};
		const ro = new ResizeObserver(measure);
		for (const el of els) ro.observe(el);
		measure();
		return () => ro.disconnect();
	});

	/**
	 * The heading's height (two lines on the narrowest phones), so the top step stays clear of it. And
	 * whether the screen is too short for the names to stay at least 22px with the scene pinned: the
	 * probe is as wide as the screen is short of that, and as tall as the stage the names need to be
	 * full size. It measures in svh, not cqh, so it reads the same on the static stage it switches to.
	 */
	let capEl: HTMLElement | undefined = $state();
	let probe: HTMLElement | undefined = $state();
	let capH = $state(0);
	let staticH: string | undefined = $state();
	$effect(() => {
		if (!capEl || !probe) return;
		const cap = capEl;
		const pr = probe;
		const measure = () => {
			capH = cap.offsetHeight;
			const r = pr.getBoundingClientRect();
			staticH = r.width > 0.5 ? `${Math.ceil(r.height)}px` : undefined;
		};
		const ro = new ResizeObserver(measure);
		ro.observe(cap);
		ro.observe(pr);
		measure();
		return () => ro.disconnect();
	});
</script>

<Scene label="Steps toward my career goals" length={120} still={1} shortH="96vw" {staticH}>
	{#snippet children(p)}
		<div class="stairs" style:--n={lines || undefined} style:--capH={capH ? `${capH}px` : undefined}>
			<span class="probe" bind:this={probe} aria-hidden="true"></span>
			<p class="cap" bind:this={capEl}>Here's how I'm planning to get there.</p>
			<ol>
				{#each steps as s, i (s.when)}
					{@const t = at(p, i)}
					{@const next = i < steps.length - 1 ? at(p, i + 1) : 0}
					{@const sub = rise(p, i)}
					{@const [head, tail] = split(s.what)}
					<li class="step" style:--i={i}>
						<span class="tread" style:transform="scaleX({t})"></span>
						<span class="when" style:transform="translateX({(1 - t) * 110}vw)" style:font-weight={wght(t - next * 0.85, 250, 860)}
							>{s.when}</span
						>
						<span class="m"
							><span class="what" bind:this={whats[i]} style:transform="translateY({(1 - sub) * 125}%)"
								>{head}{#if tail}<span class="nb"><Tx s={tail} /></span>{/if}</span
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
		--dx: 16.5vw;
		--F0: clamp(40px, 5.6vw, 104px);
		/* caption size, the gap above the name, and how many caption lines a riser must hold */
		--fs: clamp(14px, 1.15vw, 17px);
		--pt: 14px;
		--n: 2;
		--capK: 4;
		--capTop: calc(var(--bar) + var(--capK) * 1cqh);
		--capH: calc(clamp(20px, 1.9vw, 30px) * 1.2);
		/* on short screens the names shrink until all five steps fit under the heading, but not below
		   22px: a screen shorter than that (--hMin) gets the still on a static stage --hFull tall */
		--rest: calc(var(--bar) + var(--capH) + 12px + 48px + 5 * (var(--pt) + 8px + var(--n) * var(--fs) * 1.35));
		--keep: calc(1 - (var(--capK) + 3) / 100);
		--F: max(22px, min(var(--F0), (100cqh * var(--keep) - var(--rest)) / 4.5));
		--hMin: calc((var(--rest) + 4.5 * 22px) / var(--keep));
		--hFull: calc((var(--rest) + 4.5 * var(--F0)) / var(--keep));
		/* one step's words: the name and its caption, hanging under the tread */
		--words: calc(var(--pt) + var(--F) * 0.9 + 8px + var(--fs) * 1.35 * var(--n));
		/* each riser holds a step's words plus a clear gap, so no caption reaches the tread below */
		--dy: max(15.2cqh, var(--words) + 12px);
		/* the lowest step sits just above the bottom edge, leaving the most room for the risers */
		--y0: calc(100cqh - var(--words) - 3cqh);
		position: absolute;
		inset: 0;
	}
	/* near the right edge the last step gets narrow, so the steps come in a little closer */
	@media (max-width: 1100px) {
		.stairs {
			--dx: 14vw;
		}
	}
	@media (max-width: 700px) {
		.stairs {
			--dx: 6.5vw;
			--F0: 10.5vw;
			--pt: 10px;
			--n: 3;
		}
	}
	/* short phones: the heading moves up a little, so the names can stay bigger */
	@media (max-width: 700px) and (max-height: 760px) {
		.stairs {
			--capK: 2;
		}
	}
	.probe {
		position: absolute;
		top: 0;
		left: 0;
		width: max(0px, var(--hMin) - 100svh);
		height: var(--hFull);
		visibility: hidden;
		pointer-events: none;
	}
	.cap {
		position: absolute;
		top: var(--capTop);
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
		width: max(var(--dx) * 2.4, 15em);
		max-width: calc(100vw - var(--gutter) * 2 - var(--i) * var(--dx));
		display: flex;
		flex-direction: column;
		padding-top: var(--pt);
		/* clear of the riser coming up from the step below */
		padding-left: calc(min(var(--i), 1) * 16px);
	}
	.tread {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--dx);
		height: 8px;
		background: var(--shock);
		transform-origin: 0 0;
	}
	/* the riser up to the next step */
	.tread::after {
		content: '';
		position: absolute;
		right: 0;
		bottom: 0;
		width: 8px;
		height: calc(var(--dy) + 8px);
		background: var(--shock);
	}
	.step:last-child .tread::after {
		display: none;
	}
	.when {
		font-family: var(--display);
		font-size: var(--F);
		line-height: 0.9;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	.m {
		display: block;
		overflow: hidden;
		margin-top: 8px;
	}
	.what {
		display: block;
		max-width: 27em;
		font-size: var(--fs);
		line-height: 1.35;
		color: var(--ink-2);
	}
	.nb {
		white-space: nowrap;
	}
	@media (max-width: 700px) {
		.step {
			padding-left: calc(min(var(--i), 1) * 12px);
			width: auto;
			right: var(--gutter);
		}
		.tread {
			height: 6px;
		}
		.tread::after {
			width: 6px;
			height: calc(var(--dy) + 6px);
		}
		.what {
			max-width: 22em;
		}
	}
</style>
