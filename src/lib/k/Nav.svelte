<script lang="ts">
	/**
	 * Top bar. Wide screens list every home section; narrower ones get a Menu button that opens a
	 * full-screen list. On the home page the link for the section you're reading is marked.
	 */
	import { onMount, tick } from 'svelte';
	import { asset, resolve } from '$app/paths';
	import { resumePdf } from '../content';
	import { sections } from './site';
	import { jobs, school } from './sections/chapters';
	import { watchFrames } from '../kit/motion';

	/** 'other' is a page outside home and the projects, like the error page: nothing is marked. */
	let { here = 'home' }: { here?: 'home' | 'projects' | 'calccharger' | 'other' } = $props();

	const home = resolve('/');
	const href = (id: string) => (here === 'home' ? `#${id}` : `${home}#${id}`);
	/**
	 * The bar's links, in page order. Skills and Leadership share a spread, so they share one link
	 * (marked while you read either). Projects is the home page's projects section, like the rest; the
	 * full projects page is linked from that section and from the Menu.
	 */
	const bar = sections
		.filter((s) => s.id !== 'welcome' && s.id !== 'leadership')
		.map((s) => ({
			id: s.id,
			label: s.id === 'skills' ? 'Skills / Leadership' : s.id === 'goals' ? 'Goals' : s.label,
			also: s.id === 'skills' ? ['leadership'] : []
		}));
	const isOn = (s: (typeof bar)[number], cur: string[]) =>
		cur.includes(s.id) ||
		s.also.some((id) => cur.includes(id)) ||
		(s.id === 'projects' && (here === 'projects' || here === 'calccharger'));
	/** The chapters under a section, listed under it in the menu. */
	const sub: Record<string, { id: string; title: string }[]> = { experience: jobs, education: [school] };

	let open = $state(false);

	/**
	 * The light/dark switch. The site follows the device until a visitor picks one; the pick is saved
	 * for this browser (src/app.html applies it before the first paint). Storage can be blocked, so
	 * every read and write is wrapped, and the switch still works for the visit without it.
	 */
	let dark = $state(false);
	function toggleScheme() {
		const next = dark ? 'light' : 'dark';
		document.documentElement.dataset.scheme = next;
		dark = next === 'dark';
		try {
			localStorage.setItem('scheme', next);
		} catch {}
	}
	onMount(() => {
		const mq = matchMedia('(prefers-color-scheme: dark)');
		const read = () => {
			const s = document.documentElement.dataset.scheme;
			dark = s ? s === 'dark' : mq.matches;
		};
		read();
		mq.addEventListener('change', read);
		return () => mq.removeEventListener('change', read);
	});
	/** The section(s) you're reading. Two sections side by side (Skills and Leadership on wide
	 * screens) are read together, so both are marked. */
	let current = $state<string[]>([]);
	let panel = $state<HTMLElement>();
	let button = $state<HTMLButtonElement>();

	async function toggle(v = !open) {
		open = v;
		await tick();
		if (open) panel?.querySelector('a')?.focus();
		else button?.focus();
	}

	onMount(() => {
		if (here !== 'home') return;
		const els = sections
			.map((s) => document.getElementById(s.id))
			.filter((e): e is HTMLElement => !!e);
		let hit: string[] = [];
		return watchFrames({
			read() {
				const tops = els.map((el) => el.getBoundingClientRect().top);
				let last = -1;
				tops.forEach((t, i) => {
					if (t < innerHeight * 0.4) last = i;
				});
				// the last section past the line, and any section beside it (the same top)
				hit = last < 0 ? [] : els.filter((_, i) => Math.abs(tops[i] - tops[last]) < 8).map((el) => el.id);
			},
			write() {
				if (current.join() !== hit.join()) current = hit;
				return false;
			}
		});
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && open && toggle(false)} />

<a class="skip" href="#main">Skip to content</a>

<header class="bar">
	<a class="mark" href={here === 'home' ? '#top' : home}><span class="sq" aria-hidden="true"></span>Sean Ernstes</a>
	<nav class="links" aria-label="Sections">
		{#each bar as s (s.id)}
			{@const on = isOn(s, current)}
			<a href={href(s.id)} class:on aria-current={on ? 'true' : undefined}>{s.label}</a>
		{/each}
	</nav>
	<!-- the plain one-column version, for anyone who'd rather skip the motion; on every screen size -->
	<a class="simple" href={resolve('/simple')}>Simple<span class="v">{' '}version</span></a>
	<button
		class="scheme"
		type="button"
		aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
		title={dark ? 'Light mode' : 'Dark mode'}
		onclick={toggleScheme}
	>
		{#if dark}
			<!-- sun -->
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><circle cx="12" cy="12" r="4.2" /><path
					d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"
				/></svg
			>
		{:else}
			<!-- moon -->
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
		{/if}
	</button>
	<button
		bind:this={button}
		class="idx"
		aria-expanded={open}
		aria-controls="index-panel"
		onclick={() => toggle()}>{open ? 'Close' : 'Menu'}</button
	>
</header>

<div id="index-panel" class="panel" class:open bind:this={panel} hidden={!open}>
	<nav aria-label="Menu">
		<ol>
			{#each sections as s, i (s.id)}
				<li>
					<a href={href(s.id)} onclick={() => toggle(false)}
						><span class="label">{String(i + 1).padStart(2, '0')}</span>{s.label}</a
					>
					{#if sub[s.id]}
						<ul class="sub">
							{#each sub[s.id] as c (c.id)}
								<li><a href={href(c.id)} onclick={() => toggle(false)}>{c.title}</a></li>
							{/each}
						</ul>
					{/if}
				</li>
			{/each}
		</ol>
		<p class="more">
			<a href={`${resolve('/')}#projects`} onclick={() => toggle(false)}>All projects</a>
			<a href={resolve('/projects/calccharger')} onclick={() => toggle(false)}>CalcCharger</a>
			<a href={resolve('/simple')} onclick={() => toggle(false)}>Simple version</a>
			<a href={asset(resumePdf)} download="Sean_Ernstes_Resume.pdf" onclick={() => toggle(false)}
				>Download resume (PDF)</a
			>
		</p>
	</nav>
</div>

<style>
	.bar {
		position: fixed;
		z-index: 50;
		top: 0;
		left: 0;
		right: 0;
		height: var(--bar);
		display: flex;
		align-items: center;
		gap: 20px;
		padding: 0 var(--gutter);
		background: var(--paper);
		border-bottom: 1px solid var(--rule);
		font-family: var(--display);
	}
	.mark {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		font-weight: 780;
		font-size: 17px;
		letter-spacing: -0.01em;
		text-decoration: none;
		white-space: nowrap;
	}
	.sq {
		width: 12px;
		height: 12px;
		background: var(--shock);
	}
	.links {
		display: none;
		margin-left: auto;
		gap: 2px;
	}
	.links a {
		padding: 6px 9px;
		font-size: 14px;
		font-weight: 560;
		text-decoration: none;
		color: var(--ink-2);
		border-radius: 1px;
	}
	.links a:hover {
		color: var(--ink);
	}
	.links a.on {
		color: var(--on-shock);
		background: var(--shock-stage);
	}
	.simple {
		margin-left: auto;
		padding: 5px 10px;
		border: 1px solid var(--rule);
		font-size: 14px;
		font-weight: 600;
		white-space: nowrap;
		text-decoration: none;
		color: var(--ink-2);
	}
	/* phones: "Simple" alone and tighter gaps, so the name, Simple, the switch and Menu all fit (the
	   full "Simple version" needs about 460px) */
	@media (max-width: 480px) {
		.bar {
			gap: 12px;
		}
		.simple {
			padding: 5px 8px;
		}
		.simple .v {
			display: none;
		}
	}
	.simple:hover {
		color: var(--ink);
		border-color: var(--ink);
	}
	.scheme {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 34px;
		height: 34px;
		padding: 0;
		border: 1px solid var(--rule);
		background: transparent;
		color: var(--ink-2);
		cursor: pointer;
	}
	/* touch screens: each bar button's tap area reaches past its outline, with no change to the look */
	@media (pointer: coarse) {
		.mark,
		.simple,
		.scheme,
		.idx {
			position: relative;
		}
		.mark::after,
		.simple::after,
		.scheme::after,
		.idx::after {
			content: '';
			position: absolute;
			inset: -5px -4px;
		}
	}
	.scheme:hover {
		color: var(--ink);
		border-color: var(--ink);
	}
	.scheme svg {
		width: 17px;
		height: 17px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* the narrowest phones: the Simple link lives in the Menu instead, so the bar still fits, and the
	   switch takes over pushing the buttons to the right */
	@media (max-width: 360px) {
		.simple {
			display: none;
		}
		.scheme {
			margin-left: auto;
		}
	}
	.idx {
		flex: none;
		min-height: 36px;
		padding: 0 14px;
		border: 2px solid var(--ink);
		background: transparent;
		color: var(--ink);
		font: 650 14px/1 var(--display);
		cursor: pointer;
	}
	.idx:hover,
	.idx[aria-expanded='true'] {
		background: var(--ink);
		color: var(--paper);
	}
	@media (min-width: 1180px) {
		.links {
			display: flex;
		}
		.simple {
			margin-left: 0;
		}
		.idx {
			display: none;
		}
	}

	.panel {
		position: fixed;
		z-index: 49;
		inset: var(--bar) 0 0 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--ink);
		color: var(--paper);
		padding: 20px var(--gutter) 40px;
	}
	.panel[hidden] {
		display: none;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li a {
		display: flex;
		align-items: baseline;
		gap: 14px;
		padding: 4px 0;
		font-family: var(--display);
		font-weight: 780;
		font-size: clamp(30px, 8.5vw, 64px);
		letter-spacing: -0.04em;
		line-height: 1.05;
		text-decoration: none;
		border-bottom: 1px solid color-mix(in srgb, var(--paper) 18%, transparent);
	}
	li a .label {
		width: 2.4em;
		color: var(--shock-ink);
		letter-spacing: 0.06em;
	}
	li a:hover {
		color: var(--shock-ink);
	}
	.sub {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 0 20px;
		margin: 0;
		/* lines up with the section names: the 12px number column (2.4em) plus its gap */
		padding: 8px 0 12px calc(12px * 2.4 + 14px);
		border-bottom: 1px solid color-mix(in srgb, var(--paper) 18%, transparent);
	}
	.sub a {
		display: inline-block;
		padding: 4px 0;
		border: 0;
		font-size: clamp(18px, 4.6vw, 26px);
		font-weight: 600;
		letter-spacing: -0.02em;
		color: color-mix(in srgb, var(--paper) 78%, var(--ink));
	}
	.more {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 24px;
		margin-top: 24px;
		font-family: var(--display);
		font-size: 20px;
		font-weight: 650;
	}
</style>
