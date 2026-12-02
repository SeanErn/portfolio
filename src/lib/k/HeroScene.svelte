<script lang="ts">
	/**
	 * Opening set piece. "Sean / Ernstes" fills the screen, split by one shock-coloured rule. Scrolling
	 * opens the rule like a slot: the two halves of the poster slide apart and shrink, the name inks
	 * from heavy toward medium, and the headshot behind turns from grey to colour.
	 */
	import { asset } from '$app/paths';
	import Arrow from './Arrow.svelte';
	import Scene from './Scene.svelte';
	import { ease, easeOut, seg, wght } from '../kit/motion';

	const welcomeChars = [...'Welcome'];
	// The scene ends when its last beat lands (the colour, at p = 0.98). It was 110 long with a hold
	// after the motion, and the bounds below were scaled by 110 / 92 so each beat keeps its length in vh.
</script>

<Scene id="top" label="Sean Ernstes" length={92} still={1}>
	{#snippet children(p)}
		{@const o = ease(seg(p, 0.072, 0.933))}
		{@const c = ease(seg(p, 0.598, 0.98))}
		{@const cue = 1 - seg(p, 0, 0.072)}
		<div class="hero" style:--o={o}>
			<h1 class="sr">Sean Ernstes</h1>
			<div class="slot">
				<figure class="photo">
					<div class="frame">
						<img
							class="grey"
							src={asset('sean-1200.webp')}
							srcset="{asset('sean-700.webp')} 700w, {asset('sean-1200.webp')} 1200w"
							sizes="(max-width: 700px) 92vw, 40vw"
							alt=""
							aria-hidden="true"
							width="1200"
							height="1276"
						/>
						<img
							class="colour"
							style:opacity={c}
							src={asset('sean-1200.webp')}
							srcset="{asset('sean-700.webp')} 700w, {asset('sean-1200.webp')} 1200w"
							sizes="(max-width: 700px) 92vw, 40vw"
							alt="Sean Ernstes smiling on the stone steps of a columned building, in a navy shirt with his hand in his pocket."
							width="1200"
							height="1276"
						/>
					</div>
				</figure>
				<p class="where label">Kalamazoo, MI and Atlanta, GA</p>
			</div>

			<div class="lid top">
				<p class="kicker">Computer engineering student at Georgia Tech</p>
				<p class="word sean" aria-hidden="true" style:font-weight={wght(1 - o * 0.55, 200, 860)}>
					Sean
				</p>
			</div>
			<div class="lid bot">
				<p class="word ernstes" aria-hidden="true" style:font-weight={wght(1 - o * 0.55, 200, 860)}>
					Ernstes
				</p>
				<p class="welcome" aria-hidden="true">
					{#each welcomeChars as ch, i (i)}
						{@const t = easeOut(seg(p, 0.478 + (6 - i) * 0.03, 0.765 + (6 - i) * 0.03))}
						<span style:transform="translateX({(t - 1) * 110}vw)" style:font-weight={wght(t, 200, 820)}>{ch}</span>
					{/each}
				</p>
				<p class="cue label" style:opacity={cue} aria-hidden="true">Scroll <Arrow dir="down" /></p>
			</div>
		</div>
	{/snippet}
</Scene>

<style>
	.hero {
		/* name size at rest, its scale once open, and the open strip heights */
		--F: min(19.5vw, 33cqh);
		--s: 0.6;
		--topH: 27cqh;
		--botH: 21cqh;
		--gap: 0.4cqh;
		position: absolute;
		inset: 0;
	}
	@media (max-width: 700px) {
		.hero {
			--F: min(26vw, 30cqh);
			--s: 0.74;
			--topH: 23cqh;
			--botH: 16cqh;
		}
	}

	.slot {
		position: absolute;
		inset: 0;
		/* the stage copper, so the small ink label on it reads */
		background: var(--shock-stage);
		color: var(--on-shock);
	}
	.photo {
		position: absolute;
		margin: 0;
		top: calc(var(--topH) + 3cqh);
		bottom: calc(var(--botH) + 3cqh);
		right: calc(var(--gutter) + 6vw);
		aspect-ratio: 1200 / 1276;
		/* leaves room for "Welcome" at the left on narrower screens */
		max-width: calc(54vw - var(--gutter) * 2);
	}
	@media (max-width: 1100px) {
		.photo {
			right: var(--gutter);
			max-width: 46vw;
		}
	}
	.frame {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.frame img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 55% 30%;
		transform: scale(calc(1.14 - 0.14 * var(--o)));
		transform-origin: 55% 30%;
	}
	.grey {
		filter: grayscale(1) contrast(1.08);
	}
	.where {
		position: absolute;
		left: var(--gutter);
		top: calc(var(--topH) + 5cqh);
	}
	.welcome {
		position: absolute;
		left: var(--gutter);
		/* rides on top of the lower lid, so it never hides behind it */
		bottom: calc(100% + var(--gap) + 2.4cqh);
		color: var(--on-shock);
		font-family: var(--display);
		font-size: min(10.5vw, 22cqh);
		line-height: 0.74;
		letter-spacing: -0.035em;
		white-space: nowrap;
		margin-left: -0.05em;
	}
	.welcome span {
		display: inline-block;
	}
	@media (max-width: 700px) {
		.photo {
			left: var(--gutter);
			right: auto;
			top: calc(var(--topH) + 2.5cqh);
			bottom: auto;
			height: min(42cqh, (100vw - var(--gutter) * 2) * 1276 / 1200);
			max-width: none;
		}
		.where {
			display: none;
		}
		.welcome {
			font-size: min(19vw, 9cqh);
		}
	}

	.lid {
		position: absolute;
		left: 0;
		right: 0;
		display: flex;
		padding: 0 var(--gutter);
		background: var(--paper);
		color: var(--ink);
		will-change: transform;
	}
	.lid.top {
		top: 0;
		height: 50%;
		border-bottom: var(--gap) solid var(--shock-stage);
		align-items: flex-end;
		transform: translate3d(0, calc(var(--o) * (var(--topH) - 50cqh)), 0);
	}
	.lid.bot {
		bottom: 0;
		height: 50%;
		border-top: var(--gap) solid var(--shock-stage);
		align-items: flex-start;
		transform: translate3d(0, calc(var(--o) * (50cqh - var(--botH))), 0);
	}
	.word {
		font-family: var(--display);
		font-size: var(--F);
		line-height: 0.73;
		letter-spacing: -0.035em;
		white-space: nowrap;
		/* small side bearing so the E and S sit on the gutter */
		margin-left: -0.05em;
		transform: scale(calc(1 - var(--o) * (1 - var(--s))));
	}
	.sean {
		transform-origin: 0 100%;
		margin-bottom: calc(var(--F) * 0.075);
	}
	.ernstes {
		transform-origin: 0 0;
		margin-top: calc(var(--F) * 0.085);
	}
	.kicker {
		position: absolute;
		right: var(--gutter);
		bottom: calc(var(--F) * 0.1);
		max-width: 13em;
		font-family: var(--display);
		font-weight: 600;
		font-size: clamp(17px, 1.7vw, 26px);
		line-height: 1.15;
		letter-spacing: -0.01em;
		text-align: right;
	}
	@media (max-width: 1000px) {
		.kicker {
			left: var(--gutter);
			right: auto;
			top: calc(var(--bar) + 14px);
			bottom: auto;
			text-align: left;
			font-size: 17px;
		}
	}
	.cue {
		position: absolute;
		right: var(--gutter);
		bottom: 22px;
	}
	.cue :global(.arrow) {
		margin-left: 6px;
		color: var(--shock-text);
	}
</style>
