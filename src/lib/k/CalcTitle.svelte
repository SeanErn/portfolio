<script lang="ts">
	/**
	 * CalcCharger's title sequence. The name runs behind the 3D board (the same model as the take-apart
	 * scene further down): at the start only "Calc" shows, and "Charger" is tucked behind the board. As
	 * you scroll the two pull apart, the name drawing out leftwards from behind the board while the
	 * board slides the other way and tips down, until the whole name rests clear of it. Then the camera
	 * turns the board over from the top to the bottom. The model can be turned by dragging.
	 *
	 * Smooth on purpose (Sean: "make the scroll with the text and 3d model completely smooth"): no held
	 * frames and no easing that stalls between beats. And done the moment the whole name shows (Sean:
	 * "the animation should be completely done by when the full title is visible"): the board turns
	 * over while the name draws out, both linear over the whole scroll, and the scene is only as long as
	 * the draw-out used to be, so neither moves faster than before (Scene already smooths p itself). No captions here: the parts are named in the take-apart scene
	 * and the figures further down.
	 *
	 * How the name hides: the board's canvas is transparent, so the figure carries a "shade" behind the
	 * canvas, the stage colour fading in from the left. The name passes under it. It moves with the
	 * board, so the name seems to come out from behind the model, not out of a fixed slot.
	 *
	 * Phones and upright tablets stack the board under the name, with no draw-out and no fade: the name
	 * sits still and only the board turns over.
	 */
	import Scene from './Scene.svelte';
	import Board3D from '../board3d/Board3D.svelte';
	import { seg } from '../kit/motion';

	/** Board3D's pitch curve is flat (a low side view) from 0.45 to 0.62, so the draw-out tips the board
	 * down to 0.45 and the turn-over picks up from 0.62 */
	const TIP = 0.45;
	const TURN = 0.62;

	// the two halves of the name, measured, so the board and the shade line up with the real glyphs
	let wc = $state(0);
	let wh = $state(0);
</script>

<Scene label="CalcCharger" length={55} still={1} tone="ink">
	{#snippet children(p)}
		{@const d = p}
		<!-- the turn-over shares the draw-out: the top view to the low side view in the first half,
		     then over to the bottom -->
		{@const turn = seg(p, 0.5, 1)}
		<!-- the pitch curve is flat from TIP to TURN, so skipping that stretch doesn't jump -->
		{@const f = turn > 0 ? TURN + (1 - TURN) * turn : TIP * seg(p, 0, 0.5)}
		<div
			class="title"
			style:--d={d}
			style:--dy={seg(d, 0, 0.55)}
			style:--dx={seg(d, 0.4, 1)}
			style:--wc={wc ? `${wc}px` : undefined}
			style:--wh={wh ? `${wh}px` : undefined}
		>
			<div class="head">
				<p class="label kick">Discovery Project</p>
				<h1 class="name">
					<span class="c1" bind:offsetWidth={wc}>Calc</span><span class="c2" bind:offsetWidth={wh}
						>Charger</span
					>
				</h1>
			</div>

			<figure class="board">
				<!-- gone once the name is all the way out, so its faint fade band never sits on the resting frame -->
				<div class="shade" aria-hidden="true" style:opacity={1 - seg(d, 0.85, 1)}></div>
				<div class="art">
					<Board3D
						p={f}
						explode={0}
						autoRotate={false}
						yaw={-30}
						labels={false}
						label="The CalcCharger board, a 3D model built from its KiCad files. Drag to turn it."
					/>
				</div>
			</figure>
		</div>
	{/snippet}
</Scene>

<style>
	.title {
		/* the name's size; its halves' widths are measured, these are the fallbacks before that */
		--F: min(8vw, 17cqh);
		--wc: calc(var(--F) * 1.9);
		--wh: calc(var(--F) * 3.5);
		/* the board's canvas, and how far into it the model starts on the left */
		--bw: min(50vw, 960px, (100cqh - var(--bar)) * 1.1);
		--bh: calc(var(--bw) * 0.625);
		--inset: calc(var(--bw) * 0.07);
		/* the gap between the name's end and the board's edge, at rest */
		--gap: calc(var(--F) * 0.16);
		/* the name's vertical centre, and where it crosses the board (a fraction of the canvas height:
		   the board's edge in both the top and the bottom view) */
		--yc: calc(var(--bar) + (100cqh - var(--bar)) * 0.44);
		--ay: 0.4;
		/* how far each one travels while the name draws out: together they make up "Charger" */
		--sx: calc(var(--wh) * 0.55);
		--sb: calc(var(--wh) * 0.45);
			position: absolute;
		inset: 0;
		color: var(--paper);
	}

	.head {
		position: absolute;
		z-index: 0;
		left: var(--gutter);
		top: calc(var(--yc) - var(--F) * 0.41);
		transform: translate3d(calc((1 - var(--d)) * var(--sx)), 0, 0);
	}
	.kick {
		position: absolute;
		left: 0;
		bottom: calc(100% + max(14px, var(--F) * 0.16));
		margin: 0;
		white-space: nowrap;
		color: var(--shock-ink);
	}
	.name {
		margin: 0 0 0 -0.04em;
		font-size: var(--F);
		font-weight: 760;
		line-height: 0.82;
		letter-spacing: -0.055em;
		white-space: nowrap;
	}
	.c1,
	.c2 {
		display: inline-block;
	}
	.c2 {
		color: var(--shock-ink);
	}

	.board {
		position: absolute;
		z-index: 1;
		margin: 0;
		left: calc(var(--gutter) + var(--wc) + var(--wh) + var(--gap) - var(--inset));
		top: calc(var(--yc) - var(--bh) * var(--ay));
		width: var(--bw);
		transform: translate3d(calc((var(--d) - 1) * var(--sb)), 0, 0);
	}
	/* the stage colour behind the canvas, fading in from where the name ends at rest, so the name
	   passes behind the board. The fade is a mask, not a gradient to "transparent", which would pass
	   through black and leave a faint band on the light stage. */
	.shade {
		--fade: linear-gradient(to right, transparent, #000 calc(var(--gap) + var(--inset) * 0.6));
		position: absolute;
		/* only the name's line: it's the only thing that passes under it */
		top: calc(var(--bh) * var(--ay) - var(--F) * 0.75);
		height: calc(var(--F) * 1.5);
		left: calc(var(--inset) - var(--gap) + 2px);
		right: 0;
		background: var(--ink);
		mask-image: var(--fade);
	}
	/* the 3D board's canvas: transparent, so it sits on the ink stage */
	.art {
		position: relative;
		aspect-ratio: 16 / 10;
	}

	/* phones and tablets held upright: the board under the name */
	/* phones, and tablets held upright (the side-by-side layout leaves a tall empty stage there) */
	/* phones, and tablets held upright: no draw-out and no fade (Sean, 2026-12-02). The whole name
	   sits still with the board under it, and only the board turns over as you scroll. */
	@media (max-width: 900px), (orientation: portrait) and (max-width: 1100px) {
		.title {
			--F: min(14vw, 9cqh);
			--bw: calc(100vw - 2 * var(--gutter));
			--inset: calc(var(--bw) * 0.07);
			/* the name's top: the stack (name, board) sits a little above the middle */
			--ny: calc(
				var(--bar) +
					max(28px + 3cqh, (100cqh - var(--bar) - var(--F) * 1.1 - 3cqh - var(--bh)) * 0.55)
			);
			--yc: calc(var(--ny) + var(--F) * 0.41);
			/* the board, under the name */
			--btop: calc(var(--ny) + var(--F) * 1.1 + 3cqh);
		}
		.head {
			transform: none;
		}
		.board {
			left: var(--gutter);
			top: var(--btop);
			transform: none;
		}
		.shade {
			display: none;
		}
	}
</style>
