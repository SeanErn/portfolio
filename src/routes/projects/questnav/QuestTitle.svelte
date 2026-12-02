<script lang="ts">
	/**
	 * QuestNav's title sequence. The name fills the screen and settles into the page title, then the
	 * page's display phrase rises in. The letters of "slip" then skid off their line, each one a bit
	 * further than the last, the way wheel odometry piles up error.
	 */
	import Scene from '../../../lib/k/Scene.svelte';
	import Tx from '../../../lib/k/Tx.svelte';
	import { ease, easeOut, seg, wght } from '../../../lib/kit/motion';

	let { display, dates, why }: { display: string; dates: string; why: string } = $props();

	// "Wheels slip": the first word, then the word that drifts.
	const words = $derived(display.split(' '));
	const slip = $derived([...(words.at(-1) ?? '')]);
	// The scene ends when its last beat lands (the skid, at p = 0.976). It was 100 long with a hold
	// after the motion, and the bounds below were scaled by 100 / 84 so each beat keeps its length in vh.
</script>

<Scene label="QuestNav" length={84} still={1} tone="ink" shortH="110vw">
	{#snippet children(p)}
		{@const t = ease(seg(p, 0.071, 0.405))}
		{@const w1 = easeOut(seg(p, 0.31, 0.5))}
		{@const w2 = easeOut(seg(p, 0.405, 0.595))}
		{@const d = ease(seg(p, 0.643, 0.976))}
		<div class="title" style:--t={t}>
			<p class="label kick"><Tx s={dates} /></p>
			<h1 class="name" style:font-weight={wght(1 - t * 0.3, 200, 900)}>
				<span>Quest</span><span class="c2">Nav</span>
			</h1>

			<p class="why" style:opacity={d}>{why}</p>

			<p class="say">
				<span class="sr">{display}</span>
				<span class="m" aria-hidden="true"
					><span style:transform="translateY({(1 - w1) * 165}%)">{words.slice(0, -1).join(' ')}</span></span
				>
				<span class="m slip" aria-hidden="true"
					><span style:transform="translateY({(1 - w2) * 165}%)"
						>{#each slip as ch, i (i)}<span
								class="ch"
								style:transform="translate3d({d * i ** 1.4 * 0.06}em, {d * i ** 1.4 * 0.025}em, 0) rotate({d * i * 2.2}deg)"
								>{ch}</span
							>{/each}</span
					></span
				>
			</p>
		</div>
	{/snippet}
</Scene>

<style>
	.title {
		/* name size at rest, and the size it settles to as the page title */
		--F0: 15.4vw;
		/* settled size as a fraction of F0 */
		--r: 0.48;
		/* the display phrase */
		--S: min(17vw, 26cqh);
		--muted: color-mix(in srgb, var(--paper) 72%, var(--ink));
		position: absolute;
		inset: 0;
		color: var(--paper);
	}
	.kick {
		position: absolute;
		top: calc(var(--bar) + 4cqh);
		left: var(--gutter);
		color: var(--shock-ink);
	}
	.name {
		position: absolute;
		z-index: 1;
		left: var(--gutter);
		top: calc(var(--bar) + 4cqh + 26px);
		font-size: var(--F0);
		line-height: 0.82;
		letter-spacing: -0.055em;
		white-space: nowrap;
		margin-left: -0.04em;
		transform-origin: 0 0;
		/* at rest: big and centred on the screen; settles small at the top */
		transform: translate3d(0, calc((1 - var(--t)) * (50cqh - var(--bar) - 4cqh - 26px - var(--F0) * 0.42)), 0)
			scale(calc(1 - var(--t) * (1 - var(--r))));
	}
	.c2 {
		color: var(--shock-ink);
	}

	.say {
		position: absolute;
		left: var(--gutter);
		bottom: 7cqh;
		font-family: var(--display);
		font-size: var(--S);
		font-weight: 880;
		letter-spacing: -0.05em;
		line-height: 0.84;
		margin-left: -0.04em;
		white-space: nowrap;
	}
	.m {
		display: block;
		overflow: hidden;
		/* room for descenders and the drift inside the mask */
		padding: 0.02em 0.6em 0.3em 0;
		margin-bottom: -0.3em;
	}
	.m > span {
		display: inline-block;
		position: relative;
	}
	.slip {
		color: var(--shock-ink);
	}
	.ch {
		display: inline-block;
		position: relative;
	}

	.why {
		position: absolute;
		right: var(--gutter);
		bottom: 7cqh;
		width: min(30vw, 400px);
		font-size: clamp(15px, 1.2vw, 18px);
		line-height: 1.45;
		color: var(--muted);
	}

	/* phones, and tablets held upright (the side-by-side layout leaves a tall empty stage there) */
	@media (max-width: 900px), (orientation: portrait) and (max-width: 1100px) {
		.title {
			--r: 0.84;
			--S: 25vw;
		}
		/* the dates line can wrap to two lines here */
		.name {
			top: calc(var(--bar) + 4cqh + 44px);
		}
		.why {
			left: var(--gutter);
			right: var(--gutter);
			width: auto;
			bottom: auto;
			top: calc(var(--bar) + 8cqh + 26px + 14vw);
			max-width: 30em;
		}
	}
</style>
