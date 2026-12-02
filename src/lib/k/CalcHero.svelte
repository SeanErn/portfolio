<script lang="ts">
	/**
	 * The CalcCharger page's first screen (Sean picked it on 2026-12-02 over the scroll-driven title, which
	 * is saved in portfolio-designs/shared/backup/hero-drafts/): the name on the left and the assembled
	 * board held still on the right. No scroll pin, no callouts, no labels. The take-apart scene further
	 * down is where the board comes apart.
	 *
	 * Nothing moves on its own. Board3D fades its canvas in once the first frame is drawn and can still be
	 * turned by dragging, and it springs back to rest.
	 */
	import Board3D from '../board3d/Board3D.svelte';

	/** Board3D's resting three-quarter view from above (27 degrees), assembled */
	const P = 0;
	const EXPLODE = 0;
</script>

<section class="hc" aria-label="CalcCharger">
	<div class="head">
		<p class="label kick">Discovery Project</p>
		<h1 class="name"><span class="c1">Calc</span><span class="c2">Charger</span></h1>
		<p class="mono meta"><span>ECE 1100</span><span>about 26 by 11.3 mm</span></p>
	</div>

	<figure class="board">
		<Board3D
			p={P}
			explode={EXPLODE}
			autoRotate={false}
			yaw={-40}
			yawTall={-34}
			labels={false}
			label="The CalcCharger board, a 3D model built from its KiCad files. Drag to turn it."
		/>
	</figure>
</section>

<style>
	.hc {
		/* the name's size follows the content width, which stops at --max, so the name and the board keep
		   their gap on wide screens */
		--F: max(56px, min(7.4vw, var(--max) * 0.074));
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		align-items: center;
		gap: 0 var(--gutter);
		width: 100%;
		max-width: var(--max);
		margin: 0 auto;
		min-height: 100svh;
		padding: calc(var(--bar) + 4svh) var(--gutter) 6svh;
	}

	.head {
		position: relative;
		z-index: 1;
		/* the name runs a little into the board's column: the model starts inside its canvas */
		margin-right: calc(var(--F) * -1.6);
		/* shrink to the name's width, so the block doesn't cover the canvas and block a drag on the board */
		justify-self: start;
	}
	.kick {
		margin: 0 0 max(14px, calc(var(--F) * 0.16));
		color: var(--shock-text);
	}
	.name {
		margin: 0 0 0 -0.04em;
		font-family: var(--display);
		font-size: var(--F);
		font-weight: 760;
		line-height: 0.82;
		letter-spacing: -0.055em;
		white-space: nowrap;
		color: var(--ink);
	}
	/* --shock, not --shock-ink: on the paper stage --shock-ink is too pale in light and too dark in dark */
	.c2 {
		color: var(--shock);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 28px;
		margin: max(20px, calc(var(--F) * 0.26)) 0 0;
		padding-top: 12px;
		border-top: 1px solid var(--rule);
		max-width: calc(var(--F) * 5.2);
		color: var(--ink-2);
	}

	.board {
		position: relative;
		margin: 0;
		/* the assembled board is wide, with the Mini-B plug hanging below it */
		aspect-ratio: 4 / 3;
		max-height: calc(100svh - var(--bar) - 10svh);
		justify-self: end;
		width: 100%;
	}

	/* phones and upright tablets: the name over the board */
	@media (max-width: 900px), (orientation: portrait) and (max-width: 1100px) {
		.hc {
			--F: min(15vw, 120px);
			grid-template-columns: minmax(0, 1fr);
			align-content: center;
			gap: 3svh 0;
			min-height: 0;
			padding-top: calc(var(--bar) + 7svh);
			padding-bottom: 2svh;
		}
		.head {
			margin-right: 0;
		}
		.board {
			/* a little wider than the desktop frame, so there's less empty space around the board */
			aspect-ratio: 16 / 11;
			/* on an upright tablet a taller frame pushes the intro off the first screen */
			max-height: 54svh;
			justify-self: center;
		}
	}
</style>
