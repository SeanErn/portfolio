<script lang="ts">
	/**
	 * Section heading set as a poster word: a small index number and the name in heavy Inter Tight.
	 * The letters rise out of a baseline mask and ink up from thin to heavy once, when it first shows.
	 */
	import { reveal } from './reveal';

	let {
		n,
		title,
		id,
		level = 2,
		size = 'xl'
	}: { n?: string; title: string; id?: string; level?: 1 | 2 | 3; size?: 'xl' | 'l' } = $props();
	const chars = $derived([...title]);
</script>

<div class="head {size}">
	{#if n}<span class="n label" aria-hidden="true">{n}</span>{/if}
	<svelte:element this={`h${level}`} {id} class="big rv" use:reveal>
		<span class="sr">{title}</span>
		<span class="mask" aria-hidden="true"
			>{#each chars as c, i (i)}<span class="ch" style:--i={i}>{c === ' ' ? ' ' : c}</span
				>{/each}</span
		>
	</svelte:element>
</div>

<style>
	.head {
		display: flex;
		align-items: flex-start;
		gap: 14px;
	}
	.n {
		flex: none;
		padding-top: 0.6em;
		color: var(--shock-text);
		min-width: 2.2em;
	}
	.big {
		font-weight: 820;
		letter-spacing: -0.04em;
		line-height: 0.9;
		white-space: nowrap;
		font-size: clamp(52px, 13.5vw, 96px);
	}
	.xl .big {
		font-size: clamp(56px, 9.6vw, 168px);
	}
	@media (max-width: 600px) {
		.xl .big {
			font-size: clamp(44px, 14.5vw, 96px);
		}
		.head {
			flex-direction: column;
			gap: 6px;
		}
		.n {
			padding-top: 0;
		}
	}
	.mask {
		display: inline-block;
		overflow: hidden;
		/* room for descenders inside the mask */
		padding: 0.04em 0.06em 0.14em 0;
		margin-bottom: -0.14em;
		vertical-align: top;
	}
	.ch {
		display: inline-block;
	}
</style>
