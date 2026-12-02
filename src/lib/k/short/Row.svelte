<script lang="ts">
	/**
	 * One compact work or school row for the Short home page: number and name, then role, place and
	 * dates, then one line. Wide screens set the three side by side on the page's 12-column grid,
	 * under a heavy rule like the Skills and Leadership rows.
	 */
	import Tx from '../Tx.svelte';
	import type { Row } from './rows';

	let { r }: { r: Row } = $props();
</script>

<section id={r.id} class="row" aria-labelledby="h-{r.id}">
	<div class="name">
		<span class="n label" aria-hidden="true">{r.n}</span>
		<h3 id="h-{r.id}">{r.org}</h3>
	</div>
	<p class="meta label">
		{#each r.meta as m, i (i)}{#if i}<br />{/if}<Tx s={m} />{/each}
	</p>
	<p class="line"><Tx s={r.line} /></p>
</section>

<style>
	.row {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: var(--gutter);
		row-gap: 12px;
		padding: 22px 0 30px;
		border-top: 2px solid var(--ink);
	}
	.row > * {
		grid-column: 1 / -1;
	}
	.name {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.n {
		color: var(--shock-text);
	}
	h3 {
		font-size: clamp(30px, 3vw, 46px);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 0.98;
	}
	.meta {
		color: var(--ink-2);
		line-height: 1.6;
	}
	.line {
		max-width: 34em;
	}
	@media (min-width: 900px) {
		.row {
			padding: 26px 0 36px;
		}
		/* the name over the chapters' side column, the line over their text */
		.name {
			grid-column: 1 / 4;
		}
		.meta {
			grid-column: 4 / 7;
			padding-top: 22px;
		}
		.line {
			grid-column: 7 / -1;
			padding-top: 18px;
			font-size: 1.06em;
		}
	}
</style>
