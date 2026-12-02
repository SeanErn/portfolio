<script lang="ts">
	/**
	 * Version F of the career-goals staircase: the current one (StepsScene) with a little depth. Same
	 * steps, words, layout and beats. Each step's name slides in along a shock-coloured tread, one step
	 * up from the last, and the newest step is set heaviest. "This year" is already in place when the
	 * scene pins, so only the four steps after it move.
	 *
	 * The depth is a fixed oblique offset, not a camera: every tread gets a top face and every riser a
	 * side face, both pushed back up and to the left by (--ox, --oy) and drawn as a wireframe (Sean:
	 * "make the depth wireframe, and make it go further back"). Each face is a box with hairline
	 * borders, skewed into its parallelogram from the copper edge it hangs off. Up and to the left because the risers face left, so that is the direction that
	 * shows both faces; it also keeps every face in the empty air above the stairs, while the words
	 * hang below the treads, so the two can never meet. The faces are children of the tread, so they
	 * grow with its scaleX and add no animation of their own.
	 */
	import Scene from '../Scene.svelte';
	import Tx from '../Tx.svelte';
	import { easeOut, seg, wght } from '../../kit/motion';

	const steps = [
		{ when: 'This year', what: 'my first computer engineering classes and working part time at Speechify' },
		{ when: 'Next', what: 'more software and hardware courses, like computer architecture, circuits and VLSI' },
		{ when: 'Fall 2027', what: 'co-ops or internships in software engineering, SoC, chip or PCB design' },
		{ when: 'After that', what: 'undergraduate research in software or chip design' },
		{ when: '2030', what: 'ready for a full-time role in software or hardware engineering' }
	];
	// The later steps arrive 24vh of scroll apart and each caption starts about 7vh after its name.
	// Every beat keeps its length (about 25vh for a name, 23vh for a caption); only the gaps between
	// them were trimmed. The scene ends when the 2030 caption is in place (p = 0.981), with no hold
	// after it: it was 120 long, and the bounds were scaled by 120 / 104 so each beat keeps its vh.
	// The first step doesn't move.
	const at = (p: number, i: number) => (i ? easeOut(seg(p, (i - 1) * 0.231, 0.242 + (i - 1) * 0.231)) : 1);
	const rise = (p: number, i: number) =>
		i ? easeOut(seg(p, 0.069 + (i - 1) * 0.231, 0.288 + (i - 1) * 0.231)) : 1;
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

<Scene label="Steps toward my career goals" length={104} still={1} shortH="96vw" {staticH}>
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
						<span class="tread" style:transform="scaleX({t})"
							><span class="top"></span>{#if i < steps.length - 1}<span class="side"></span>{/if}</span
						>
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
		/* above the page's max width, measure from the centred column like the text around it */
		--gutter: max(clamp(16px, 3.2vw, 48px), (100vw - var(--max)) / 2 + clamp(16px, 3.2vw, 48px));
		--dx: calc(min(100vw, var(--max)) * 0.165);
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
		/* the copper line's weight, and the depth: how far back the faces go, up and to the left.
		   oy is 0.62 ox, so the receding edges run at about 32 degrees (the skews below match it) */
		--lw: 8px;
		--ox: clamp(20px, 4.6vw, 76px);
		--oy: calc(var(--ox) * 0.62);
		/* the wireframe's hairlines */
		--wire: color-mix(in srgb, var(--ink) 42%, var(--paper));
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
			--lw: 6px;
			/* less depth on phones, where the top step sits close under the heading */
			--ox: 13px;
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
		/* shifted right by the depth, so the bottom tread's back edge stays inside the gutter */
		left: calc(var(--gutter) + var(--ox) + var(--i) * var(--dx));
		/* treads sit exactly one riser apart; each step's words hang below its tread */
		top: calc(var(--y0) - var(--i) * var(--dy));
		width: max(var(--dx) * 2.4, 15em);
		max-width: calc(100vw - var(--gutter) * 2 - var(--ox) - var(--i) * var(--dx));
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
		height: var(--lw);
		background: var(--shock);
		transform-origin: 0 0;
	}
	/* the riser up to the next step */
	.tread::after {
		content: '';
		position: absolute;
		right: 0;
		bottom: 0;
		width: var(--lw);
		height: calc(var(--dy) + var(--lw));
		background: var(--shock);
	}
	.step:last-child .tread::after {
		display: none;
	}
	/*
	 * The tread's top face, as a wireframe: a box on the copper line's top edge (from the riser below,
	 * one line width to the left, to the riser above), oy tall, skewed so its top edge sits ox further
	 * left. Its top and side borders are the back edge and the two receding edges; the copper line is
	 * the front edge. The side borders are 2px because the skew thins them to about 1px.
	 */
	.top {
		position: absolute;
		bottom: 100%;
		left: calc(-1 * var(--lw));
		/* up to the riser above's left edge, where its side face takes over */
		width: var(--dx);
		height: var(--oy);
		border: solid var(--wire);
		/* no right edge: the side face's bottom edge is the same line (the last step draws its own) */
		border-width: 1px 0 0 2px;
		transform-origin: 0 100%;
		/* atan(ox / oy) = atan(1 / 0.62) */
		transform: skewX(58.2deg);
	}
	/* the first step has no riser below it, and the last none above it */
	.step:first-child .top {
		left: 0;
		width: calc(var(--dx) - var(--lw));
	}
	.step:last-child .top {
		width: calc(var(--dx) + var(--lw) * 2);
		border-right-width: 2px;
	}
	/*
	 * The riser's side face: a box on the riser line's left edge, from this tread up to the next,
	 * skewed so its left edge sits oy higher. Its left border is the back edge, top and bottom the
	 * receding ones.
	 */
	.side {
		position: absolute;
		top: calc(-1 * var(--dy));
		left: calc(var(--dx) - var(--lw) - var(--ox));
		width: var(--ox);
		height: var(--dy);
		border: solid var(--wire);
		/* back edge and bottom edge only: the top edge is the next tread's receding left edge */
		border-width: 0 0 1px 1px;
		transform-origin: 100% 0;
		/* atan(oy / ox) = atan(0.62) */
		transform: skewY(31.8deg);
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
		.what {
			max-width: 22em;
		}
	}
</style>
