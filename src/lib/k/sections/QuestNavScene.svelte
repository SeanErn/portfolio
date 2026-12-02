<script lang="ts">
	/**
	 * QuestNav's display phrase, "Up to 120 times a second", as one second of position updates. A
	 * strip of 120 ticks lights up from left to right while "120" inks from thin to heavy, then
	 * "times a second" rises in. The lit ticks are wiped in with two opposite translates (no clip),
	 * so only transforms move.
	 */
	import Scene from '../Scene.svelte';
	import { ease, easeOut, seg, wght } from '../../kit/motion';

	const ticks = Array.from({ length: 120 }, (_, i) => i);
</script>

<Scene label="QuestNav sends the robot its position up to 120 times a second" length={80} still={1} tone="ink">
	{#snippet children(p)}
		{@const t = ease(seg(p, 0.06, 0.62))}
		{@const tail = easeOut(seg(p, 0.5, 0.66))}
		<div class="qn" style:--t={t}>
			<p class="label src">QuestNav</p>
			<p class="sm upto">Up to</p>
			<p class="num" style:font-weight={wght(t, 140, 900)}>120</p>
			<p class="sm tail">
				<span class="m"><span style:transform="translateY({(1 - tail) * 120}%)">times a second</span></span>
			</p>

			<div class="strip" aria-hidden="true">
				<div class="row dim">
					{#each ticks as i (i)}<span class:big={i % 12 === 0}></span>{/each}
				</div>
				<div class="wipe">
					<div class="row lit">
						{#each ticks as i (i)}<span class:big={i % 12 === 0}></span>{/each}
					</div>
				</div>
				<span class="head"><span></span></span>
				<span class="end label s0">0 s</span>
				<span class="end label s1">1 s</span>
			</div>
		</div>
	{/snippet}
</Scene>

<style>
	.qn {
		/* N: the numeral; S: the small lines; y-*: where each line sits */
		--N: min(44vw, 46cqh);
		--S: clamp(26px, 3.4vw, 60px);
		--y-up: 15cqh;
		--y-num: calc(var(--y-up) + var(--S) * 1.05);
		--y-tail: calc(var(--y-num) + var(--N) * 0.8);
		--y-strip: 79cqh;
		position: absolute;
		inset: 0;
		font-family: var(--display);
	}
	@media (max-width: 700px), (orientation: portrait) and (max-width: 1100px) {
		.qn {
			--N: min(52vw, 40cqh);
			--S: clamp(24px, 7.4vw, 56px);
			--y-up: 22cqh;
			--y-strip: 74cqh;
		}
	}
	.src {
		position: absolute;
		left: var(--gutter);
		top: calc(var(--bar) + 4cqh);
		/* the ink stage turns light in dark mode, where copper text would be too faint */
		color: color-mix(in srgb, var(--paper) 70%, var(--ink));
	}
	.sm,
	.num {
		position: absolute;
		left: var(--gutter);
		white-space: nowrap;
	}
	.sm {
		font-size: var(--S);
		font-weight: 620;
		letter-spacing: -0.03em;
		line-height: 1;
	}
	.upto {
		top: var(--y-up);
	}
	.num {
		top: var(--y-num);
		font-size: var(--N);
		line-height: 0.78;
		letter-spacing: -0.05em;
		margin-left: -0.05em;
	}
	.tail {
		top: var(--y-tail);
	}
	.m {
		display: inline-block;
		overflow: hidden;
		padding-bottom: 0.16em;
		margin-bottom: -0.16em;
		vertical-align: top;
	}
	.m > span {
		display: inline-block;
	}

	.strip {
		position: absolute;
		left: var(--gutter);
		right: var(--gutter);
		top: var(--y-strip);
		height: clamp(36px, 7cqh, 72px);
	}
	.row {
		position: absolute;
		inset: 0;
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
	}
	.row span {
		flex: none;
		width: 2px;
		height: 55%;
		background: currentColor;
	}
	.row span.big {
		height: 100%;
	}
	@media (max-width: 700px) {
		.row span {
			width: 1px;
		}
	}
	.dim {
		opacity: 0.24;
	}
	.lit {
		transform: translate3d(calc((1 - var(--t)) * 100%), 0, 0);
	}
	/* the window the lit ticks show through; with .lit's opposite shift the ticks stay put */
	.wipe,
	.head {
		position: absolute;
		inset: 0;
		transform: translate3d(calc((var(--t) - 1) * 100%), 0, 0);
	}
	.wipe {
		overflow: hidden;
	}
	.head span {
		position: absolute;
		right: -5px;
		bottom: -16px;
		width: 10px;
		height: 10px;
		background: var(--shock);
		opacity: calc(var(--t) * 4);
	}
	.end {
		position: absolute;
		top: calc(100% + 22px);
		color: color-mix(in srgb, var(--paper) 70%, var(--ink));
	}
	.s0 {
		left: 0;
	}
	.s1 {
		right: 0;
	}
	/* wide screens: the small lines sit to the right of the numeral, at its top and its baseline */
	@media (min-width: 701px) and (orientation: landscape), (min-width: 1101px) {
		.qn {
			--N: min(42vw, 50cqh);
			--S: clamp(28px, 4.4vw, 84px);
			--y-num: 17cqh;
			--x-side: calc(var(--gutter) + var(--N) * 1.7);
		}
		.upto,
		.tail {
			left: var(--x-side);
		}
		.upto {
			top: calc(var(--y-num) + var(--N) * 0.02);
		}
		.tail {
			top: calc(var(--y-num) + var(--N) * 0.72 - var(--S) * 0.86);
		}
	}
</style>
