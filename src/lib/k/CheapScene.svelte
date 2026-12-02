<script lang="ts">
	/**
	 * On the QuestNav page, between the intro and The problem (it was the bridge out of About on the
	 * home page until 2026-12-02): one phrase from About, set so the weight axis says it. "expensive" starts at
	 * the heaviest weight and thins out as it shrinks; "cheap enough" slides in along the baseline,
	 * one letter after another.
	 */
	import Scene from './Scene.svelte';
	import { ease, easeOut, seg, wght } from '../kit/motion';

	const words = ['cheap', 'enough'].map((w) => [...w]);
	// The words are from ABOUT in COPY.md ("What I like most about it is that it doesn't need
	// expensive sensors, and it's cheap enough for a high school team, in both money and experience").
	// The small note under
	// "cheap enough" carries the second half. Keep these lines and the label in step with it.
	// The scene ends when its last beat lands (the last two lines, at p = 0.97). It was 120 long with a
	// hold after the motion, and the bounds below were scaled by 120 / 94 so each beat keeps its length
	// in vh.
</script>

<Scene
	label="What I like most about QuestNav is that it doesn't need expensive sensors, and it's cheap enough for a high school team, in both money and experience"
	length={94}
	still={1}
	tone="shock"
>
	{#snippet children(p)}
		{@const a = ease(seg(p, 0.102, 0.562))}
		{@const made = easeOut(seg(p, 0.357, 0.562))}
		{@const tail = easeOut(seg(p, 0.792, 0.97))}
		<div class="q" style:--a={a}>
			<p class="label src">What I like most about QuestNav</p>
			<p class="line sm something">
				<span class="m"><span style:transform="translateY({(1 - made) * 115}%)">it doesn't need</span></span>
			</p>
			<p class="line exp" style:font-weight={wght(1 - a, 130, 900)}>expensive</p>
			<p class="line sm made">
				<span class="m"><span style:transform="translateY({(1 - made) * 115}%)">sensors, and it's</span></span>
			</p>
			<p class="line cheap">
				{#each words as w, wi (wi)}
					<span class="w"
						>{#each w as ch, ci (ci)}
							{@const i = wi * 6 + ci}
							{@const t = easeOut(seg(p, 0.434 + i * 0.0204, 0.664 + i * 0.0204))}
							<span class="ch" style:transform="translateX({(1 - t) * 110}vw)">{ch}</span>
						{/each}</span
					>{#if wi === 0}{' '}{/if}
				{/each}
			</p>
			<p class="line note">
				<span class="m"><span style:transform="translateY({(1 - tail) * 150}%)">(in money and experience)</span></span>
			</p>
			<p class="line sm team">
				<span class="m"><span style:transform="translateY({(1 - tail) * 150}%)">for a high school team</span></span>
			</p>
		</div>
	{/snippet}
</Scene>

<style>
	.q {
		/* F: "cheap enough"; E0: "expensive" at rest; es: its settled scale; S: the small lines */
		--F: 13vw;
		--E0: 16vw;
		--es: 0.55;
		--S: calc(var(--F) * 0.33);
		--y0: 21cqh;
		--y-exp: calc(var(--y0) + var(--S) * 1.15);
		--y-made: calc(var(--y-exp) + var(--E0) * var(--es) * 1.05);
		--y-cheap: calc(var(--y-made) + var(--S) * 1.1);
		/* the note sits right under "cheap enough", and the last line under the note. It stays at
		   least 19px and bold, large text, so it reads on the copper */
		--Nt: max(19px, calc(var(--S) * 0.42));
		--y-note: calc(var(--y-cheap) + var(--F) * 0.9);
		--y-team: calc(var(--y-note) + var(--Nt) * 1.7);
		position: absolute;
		inset: 0;
		font-family: var(--display);
		color: var(--on-shock);
	}
	@media (max-width: 700px), (orientation: portrait) and (max-width: 1100px) {
		.q {
			--F: 21vw;
			--E0: 17vw;
			--es: 0.62;
			--S: 7vw;
			--y0: 30cqh;
			--Nt: max(19px, calc(var(--S) * 0.56));
			--y-note: calc(var(--y-cheap) + var(--F) * 1.8);
		}
		.cheap .w {
			display: block;
		}
	}
	.src {
		position: absolute;
		left: var(--gutter);
		top: calc(var(--bar) + 4cqh);
	}
	.line {
		position: absolute;
		left: var(--gutter);
		right: var(--gutter);
		white-space: nowrap;
		line-height: 0.82;
		margin-left: -0.04em;
	}
	.sm {
		font-size: var(--S);
		font-weight: 620;
		letter-spacing: -0.03em;
		line-height: 1;
		margin-left: 0;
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
	.something {
		top: var(--y0);
	}
	.exp {
		top: var(--y-exp);
		font-size: var(--E0);
		letter-spacing: -0.035em;
		transform-origin: 0 0;
		/* starts big and centred, ends small on its own line */
		transform: translate3d(0, calc((1 - var(--a)) * (50cqh - var(--y-exp) - var(--E0) * 0.42)), 0)
			scale(calc(1 - var(--a) * (1 - var(--es))));
	}
	.made {
		top: var(--y-made);
	}
	.cheap {
		top: var(--y-cheap);
		font-size: var(--F);
		font-weight: 900;
		letter-spacing: -0.035em;
		color: var(--shock-hi);
	}
	.w,
	.ch {
		display: inline-block;
	}
	.note {
		top: var(--y-note);
		font-size: var(--Nt);
		font-weight: 700;
		letter-spacing: -0.01em;
		line-height: 1.1;
		margin-left: 0;
	}
	.team {
		top: var(--y-team);
		white-space: normal;
	}
</style>
