<!--
	Board3D: a three.js model of the CalcCharger PCB, built from its KiCad files (the extractor,
	tools/extract.mjs, lives in the d9-assembly sandbox; assets/board.json and layers.json are its output).

	<Board3D p={progress} />                      inside a box with a height (fill), or
	<Board3D p={progress} fill={false} aspect="16 / 10" />

	Props
	  p           0..1 scene progress. 0 assembled (top three-quarter view), 0.5 fully exploded into layers,
	              1 assembled again, seen from below. Drive it from a sticky scroll scene.
	  explode     optional 0..1 explode override (ignores the explode curve; the camera tilt still follows p).
	  scheme      'auto' (default: the root's data-scheme, else prefers-color-scheme), 'light' or 'dark'.
	  palette     optional partial colour override (see palette.ts). Lines and label colours follow the
	              page's --ink, --ink-2 and --shock-text tokens.
	  autoRotate  idle turntable (default true). Drag or touch turns it either way.
	  yaw         resting yaw in degrees when the turntable is off (default -32).
	  yawTall     resting yaw on a tall, narrow canvas (default: yaw).
	  labels      layer labels in the exploded view (default true).
	  callouts    part callouts ({ ref, name, note }), in the order the arrow keys step through them. They
	              fly out with the explode, a click or tap on a part or its label picks it (the others dim
	              and its label grows the note), and the left and right arrow keys step through them while
	              the board has focus. An aria-live line names the picked part.
	  selected    bindable: the picked part's ref, or null.
	  hint        a line under the board while nothing is picked.
	  tilt        camera tilt follows p (default true).
	  fill        true (default): fill the parent box. false: size by `aspect`.
	  fallbackSrc image shown if WebGL is unavailable (default: the KiCad top render, background removed).
	  faceTop / faceBottom
	              face images drawn from the gerbers (defaults: assets/face-*.png, the outline's bounding box
	              stretched to 2048 x 1024; the bottom one seen from below, hence faceBottomMirrored = true).
	              Pass null to paint the faces from layers.json in the palette's colours instead.
	  label       accessible name.

	The canvas background is transparent, so the model sits on the page colour. Rendering pauses off screen
	and in hidden tabs, devicePixelRatio is capped at 2, and everything is disposed on destroy.
	Relative imports only; three.js is the one dependency, and frames come from kit/motion's shared loop.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import fallbackTop from './assets/fallback-top.webp';
	import faceTopUrl from './assets/face-top.png';
	import faceBottomUrl from './assets/face-bottom.png';
	import layersUrl from './assets/layers.json?url';
	import type { BoardScene } from './scene';
	import { paletteFor, type Palette, type Scheme } from './palette';
	import type { Callout } from './data';

	type Props = {
		p?: number;
		explode?: number | null;
		scheme?: 'auto' | Scheme;
		palette?: Partial<Palette>;
		autoRotate?: boolean;
		yaw?: number;
		yawTall?: number;
		labels?: boolean;
		callouts?: Callout[];
		selected?: string | null;
		hint?: string;
		tilt?: boolean;
		fill?: boolean;
		aspect?: string;
		fallbackSrc?: string;
		faceTop?: string | null;
		faceBottom?: string | null;
		faceBottomMirrored?: boolean;
		label?: string;
		class?: string;
		onready?: () => void;
	};

	let {
		p = 0,
		explode = null,
		scheme = 'auto',
		palette,
		autoRotate = true,
		yaw,
		yawTall,
		labels = true,
		callouts = [],
		selected = $bindable(null),
		hint = '',
		tilt = true,
		fill = true,
		aspect = '16 / 10',
		fallbackSrc = fallbackTop,
		faceTop = faceTopUrl,
		faceBottom = faceBottomUrl,
		faceBottomMirrored = true,
		label = 'CalcCharger circuit board, a 3D model you can turn by dragging',
		class: klass = '',
		onready
	}: Props = $props();

	const uid = `b3d${Math.random().toString(36).slice(2, 8)}`;
	let canvas = $state.raw<HTMLCanvasElement>();
	let labelLayer = $state.raw<HTMLDivElement>();
	let coLayer = $state.raw<HTMLDivElement>();
	let ctl = $state.raw<BoardScene | null>(null);
	let failed = $state(false);
	let ready = $state(false);
	let systemScheme = $state<Scheme>('light');
	let rootScheme = $state<Scheme | null>(null);
	let reduced = $state(false);
	let tokens = $state<Partial<Palette>>({});

	const resolved = $derived<Scheme>(scheme === 'auto' ? (rootScheme ?? systemScheme) : scheme);
	const pal = $derived(paletteFor(resolved, { ...tokens, ...palette }));
	const picked = $derived(callouts.find((c) => c.ref === selected) ?? null);

	/** pick a part, or clear it when it is already picked */
	const pick = (ref: string | null) => (selected = ref && ref !== selected ? ref : null);
	const step = (d: number) => {
		const n = callouts.length;
		if (!n) return;
		const i = callouts.findIndex((c) => c.ref === selected);
		selected = callouts[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n].ref;
	};
	const onKey = (e: KeyboardEvent) => {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		if (e.key === 'ArrowRight') step(1);
		else if (e.key === 'ArrowLeft') step(-1);
		else if (e.key === 'Escape' && selected) selected = null;
		else return;
		e.preventDefault();
	};

	onMount(() => {
		let dead = false;
		const mqDark = matchMedia('(prefers-color-scheme: dark)');
		const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
		/** the page's colour tokens for the hairlines and labels, read after every scheme change */
		const readTokens = () => {
			const cs = getComputedStyle(document.documentElement);
			const t: Partial<Palette> = {};
			const ink = cs.getPropertyValue('--ink').trim();
			const ink2 = cs.getPropertyValue('--ink-2').trim();
			const shock = cs.getPropertyValue('--shock-text').trim();
			if (ink) t.line = t.label = ink;
			if (ink2) t.labelMuted = ink2;
			if (shock) t.labelAccent = shock;
			tokens = t;
		};
		const readRoot = () => {
			const v = document.documentElement.dataset.scheme ?? document.documentElement.dataset.theme;
			rootScheme = v === 'light' || v === 'dark' ? v : null;
			readTokens();
		};
		const onDark = () => {
			systemScheme = mqDark.matches ? 'dark' : 'light';
			readTokens();
		};
		const onReduce = () => (reduced = mqReduce.matches);
		onDark();
		onReduce();
		readRoot();
		mqDark.addEventListener('change', onDark);
		mqReduce.addEventListener('change', onReduce);
		const mo = new MutationObserver(readRoot);
		mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scheme', 'data-theme'] });

		(async () => {
			if (typeof WebGL2RenderingContext === 'undefined') {
				failed = true;
				return;
			}
			try {
				const loadImg = async (src: string | null | undefined) => {
					if (!src) return null;
					try {
						const img = new Image();
						img.decoding = 'async';
						img.src = src;
						await img.decode();
						return img;
					} catch {
						return null; // painted faces instead
					}
				};
				const [mod, dataMod, layers, top, bottom] = await Promise.all([
					import('./scene'),
					import('./data'),
					fetch(layersUrl).then((r) => {
						if (!r.ok) throw new Error(`layers ${r.status}`);
						return r.json();
					}),
					loadImg(faceTop),
					loadImg(faceBottom)
				]);
				if (dead || !canvas) return;
				ctl = mod.createBoardScene({
					canvas,
					labelLayer,
					callouts: coLayer ? { root: coLayer, refs: callouts.map((c) => c.ref) } : null,
					onPick: (ref) => pick(ref),
					data: dataMod.board,
					layers,
					palette: pal,
					faces: { top, bottom, bottomMirrored: faceBottomMirrored },
					reducedMotion: reduced,
					autoRotate,
					yaw,
					yawTall,
					labels,
					tilt,
					onFirstFrame: () => {
						ready = true;
						onready?.();
					},
					onContextLost: () => (failed = true)
				});
			} catch (err) {
				console.warn('[Board3D] WebGL view unavailable, showing the still image.', err);
				failed = true;
			}
		})();

		return () => {
			dead = true;
			mqDark.removeEventListener('change', onDark);
			mqReduce.removeEventListener('change', onReduce);
			mo.disconnect();
			ctl?.dispose();
			ctl = null;
		};
	});

	$effect(() => ctl?.setProgress(p, explode));
	$effect(() => ctl?.setPalette(pal));
	$effect(() => ctl?.setReducedMotion(reduced));
	$effect(() => ctl?.setAutoRotate(autoRotate));
	$effect(() => ctl?.setLabels(labels));
	$effect(() => ctl?.setTilt(tilt));
	$effect(() => ctl?.setSelected(selected));
	// a context lost later drops the scene; the still image takes over
	$effect(() => {
		if (failed && ctl) {
			ctl.dispose();
			ctl = null;
		}
	});
</script>

<div
	class="b3d {klass}"
	class:b3d-fill={fill}
	class:b3d-ready={ready}
	class:b3d-failed={failed}
	class:b3d-has-co={callouts.length > 0}
	style:aspect-ratio={fill ? null : aspect}
	style:--b3d-label={pal.label}
	style:--b3d-muted={pal.labelMuted}
	style:--b3d-accent={pal.labelAccent}
>
	{#if callouts.length && !failed}
		<div
			class="b3d-view"
			role="listbox"
			tabindex="0"
			aria-label={label}
			aria-activedescendant={picked ? `${uid}-${picked.ref}` : undefined}
			onkeydown={onKey}
		>
			<canvas bind:this={canvas} class="b3d-canvas" aria-hidden="true"></canvas>
			<div bind:this={coLayer} class="b3d-co-layer">
				<svg class="b3d-leads" aria-hidden="true">
					<rect class="b3d-ring" rx="4" ry="4" />
					{#each callouts as c (c.ref)}
						<path class="b3d-lead" class:on={c.ref === selected} data-ref={c.ref} pathLength="1" />
						<circle class="b3d-dot" class:on={c.ref === selected} data-ref={c.ref} r="3" />
					{/each}
				</svg>
				{#each callouts as c (c.ref)}
					<!-- the listbox takes the keys; a pointer can pick a label straight away -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div
						id="{uid}-{c.ref}"
						class="b3d-co"
						class:on={c.ref === selected}
						role="option"
						tabindex="-1"
						aria-selected={c.ref === selected}
						data-ref={c.ref}
						onclick={() => pick(c.ref)}
					>
						<span class="b3d-ref">{c.ref}</span>
						<span class="b3d-nm">{c.name}</span>
						{#if c.ref === selected}<span class="b3d-note">{c.note}</span>{/if}
					</div>
				{/each}
			</div>
		</div>
		<!-- every line the foot can show sits in one grid cell, the unused ones hidden, so the foot
		     keeps the height of its tallest line and the view above never resizes on a pick -->
		<div class="b3d-foot">
			<p class="b3d-live" aria-live="polite">
				{#if picked}<strong>{picked.ref}</strong> {picked.name}. {picked.note}.{/if}
			</p>
			{#if hint}<p class="b3d-hint" class:b3d-off={!!picked} aria-hidden={picked ? 'true' : undefined}>{hint}</p>{/if}
			{#each callouts as c (c.ref)}
				<p class="b3d-off" aria-hidden="true"><strong>{c.ref}</strong> {c.name}. {c.note}.</p>
			{/each}
		</div>
	{:else}
		<div class="b3d-view" role="img" aria-label={label}>
			{#if failed}
				<img class="b3d-fallback" src={fallbackSrc} alt="" draggable="false" />
			{:else}
				<canvas bind:this={canvas} class="b3d-canvas"></canvas>
				<div bind:this={labelLayer} class="b3d-labels" aria-hidden="true"></div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.b3d {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 100%;
		min-height: 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.b3d-fill {
		height: 100%;
	}
	.b3d-view {
		position: relative;
		flex: 1;
		min-height: 0;
		contain: layout paint;
		container-type: inline-size;
		outline: none;
	}
	/* the focus ring sits inside the box, so a clipping stage can't cut it off */
	.b3d-view:focus-visible::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 3px solid var(--shock);
		pointer-events: none;
	}
	.b3d-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		background: transparent;
		/* horizontal drags turn the board, vertical swipes still scroll the page */
		touch-action: pan-y;
		cursor: grab;
		opacity: 0;
		transition: opacity 0.5s ease;
	}
	.b3d-ready .b3d-canvas {
		opacity: 1;
	}
	.b3d-canvas:global(.b3d-dragging) {
		cursor: grabbing;
	}
	.b3d-labels,
	.b3d-co-layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: hidden;
	}
	.b3d-labels :global(.b3d-label) {
		position: absolute;
		left: 0;
		top: 0;
		display: flex;
		align-items: baseline;
		gap: 0.5em;
		padding-left: 22px;
		margin-top: -0.6em;
		font: 500 11px/1.2 var(--mono, ui-monospace, 'SFMono-Regular', Menlo, monospace);
		letter-spacing: 0.02em;
		color: var(--b3d-muted);
		white-space: nowrap;
		opacity: 0;
		will-change: transform, opacity;
	}
	.b3d-labels :global(.b3d-label)::before {
		content: '';
		position: absolute;
		left: 4px;
		top: 0.6em;
		width: 14px;
		border-top: 1px solid currentColor;
	}
	.b3d-labels :global(.b3d-code) {
		color: var(--b3d-label);
		font-weight: 600;
	}
	.b3d-labels :global(.b3d-part .b3d-code) {
		color: var(--b3d-accent);
	}
	.b3d-labels :global(.b3d-narrow) {
		font-size: 10px;
		padding-left: 14px;
	}
	.b3d-labels :global(.b3d-narrow)::before {
		width: 8px;
	}
	.b3d-labels :global(.b3d-narrow .b3d-name) {
		display: none;
	}

	/* part callouts: placed by scene.ts, fixed width so a growing note never moves the board */
	.b3d-leads {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.b3d-lead {
		fill: none;
		stroke: var(--ink-2);
		stroke-width: 1;
	}
	.b3d-lead.on {
		stroke: var(--shock);
		stroke-width: 2;
	}
	.b3d-dot {
		fill: var(--ink);
		stroke: var(--paper);
		stroke-width: 1.5;
	}
	.b3d-dot.on {
		fill: var(--shock);
	}
	.b3d-ring {
		fill: none;
		stroke: var(--shock);
		stroke-width: 2;
		opacity: 0;
	}
	.b3d-co {
		position: absolute;
		left: 0;
		top: 0;
		width: 13.5em;
		display: flex;
		flex-direction: column;
		padding: 0 0 2px;
		font-family: var(--sans);
		font-size: 15px;
		line-height: 1.3;
		color: var(--ink-2);
		cursor: pointer;
		visibility: hidden;
		opacity: 0;
		will-change: transform, opacity;
	}
	.b3d-co:global([data-side='l']) {
		align-items: flex-end;
		text-align: right;
	}
	.b3d-ref {
		font-family: var(--display);
		font-size: 22px;
		font-weight: 800;
		letter-spacing: -0.02em;
		line-height: 1;
		color: var(--ink);
	}
	.b3d-nm {
		margin-top: 3px;
	}
	.b3d-note {
		margin-top: 4px;
		color: var(--ink);
	}
	.b3d-co.on .b3d-ref {
		color: var(--shock-text);
	}
	.b3d-co.on .b3d-nm {
		color: var(--ink);
		font-weight: 650;
	}
	/* the narrowest phones: wider callouts keep each name on one line, so the stacks stay short and
	   clear of the board */
	@container (max-width: 300px) {
		.b3d-co {
			width: 9.8em !important;
		}
	}
	@container (max-width: 640px) {
		.b3d-co {
			width: 7.6em;
			font-size: 13px;
			line-height: 1.25;
		}
		.b3d-ref {
			font-size: 18px;
		}
		.b3d-nm {
			margin-top: 2px;
		}
	}

	.b3d-foot {
		flex: none;
		display: grid;
		min-height: 3.1em;
		padding-top: 10px;
		font-size: 16px;
		line-height: 1.4;
	}
	.b3d-foot > p {
		grid-area: 1 / 1;
	}
	.b3d-off {
		visibility: hidden;
	}
	.b3d-foot strong {
		font-family: var(--display);
		font-weight: 800;
		color: var(--shock-text);
		margin-right: 0.2em;
	}
	.b3d-hint {
		color: var(--ink-2);
	}

	.b3d-fallback {
		position: absolute;
		inset: 0;
		margin: auto;
		width: 86%;
		height: auto;
		max-height: 100%;
		object-fit: contain;
		display: block;
	}
	@media (prefers-reduced-motion: reduce) {
		.b3d-canvas {
			transition: none;
		}
	}
</style>
