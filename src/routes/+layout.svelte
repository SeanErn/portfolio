<script lang="ts">
	import '@fontsource-variable/inter-tight/wght.css';
	import '@fontsource-variable/inter/wght.css';
	import '@fontsource/ibm-plex-mono/400.css';
	import '../app.css';
	// The latin files the two CSS imports above point at (same built URL), preloaded so the type is
	// there at first paint instead of swapping in after the CSS is parsed.
	import interTightLatin from '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2?url';
	import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href={interTightLatin} />
	<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href={interLatin} />
	<link rel="icon" type="image/svg+xml" href={asset('favicon.svg')} />
</svelte:head>

{@render children()}
