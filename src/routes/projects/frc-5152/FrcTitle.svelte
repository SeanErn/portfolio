<script lang="ts">
	/**
	 * FRC 5152's title sequence. The page title fills the screen and settles at the top, then the
	 * page's display phrase rises in one word at a time. Its last word, "change", is set on the
	 * weight axis: it starts thin and inks up to the heaviest weight.
	 */
	import Scene from '../../../lib/k/Scene.svelte';
	import Tx from '../../../lib/k/Tx.svelte';
	import { ease, easeOut, seg, wght } from '../../../lib/kit/motion';

	let { title, display, dates }: { title: string; display: string; dates: string } = $props();

	// "FRC Team 5152 robot code": the team on the first line, its number in copper.
	const head = $derived(title.match(/^(.*?)(\d+)(.*)$/) ?? [title, title, '', '']);
	const words = $derived(display.split(' '));
	// The scene ends when its last beat lands ("change" inking up, at p = 0.977). It was 100 long with a
	// hold after the motion, and the bounds below were scaled by 100 / 86 so each beat keeps its length
	// in vh.
</script>

<Scene label={title} length={86} still={1} tone="shock" shortH="90vw">
	{#snippet children(p)}
		{@const t = ease(seg(p, 0.07, 0.395))}
		{@const c = ease(seg(p, 0.744, 0.977))}
		<div class="title" style:--t={t}>
			<p class="label kick"><Tx s={dates} /></p>
			<h1 class="name" style:font-weight={wght(1 - t * 0.3, 200, 900)}>
				<span class="l1">{head[1]}<span class="num">{head[2]}</span></span>
				<span class="l2">{head[3].trim()}</span>
			</h1>

			<p class="say">
				<span class="sr">{display}</span>
				{#each words as w, i (i)}
					{@const last = i === words.length - 1}
					{@const r = easeOut(seg(p, 0.349 + i * 0.0465, 0.512 + i * 0.0465))}
					<span class="m" class:last aria-hidden="true"
						>{#if last}<span class="hold">{w}</span>{/if}<span
							class="w"
							style:transform="translateY({(1 - r) * 140}%)"
							style:font-weight={last ? wght(c, 200, 900) : undefined}>{w}</span
						></span
					>{' '}
				{/each}
			</p>
		</div>
	{/snippet}
</Scene>

<style>
	.title {
		/* title size at rest, and the size it settles to */
		--F0: 10.6vw;
		--r: 0.46;
		/* the display phrase */
		--S: min(9.2vw, 14.5cqh);
		position: absolute;
		inset: 0;
		color: var(--on-shock);
	}
	.kick {
		position: absolute;
		top: calc(var(--bar) + 4cqh);
		left: var(--gutter);
	}
	.name {
		position: absolute;
		z-index: 1;
		left: var(--gutter);
		top: calc(var(--bar) + 4cqh + 26px);
		font-size: var(--F0);
		line-height: 0.86;
		letter-spacing: -0.05em;
		white-space: nowrap;
		margin-left: -0.04em;
		transform-origin: 0 0;
		/* at rest: big and centred on the screen; settles small at the top */
		transform: translate3d(0, calc((1 - var(--t)) * (50cqh - var(--bar) - 4cqh - 26px - var(--F0) * 0.86)), 0)
			scale(calc(1 - var(--t) * (1 - var(--r))));
	}
	.l1,
	.l2 {
		display: block;
	}
	.num {
		color: var(--shock-hi);
	}

	.say {
		position: absolute;
		left: var(--gutter);
		right: var(--gutter);
		bottom: 7cqh;
		max-width: 10.5em;
		font-family: var(--display);
		font-size: var(--S);
		font-weight: 780;
		letter-spacing: -0.045em;
		line-height: 0.92;
		margin-left: -0.04em;
	}
	.m {
		display: inline-block;
		overflow: hidden;
		/* room for descenders inside the mask */
		padding: 0.02em 0.04em 0.24em 0;
		margin-bottom: -0.24em;
		vertical-align: top;
	}
	.w {
		display: inline-block;
	}
	/* "change" changes weight in place: a hidden heavy copy holds its width, so nothing reflows */
	.last {
		position: relative;
		color: var(--shock-hi);
	}
	.hold {
		visibility: hidden;
		font-weight: 900;
	}
	.last .w {
		position: absolute;
		left: 0;
		top: 0.02em;
	}

	/* phones, and tablets held upright (the side-by-side layout leaves a tall empty stage there) */
	@media (max-width: 900px), (orientation: portrait) and (max-width: 1100px) {
		.title {
			--F0: 11.4vw;
			--r: 0.84;
			--S: 13.5vw;
		}
		.say {
			max-width: 8em;
		}
		/* the dates line can wrap to two lines here */
		.name {
			top: calc(var(--bar) + 4cqh + 44px);
		}
	}
</style>
