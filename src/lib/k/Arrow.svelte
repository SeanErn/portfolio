<script lang="ts">
	/**
	 * A plain line arrow for buttons and links, drawn in the text colour (Sean: "basic line arrows",
	 * not the arrow characters, which render as emoji-like glyphs on some systems). Decorative only:
	 * the link text says where it goes. The shapes are Lucide's arrow-right, arrow-up-right and
	 * arrow-down (lucide.dev, ISC license), inlined so three icons don't need a whole package.
	 */
	let { dir = 'right' }: { dir?: 'right' | 'up-right' | 'down' } = $props();
</script>

<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
	{#if dir === 'right'}
		<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
	{:else if dir === 'up-right'}
		<path d="M7 7h10v10" /><path d="M7 17 17 7" />
	{:else}
		<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />
	{/if}
</svg>

<style>
	.arrow {
		display: inline-block;
		flex: none;
		width: 1em;
		height: 1em;
		vertical-align: -0.14em;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
