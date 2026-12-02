<script lang="ts">
	/**
	 * Shown for a bad link, and on GitHub Pages as 404.html, so
	 * it only reads page state and stays safe to render in the browser.
	 */
	import { resolve } from '$app/paths';
	import Arrow from '../lib/k/Arrow.svelte';
	import { page } from '$app/state';
	import Nav from '../lib/k/Nav.svelte';
	import Head from '../lib/k/Head.svelte';
	import Footer from '../lib/k/Footer.svelte';

	const missing = $derived(page.status === 404);
	const title = $derived(missing ? 'Not found' : 'Something went wrong');
</script>

<svelte:head>
	<title>{title} · Sean Ernstes</title>
	<meta name="description" content="This page isn't on Sean Ernstes' portfolio. Links back to the home page and projects." />
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="page">
<Nav here="other" />

<main id="main" class="wrap">
	<p class="crumb label">Error {page.status}</p>
	<Head {title} level={1} />
	<p class="intro">
		{missing ? "There's no page at this address. It may have moved." : "This page didn't load. Try again in a moment."}
	</p>
	<p class="go">
		<a class="btn fill" href={resolve('/')}>Home <Arrow /></a>
		<a class="btn" href={`${resolve('/')}#projects`}>All projects</a>
		<a class="btn" href={resolve('/projects/calccharger')}>CalcCharger</a>
	</p>
</main>

<Footer />
</div>

<style>
	/* at least the viewport tall, so the footer sits at the bottom of the screen */
	.page {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100svh;
	}
	main {
		flex: 1 0 auto;
		padding-top: calc(var(--bar) + clamp(40px, 8vh, 96px));
	}
	.crumb {
		margin-bottom: 18px;
		color: var(--ink-2);
	}
	.intro {
		max-width: 26em;
		margin-top: 28px;
		font-family: var(--display);
		font-size: clamp(22px, 2.2vw, 34px);
		font-weight: 520;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 36px;
	}
</style>
