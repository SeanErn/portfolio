<script lang="ts">
	/**
	 * Title block: name, one-line pitch, a board map of every chapter as component footprints, and a
	 * portrait filling the right of the screen.
	 *
	 * The portrait fades out along an edge that keeps clear of the text, routed like the board's
	 * traces: straight down beside the kicker and SEAN, a 45° jog out around ERNSTES, then straight
	 * down to the rule. The edge is measured from the laid-out text, so it holds at any size. Phones
	 * get the photo as a band above the text instead.
	 */
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { chapters, person } from '../content';

	/** Softness of the fade (Gaussian σ, px) and the clear space it keeps from the text. */
	const BLUR = 18;
	const CLEAR = 18;

	let hero: HTMLElement;
	let kicker: HTMLElement;
	let name: HTMLElement;
	let foot: HTMLElement;
	let geo = $state<{ left: number; height: number; mask: string } | null>(null);

	function shape() {
		// the same query as the CSS: on a phone innerWidth can disagree with it, and an inline left on the
		// phone layout's in-flow photo would widen the page
		if (matchMedia('(max-width: 820px)').matches) return (geo = null);
		const h = hero.getBoundingClientRect();
		const right = (el: Element | Node) => {
			const r = document.createRange();
			r.selectNodeContents(el);
			return r.getBoundingClientRect();
		};
		const spans = [...kicker.children];
		const [sean, ernstes] = [...name.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map(right);

		// x where the photo is fully faded, above (kicker, SEAN) and beside ERNSTES; y where the jog lands
		const pad = CLEAR + 2 * BLUR;
		const xTop = Math.max(...spans.map((el) => right(el).right), sean.right) - h.left + pad;
		const xBot = Math.max(xTop, ernstes.right - h.left + pad);
		const yB = ernstes.top - h.top - CLEAR;
		const yA = yB - (xBot - xTop);
		const left = xTop - 2 * BLUR;
		const height = foot.getBoundingClientRect().top - h.top - 12;
		const W = h.width - left;

		const x1 = xTop - left;
		const x2 = xBot - left;
		const d = `M${x1} 64 H${W + 300} V${height - 2 * BLUR} H${x2} V${yB} L${x1} ${yA} Z`;
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}"><filter id="b" filterUnits="userSpaceOnUse" x="-300" y="-300" width="${W + 600}" height="${height + 600}"><feGaussianBlur stdDeviation="${BLUR}"/></filter><path d="${d}" fill="#fff" filter="url(#b)"/></svg>`;
		geo = { left, height, mask: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` };
	}

	onMount(() => {
		shape();
		document.fonts.ready.then(shape);
		const ro = new ResizeObserver(shape);
		ro.observe(hero);
		return () => ro.disconnect();
	});
</script>

<header class="hero" bind:this={hero}>
	<figure
		class="photo"
		class:ready={geo}
		style:left={geo && `${geo.left}px`}
		style:height={geo && `${geo.height}px`}
		style:mask-image={geo?.mask}
	>
		<img
			src={asset('sean-1200.webp')}
			srcset="{asset('sean-700.webp')} 700w, {asset('sean-1200.webp')} 1200w"
			sizes="(max-width: 820px) 100vw, 50vw"
			width="1200"
			height="1276"
			alt="Sean Ernstes"
		/>
	</figure>

	<p class="mono kicker" bind:this={kicker}>
		<span>{person.headline}</span>
		<span>{person.location}</span>
	</p>
	<h1 bind:this={name}>Sean<br />Ernstes</h1>

	<div class="foot" bind:this={foot}>
		<p class="lede">
			I'm a with a passion for developing robotics software and hardware systems.
			Currently a software engineer at Speechify and a computer engineering student at Georgia Tech
		</p>

		<nav class="board" aria-label="Chapters">
			<p class="mono title">Board map</p>
			<ol>
				{#each chapters as c, i}
					<li style:--i={i}>
						<a href="#{c.id}">
							<span class="pad" aria-hidden="true"></span>
							<span class="mono ref">{c.ref}</span>
							<span class="name">{c.label}</span>
						</a>
					</li>
				{/each}
			</ol>
		</nav>
	</div>
	<p class="tp" aria-hidden="true"><i></i></p>
</header>

<style>
	.hero {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		padding: 96px var(--gutter) 64px var(--rail);
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}
	.kicker {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 28px;
		color: var(--ink-2);
		margin-bottom: 16px;
	}
	h1 {
		/* capped by height too, so the board map fits the first screen on short desktops */
		font-size: clamp(5rem, min(19vw, 31svh), 21rem);
		font-stretch: 62%;
		font-weight: 820;
		line-height: 0.79;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		margin-left: -0.04em;
	}
	/* text paints over the photo */
	.kicker,
	h1,
	.foot {
		position: relative;
	}

	.photo {
		position: absolute;
		top: 0;
		right: 0;
		margin: 0;
		opacity: 0;
		mask-size: 100% 100%;
		mask-repeat: no-repeat;
		transition: opacity 0.8s 0.1s;
	}
	.photo.ready {
		opacity: 1;
	}
	.photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 55% 20%;
	}
	.foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
		gap: 40px;
		margin-top: 26px;
		padding-top: 16px;
		border-top: 1px solid var(--ink);
	}
	.lede {
		max-width: 40ch;
		font-size: 1.15rem;
		line-height: 1.38;
	}
	.title {
		color: var(--ink-2);
		font-size: 11px;
		margin-bottom: 10px;
	}
	.board ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}
	.board a {
		position: relative;
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: baseline;
		column-gap: 10px;
		padding: 9px 12px 9px 22px;
		border: 1px solid var(--ink);
		text-decoration: none;
		background: var(--paper);
		animation: plot 0.5s calc(var(--i) * 70ms + 200ms) both cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.pad {
		position: absolute;
		left: 7px;
		top: 50%;
		width: 7px;
		height: 7px;
		translate: 0 -50%;
		background: var(--ink-2);
		transition: background 0.2s;
	}
	.ref {
		font-size: 10px;
		color: var(--accent);
	}
	.name {
		font-size: 15px;
		font-stretch: 85%;
		font-weight: 560;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.board a:hover,
	.board a:focus-visible {
		background: var(--ink);
		color: var(--paper);
		outline: none;
	}
	.board a:hover .pad,
	.board a:focus-visible .pad {
		background: var(--accent);
	}
	@keyframes plot {
		from {
			opacity: 0;
			clip-path: inset(0 100% 0 0);
		}
		to {
			opacity: 1;
			clip-path: inset(0 0 0 0);
		}
	}

	.tp {
		position: absolute;
		left: 18px;
		top: calc(90svh - 6px);
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 9px;
		color: var(--accent);
	}
	.tp i {
		width: 24px;
		height: 24px;
		border: 3.5px solid var(--accent);
		border-radius: 50%;
		background: var(--paper);
		margin-left: 0;
	}

	@media (max-width: 820px) {
		.hero {
			padding-top: 72px;
		}
		.photo {
			position: relative;
			order: -1;
			height: min(64svh, 118vw);
			margin: -72px calc(-1 * var(--gutter)) 8px calc(-1 * var(--rail));
			opacity: 1;
			/* faint under the top bar so its text stays legible in either scheme, faded out into the kicker */
			mask-image: linear-gradient(to bottom, rgb(0 0 0 / 0.15), #000 88px, #000 62%, transparent 97%);
		}
		.foot {
			grid-template-columns: 1fr;
			gap: 24px;
		}
		.board ol {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.tp {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.board a {
			animation: none;
		}
	}
</style>
